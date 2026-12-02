// POV: Jeans de $150 del tianguis en la Semana de la Moda de París (inspirado en una historia real; nombres inventados).
// Reglas de Oscar: colores brillantes, todos actuando, un sonido en cada acción, música sin huecos. Piezas compartidas con episodios anteriores.
import React from "react";
import { Bolsa, Caja, Carro, Celular, Colonia, EXTRA, Fajo, Firma, Flores, G, Hielera, Hoja, Libreta, Llamada, Llave, Pan, Paraguas, Perro, S, TINTA, camina, mx, rr, type Look, type Plano } from "../../kit";
import type { Ambiente, Musica, Sfx } from "../../Video";

// ---------------- ELENCO (un Look fijo por personaje) ----------------
const TU: Look = { flaco: true, piel: "#D9B894", pelo: "gorra", colGorra: "#F2C230", camisa: "#2F6FD0", pantalon: "#2E3A5A", bigote: "#1E1A18" };
const DANI: Look = { flaco: true, piel: "#C99A72", pelo: "cola", colPelo: "#1E1A18", camisa: "#F27A5E", pantalon: "#D8C39A" };
const AURELIO: Look = { flaco: true, piel: "#EED8BC", pelo: "canoso", bigote: "#BDB9B0", lentes: true, panza: 1.5, camisa: "#FBFAF4", pantalon: "#8A8F99" };
const TONO: Look = { flaco: true, piel: "#C99A72", pelo: "gorra", colGorra: "#D2503C", camisa: "#A9B2BC", pantalon: "#5A4030", bigote: "#D8D4CC", panza: 0.6 };
const FER: Look = { flaco: true, piel: "#EED8BC", pelo: "cola", colPelo: "#5A3A22", camisa: "#E86AA6" };

const F = "Segoe UI Black, Arial Black, Arial";
const rnd = (i: number) => { const v = Math.sin(i * 91.7 + 13.1) * 43758.5453; return v - Math.floor(v); };

// ---------------- PIEZAS NUEVAS ----------------
/** rayos de color detrás de todo (estilo Mundo Curioso) */
const Rayos: React.FC<{ t: number; cx?: number; cy?: number; col?: string; op?: number }> = ({ t, cx = 960, cy = 260, col = "#FFFFFF", op = 0.2 }) => (
  <g transform={`rotate(${t * 2} ${cx} ${cy})`} opacity={op}>
    {Array.from({ length: 16 }, (_, i) => {
      const a = (i / 16) * Math.PI * 2, b = a + Math.PI / 32;
      return <path key={i} d={`M ${cx} ${cy} L ${cx + Math.cos(a) * 3000} ${cy + Math.sin(a) * 3000} L ${cx + Math.cos(b) * 3000} ${cy + Math.sin(b) * 3000} Z`} fill={col} />;
    })}
  </g>
);

/** casitas de colores al fondo con tinacos y ropa tendida */
const Barrio: React.FC<{ t: number; y?: number }> = ({ t, y = 560 }) => (
  <g>
    {["#7FE0C0", "#FF9EC4", "#FFD84A", "#8ED8FF", "#C9A8FF", "#FFB070"].map((c, i) => {
      const x = -500 + i * 470, h = 240 + (i % 3) * 50;
      return (
        <g key={i} transform={`translate(${x} ${y - h})`}>
          <rect x={0} y={0} width={400} height={h + 30} fill={c} stroke={TINTA} strokeWidth={5} />
          <rect x={50} y={50} width={90} height={80} fill="#BFE8FF" stroke={TINTA} strokeWidth={4} />
          <rect x={240} y={50} width={90} height={80} fill="#BFE8FF" stroke={TINTA} strokeWidth={4} />
          <rect x={-8} y={-16} width={416} height={20} fill="#F4EFE4" stroke={TINTA} strokeWidth={4} />
          {/* tinaco */}
          <g transform="translate(300 -16)"><rect x={-34} y={-70} width={68} height={70} rx={14} fill="#2B2B2E" stroke={TINTA} strokeWidth={4} /><rect x={-38} y={-78} width={76} height={14} rx={6} fill="#3A3A40" stroke={TINTA} strokeWidth={3} /></g>
          {/* ropa tendida */}
          <path d="M 20 -10 Q 120 20 220 -10" stroke={TINTA} strokeWidth={3} fill="none" />
          {["#E8413C", "#2F6FD0", "#FFFFFF", "#3FBF7F"].map((cc, j) => (
            <rect key={j} x={40 + j * 44} y={-4 + Math.abs(j - 1.5) * -4} width={30} height={40} fill={cc} stroke={TINTA} strokeWidth={3} transform={`rotate(${Math.sin(t * 2 + j + i) * 6} ${55 + j * 44} -4)`} />
          ))}
        </g>
      );
    })}
  </g>
);

const Revolvedora: React.FC<{ x: number; y: number; t: number; gira?: boolean }> = ({ x, y, t, gira = true }) => (
  <g transform={`translate(${x} ${y})`}>
    <path d="M -90 0 L -40 -110 M 90 0 L 40 -110" stroke={TINTA} strokeWidth={10} />
    <circle cx={-90} cy={-14} r={22} fill="#2E2E2E" stroke={TINTA} strokeWidth={5} /><circle cx={90} cy={-14} r={22} fill="#2E2E2E" stroke={TINTA} strokeWidth={5} />
    <g transform={`translate(0 -170) rotate(${gira ? t * 120 : 0})`}>
      <ellipse cx={0} cy={0} rx={95} ry={80} fill="#FF7A2E" stroke={TINTA} strokeWidth={6} />
      {[0, 1, 2].map((i) => <path key={i} d={`M ${-80 + i * 60} -50 Q ${-40 + i * 60} 0 ${-80 + i * 60} 50`} stroke="#D2551A" strokeWidth={10} fill="none" />)}
    </g>
    <ellipse cx={70} cy={-215} rx={34} ry={26} fill="#8A8F99" stroke={TINTA} strokeWidth={5} />
  </g>
);

const Carretilla: React.FC<{ x: number; y: number; flip?: boolean; llena?: boolean }> = ({ x, y, flip, llena = true }) => (
  <g transform={`translate(${x} ${y}) scale(${flip ? -1 : 1} 1)`}>
    <path d="M -120 -90 L 60 -90 L 30 -30 L -90 -30 Z" fill="#2F9E6A" stroke={TINTA} strokeWidth={6} strokeLinejoin="round" />
    {llena && <path d="M -110 -90 Q -30 -140 50 -90 Z" fill="#B9B4AA" stroke={TINTA} strokeWidth={4} />}
    <circle cx={70} cy={-20} r={24} fill="#2E2E2E" stroke={TINTA} strokeWidth={5} /><circle cx={70} cy={-20} r={8} fill="#C9C6BE" />
    <path d="M -90 -30 L -140 -60 M -60 -30 L -70 0" stroke={TINTA} strokeWidth={8} strokeLinecap="round" />
  </g>
);

const Bultos: React.FC<{ x: number; y: number; n?: number }> = ({ x, y, n = 4 }) => (
  <g transform={`translate(${x} ${y})`}>
    {Array.from({ length: n }, (_, i) => {
      const fila = i < 3 ? 0 : 1, col = fila ? i - 3 : i;
      return (
        <g key={i} transform={`translate(${col * 96 + fila * 48} ${-fila * 52})`}>
          <rect x={0} y={-52} width={92} height={52} rx={12} fill="#F6F2E8" stroke={TINTA} strokeWidth={4} />
          <rect x={0} y={-36} width={92} height={14} fill="#3F7FE0" />
        </g>
      );
    })}
  </g>
);

const PilaBlock: React.FC<{ x: number; y: number; filas?: number }> = ({ x, y, filas = 3 }) => (
  <g transform={`translate(${x} ${y})`}>
    {Array.from({ length: filas * 3 }, (_, i) => {
      const f = Math.floor(i / 3), c = i % 3;
      return <g key={i} transform={`translate(${c * 70 + (f % 2) * 35} ${-(f + 1) * 40})`}><rect x={0} y={0} width={68} height={38} fill="#CFC8BC" stroke={TINTA} strokeWidth={3.5} /><rect x={12} y={10} width={16} height={18} fill="#8E887E" /><rect x={40} y={10} width={16} height={18} fill="#8E887E" /></g>;
    })}
  </g>
);

/** la obra: «antes» = casa ajena a medio levantar; «gancho» = casa de dos pisos de Construcciones Dani */
const Obra: React.FC<{ t: number; hora?: "manana" | "dia" | "tarde"; fase?: "antes" | "gancho"; camioneta?: boolean }> = ({ t, hora = "dia", fase = "antes", camioneta }) => {
  const cielo = { manana: ["#FFB8D0", "#FFF2A8"], dia: ["#5EC8FF", "#CFF4FF"], tarde: ["#FF8A5C", "#FFE27A"] }[hora];
  const pisos = fase === "gancho" ? 2 : 1;
  return (
    <g>
      <defs><linearGradient id={`obra${hora}`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={cielo[0]} /><stop offset="1" stopColor={cielo[1]} /></linearGradient></defs>
      <rect x={-600} y={-400} width={3200} height={1500} fill={`url(#obra${hora})`} />
      <Rayos t={t} cx={1500} cy={160} op={0.22} />
      <circle cx={1500} cy={160} r={90} fill="#FFF4B0" stroke={TINTA} strokeWidth={5} />
      <Barrio t={t} y={600} />
      {/* terreno */}
      <rect x={-600} y={600} width={3200} height={600} fill="#F0C27A" />
      {Array.from({ length: 40 }, (_, i) => <circle key={i} cx={-500 + rnd(i) * 3000} cy={640 + rnd(i + 50) * 400} r={4 + rnd(i + 9) * 8} fill="#D9A45E" />)}
      {/* casa en obra */}
      <g transform="translate(980 930)">
        {Array.from({ length: pisos }, (_, p) => (
          <g key={p} transform={`translate(0 ${-p * 300})`}>
            {Array.from({ length: (fase === "antes" ? 6 : 7) * 11 }, (_, i) => {
              const f = Math.floor(i / 11), c = i % 11;
              if (c >= 4 && c <= 6 && f < 5 && p === 0) return null; // hueco de puerta
              if (c >= 1 && c <= 2 && f >= 2 && f <= 4) return null; // ventana
              if (c >= 8 && c <= 9 && f >= 2 && f <= 4) return null;
              return <rect key={i} x={c * 64 + (f % 2) * 16} y={-(f + 1) * 40} width={62} height={38} fill={p ? "#F2A27A" : "#EE9A6E"} stroke={TINTA} strokeWidth={3} />;
            })}
            {[0, 360, 704].map((cx) => <rect key={cx} x={cx - 8} y={-300} width={40} height={300} fill="#BFB8AC" stroke={TINTA} strokeWidth={4} />)}
            {/* varillas que salen del castillo */}
            {[0, 360, 704].map((cx) => <path key={`v${cx}`} d={`M ${cx} -300 L ${cx - 4} -360 M ${cx + 12} -300 L ${cx + 14} -366 M ${cx + 24} -300 L ${cx + 22} -356`} stroke="#8E5A3A" strokeWidth={5} />)}
            {(fase === "gancho" || p === 0) && <rect x={-20} y={-312} width={770} height={24} fill="#C9C2B4" stroke={TINTA} strokeWidth={4} />}
          </g>
        ))}
        {/* andamio amarillo */}
        <g transform="translate(-170 0)">
          {[0, 1, 2].map((n) => <g key={n} transform={`translate(0 ${-n * 180})`}><rect x={0} y={-180} width={140} height={180} fill="none" stroke="#FFC21A" strokeWidth={10} /><path d="M 0 0 L 140 -180" stroke="#FFC21A" strokeWidth={8} /><rect x={-10} y={-186} width={160} height={14} fill="#B8783A" stroke={TINTA} strokeWidth={3} /></g>).slice(0, pisos + 1)}
        </g>
        {/* cubeta en el andamio que se mece */}
        <g transform={`translate(-100 -360) rotate(${Math.sin(t * 2.2) * 8})`}><path d="M -26 0 L 26 0 L 20 46 L -20 46 Z" fill="#FF6A3A" stroke={TINTA} strokeWidth={4} /></g>
      </g>
      {/* radio de obra con notitas */}
      <g transform="translate(1810 900)"><rect x={-50} y={-60} width={100} height={60} rx={10} fill="#E8413C" stroke={TINTA} strokeWidth={5} /><circle cx={-20} cy={-30} r={16} fill="#2E2E2E" /><circle cx={24} cy={-30} r={10} fill="#2E2E2E" />
        {[0, 1].map((i) => <text key={i} x={30 + i * 30} y={-80 - ((t * 40 + i * 30) % 60)} fontFamily={F} fontSize={36} fill={TINTA} opacity={0.8}>♪</text>)}</g>
      <PilaBlock x={1760} y={930} />
      <Bultos x={-120} y={930} />
      <Revolvedora x={180} y={930} t={t} />
      {/* montón de arena */}
      <path d="M -300 930 Q -160 800 0 930 Z" fill="#F8D890" stroke={TINTA} strokeWidth={5} />
      {camioneta && <Camioneta x={640} y={950} />}
    </g>
  );
};

/** camioneta blanca de Construcciones Dani (el logo es lo único escrito: existe en la escena) */
const Camioneta: React.FC<{ x: number; y: number; abollada?: boolean; logo?: boolean }> = ({ x, y, abollada, logo = true }) => (
  <g transform={`translate(${x} ${y})`}>
    <ellipse cx={0} cy={6} rx={320} ry={22} fill="#000" opacity={0.15} />
    <path d="M -300 -40 L -300 -170 L 40 -170 L 40 -40 Z" fill="#FBFBF7" stroke={TINTA} strokeWidth={6} />
    <path d="M 40 -40 L 40 -270 L 190 -270 L 270 -170 L 300 -160 L 300 -40 Z" fill="#FBFBF7" stroke={TINTA} strokeWidth={6} strokeLinejoin="round" />
    <path d="M 60 -250 L 180 -250 L 240 -176 L 60 -176 Z" fill="#9EDCFF" stroke={TINTA} strokeWidth={5} />
    <rect x={-300} y={-70} width={600} height={30} fill="#D8D8D2" stroke={TINTA} strokeWidth={4} />
    <rect x={280} y={-150} width={26} height={22} fill="#FFE27A" stroke={TINTA} strokeWidth={3} />
    {abollada && <path d="M 70 -150 q 30 20 60 0 q -10 30 -60 0" fill="#D8D8D2" stroke={TINTA} strokeWidth={3} />}
    {/* varillas en la caja */}
    <path d="M -320 -200 L 20 -176 M -310 -210 L 30 -186" stroke="#8E5A3A" strokeWidth={7} />
    {logo && (
      <g transform="translate(-130 -110)">
        <path d="M -60 20 L -60 -14 L -30 -40 L 0 -14 L 0 20 Z" fill="#2F6FD0" stroke={TINTA} strokeWidth={4} />
        <rect x={-38} y={-2} width={16} height={22} fill="#FFFFFF" />
        <text x={14} y={-6} fontFamily={F} fontSize={22} fill="#2F6FD0">CONSTRUCCIONES</text>
        <text x={14} y={22} fontFamily={F} fontSize={30} fill="#2F6FD0">DANI</text>
      </g>
    )}
    {[-190, 190].map((wx) => <g key={wx}><circle cx={wx} cy={-30} r={46} fill="#2B2B2E" stroke={TINTA} strokeWidth={6} /><circle cx={wx} cy={-30} r={18} fill="#C9C6BE" stroke={TINTA} strokeWidth={4} /></g>)}
  </g>
);

/** patio de la carne asada con papel picado */
const Patio: React.FC<{ t: number }> = ({ t }) => (
  <g>
    <rect x={-600} y={-400} width={3200} height={1500} fill="#FFE070" />
    <Rayos t={t} cx={960} cy={200} col="#FFFFFF" op={0.25} />
    <rect x={-600} y={180} width={3200} height={720} fill="#6FE0C0" stroke={TINTA} strokeWidth={5} />
    {Array.from({ length: 30 }, (_, i) => <circle key={i} cx={-500 + rnd(i) * 3000} cy={220 + rnd(i + 3) * 640} r={6 + rnd(i + 7) * 10} fill="#5ACBA9" />)}
    {/* bugambilia */}
    {Array.from({ length: 26 }, (_, i) => <circle key={`b${i}`} cx={1500 + rnd(i + 20) * 520} cy={190 + rnd(i + 40) * 260} r={22 + rnd(i) * 16} fill={i % 3 ? "#F0459A" : "#FF7AC0"} stroke={TINTA} strokeWidth={3} />)}
    {/* ventana con cortina */}
    <rect x={240} y={330} width={260} height={220} fill="#BFE8FF" stroke={TINTA} strokeWidth={6} />
    <path d="M 240 330 Q 300 440 270 550 L 240 550 Z M 500 330 Q 440 440 470 550 L 500 550 Z" fill="#FF6A6A" stroke={TINTA} strokeWidth={4} />
    {/* papel picado */}
    {[0, 1].map((r) => (
      <g key={r}>
        <path d={`M -400 ${120 + r * 90} Q 960 ${200 + r * 90} 2400 ${120 + r * 90}`} stroke={TINTA} strokeWidth={3} fill="none" />
        {Array.from({ length: 22 }, (_, i) => {
          const x = -340 + i * 130 + r * 60, y = 120 + r * 90 + Math.sin((i / 21) * Math.PI) * 60;
          return <rect key={i} x={x} y={y} width={90} height={84} fill={["#E8413C", "#FFC21A", "#2F6FD0", "#3FBF7F", "#B05AE0", "#FF7AC0"][(i + r) % 6]} stroke={TINTA} strokeWidth={3}
            transform={`rotate(${Math.sin(t * 3 + i) * 5} ${x + 45} ${y})`} />;
        })}
      </g>
    ))}
    {/* piso de barro */}
    <rect x={-600} y={900} width={3200} height={400} fill="#F08A5A" />
    {Array.from({ length: 30 }, (_, i) => <line key={i} x1={-600 + i * 120} y1={900} x2={-600 + i * 120 - (i - 13) * 40} y2={1300} stroke="#D06A3E" strokeWidth={4} />)}
    <rect x={-600} y={890} width={3200} height={16} fill="#D06A3E" stroke={TINTA} strokeWidth={4} />
    {/* asador */}
    <g transform="translate(1620 930)">
      <path d="M -60 0 L -30 -160 M 60 0 L 30 -160" stroke={TINTA} strokeWidth={10} />
      <path d="M -130 -160 L 130 -160 Q 130 -260 0 -260 Q -130 -260 -130 -160 Z" fill="#2B2B2E" stroke={TINTA} strokeWidth={6} />
      <rect x={-140} y={-176} width={280} height={18} fill="#8A8F99" stroke={TINTA} strokeWidth={4} />
      {[-70, 0, 70].map((cx, i) => <ellipse key={cx} cx={cx} cy={-186} rx={34} ry={12} fill="#9A4A2A" stroke={TINTA} strokeWidth={3} transform={`rotate(${Math.sin(t * 2 + i) * 4} ${cx} -186)`} />)}
      {[0, 1, 2, 3].map((i) => { const k = (t * 0.5 + i / 4) % 1; return <circle key={`h${i}`} cx={-40 + i * 26 + Math.sin(t * 2 + i) * 20} cy={-200 - k * 360} r={26 + k * 40} fill="#FFFFFF" opacity={0.55 * (1 - k)} />; })}
    </g>
  </g>
);

/** mesa larga del patio (va al frente para tapar las piernas de los sentados) */
const MesaLarga: React.FC<{ x: number; y: number; w?: number; t: number }> = ({ x, y, w = 1100, t }) => (
  <g transform={`translate(${x} ${y})`}>
    <rect x={-w / 2} y={-30} width={w} height={150} fill="#FF8FC0" stroke={TINTA} strokeWidth={6} />
    {Array.from({ length: Math.floor(w / 80) }, (_, i) => <path key={i} d={`M ${-w / 2 + i * 80} 120 l 40 24 l 40 -24`} fill="#FF8FC0" stroke={TINTA} strokeWidth={4} />)}
    {Array.from({ length: 6 }, (_, i) => (
      <g key={i} transform={`translate(${-w / 2 + 90 + i * ((w - 180) / 5)} -34)`}>
        <ellipse cx={0} cy={0} rx={50} ry={14} fill="#FFFFFF" stroke={TINTA} strokeWidth={4} />
        <ellipse cx={0} cy={-4} rx={26} ry={7} fill={i % 2 ? "#9A4A2A" : "#3FBF7F"} />
        {i % 2 === 0 && <g transform="translate(60 0)"><rect x={-10} y={-70} width={20} height={70} rx={6} fill={["#E8413C", "#FFC21A", "#7A3AA8"][i % 3]} stroke={TINTA} strokeWidth={3} opacity={0.9} /></g>}
      </g>
    ))}
    <g transform={`translate(0 -60)`}><ellipse cx={0} cy={30} rx={60} ry={16} fill="#E8413C" stroke={TINTA} strokeWidth={4} /><path d="M -50 30 Q 0 -30 50 30" fill="#F2C98A" stroke={TINTA} strokeWidth={4} /></g>
    {Array.from({ length: 3 }, (_, i) => <circle key={`m${i}`} cx={-w / 2 + 200 + i * 300} cy={-50 - Math.abs(Math.sin(t * 4 + i)) * 0} r={0} />)}
  </g>
);

// ---------------- OBJETOS DE MANO ----------------
const Plano_: React.FC = () => <g transform="rotate(-30)"><rect x={-14} y={-120} width={28} height={130} rx={12} fill="#6FB8FF" stroke={TINTA} strokeWidth={4} /><ellipse cx={0} cy={-120} rx={14} ry={6} fill="#BFE0FF" stroke={TINTA} strokeWidth={3} /></g>;
const Cuchara: React.FC = () => <g transform="rotate(-40)"><rect x={-5} y={-50} width={10} height={40} fill="#8E5A3A" stroke={TINTA} strokeWidth={3} /><path d="M -26 -10 L 26 -10 L 0 50 Z" fill="#C9CED6" stroke={TINTA} strokeWidth={4} /></g>;
const Pala: React.FC = () => <g transform="rotate(20)"><rect x={-6} y={-150} width={12} height={170} fill="#B8783A" stroke={TINTA} strokeWidth={3} /><path d="M -30 20 L 30 20 L 24 80 Q 0 100 -24 80 Z" fill="#8A8F99" stroke={TINTA} strokeWidth={4} /></g>;
const Block: React.FC = () => <g><rect x={-46} y={-30} width={92} height={50} fill="#CFC8BC" stroke={TINTA} strokeWidth={4} /><rect x={-30} y={-18} width={22} height={26} fill="#8E887E" /><rect x={8} y={-18} width={22} height={26} fill="#8E887E" /></g>;
const Taper: React.FC<{ abierto?: boolean }> = ({ abierto }) => (
  <g><rect x={-48} y={-40} width={96} height={46} rx={8} fill="#F4F4F0" stroke={TINTA} strokeWidth={4} /><path d="M -40 -40 Q 0 -60 40 -40" fill="#E8413C" stroke={TINTA} strokeWidth={3} />
    {abierto ? <rect x={-30} y={-110} width={100} height={18} rx={6} fill="#3FBF7F" stroke={TINTA} strokeWidth={4} transform="rotate(-30)" /> : <rect x={-52} y={-50} width={104} height={16} rx={6} fill="#3FBF7F" stroke={TINTA} strokeWidth={4} />}</g>
);
const Pinza: React.FC<{ t: number }> = ({ t }) => <g transform={`rotate(${-20 + Math.sin(t * 8) * 6})`}><path d={`M 0 0 L -8 -130 M 0 0 L 8 -130`} stroke="#8A8F99" strokeWidth={7} strokeLinecap="round" /><rect x={-8} y={-10} width={16} height={34} rx={4} fill="#1E1A18" /></g>;

/** lentes oscuros sobre la cara de un actor parado (sigue su cabeza) */
const LentesSol: React.FC<{ x: number; y: number; t: number; yaw?: number; flip?: boolean }> = ({ x, y, t, yaw = 0, flip }) => {
  const d = flip ? -1 : 1, fx = yaw * 34, cy = y - 422 + Math.sin(t * 2.3) * 2 - 2;
  return (
    <g>
      <rect x={x + d * (fx - 30) - 24} y={cy - 16} width={48} height={32} rx={12} fill="#14141A" stroke={TINTA} strokeWidth={4} />
      <rect x={x + d * (fx + 30) - 24} y={cy - 16} width={48} height={32} rx={12} fill="#14141A" stroke={TINTA} strokeWidth={4} />
      <line x1={x + d * (fx - 6)} y1={cy - 4} x2={x + d * (fx + 6)} y2={cy - 4} stroke={TINTA} strokeWidth={5} />
      <rect x={x + d * (fx - 30) - 14} y={cy - 10} width={12} height={6} rx={3} fill="#FFFFFF" opacity={0.6} />
    </g>
  );
};

// ---------------- MÁS LUGARES (s05–s19) ----------------
const CHELA: Look = { flaco: true, piel: "#EED8BC", pelo: "chongo", colPelo: "#F2F2F2", camisa: "#9A5AD0", delantal: "#3FBF7F", lentes: true, alto: 0.86 };
const SOFI: Look = { flaco: true, piel: "#C99A72", pelo: "cola", colPelo: "#1E1A18", camisa: "#FFD23A", alto: 0.6 };
const NOVIO: Look = { flaco: true, piel: "#EED8BC", pelo: "raya", colPelo: "#2B1E16", camisa: "#2E3A5A", corbata: "#E8413C" };
const MESERO: Look = { flaco: true, piel: "#D9B894", pelo: "corto", camisa: "#FFFFFF", corbata: "#1E1A18", pantalon: "#1E1A18" };
const OBRERO = (i: number): Look => ({ ...EXTRA(i), pelo: "gorra", colGorra: "#F2C230" });

/** tinte de noche o de lluvia encima de un lugar */
const Tinte: React.FC<{ col: string; op: number }> = ({ col, op }) => <rect x={-800} y={-600} width={3600} height={2000} fill={col} opacity={op} />;

/** cuartito rentado: paredes azul cielo, foco que se mece, estufita y ventana con luna */
const Cuartito: React.FC<{ t: number }> = ({ t }) => (
  <g>
    <rect x={-600} y={-400} width={3200} height={1400} fill="#7FD7FF" />
    {Array.from({ length: 26 }, (_, i) => <circle key={i} cx={-500 + rnd(i + 3) * 3000} cy={rnd(i + 30) * 880} r={6 + rnd(i) * 12} fill="#6CC6EE" />)}
    {/* ventana de noche con luna */}
    <rect x={1240} y={200} width={340} height={280} fill="#24306A" stroke={TINTA} strokeWidth={7} />
    <circle cx={1480} cy={280} r={40} fill="#FFF4B0" stroke={TINTA} strokeWidth={4} />
    {[0, 1, 2, 3, 4].map((i) => <circle key={i} cx={1280 + i * 60} cy={240 + (i % 2) * 120} r={4} fill="#FFFFFF" opacity={0.5 + 0.5 * Math.sin(t * 3 + i)} />)}
    <line x1={1410} y1={200} x2={1410} y2={480} stroke={TINTA} strokeWidth={6} />
    <path d="M 1230 190 Q 1290 340 1250 490 L 1230 490 Z M 1590 190 Q 1530 340 1570 490 L 1590 490 Z" fill="#FF7AC0" stroke={TINTA} strokeWidth={4} />
    {/* repisa con trastes */}
    <rect x={180} y={300} width={420} height={18} fill="#B8783A" stroke={TINTA} strokeWidth={4} />
    {["#E8413C", "#FFC21A", "#3FBF7F", "#2F6FD0"].map((c, i) => <rect key={i} x={200 + i * 100} y={230} width={70} height={70} rx={10} fill={c} stroke={TINTA} strokeWidth={4} />)}
    {/* estufita con olla humeante */}
    <rect x={160} y={640} width={360} height={260} fill="#FBFBF7" stroke={TINTA} strokeWidth={6} />
    {[230, 330, 430].map((x) => <circle key={x} cx={x} cy={720} r={16} fill="#2E2E2E" />)}
    <path d="M 270 640 L 270 560 Q 340 540 410 560 L 410 640 Z" fill="#FF7A2E" stroke={TINTA} strokeWidth={5} />
    {[0, 1, 2].map((i) => { const k = (t * 0.6 + i / 3) % 1; return <circle key={i} cx={340 + Math.sin(t * 2 + i) * 20} cy={540 - k * 200} r={16 + k * 24} fill="#FFFFFF" opacity={0.6 * (1 - k)} />; })}
    {/* calendario y foto */}
    <rect x={760} y={220} width={150} height={190} fill="#FFFFFF" stroke={TINTA} strokeWidth={5} /><rect x={760} y={220} width={150} height={60} fill="#E8413C" />
    {Array.from({ length: 9 }, (_, i) => <rect key={i} x={775 + (i % 3) * 45} y={295 + Math.floor(i / 3) * 34} width={30} height={22} fill="#F2E4CC" />)}
    <rect x={960} y={260} width={150} height={120} fill="#FFD23A" stroke={TINTA} strokeWidth={5} /><circle cx={1010} cy={320} r={22} fill="#F2E4CC" stroke={TINTA} strokeWidth={3} /><circle cx={1060} cy={320} r={22} fill="#C99A72" stroke={TINTA} strokeWidth={3} />
    {/* piso */}
    <rect x={-600} y={900} width={3200} height={400} fill="#FFB070" />
    {Array.from({ length: 30 }, (_, i) => <line key={i} x1={-600 + i * 120} y1={900} x2={-600 + i * 120 - (i - 13) * 40} y2={1300} stroke="#E8945A" strokeWidth={4} />)}
    <rect x={-600} y={890} width={3200} height={14} fill="#E8945A" stroke={TINTA} strokeWidth={4} />
    {/* foco colgando que se mece */}
    <g transform={`translate(960 -100) rotate(${Math.sin(t * 1.4) * 6})`}>
      <line x1={0} y1={0} x2={0} y2={300} stroke={TINTA} strokeWidth={4} />
      <circle cx={0} cy={320} r={130} fill="#FFF4B0" opacity={0.25} />
      <circle cx={0} cy={320} r={26} fill="#FFF4B0" stroke={TINTA} strokeWidth={4} />
    </g>
    <Tinte col="#3A2A80" op={0.1} />
  </g>
);

/** mesita del cuartito (al frente, tapa las piernas de los sentados) */
const MesaChica: React.FC<{ x: number; y: number; w?: number; col?: string; libreta?: boolean; tazas?: boolean }> = ({ x, y, w = 560, col = "#3FBF7F", libreta, tazas }) => (
  <g transform={`translate(${x} ${y})`}>
    <rect x={-w / 2} y={-20} width={w} height={36} fill={col} stroke={TINTA} strokeWidth={6} />
    <path d={`M ${-w / 2} 16 L ${-w / 2 + 30} 16 L ${-w / 2 + 40} 220 M ${w / 2} 16 L ${w / 2 - 30} 16 L ${w / 2 - 40} 220`} stroke={TINTA} strokeWidth={12} />
    {libreta && <g transform="translate(-40 -26) rotate(-6)"><rect x={-60} y={-14} width={120} height={20} fill="#FFFFFF" stroke={TINTA} strokeWidth={4} /><rect x={-60} y={-14} width={120} height={6} fill="#2F6FD0" /></g>}
    {tazas && <g><g transform="translate(-180 -20)"><Taza_ /></g><g transform="translate(170 -20)"><Taza_ /></g></g>}
  </g>
);
const Taza_: React.FC = () => <g><path d="M -22 -50 L 22 -50 L 18 0 L -18 0 Z" fill="#C0502A" stroke={TINTA} strokeWidth={4} /><path d="M 22 -40 q 16 6 0 24" stroke={TINTA} strokeWidth={5} fill="none" /></g>;

/** baño de doña Chela: «roto» al principio y con azulejo nuevo según avance (0→1) */
const Bano: React.FC<{ t: number; avance?: number; roto?: boolean }> = ({ t, avance = 1, roto }) => {
  const filas = 12, cols = 30, n = Math.floor(filas * cols * avance);
  return (
    <g>
      <rect x={-600} y={-400} width={3200} height={1400} fill="#FFE9A8" />
      {Array.from({ length: filas * cols }, (_, i) => {
        const f = Math.floor(i / cols), c = i % cols;
        const ok = i < n && !roto;
        return <rect key={i} x={-600 + c * 110} y={900 - (f + 1) * 70} width={108} height={68} fill={ok ? (f + c) % 2 ? "#5FD8D0" : "#9BEAE3" : "#E6D3A8"} stroke={ok ? "#2A9C94" : "#D6C094"} strokeWidth={2} />;
      })}
      {roto && <path d="M 300 500 l 60 80 l -40 60 l 70 90" stroke={TINTA} strokeWidth={5} fill="none" />}
      {/* ventanita */}
      <rect x={760} y={120} width={240} height={150} fill="#BFE8FF" stroke={TINTA} strokeWidth={6} /><line x1={880} y1={120} x2={880} y2={270} stroke={TINTA} strokeWidth={5} />
      {/* regadera */}
      <path d="M 1500 0 L 1500 140 L 1420 180" stroke="#8A8F99" strokeWidth={14} fill="none" strokeLinecap="round" />
      <ellipse cx={1405} cy={190} rx={46} ry={18} fill="#C9CED6" stroke={TINTA} strokeWidth={4} />
      {roto && [0, 1, 2].map((i) => <circle key={i} cx={1400 + i * 14} cy={210 + ((t * 300 + i * 100) % 600)} r={6} fill="#5FB8F0" />)}
      {/* taza del baño */}
      <g transform="translate(520 930)">
        <rect x={-70} y={-300} width={140} height={120} rx={14} fill="#FFFFFF" stroke={TINTA} strokeWidth={5} />
        <path d="M -90 -180 L 90 -180 Q 90 -90 30 -70 L 40 0 L -40 0 L -30 -70 Q -90 -90 -90 -180 Z" fill="#FFFFFF" stroke={TINTA} strokeWidth={5} />
      </g>
      {/* piso: hundido si está roto */}
      <rect x={-600} y={900} width={3200} height={400} fill={roto ? "#B8A07A" : "#F5F0E6"} />
      {!roto && Array.from({ length: 30 }, (_, i) => <line key={i} x1={-600 + i * 110} y1={900} x2={-600 + i * 110 - (i - 14) * 40} y2={1300} stroke="#D8D0C0" strokeWidth={4} />)}
      {roto && <g><ellipse cx={1100} cy={990} rx={300} ry={50} fill="#8A7050" stroke={TINTA} strokeWidth={5} /><ellipse cx={1120} cy={990} rx={160} ry={22} fill="#5FB8F0" opacity={0.7} /></g>}
      {/* marco de la puerta */}
      <rect x={1700} y={100} width={40} height={830} fill="#B8783A" stroke={TINTA} strokeWidth={5} />
    </g>
  );
};

/** salón de fiestas con candiles y papel de colores */
const Salon: React.FC<{ t: number }> = ({ t }) => (
  <g>
    <rect x={-600} y={-400} width={3200} height={1400} fill="#FFB3D9" />
    <Rayos t={t} cx={960} cy={100} col="#FFFFFF" op={0.2} />
    {Array.from({ length: 12 }, (_, i) => <rect key={i} x={-600 + i * 280} y={-400} width={60} height={1300} fill="#FF9ACB" />)}
    {/* guirnaldas */}
    {[0, 1, 2].map((r) => <path key={r} d={`M -400 ${120 + r * 30} Q 200 ${260 + r * 30} 960 ${120 + r * 30} Q 1700 ${260 + r * 30} 2400 ${120 + r * 30}`} stroke={["#FFC21A", "#FFFFFF", "#B05AE0"][r]} strokeWidth={10} fill="none" />)}
    {/* candiles */}
    {[420, 960, 1500].map((x, i) => (
      <g key={x} transform={`translate(${x} -40) rotate(${Math.sin(t + i) * 2})`}>
        <line x1={0} y1={-200} x2={0} y2={60} stroke={TINTA} strokeWidth={4} />
        <path d="M -110 60 Q 0 150 110 60 Z" fill="#FFD23A" stroke={TINTA} strokeWidth={5} />
        {[-90, -45, 0, 45, 90].map((dx) => <g key={dx}><rect x={dx - 6} y={30} width={12} height={30} fill="#FFFFFF" stroke={TINTA} strokeWidth={3} /><ellipse cx={dx} cy={22} rx={6} ry={10} fill="#FF9A2E" opacity={0.7 + 0.3 * Math.sin(t * 9 + dx)} /></g>)}
        <circle cx={0} cy={80} r={130} fill="#FFF4B0" opacity={0.18} />
      </g>
    ))}
    {/* mesas de adelante con flores */}
    {[260, 760, 1260, 1760].map((x, i) => (
      <g key={x} transform={`translate(${x} 700)`}>
        <ellipse cx={0} cy={0} rx={190} ry={30} fill="#FFFFFF" stroke={TINTA} strokeWidth={5} />
        <path d="M -190 0 L -170 120 L 170 120 L 190 0" fill="#FFFFFF" stroke={TINTA} strokeWidth={5} />
        {[-30, 0, 30].map((d, j) => <circle key={j} cx={d} cy={-40 - (j % 2) * 16} r={20} fill={["#E8413C", "#FFC21A", "#B05AE0"][(i + j) % 3]} stroke={TINTA} strokeWidth={3} />)}
      </g>
    ))}
    {/* puerta de la cocina (vaivén) */}
    <g transform="translate(-60 360)">
      <rect x={0} y={0} width={260} height={540} fill="#B8783A" stroke={TINTA} strokeWidth={6} />
      <circle cx={130} cy={170} r={50} fill="#BFE8FF" stroke={TINTA} strokeWidth={5} />
    </g>
    <rect x={-600} y={900} width={3200} height={400} fill="#C99AE8" />
    {Array.from({ length: 16 }, (_, i) => <rect key={i} x={-600 + i * 220} y={900 + (i % 2) * 60} width={110} height={60} fill="#B585DC" />)}
    <rect x={-600} y={890} width={3200} height={14} fill="#9A6AC8" stroke={TINTA} strokeWidth={4} />
  </g>
);

/** mesa del fondo (al frente) */
const MesaFondo: React.FC<{ x: number; y: number }> = ({ x, y }) => (
  <g transform={`translate(${x} ${y})`}>
    <rect x={-330} y={-24} width={660} height={160} fill="#FFFFFF" stroke={TINTA} strokeWidth={6} />
    {[-200, 200].map((d) => <g key={d} transform={`translate(${d} -26)`}><ellipse cx={0} cy={0} rx={50} ry={14} fill="#FFFFFF" stroke={TINTA} strokeWidth={4} /><ellipse cx={0} cy={-4} rx={24} ry={7} fill="#C0502A" /></g>)}
    <g transform="translate(0 -30)"><rect x={-12} y={-60} width={24} height={60} fill="#BFE8FF" stroke={TINTA} strokeWidth={3} opacity={0.9} /></g>
  </g>
);

/** dentro de la camioneta, de noche y con lluvia (fondo) */
const Cabina: React.FC<{ t: number }> = ({ t }) => (
  <g>
    <rect x={-600} y={-400} width={3200} height={1400} fill="#1F2A5A" />
    {/* ventana trasera con luces de la ciudad */}
    <rect x={360} y={150} width={1200} height={380} rx={40} fill="#2E3E80" stroke={TINTA} strokeWidth={8} />
    {Array.from({ length: 14 }, (_, i) => <circle key={i} cx={420 + rnd(i) * 1080} cy={300 + rnd(i + 5) * 180} r={14 + rnd(i + 9) * 16} fill={["#FFC21A", "#FF7AC0", "#5FD8D0", "#FF7A2E"][i % 4]} opacity={0.45} />)}
    <rect x={-600} y={560} width={3200} height={600} fill="#3A3F5A" />
    <path d="M 300 560 Q 960 520 1620 560 L 1660 940 L 260 940 Z" fill="#5A4A8A" stroke={TINTA} strokeWidth={6} />
  </g>
);
/** parabrisas con gotas y limpiadores, y el tablero (al frente) */
const Parabrisas: React.FC<{ t: number }> = ({ t }) => {
  const a = Math.sin(t * 3) * 50;
  return (
    <g>
      {Array.from({ length: 40 }, (_, i) => <ellipse key={i} cx={-200 + rnd(i) * 2300} cy={((rnd(i + 7) * 900 + t * 60 * (0.5 + rnd(i))) % 900)} rx={7} ry={11} fill="#BFE8FF" opacity={0.55} />)}
      {[600, 1320].map((x) => <g key={x} transform={`translate(${x} 960) rotate(${a})`}><line x1={0} y1={0} x2={0} y2={-520} stroke={TINTA} strokeWidth={12} strokeLinecap="round" /></g>)}
      <path d="M -600 900 Q 960 840 2600 900 L 2600 1400 L -600 1400 Z" fill="#2B2B2E" stroke={TINTA} strokeWidth={6} />
      <g transform="translate(760 860)"><circle r={130} fill="none" stroke="#1E1A18" strokeWidth={26} /><circle r={130} fill="none" stroke="#4A4A50" strokeWidth={14} /></g>
      <rect x={-600} y={-400} width={3200} height={260} fill="#14141A" />
      <rect x={-600} y={-400} width={300} height={1800} fill="#14141A" />
      <rect x={2220} y={-400} width={400} height={1800} fill="#14141A" />
    </g>
  );
};

/** lluvia encima de cualquier lugar */
const Aguacero: React.FC<{ t: number }> = ({ t }) => (
  <g>{Array.from({ length: 90 }, (_, i) => { const x = -400 + rnd(i) * 2800, y = ((rnd(i + 3) * 1400 + t * 1400) % 1400) - 300; return <line key={i} x1={x} y1={y} x2={x - 14} y2={y + 50} stroke="#BFE8FF" strokeWidth={4} opacity={0.7} />; })}</g>
);

/** la primera casa completa con moño rojo */
const CasaNueva: React.FC<{ t: number; mono?: boolean }> = ({ t, mono = true }) => (
  <g>
    <rect x={-600} y={-400} width={3200} height={1400} fill="#8ED8FF" />
    <Rayos t={t} cx={960} cy={120} col="#FFFFFF" op={0.3} />
    {[0, 1, 2].map((i) => <g key={i} transform={`translate(${200 + i * 700 + Math.sin(t * 0.3 + i) * 30} ${80 + i * 40})`}><ellipse cx={0} cy={0} rx={110} ry={44} fill="#FFFFFF" /><ellipse cx={60} cy={-20} rx={70} ry={40} fill="#FFFFFF" /></g>)}
    <g transform="translate(560 930)">
      <rect x={0} y={-600} width={800} height={600} fill="#7FE0C0" stroke={TINTA} strokeWidth={7} />
      <rect x={-30} y={-620} width={860} height={34} fill="#FFFFFF" stroke={TINTA} strokeWidth={5} />
      <rect x={-30} y={-320} width={860} height={26} fill="#FFFFFF" stroke={TINTA} strokeWidth={5} />
      {[80, 330, 580].map((x) => <rect key={x} x={x} y={-520} width={140} height={140} fill="#BFE8FF" stroke={TINTA} strokeWidth={5} />)}
      {[80, 580].map((x) => <rect key={`b${x}`} x={x} y={-240} width={140} height={140} fill="#BFE8FF" stroke={TINTA} strokeWidth={5} />)}
      <rect x={330} y={-260} width={140} height={260} fill="#B8783A" stroke={TINTA} strokeWidth={5} />
      {mono && <g transform="translate(400 -150)"><rect x={-70} y={-10} width={140} height={20} fill="#E8413C" /><path d="M 0 0 L -50 -40 L -50 40 Z M 0 0 L 50 -40 L 50 40 Z" fill="#E8413C" stroke={TINTA} strokeWidth={4} /><circle r={14} fill="#C0302A" stroke={TINTA} strokeWidth={3} /></g>}
    </g>
    <rect x={-600} y={900} width={3200} height={400} fill="#6FD06A" />
    {Array.from({ length: 30 }, (_, i) => <path key={i} d={`M ${-500 + i * 100} 940 l 6 -20 l 6 20`} stroke="#3F9F3A" strokeWidth={4} fill="none" />)}
    {[-100, 1660, 1900].map((x, i) => <g key={x} transform={`translate(${x} 920)`}><rect x={-10} y={-120} width={20} height={120} fill="#8E5A3A" /><circle cx={0} cy={-160} r={70} fill="#3FBF7F" stroke={TINTA} strokeWidth={5} />{[0, 1, 2].map((j) => <circle key={j} cx={-30 + j * 30} cy={-170 + (j % 2) * 30} r={10} fill={["#FF7AC0", "#FFC21A", "#E8413C"][(i + j) % 3]} />)}</g>)}
  </g>
);

/** oficina de la obra: planos azules en la pared, pizarrón con imanes, garrafón */
const OficinaObra: React.FC<{ t: number }> = ({ t }) => (
  <g>
    <rect x={-600} y={-400} width={3200} height={1400} fill="#FFE27A" />
    {Array.from({ length: 24 }, (_, i) => <circle key={i} cx={-500 + rnd(i + 11) * 3000} cy={rnd(i + 44) * 880} r={6 + rnd(i) * 10} fill="#F5D460" />)}
    {[[-100, 180], [240, 220], [1500, 160]].map(([x, y], i) => (
      <g key={i} transform={`translate(${x} ${y}) rotate(${(i - 1) * 2})`}>
        <rect x={0} y={0} width={280} height={200} fill="#2F6FD0" stroke={TINTA} strokeWidth={5} />
        <path d="M 30 30 L 250 30 L 250 170 L 30 170 Z M 30 100 L 140 100 L 140 170 M 180 30 L 180 100" stroke="#FFFFFF" strokeWidth={4} fill="none" />
        <circle cx={140} cy={8} r={8} fill="#E8413C" />
      </g>
    ))}
    {/* pizarrón con imanes de colores */}
    <rect x={700} y={160} width={560} height={320} fill="#FFFFFF" stroke={TINTA} strokeWidth={7} />
    {Array.from({ length: 12 }, (_, i) => <rect key={i} x={740 + (i % 4) * 130} y={200 + Math.floor(i / 4) * 90} width={100} height={60} rx={8} fill={["#FF7AC0", "#5FD8D0", "#FFC21A", "#B05AE0"][i % 4]} />)}
    {/* cascos colgados */}
    {[0, 1, 2].map((i) => <g key={i} transform={`translate(${1320 + i * 90} 560)`}><line x1={0} y1={-30} x2={0} y2={0} stroke={TINTA} strokeWidth={4} /><path d="M -36 30 Q -36 -10 0 -10 Q 36 -10 36 30 Z" fill={["#F2C230", "#FFFFFF", "#FF7A2E"][i]} stroke={TINTA} strokeWidth={4} /></g>)}
    {/* garrafón */}
    <g transform="translate(1760 900)"><rect x={-60} y={-200} width={120} height={200} fill="#8A8F99" stroke={TINTA} strokeWidth={5} /><path d="M -50 -200 Q -60 -330 0 -330 Q 60 -330 50 -200 Z" fill="#9EDCFF" stroke={TINTA} strokeWidth={5} opacity={0.9} /></g>
    {/* planta */}
    <g transform="translate(-200 900)"><rect x={-50} y={-90} width={100} height={90} fill="#E8413C" stroke={TINTA} strokeWidth={5} />{[0, 1, 2, 3, 4].map((i) => <ellipse key={i} cx={-40 + i * 20} cy={-150 - (i % 2) * 30} rx={18} ry={60} fill="#3FBF7F" stroke={TINTA} strokeWidth={4} transform={`rotate(${(i - 2) * 18 + Math.sin(t + i) * 3} ${-40 + i * 20} -90)`} />)}</g>
    <rect x={-600} y={900} width={3200} height={400} fill="#5FD8D0" />
    {Array.from({ length: 20 }, (_, i) => <rect key={i} x={-600 + i * 180} y={900 + (i % 2) * 70} width={90} height={70} fill="#4CC6BE" />)}
    <rect x={-600} y={890} width={3200} height={14} fill="#2A9C94" stroke={TINTA} strokeWidth={4} />
  </g>
);
/** escritorio con laptop (al frente) */
const EscritorioLap: React.FC<{ x: number; y: number; t: number }> = ({ x, y, t }) => (
  <g transform={`translate(${x} ${y})`}>
    <rect x={-300} y={-20} width={600} height={40} fill="#B8783A" stroke={TINTA} strokeWidth={6} />
    <rect x={-280} y={20} width={560} height={200} fill="#A0652E" stroke={TINTA} strokeWidth={6} />
    <g transform="translate(-60 -20)"><path d="M -90 0 L 90 0 L 70 -130 L -70 -130 Z" fill="#3A3F5A" stroke={TINTA} strokeWidth={5} /><rect x={-58} y={-118} width={116} height={100} fill={`rgb(150,${210 + Math.round(Math.sin(t * 2) * 20)},255)`} /></g>
    <g transform="translate(160 -24) rotate(-4)"><rect x={-60} y={-14} width={120} height={18} fill="#FFFFFF" stroke={TINTA} strokeWidth={4} /><rect x={-60} y={-14} width={120} height={6} fill="#2F6FD0" /></g>
  </g>
);

/** cocina amplia de la casa propia */
const CocinaNueva: React.FC<{ t: number }> = ({ t }) => (
  <g>
    <rect x={-600} y={-400} width={3200} height={1400} fill="#FFF0B0" />
    {Array.from({ length: 6 * 30 }, (_, i) => { const f = Math.floor(i / 30), c = i % 30; return <rect key={i} x={-600 + c * 110} y={500 + f * 66} width={108} height={64} fill={(f + c) % 2 ? "#9BEAE3" : "#FFFFFF"} />; })}
    {/* alacenas */}
    {[0, 1, 2, 3].map((i) => <g key={i} transform={`translate(${-100 + i * 260} 120)`}><rect x={0} y={0} width={240} height={260} fill="#FF9EC4" stroke={TINTA} strokeWidth={5} /><circle cx={200} cy={130} r={10} fill="#FFFFFF" stroke={TINTA} strokeWidth={3} /></g>)}
    {/* ventana de noche */}
    <rect x={1000} y={150} width={360} height={260} fill="#24306A" stroke={TINTA} strokeWidth={7} />
    <circle cx={1290} cy={220} r={34} fill="#FFF4B0" />
    {/* refri con imanes */}
    <g transform="translate(1600 900)">
      <rect x={-150} y={-660} width={300} height={660} rx={20} fill="#FBFBF7" stroke={TINTA} strokeWidth={7} />
      <line x1={-150} y1={-420} x2={150} y2={-420} stroke={TINTA} strokeWidth={5} />
      <rect x={110} y={-600} width={14} height={120} rx={6} fill="#8A8F99" /><rect x={110} y={-380} width={14} height={160} rx={6} fill="#8A8F99" />
      {[["#E8413C", -90, -560], ["#FFC21A", -20, -520], ["#3FBF7F", 60, -580], ["#2F6FD0", -80, -300]].map(([c, x, y], i) => <circle key={i} cx={x as number} cy={y as number} r={14} fill={c as string} stroke={TINTA} strokeWidth={3} />)}
      {/* dibujo de Sofi: una casita */}
      <g transform="translate(-10 -300) rotate(4)"><rect x={-60} y={-40} width={120} height={90} fill="#FFFFFF" stroke={TINTA} strokeWidth={3} /><path d="M -30 30 L -30 0 L 0 -24 L 30 0 L 30 30 Z" fill="none" stroke="#E8413C" strokeWidth={4} /></g>
    </g>
    {/* estufa grande */}
    <rect x={240} y={620} width={460} height={280} fill="#FBFBF7" stroke={TINTA} strokeWidth={6} />
    <path d="M 380 620 L 380 540 Q 460 520 540 540 L 540 620 Z" fill="#E8413C" stroke={TINTA} strokeWidth={5} />
    {[0, 1].map((i) => { const k = (t * 0.6 + i / 2) % 1; return <circle key={i} cx={460 + Math.sin(t * 2 + i) * 20} cy={520 - k * 180} r={14 + k * 22} fill="#FFFFFF" opacity={0.6 * (1 - k)} />; })}
    <rect x={-600} y={900} width={3200} height={400} fill="#F5B06A" />
    {Array.from({ length: 20 }, (_, i) => <rect key={i} x={-600 + i * 180} y={900 + (i % 2) * 70} width={90} height={70} fill="#E89A55" />)}
    <rect x={-600} y={890} width={3200} height={14} fill="#D0803E" stroke={TINTA} strokeWidth={4} />
    <Tinte col="#3A2A80" op={0.06} />
  </g>
);

// ---------------- MÁS OBJETOS DE MANO ----------------
const LibretaM: React.FC = () => <g transform="rotate(-12)"><rect x={-40} y={-70} width={80} height={100} fill="#FFFFFF" stroke={TINTA} strokeWidth={4} /><rect x={-40} y={-70} width={80} height={18} fill="#2F6FD0" />{[0, 1, 2, 3].map((i) => <line key={i} x1={-30} y1={-38 + i * 16} x2={30} y2={-38 + i * 16} stroke="#7FA8E8" strokeWidth={3} />)}</g>;
const Pluma: React.FC = () => <g transform="rotate(30)"><rect x={-4} y={-60} width={8} height={60} fill="#2F6FD0" stroke={TINTA} strokeWidth={2.5} /></g>;
const Celu: React.FC<{ t: number; vibra?: boolean }> = ({ t, vibra }) => <g transform={`rotate(${-8 + (vibra ? Math.sin(t * 60) * 6 : 0)})`}><rect x={-18} y={-62} width={36} height={64} rx={8} fill="#2E2E2E" stroke={TINTA} strokeWidth={4} /><rect x={-13} y={-55} width={26} height={48} fill={vibra ? "#7FF0A0" : "#9AD0F4"} /></g>;
const Bulto: React.FC = () => <g><rect x={-60} y={-40} width={120} height={64} rx={16} fill="#F6F2E8" stroke={TINTA} strokeWidth={4} /><rect x={-60} y={-22} width={120} height={16} fill="#3F7FE0" /></g>;
const PlatoMole: React.FC = () => <g><ellipse cx={0} cy={0} rx={50} ry={16} fill="#FFFFFF" stroke={TINTA} strokeWidth={4} /><ellipse cx={0} cy={-4} rx={30} ry={9} fill="#6A2A1A" /><circle cx={-8} cy={-8} r={3} fill="#FFFFFF" /><circle cx={6} cy={-6} r={3} fill="#FFFFFF" /></g>;
const Pastel: React.FC = () => <g><rect x={-56} y={-70} width={112} height={70} rx={10} fill="#FF9EC4" stroke={TINTA} strokeWidth={4} /><path d="M -56 -50 q 14 14 28 0 q 14 14 28 0 q 14 14 28 0 q 14 14 28 0" stroke="#FFFFFF" strokeWidth={6} fill="none" /><rect x={-4} y={-100} width={8} height={30} fill="#FFC21A" stroke={TINTA} strokeWidth={2} /><ellipse cx={0} cy={-108} rx={6} ry={9} fill="#FF7A2E" /></g>;
const Carpeta: React.FC = () => <g transform="rotate(-8)"><rect x={-50} y={-70} width={100} height={80} rx={6} fill="#FF7A2E" stroke={TINTA} strokeWidth={4} /></g>;
const Botella: React.FC = () => <g><rect x={-12} y={-70} width={24} height={70} rx={8} fill="#8A4A1A" stroke={TINTA} strokeWidth={3} /><rect x={-6} y={-96} width={12} height={28} fill="#8A4A1A" stroke={TINTA} strokeWidth={3} /><rect x={-12} y={-50} width={24} height={20} fill="#FFE27A" /></g>;
const Copa: React.FC = () => <g><path d="M -20 -80 L 20 -80 Q 18 -40 0 -36 Q -18 -40 -20 -80 Z" fill="#FFE27A" stroke={TINTA} strokeWidth={3} opacity={0.9} /><line x1={0} y1={-36} x2={0} y2={0} stroke={TINTA} strokeWidth={4} /><line x1={-14} y1={0} x2={14} y2={0} stroke={TINTA} strokeWidth={4} /></g>;
const HojaLogo: React.FC = () => <g transform="rotate(-6)"><rect x={-60} y={-150} width={120} height={150} fill="#FFFFFF" stroke={TINTA} strokeWidth={4} /><path d="M -30 -50 L -30 -90 L 0 -116 L 30 -90 L 30 -50 Z" fill="#2F6FD0" stroke={TINTA} strokeWidth={3} /><rect x={-8} y={-74} width={16} height={24} fill="#FFFFFF" /></g>;
const LentesMano: React.FC = () => <g transform="rotate(-10)"><rect x={-44} y={-20} width={38} height={26} rx={10} fill="#14141A" stroke={TINTA} strokeWidth={3} /><rect x={6} y={-20} width={38} height={26} rx={10} fill="#14141A" stroke={TINTA} strokeWidth={3} /><line x1={-6} y1={-10} x2={6} y2={-10} stroke={TINTA} strokeWidth={4} /></g>;
const Confeti: React.FC<{ t: number; k: number }> = ({ t, k }) => (
  <g>{Array.from({ length: 60 }, (_, i) => { const x = -200 + rnd(i) * 2300, y = -100 + ((rnd(i + 2) * 300 + k * 260 * (0.6 + rnd(i + 5))) % 1200); return <rect key={i} x={x + Math.sin(t * 3 + i) * 20} y={y} width={14} height={8} fill={["#E8413C", "#FFC21A", "#2F6FD0", "#3FBF7F", "#FF7AC0", "#FFFFFF"][i % 6]} transform={`rotate(${t * 200 + i * 40} ${x} ${y})`} />; })}</g>
);

const Sobre: React.FC = () => <g transform="rotate(-8)"><rect x={-60} y={-80} width={120} height={80} fill="#F2C230" stroke={TINTA} strokeWidth={4} /><path d="M -60 -80 L 0 -40 L 60 -80" stroke={TINTA} strokeWidth={3} fill="none" /></g>;
const Tarjeta: React.FC = () => <g transform="rotate(-12)"><rect x={-44} y={-30} width={88} height={54} rx={5} fill="#FFFFFF" stroke={TINTA} strokeWidth={4} /><rect x={-34} y={-20} width={40} height={8} fill="#E8413C" /><rect x={-34} y={-4} width={60} height={5} fill="#8A8F99" /></g>;

// ================== EPISODIO: LOS JEANS DEL TIANGUIS EN PARÍS ==================
const YO: Look = { flaco: true, piel: "#D9B894", pelo: "corto", colPelo: "#1E1A18", camisa: "#FF7A2E", pantalon: "#3F6FB8" };
const GIO: Look = { ...YO, camisa: "#1E1A18", corbata: "#E8413C", lentes: true };
const GIO_V: Look = { ...GIO, camisa: "#E8413C", falda: "#E8413C", corbata: undefined };
const MEMO: Look = { flaco: true, piel: "#C99A72", pelo: "gorra", colGorra: "#2F6FD0", camisa: "#3FBF7F", pantalon: "#5A4030", panza: 1.4 };
const ROCIO: Look = { flaco: true, piel: "#C99A72", pelo: "chongo", colPelo: "#1E1A18", camisa: "#9A5AD0", falda: "#2E3A5A", lentes: true };
const KLAUS: Look = { flaco: true, piel: "#F2E4CC", pelo: "corto", colPelo: "#F2D16A", camisa: "#FFFFFF", pantalon: "#1E1A18", alto: 1.12 };
const KLAUS_J: Look = { ...KLAUS, pantalon: "#3F6FB8" };
const FRANCA: Look = { flaco: true, piel: "#F2E4CC", pelo: "corto", colPelo: "#D8D4CC", camisa: "#E8413C", falda: "#E8413C", panza: 0.3, lentes: true };
const BIANCA: Look = { flaco: true, piel: "#EED8BC", pelo: "cola", colPelo: "#FF7AC0", camisa: "#FFD23A", falda: "#FFD23A" };
const ABEL: Look = { flaco: true, piel: "#C99A72", pelo: "canoso", bigote: "#F2F2F2", camisa: "#5A8FE0", delantal: "#3F6FB8" };
const ELEG = (i: number): Look => ({ ...EXTRA(i), camisa: ["#1E1A18", "#FFFFFF", "#B05AE0", "#E8413C", "#2E3A5A"][i % 5], falda: i % 2 ? ["#1E1A18", "#FFC21A", "#FF7AC0"][i % 3] : undefined, lentes: i % 3 === 0 });
const SEGU: Look = { ...EXTRA(7), camisa: "#1E1A18", pantalon: "#1E1A18" };
const VENDE: Look = { flaco: true, piel: "#F2E4CC", pelo: "chongo", colPelo: "#1E1A18", camisa: "#1E1A18", falda: "#1E1A18" };
const VAQUERO: Look = { ...EXTRA(5), pelo: "gorra", colGorra: "#B8783A", camisa: "#FFFFFF", bigote: "#3A2A20" };
const COMPA = (i: number): Look => ({ ...EXTRA(i), camisa: ["#FFD23A", "#7FE0C0", "#FF9EC4"][i % 3] });

// ---------------- OBJETOS DE MANO ----------------
const Jeans: React.FC<{ col?: string }> = ({ col = "#3F6FB8" }) => <g transform="rotate(-8)"><path d="M -40 -110 L 40 -110 L 44 30 L 10 30 L 0 -40 L -10 30 L -44 30 Z" fill={col} stroke={TINTA} strokeWidth={4} /><rect x={-40} y={-110} width={80} height={14} fill="#2F5A98" stroke={TINTA} strokeWidth={3} /><circle cx={0} cy={-103} r={4} fill="#F2C230" /><rect x={12} y={-90} width={18} height={10} fill="#E8413C" /></g>;
const Camara: React.FC = () => <g><rect x={-40} y={-40} width={80} height={54} rx={8} fill="#2E2E2E" stroke={TINTA} strokeWidth={4} /><circle cx={6} cy={-13} r={18} fill="#5A8FE0" stroke={TINTA} strokeWidth={4} /><rect x={-34} y={-50} width={22} height={12} fill="#2E2E2E" /></g>;
const TarjetaD: React.FC = () => <g transform="rotate(-12)"><rect x={-44} y={-30} width={88} height={54} rx={5} fill="#1E1A18" stroke={TINTA} strokeWidth={4} /><rect x={-30} y={-12} width={60} height={8} fill="#F2C230" /><rect x={-20} y={4} width={40} height={5} fill="#F2C230" /></g>;
const Lupa: React.FC = () => <g transform="rotate(30)"><rect x={-6} y={0} width={12} height={60} rx={5} fill="#B8783A" stroke={TINTA} strokeWidth={3} /><circle cx={0} cy={-24} r={26} fill="#BFE8FF" stroke={TINTA} strokeWidth={6} opacity={0.9} /></g>;
const Quesa: React.FC = () => <g><path d="M -40 0 Q 0 -50 40 0 Z" fill="#F2C98A" stroke={TINTA} strokeWidth={4} /><path d="M -26 -4 Q 0 -30 26 -4" stroke="#E8A030" strokeWidth={5} fill="none" /></g>;
const Plumon: React.FC = () => <g transform="rotate(30)"><rect x={-7} y={-60} width={14} height={60} rx={4} fill="#E8413C" stroke={TINTA} strokeWidth={3} /></g>;
const Metro: React.FC = () => <g transform="rotate(-20)"><rect x={-70} y={-8} width={140} height={16} fill="#FFD23A" stroke={TINTA} strokeWidth={3} />{Array.from({ length: 8 }, (_, i) => <line key={i} x1={-60 + i * 17} y1={-8} x2={-60 + i * 17} y2={0} stroke={TINTA} strokeWidth={2} />)}</g>;

// ---------------- LUGARES NUEVOS ----------------
/** tianguis: lonas de colores, puestos de pantalones y calcetines, puesto de quesadillas con comal */
const Tianguis: React.FC<{ t: number; fila?: boolean; letrero?: boolean }> = ({ t, letrero }) => (
  <g>
    <rect x={-600} y={-400} width={3200} height={1400} fill="#8ED8FF" />
    <Rayos t={t} cx={960} cy={-100} col="#FFFFFF" op={0.18} />
    <Barrio t={t} y={500} />
    {/* lonas */}
    {["#FF5AB0", "#2F6FD0", "#FFC21A", "#3FBF7F", "#FF7A2E", "#B05AE0"].map((c, i) => (
      <g key={i} transform={`translate(${-500 + i * 520} 330)`}>
        <path d={`M 0 0 L 500 0 L 480 ${70 + Math.sin(t * 2 + i) * 6} L 20 ${70 + Math.sin(t * 2 + i) * 6} Z`} fill={c} stroke={TINTA} strokeWidth={5} />
        {[0, 1, 2, 3].map((j) => <rect key={j} x={30 + j * 120} y={0} width={60} height={68} fill="#FFFFFF" opacity={0.25} />)}
        <line x1={20} y1={70} x2={20} y2={580} stroke="#8A8F99" strokeWidth={8} /><line x1={480} y1={70} x2={480} y2={580} stroke="#8A8F99" strokeWidth={8} />
      </g>
    ))}
    {/* pantalones colgados */}
    {Array.from({ length: 7 }, (_, i) => <g key={`j${i}`} transform={`translate(${-330 + i * 66} ${470 + Math.sin(t * 2 + i) * 3}) scale(0.9)`}><Jeans col={["#3F6FB8", "#2F5A98", "#5A8FE0", "#1E3A6A"][i % 4]} /></g>)}
    {/* calcetines */}
    {Array.from({ length: 0 }, (_, i) => <path key={`c${i}`} d={`M ${1130 + i * 50} 420 l 0 70 l 26 0`} stroke={["#E8413C", "#FFFFFF", "#FFC21A", "#3FBF7F"][i % 4]} strokeWidth={16} fill="none" strokeLinecap="round" />)}
    {/* puesto de quesadillas con comal */}
    <g transform="translate(1720 900)">
      <rect x={-200} y={-180} width={400} height={180} fill="#FFC21A" stroke={TINTA} strokeWidth={6} />
      <ellipse cx={0} cy={-190} rx={170} ry={26} fill="#2E2E2E" stroke={TINTA} strokeWidth={5} />
      {[-90, 0, 90].map((d, i) => <g key={d} transform={`translate(${d} -196)`}><Quesa /></g>)}
      {[0, 1, 2].map((i) => { const k = (t * 0.6 + i / 3) % 1; return <circle key={i} cx={-40 + i * 40 + Math.sin(t * 2 + i) * 20} cy={-220 - k * 240} r={16 + k * 30} fill="#FFFFFF" opacity={0.55 * (1 - k)} />; })}
    </g>
    {letrero && null}
    {/* mesa de pantalones doblados */}
    <rect x={-600} y={900} width={3200} height={400} fill="#E8A060" />
    {Array.from({ length: 18 }, (_, i) => <rect key={`p${i}`} x={-600 + i * 190} y={930 + (i % 2) * 60} width={120} height={14} fill="#D08A4A" />)}
    <rect x={-600} y={890} width={3200} height={14} fill="#C07A3A" stroke={TINTA} strokeWidth={4} />
  </g>
);
/** mesa del puesto con pantalones doblados (al frente) */
const MesaJeans: React.FC<{ x: number; y: number; w?: number; paris?: boolean }> = ({ x, y, w = 700, paris }) => (
  <g transform={`translate(${x} ${y})`}>
    <rect x={-w / 2} y={-30} width={w} height={200} fill="#FF5AB0" stroke={TINTA} strokeWidth={6} />
    {Array.from({ length: Math.floor(w / 110) }, (_, i) => <g key={i}>{[0, 1, 2].map((j) => <rect key={j} x={-w / 2 + 20 + i * 110} y={-52 - j * 18} width={90} height={18} rx={4} fill={["#3F6FB8", "#2F5A98", "#5A8FE0"][(i + j) % 3]} stroke={TINTA} strokeWidth={3} />)}</g>)}
    <g transform={`translate(${w / 2 - 70} -130)`}><rect x={-46} y={-30} width={92} height={60} fill="#FFFFFF" stroke={TINTA} strokeWidth={4} /><text x={0} y={14} textAnchor="middle" fontFamily={F} fontSize={34} fill="#E8413C">{paris ? "$350" : "$150"}</text></g>{paris && <g transform="translate(0 70)"><rect x={-230} y={-44} width={460} height={88} rx={10} fill="#FFFFFF" stroke={TINTA} strokeWidth={6} /><text x={0} y={18} textAnchor="middle" fontFamily={F} fontSize={52} fill="#E8413C">EDICIÓN PARÍS</text></g>}
  </g>
);

/** redacción del periódico: escritorios, compus, periódicos pegados, pizarrón */
const Redaccion: React.FC<{ t: number; noche?: boolean; pizarron?: number }> = ({ t, noche, pizarron = 0 }) => (
  <g>
    <rect x={-600} y={-400} width={3200} height={1400} fill="#FFE27A" />
    {Array.from({ length: 14 }, (_, i) => <rect key={i} x={-600 + i * 240} y={-400} width={60} height={1300} fill="#F5D460" />)}
    {/* periódicos pegados */}
    {Array.from({ length: 7 }, (_, i) => <g key={`n${i}`} transform={`translate(${-300 + i * 170} ${160 + (i % 2) * 40}) rotate(${(i % 3 - 1) * 4})`}><rect x={0} y={0} width={130} height={170} fill="#FFFFFF" stroke={TINTA} strokeWidth={4} /><rect x={12} y={12} width={106} height={24} fill="#1E1A18" /><rect x={12} y={46} width={50} height={50} fill={["#FF7AC0", "#5FD8D0", "#FFC21A"][i % 3]} />{[0, 1, 2, 3].map((j) => <rect key={j} x={70} y={50 + j * 14} width={48} height={6} fill="#9A9A9A" />)}</g>)}
    {/* pizarrón con las cuentas */}
    <g transform="translate(1000 120)">
      <rect x={0} y={0} width={620} height={400} fill="#FFFFFF" stroke={TINTA} strokeWidth={7} />
      {pizarron > 0 && [["Mezclilla", "$120"], ["Botones/hilo", "$40"], ["Costura", "$60"], ["Tienda", "$20,000"]].slice(0, Math.ceil(pizarron * 4)).map(([a, b], i) => <g key={i}><text x={40} y={80 + i * 80} fontFamily={F} fontSize={44} fill={i === 3 ? "#E8413C" : "#2F6FD0"}>{a}</text><text x={580} y={80 + i * 80} textAnchor="end" fontFamily={F} fontSize={44} fill={i === 3 ? "#E8413C" : "#1E1A18"}>{b}</text></g>)}
    </g>
    {/* reloj */}
    <g transform="translate(-380 120)"><circle r={60} fill="#FFFFFF" stroke={TINTA} strokeWidth={6} /><line x1={0} y1={0} x2={0} y2={-42} stroke={TINTA} strokeWidth={5} transform={`rotate(${t * 20})`} /><line x1={0} y1={0} x2={28} y2={0} stroke={TINTA} strokeWidth={5} /></g>
    {/* garrafón y planta */}
    <g transform="translate(1840 900)"><rect x={-60} y={-200} width={120} height={200} fill="#5FD8D0" stroke={TINTA} strokeWidth={5} /><path d="M -50 -200 Q -60 -330 0 -330 Q 60 -330 50 -200 Z" fill="#9EDCFF" stroke={TINTA} strokeWidth={5} opacity={0.9} /></g>
    <rect x={-600} y={900} width={3200} height={400} fill="#5FD8D0" />
    {Array.from({ length: 20 }, (_, i) => <rect key={`t${i}`} x={-600 + i * 180} y={900 + (i % 2) * 70} width={90} height={70} fill="#4CC6BE" />)}
    <rect x={-600} y={890} width={3200} height={14} fill="#2A9C94" stroke={TINTA} strokeWidth={4} />
    {noche && <Tinte col="#1A2050" op={0.4} />}
  </g>
);
/** escritorio con compu (al frente) */
const EscritorioPC: React.FC<{ x: number; y: number; t: number; pata?: boolean }> = ({ x, y, t }) => (
  <g transform={`translate(${x} ${y})`}>
    <rect x={-300} y={-20} width={600} height={40} fill="#FF7A2E" stroke={TINTA} strokeWidth={6} />
    <rect x={-270} y={20} width={30} height={190} fill="#B8783A" stroke={TINTA} strokeWidth={4} /><rect x={240} y={20} width={30} height={170} fill="#B8783A" stroke={TINTA} strokeWidth={4} />
    <g transform="translate(140 -20)"><rect x={-80} y={-150} width={160} height={120} rx={8} fill="#2E2E2E" stroke={TINTA} strokeWidth={5} /><rect x={-68} y={-138} width={136} height={96} fill={`rgb(150,${210 + Math.round(Math.sin(t * 2) * 20)},255)`} /><rect x={-14} y={-30} width={28} height={30} fill="#2E2E2E" /></g>
    {[0, 1, 2].map((i) => <rect key={i} x={-240 + i * 6} y={-34 - i * 10} width={150} height={12} fill={["#FFFFFF", "#FFE27A", "#FF9EC4"][i]} stroke={TINTA} strokeWidth={3} />)}
  </g>
);

/** dentro del avión: paredes azules, ventanitas ovaladas con nubes */
const Avion: React.FC<{ t: number }> = ({ t }) => (
  <g>
    <rect x={-600} y={-400} width={3200} height={1400} fill="#BFE8FF" />
    <path d="M -600 -400 L 2600 -400 L 2600 120 Q 960 40 -600 120 Z" fill="#FFFFFF" stroke={TINTA} strokeWidth={6} />
    {Array.from({ length: 7 }, (_, i) => <g key={i} transform={`translate(${-300 + i * 400} 380)`}><rect x={-70} y={-110} width={140} height={200} rx={60} fill="#8ED8FF" stroke={TINTA} strokeWidth={7} /><ellipse cx={((t * 60 + i * 50) % 160) - 80} cy={-20} rx={50} ry={22} fill="#FFFFFF" /></g>)}
    {Array.from({ length: 12 }, (_, i) => <circle key={`l${i}`} cx={-500 + i * 280} cy={60} r={10} fill="#FFE27A" stroke={TINTA} strokeWidth={3} />)}
    <rect x={-600} y={900} width={3200} height={400} fill="#5A6AB8" />
    {Array.from({ length: 16 }, (_, i) => <rect key={`a${i}`} x={-600 + i * 220} y={940} width={120} height={20} fill="#6A7AC8" />)}
    <rect x={-600} y={890} width={3200} height={14} fill="#3A4A98" stroke={TINTA} strokeWidth={4} />
  </g>
);
/** respaldos de los asientos (al frente) */
const Asientos: React.FC<{ x: number }> = ({ x }) => (
  <g>{[-1, 0, 1, 2].map((i) => <g key={i} transform={`translate(${x + i * 330} 1000)`}><rect x={-140} y={-260} width={280} height={300} rx={40} fill="#2F6FD0" stroke={TINTA} strokeWidth={6} /><rect x={-120} y={-250} width={240} height={60} rx={20} fill="#FFFFFF" opacity={0.8} /></g>)}</g>
);

/** cuartito de hotel en París: papel tapiz rosa, ventana con la torre */
const HotelParis: React.FC<{ t: number }> = ({ t }) => (
  <g>
    <rect x={-600} y={-400} width={3200} height={1400} fill="#FF9EC4" />
    {Array.from({ length: 50 }, (_, i) => <circle key={i} cx={-560 + (i % 10) * 330} cy={-300 + Math.floor(i / 10) * 220} r={18} fill="#FFFFFF" opacity={0.5} />)}
    <g transform="translate(1180 160)">
      <rect x={0} y={0} width={420} height={360} fill="#8ED8FF" stroke={TINTA} strokeWidth={8} />
      <path d="M 210 30 L 170 340 L 190 340 L 210 200 L 230 340 L 250 340 Z" fill="#8A5A3A" stroke={TINTA} strokeWidth={4} />
      <rect x={180} y={170} width={60} height={10} fill="#8A5A3A" stroke={TINTA} strokeWidth={3} />
      {[0, 1].map((i) => <ellipse key={i} cx={((t * 30 + i * 200) % 520) - 50} cy={60 + i * 50} rx={60} ry={22} fill="#FFFFFF" />)}
      <line x1={0} y1={180} x2={420} y2={180} stroke={TINTA} strokeWidth={6} /><line x1={210} y1={0} x2={210} y2={360} stroke={TINTA} strokeWidth={6} opacity={0} />
    </g>
    <g transform={`translate(700 -80) rotate(${Math.sin(t * 1.3) * 5})`}><line x1={0} y1={0} x2={0} y2={240} stroke={TINTA} strokeWidth={4} /><circle cx={0} cy={260} r={24} fill="#FFF4B0" stroke={TINTA} strokeWidth={4} /></g>
    {/* cama apretada */}
    <g transform="translate(-200 900)"><rect x={0} y={-160} width={760} height={160} fill="#FFFFFF" stroke={TINTA} strokeWidth={6} /><rect x={-30} y={-300} width={60} height={300} fill="#B8783A" stroke={TINTA} strokeWidth={5} /><rect x={40} y={-200} width={160} height={60} rx={20} fill="#FFD23A" stroke={TINTA} strokeWidth={4} /></g>
    <rect x={-600} y={900} width={3200} height={400} fill="#B05AE0" />
    {Array.from({ length: 20 }, (_, i) => <rect key={`t${i}`} x={-600 + i * 180} y={900 + (i % 2) * 70} width={90} height={70} fill="#9A4AC8" />)}
    <rect x={-600} y={890} width={3200} height={14} fill="#7A3AA8" stroke={TINTA} strokeWidth={4} />
  </g>
);

/** calle de París: edificios crema con techos azules, cafés con toldo, torre al fondo; palacio con columnas */
const CalleParis: React.FC<{ t: number; palacio?: boolean }> = ({ t, palacio }) => (
  <g>
    <rect x={-600} y={-400} width={3200} height={1400} fill="#8ED8FF" />
    <Rayos t={t} cx={1500} cy={-100} col="#FFFFFF" op={0.18} />
    {[0, 1, 2].map((i) => <g key={i} transform={`translate(${200 + i * 700 + Math.sin(t * 0.3 + i) * 30} ${40 + i * 30})`}><ellipse cx={0} cy={0} rx={110} ry={44} fill="#FFFFFF" /><ellipse cx={60} cy={-20} rx={70} ry={40} fill="#FFFFFF" /></g>)}
    {/* torre al fondo */}
    <g transform="translate(1500 560)"><path d="M 0 -520 L -90 0 L -60 0 L 0 -240 L 60 0 L 90 0 Z" fill="#B8783A" stroke={TINTA} strokeWidth={5} /><rect x={-50} y={-260} width={100} height={14} fill="#B8783A" stroke={TINTA} strokeWidth={4} /><rect x={-30} y={-400} width={60} height={12} fill="#B8783A" stroke={TINTA} strokeWidth={3} /></g>
    {palacio ? (
      <g transform="translate(960 900)">
        <path d="M -700 -720 L 0 -900 L 700 -720 Z" fill="#FFF0C8" stroke={TINTA} strokeWidth={7} />
        <rect x={-700} y={-720} width={1400} height={60} fill="#FFE27A" stroke={TINTA} strokeWidth={6} />
        {Array.from({ length: 8 }, (_, i) => <g key={i}><rect x={-640 + i * 180} y={-660} width={70} height={560} fill="#FFFFFF" stroke={TINTA} strokeWidth={5} />{[0, 1, 2].map((j) => <line key={j} x1={-625 + i * 180 + j * 20} y1={-650} x2={-625 + i * 180 + j * 20} y2={-110} stroke="#E8E0C8" strokeWidth={4} />)}</g>)}
        {[0, 1, 2].map((j) => <rect key={`e${j}`} x={-760 + j * 30} y={-100 + j * 34} width={1520 - j * 60} height={36} fill="#FFF0C8" stroke={TINTA} strokeWidth={4} />)}
        <rect x={-200} y={-100} width={400} height={20} fill="#E8413C" />
      </g>
    ) : (
      <g>
        {["#FFF0C8", "#FFE0EA", "#E8F8FF", "#FFF0C8"].map((c, i) => (
          <g key={i} transform={`translate(${-500 + i * 600} 160)`}>
            <rect x={0} y={0} width={560} height={740} fill={c} stroke={TINTA} strokeWidth={6} />
            <path d="M -10 0 L 40 -110 L 520 -110 L 570 0 Z" fill="#5A7AB8" stroke={TINTA} strokeWidth={6} />
            {Array.from({ length: 9 }, (_, j) => <g key={j} transform={`translate(${50 + (j % 3) * 170} ${50 + Math.floor(j / 3) * 190})`}><rect x={0} y={0} width={110} height={140} fill="#9EE6FF" stroke={TINTA} strokeWidth={4} /><rect x={-10} y={130} width={130} height={16} fill="#2E2E2E" />{[0, 1, 2, 3].map((k) => <line key={k} x1={k * 36} y1={130} x2={k * 36} y2={146} stroke="#2E2E2E" strokeWidth={4} />)}{j % 4 === 1 && <circle cx={20} cy={124} r={14} fill="#FF5AB0" />}</g>)}
          </g>
        ))}
        {/* café con toldo */}
        <g transform="translate(150 640)"><path d="M 0 0 L 520 0 L 500 90 L 20 90 Z" fill="#E8413C" stroke={TINTA} strokeWidth={5} />{[0, 1, 2, 3, 4].map((i) => <rect key={i} x={30 + i * 100} y={0} width={50} height={90} fill="#FFFFFF" />)}</g>
      </g>
    )}
    <rect x={-600} y={900} width={3200} height={400} fill="#D8C8B0" />
    {Array.from({ length: 40 }, (_, i) => <rect key={`a${i}`} x={-600 + (i % 20) * 160} y={910 + Math.floor(i / 20) * 70} width={150} height={60} rx={10} fill="#C8B89E" />)}
    <rect x={-600} y={890} width={3200} height={14} fill="#B8A88E" stroke={TINTA} strokeWidth={4} />
  </g>
);

/** pasarela: fondo morado con reflectores, pasarela blanca, primera fila y flashes */
const Pasarela: React.FC<{ t: number }> = ({ t }) => (
  <g>
    <rect x={-600} y={-400} width={3200} height={1400} fill="#9A5AD0" />
    {Array.from({ length: 6 }, (_, i) => <path key={i} d={`M ${-200 + i * 480} -400 L ${-300 + i * 480 + Math.sin(t + i) * 80} 900 L ${-100 + i * 480 + Math.sin(t + i) * 80} 900 Z`} fill="#FFF4B0" opacity={0.16} />)}
    <rect x={460} y={80} width={1000} height={160} rx={16} fill="#FFFFFF" stroke={TINTA} strokeWidth={6} />
    {[0, 1, 2, 3, 4].map((i) => <circle key={i} cx={560 + i * 200} cy={160} r={40} fill={["#FF7AC0", "#FFC21A", "#5FD8D0", "#E8413C", "#2F6FD0"][i]} />)}
    {/* fotógrafos con flash */}
    {Array.from({ length: 9 }, (_, i) => <g key={`f${i}`} transform={`translate(${-400 + i * 330} 560)`}><circle r={44} fill="#2E2E2E" /><rect x={-30} y={-20} width={60} height={40} fill="#4A4A50" stroke={TINTA} strokeWidth={3} />{Math.sin(t * 7 + i * 2.3) > 0.85 && <circle r={70} fill="#FFFFFF" opacity={0.85} />}</g>)}
    <path d="M 760 900 L 820 420 L 1100 420 L 1160 900 Z" fill="#FFFFFF" stroke={TINTA} strokeWidth={6} />
    <rect x={-600} y={900} width={3200} height={400} fill="#5A2A8A" />
    <rect x={-600} y={890} width={3200} height={14} fill="#3A1A6A" stroke={TINTA} strokeWidth={4} />
  </g>
);
/** sillas de la primera fila con tarjetas (al frente) */
const PrimeraFila: React.FC<{ n?: number }> = ({ n = 0 }) => (
  <g>{Array.from({ length: 10 }, (_, i) => <g key={i} transform={`translate(${-200 + i * 260} 1000)`}><rect x={-80} y={-120} width={160} height={30} fill="#FFFFFF" stroke={TINTA} strokeWidth={5} /><rect x={-80} y={-260} width={160} height={150} rx={10} fill="#E8413C" stroke={TINTA} strokeWidth={5} />{i < n && <g transform="translate(0 -130)"><TarjetaD /></g>}</g>)}</g>
);

/** jardín de noche con foquitos y un brincolín gigante */
const Jardin: React.FC<{ t: number }> = ({ t }) => (
  <g>
    <rect x={-600} y={-400} width={3200} height={1400} fill="#2A3A8A" />
    {Array.from({ length: 30 }, (_, i) => <circle key={i} cx={-500 + rnd(i + 2) * 3000} cy={-300 + rnd(i + 8) * 300} r={3 + rnd(i) * 4} fill="#FFFFFF" opacity={0.5 + 0.5 * Math.sin(t * 2 + i)} />)}
    {/* foquitos */}
    {[0, 1].map((r) => <g key={r}><path d={`M -400 ${60 + r * 120} Q 960 ${220 + r * 120} 2400 ${60 + r * 120}`} stroke={TINTA} strokeWidth={3} fill="none" />{Array.from({ length: 24 }, (_, i) => { const x = -350 + i * 115, y = 60 + r * 120 + Math.sin((i / 23) * Math.PI) * 140; return <circle key={i} cx={x} cy={y + 12} r={12} fill={["#FFC21A", "#FF7AC0", "#5FD8D0", "#FFFFFF"][(i + r) % 4]} opacity={0.7 + 0.3 * Math.sin(t * 5 + i)} />; })}</g>)}
    {/* árboles */}
    {[-300, 1950].map((x, i) => <g key={x} transform={`translate(${x} 900)`}><rect x={-20} y={-300} width={40} height={300} fill="#8E5A3A" /><circle cx={0} cy={-360} r={170} fill="#3FBF7F" stroke={TINTA} strokeWidth={5} /></g>)}
    {/* brincolín */}
    <g transform={`translate(960 900) scale(1 ${1 + Math.sin(t * 6) * 0.015})`}>
      <rect x={-560} y={-360} width={1120} height={360} rx={30} fill="#FF5AB0" stroke={TINTA} strokeWidth={7} />
      {[-560, 560].map((x) => <g key={x}><rect x={x - 80} y={-620} width={160} height={620} rx={40} fill="#FFC21A" stroke={TINTA} strokeWidth={7} /><path d={`M ${x - 90} -620 L ${x} -720 L ${x + 90} -620 Z`} fill="#2F6FD0" stroke={TINTA} strokeWidth={6} /></g>)}
      {[-280, 0, 280].map((x) => <rect key={x} x={x - 60} y={-560} width={120} height={200} rx={30} fill="#5FD8D0" stroke={TINTA} strokeWidth={6} />)}
      <rect x={-480} y={-260} width={960} height={40} fill="#FFFFFF" opacity={0.5} />
    </g>
    <rect x={-600} y={900} width={3200} height={400} fill="#3FBF7F" />
    {Array.from({ length: 30 }, (_, i) => <path key={i} d={`M ${-500 + i * 100} 940 l 6 -20 l 6 20`} stroke="#2F9F5A" strokeWidth={4} fill="none" />)}
  </g>
);

/** tienda de lujo: espejos dorados, percheros, sin precios */
const Boutique: React.FC<{ t: number }> = ({ t }) => (
  <g>
    <rect x={-600} y={-400} width={3200} height={1400} fill="#BFF2E8" />
    {Array.from({ length: 14 }, (_, i) => <rect key={i} x={-600 + i * 240} y={-400} width={60} height={1300} fill="#ABE8DC" />)}
    {[200, 1500].map((x) => <g key={x} transform={`translate(${x} 140)`}><ellipse cx={130} cy={260} rx={150} ry={280} fill="#F2C230" stroke={TINTA} strokeWidth={7} /><ellipse cx={130} cy={260} rx={120} ry={250} fill="#E8F8FF" /><path d={`M 60 120 L 120 60`} stroke="#FFFFFF" strokeWidth={10} opacity={0.7} /></g>)}
    {/* perchero con vestidos */}
    <g transform="translate(700 300)"><line x1={0} y1={0} x2={540} y2={0} stroke="#F2C230" strokeWidth={12} />{["#E8413C", "#FFFFFF", "#1E1A18", "#FF7AC0", "#5FD8D0"].map((c, i) => <g key={i} transform={`translate(${50 + i * 110} 0) rotate(${Math.sin(t + i) * 2})`}><path d="M 0 0 L 0 20" stroke={TINTA} strokeWidth={4} /><path d="M -30 20 L 30 20 L 50 220 L -50 220 Z" fill={c} stroke={TINTA} strokeWidth={4} /></g>)}</g>
    <g transform={`translate(960 -60) rotate(${Math.sin(t * 0.8) * 1.5})`}><line x1={0} y1={-300} x2={0} y2={60} stroke={TINTA} strokeWidth={5} /><path d="M -120 60 Q 0 160 120 60 Z" fill="#F2C230" stroke={TINTA} strokeWidth={6} /><circle cx={0} cy={90} r={160} fill="#FFF4B0" opacity={0.18} /></g>
    <rect x={-600} y={900} width={3200} height={400} fill="#FFFFFF" />
    {Array.from({ length: 40 }, (_, i) => <rect key={`p${i}`} x={-600 + (i % 20) * 160} y={900 + Math.floor(i / 20) * 80} width={80} height={80} fill={(i + Math.floor(i / 20)) % 2 ? "#FFD6EA" : "#FFFFFF"} />)}
    <rect x={-600} y={890} width={3200} height={14} fill="#F2C230" stroke={TINTA} strokeWidth={4} />
  </g>
);

/** bodega de mezclilla de Don Abel: rollos azules, máquinas de coser, pantalones colgados */
const Bodega: React.FC<{ t: number }> = ({ t }) => (
  <g>
    <rect x={-600} y={-400} width={3200} height={1400} fill="#FFD23A" />
    {Array.from({ length: 24 }, (_, i) => <circle key={i} cx={-500 + rnd(i + 11) * 3000} cy={rnd(i + 44) * 880} r={6 + rnd(i) * 10} fill="#F2C230" />)}
    {/* rollos de mezclilla */}
    {Array.from({ length: 8 }, (_, i) => <g key={i} transform={`translate(${-400 + (i % 4) * 150} ${560 + Math.floor(i / 4) * 150})`}><rect x={0} y={0} width={140} height={140} rx={16} fill={["#3F6FB8", "#2F5A98", "#5A8FE0", "#1E3A6A"][i % 4]} stroke={TINTA} strokeWidth={5} /><circle cx={70} cy={70} r={22} fill="#E8D9A0" stroke={TINTA} strokeWidth={4} /></g>)}
    {/* pantalones colgados */}
    <line x1={500} y1={200} x2={1500} y2={200} stroke={TINTA} strokeWidth={6} />
    {Array.from({ length: 8 }, (_, i) => <g key={`j${i}`} transform={`translate(${560 + i * 125} ${330 + Math.sin(t * 2 + i) * 4})`}><Jeans /></g>)}
    {/* foto vieja y calendario */}
    <g transform="translate(1600 180) rotate(4)"><rect x={0} y={0} width={200} height={160} fill="#FFFFFF" stroke={TINTA} strokeWidth={5} /><rect x={14} y={14} width={172} height={112} fill="#E8A060" /><circle cx={100} cy={70} r={30} fill="#C99A72" stroke={TINTA} strokeWidth={3} /></g>
    {/* máquina de coser */}
    <g transform="translate(1500 760)"><rect x={-160} y={-40} width={320} height={40} fill="#B8783A" stroke={TINTA} strokeWidth={5} /><path d="M -120 -40 L -120 -170 L 110 -170 L 110 -130 L -70 -130 L -70 -40 Z" fill="#2E2E2E" stroke={TINTA} strokeWidth={5} /><rect x={90} y={-130} width={14} height={60 + Math.abs(Math.sin(t * 20)) * 12} fill="#C9CED6" /><circle cx={-120} cy={-110} r={30} fill="#C9CED6" stroke={TINTA} strokeWidth={4} transform={`rotate(${t * 300} -120 -110)`} /><rect x={-150} y={0} width={20} height={140} fill={TINTA} /><rect x={130} y={0} width={20} height={140} fill={TINTA} /></g>
    <rect x={-600} y={900} width={3200} height={400} fill="#5FD8D0" />
    {Array.from({ length: 20 }, (_, i) => <rect key={`t${i}`} x={-600 + i * 180} y={900 + (i % 2) * 70} width={90} height={70} fill="#4CC6BE" />)}
    <rect x={-600} y={890} width={3200} height={14} fill="#2A9C94" stroke={TINTA} strokeWidth={4} />
  </g>
);

const Bici: React.FC<{ x: number; y: number; t: number; mov?: boolean; flip?: boolean }> = ({ x, y, t, mov, flip }) => (
  <g transform={`translate(${x} ${y}) scale(${flip ? -1 : 1} 1)`}>
    {[-130, 130].map((wx) => <g key={wx} transform={`translate(${wx} -70) rotate(${mov ? t * 400 : 0})`}><circle r={70} fill="none" stroke={TINTA} strokeWidth={10} /><line x1={-70} y1={0} x2={70} y2={0} stroke={TINTA} strokeWidth={3} /><line x1={0} y1={-70} x2={0} y2={70} stroke={TINTA} strokeWidth={3} /></g>)}
    <path d="M -130 -70 L -20 -70 L 60 -190 L -60 -190 Z M 130 -70 L 60 -190" stroke="#E8413C" strokeWidth={12} fill="none" strokeLinejoin="round" />
    <g transform="translate(150 -170)"><path d="M -60 0 L 60 0 L 50 70 L -50 70 Z" fill="#D9A45E" stroke={TINTA} strokeWidth={5} />{[0, 1, 2].map((i) => <line key={i} x1={-50 + i * 50} y1={0} x2={-45 + i * 45} y2={70} stroke="#B8783A" strokeWidth={4} />)}<ellipse cx={0} cy={-4} rx={56} ry={14} fill="#F6E3A8" stroke={TINTA} strokeWidth={3} /></g>
  </g>
);
const Tenedor: React.FC = () => <g transform="rotate(-20)"><rect x={-3} y={-70} width={6} height={70} fill="#C9CED6" stroke={TINTA} strokeWidth={2} /><path d="M -10 -70 L -10 -95 M 0 -70 L 0 -95 M 10 -70 L 10 -95" stroke={TINTA} strokeWidth={4} /></g>;

// ---------------- EL RESTAURANTE FALSO ----------------
/** el cuartito de lámina del patio: «La Casita del Patio» */
const Casita: React.FC<{ x: number; y: number; t: number; noche?: boolean }> = ({ x, y, t, noche }) => (
  <g transform={`translate(${x} ${y})`}>
    <rect x={-260} y={-380} width={520} height={380} fill="#8ED8C8" stroke={TINTA} strokeWidth={7} />
    {Array.from({ length: 12 }, (_, i) => <line key={i} x1={-240 + i * 42} y1={-380} x2={-240 + i * 42} y2={0} stroke="#6CC0B0" strokeWidth={6} />)}
    <path d="M -300 -370 L 300 -420 L 300 -380 L -300 -330 Z" fill="#C9CED6" stroke={TINTA} strokeWidth={6} />
    <rect x={-70} y={-250} width={140} height={250} fill="#B8783A" stroke={TINTA} strokeWidth={6} /><circle cx={45} cy={-120} r={9} fill="#F2C230" />
    <rect x={130} y={-280} width={100} height={90} fill={noche ? "#FFE27A" : "#BFE8FF"} stroke={TINTA} strokeWidth={5} />
    <g transform="translate(0 -310)"><rect x={-200} y={-34} width={400} height={68} rx={10} fill="#FFFFFF" stroke={TINTA} strokeWidth={5} /><text x={0} y={14} textAnchor="middle" fontFamily={F} fontSize={38} fill="#E8413C">LA CASITA DEL PATIO</text></g>
    {/* foquitos */}
    <path d="M -300 -400 Q 0 -330 300 -440" stroke={TINTA} strokeWidth={3} fill="none" />
    {Array.from({ length: 10 }, (_, i) => <circle key={`f${i}`} cx={-280 + i * 62} cy={-392 + Math.sin((i / 9) * Math.PI) * 40 - i * 3} r={11} fill={["#FFC21A", "#FF7AC0", "#5FD8D0"][i % 3]} opacity={noche ? 0.7 + 0.3 * Math.sin(t * 5 + i) : 0.9} />)}
    {/* cubetas */}
    {[-200, -140].map((cx, i) => <path key={cx} d={`M ${cx - 26} 0 L ${cx - 32} -60 L ${cx + 32} -60 L ${cx + 26} 0 Z`} fill={["#E8413C", "#2F6FD0"][i]} stroke={TINTA} strokeWidth={4} />)}
  </g>
);
const patD = (t: number) => <g><Patio t={t} /><Casita x={1350} y={905} t={t} /></g>;
const patN = (t: number) => <g><Patio t={t} /><Casita x={1350} y={905} t={t} noche /><Tinte col="#1A2050" op={0.3} /></g>;
/** antifaz negro sobre los ojos (cabeza a ~435 px arriba de los pies) */
const Vendas: React.FC<{ xs: number[]; dy?: number }> = ({ xs, dy = 0 }) => <g>{xs.map((x) => <rect key={x} x={x - 92} y={940 + dy - 442} width={184} height={34} rx={10} fill="#1E1A18" />)}</g>;
const vendados = (t: number, xs: number[], hablan = false) => xs.map((x, i) => ({ q: `x${i + 4}`, look: ELEG(i + 1), x, y: 940, flip: true, emo: (i % 2 ? "feliz" : "neutral") as "feliz" | "neutral", yaw: 0.3, ...(hablan && i % 2 ? G.habla(t + i) : G.cruz), ladeo: Math.sin(t * 2 + i) * 5 }));
const Fresa: React.FC = () => <g><path d="M -16 -10 Q 0 30 16 -10 Q 0 -22 -16 -10 Z" fill="#E8413C" stroke={TINTA} strokeWidth={3} /><path d="M -10 -12 L 0 -24 L 10 -12" stroke="#3FBF7F" strokeWidth={5} fill="none" /></g>;
const PieHuevo: React.FC = () => <g><path d="M -110 0 Q -120 -60 -40 -70 L 90 -60 Q 120 -40 100 0 Z" fill="#D9B894" stroke={TINTA} strokeWidth={5} />{[0, 1, 2, 3, 4].map((i) => <circle key={i} cx={96 - i * 4} cy={-54 + i * 11} r={9} fill="#D9B894" stroke={TINTA} strokeWidth={3} />)}<ellipse cx={-10} cy={-74} rx={50} ry={22} fill="#FFFFFF" stroke={TINTA} strokeWidth={4} /><circle cx={-6} cy={-78} r={14} fill="#FFC21A" stroke={TINTA} strokeWidth={3} /></g>;
/** mesa con los platillos falsos: crema de afeitar con fresa y esponja «filete» */
const MesaFalsa: React.FC<{ x: number; y: number }> = ({ x, y }) => (
  <g transform={`translate(${x} ${y})`}>
    <rect x={-330} y={-30} width={660} height={190} fill="#FFFFFF" stroke={TINTA} strokeWidth={6} />
    <g transform="translate(-160 -40)"><ellipse rx={90} ry={22} fill="#FFFFFF" stroke={TINTA} strokeWidth={4} /><path d="M -50 -6 Q -40 -70 0 -80 Q 40 -70 50 -6 Z" fill="#FFFFFF" stroke={TINTA} strokeWidth={4} /><g transform="translate(0 -84)"><Fresa /></g></g>
    <g transform="translate(150 -40)"><ellipse rx={100} ry={24} fill="#FFFFFF" stroke={TINTA} strokeWidth={4} /><rect x={-60} y={-46} width={120} height={44} rx={8} fill="#FFD23A" stroke={TINTA} strokeWidth={4} /><path d="M -50 -40 Q 0 -60 50 -40" stroke="#8A4A1A" strokeWidth={8} fill="none" />{[0, 1, 2, 3].map((i) => <circle key={i} cx={-40 + i * 26} cy={-20} r={5} fill="#E8B830" />)}</g>
  </g>
);
const Charola: React.FC = () => <g><rect x={-60} y={-30} width={120} height={36} rx={6} fill="#2E2E2E" stroke={TINTA} strokeWidth={4} /><rect x={-52} y={-24} width={60} height={24} fill="#E8A060" /><rect x={14} y={-24} width={38} height={24} fill="#3FBF7F" /></g>;
/** mesas con mantel y velas (al frente) */
const MesasVela: React.FC<{ x: number; y: number; t: number }> = ({ x, y, t }) => (
  <g transform={`translate(${x} ${y})`}>
    <rect x={-560} y={-20} width={1120} height={180} fill="#FF7AC0" stroke={TINTA} strokeWidth={6} />
    {[-400, -100, 200, 450].map((d, i) => <g key={d}><ellipse cx={d} cy={-24} rx={56} ry={15} fill="#FFFFFF" stroke={TINTA} strokeWidth={4} /><ellipse cx={d} cy={-28} rx={30} ry={8} fill={i % 2 ? "#C0502A" : "#F2C98A"} /><rect x={d + 70} y={-80} width={14} height={56} fill="#FFFFFF" stroke={TINTA} strokeWidth={3} /><ellipse cx={d + 77} cy={-90} rx={7} ry={11} fill="#FF9A2E" opacity={0.7 + 0.3 * Math.sin(t * 9 + i)} /></g>)}
  </g>
);
/** gallina que corre */
const Gallina: React.FC<{ x: number; y: number; t: number }> = ({ x, y, t }) => (
  <g transform={`translate(${x} ${y + Math.abs(Math.sin(t * 14)) * -10})`}>
    <ellipse cx={0} cy={-60} rx={60} ry={44} fill="#FFFFFF" stroke={TINTA} strokeWidth={5} />
    <circle cx={50} cy={-110} r={26} fill="#FFFFFF" stroke={TINTA} strokeWidth={5} />
    <path d="M 40 -136 q 8 -20 16 0 q 8 -20 16 0" fill="#E8413C" stroke={TINTA} strokeWidth={3} />
    <path d="M 74 -110 L 92 -104 L 74 -98 Z" fill="#FFC21A" stroke={TINTA} strokeWidth={3} />
    <circle cx={58} cy={-114} r={4} fill={TINTA} />
    {[-14, 14].map((d, i) => <line key={d} x1={d} y1={-20} x2={d + Math.sin(t * 20 + i * 3) * 16} y2={0} stroke="#FFC21A" strokeWidth={6} />)}
    <path d={`M -40 -70 Q -80 ${-110 + Math.sin(t * 30) * 20} -20 -90`} fill="#F4EFE4" stroke={TINTA} strokeWidth={4} />
  </g>
);

// ---------------- PLANOS ----------------
const tia = (t: number) => <Tianguis t={t} />;
const red = (t: number) => <Redaccion t={t} />;
const cu = (t: number) => <Cuartito t={t} />;
const par = (t: number) => <CalleParis t={t} />;
const pal = (t: number) => <CalleParis t={t} palacio />;
const fie = (t: number) => <Salon t={t} />;
const pas = (t: number) => <Pasarela t={t} />;
const jar = (t: number) => <Jardin t={t} />;
const hot = (t: number) => <HotelParis t={t} />;
const bou = (t: number) => <Boutique t={t} />;
const bod = (t: number) => <Bodega t={t} />;
const MJ = () => <MesaJeans x={900} y={950} />;
const MJP = () => <MesaJeans x={900} y={950} paris />;
const ESC = (t: number) => <EscritorioPC x={900} y={930} t={t} />;
const gente = (t: number, xs: number[], d = 0) => xs.map((x, i) => ({ q: `x${i + 3}`, look: ELEG(i + d), x, y: 940, flip: i % 2 === 1, emo: (i % 2 ? "feliz" : "orgullo") as "feliz" | "orgullo", yaw: 0.3, ...(i % 2 ? G.habla(t + i) : {}), manoD: i % 3 === 0 ? <Copa /> : undefined }));
const brinca = (t: number, f = 1) => Math.abs(Math.sin(t * 5 * f)) * 60;

export const PLANOS: Plano[] = [
  // ===== s01 GANCHO (el cuartito de noche) =====
  { a: "s01a", o: -0.3, set: patN, act: (t) => [
      ...vendados(t, [1250, 1450, 1650]),
      { q: "tu", look: YO, x: 750, y: 940, emo: "orgullo", yaw: 0.5, ...G.cintura }],
    frente: (t) => <Vendas xs={[1250, 1450, 1650]} />, fijo: [1000, 560, 1.2] },
  { a: "s01b", set: patD, act: (t) => [
      { q: "tu", look: YO, x: 1250, y: 940, flip: true, emo: "pensando", yaw: 0.3, ...G.rasca(t) }],
    frente: (t) => <Bici x={1550} y={940} t={t} />, fijo: [960, 600, 1.4] },
  { a: "s01c", set: patN, act: (t, k) => [
      ...vendados(t, [1150, 1330, 1510, 1690]),
      { q: "tu", look: YO, x: 700, y: 940, emo: k > 2 ? "sorpresa" : "feliz", yaw: 0.4, bD: { h: 150, c: 40 }, manoD: <Celu t={t} vibra /> }],
    frente: (t) => <Vendas xs={[1150, 1330, 1510, 1690]} /> },
  { a: "s01d", set: patN, act: (t) => [
      { q: "tu", look: YO, x: 850, y: 940, emo: "orgullo", yaw: 0.2, ...G.oreja, manoD: <Celu t={t} /> }], fijo: [850, 520, 1.8] },
  { a: "s01e", set: tia, act: (t) => [
      { q: "tu", look: GIO, x: 900, y: 940, emo: "orgullo", yaw: 0.4, ...G.arriba(t), manoD: <Jeans />, manoI: <Jeans col="#2F5A98" /> }],
    frente: MJ },

  // ===== s02 LAS RESEÑAS DE 200 PESOS =====
  { a: "s02a", set: cu, act: (t) => [
      { q: "tu", look: YO, x: 900, y: 870, sentado: true, emo: "preocupado", yaw: 0.3, ...G.teclea(t), rubor: 0.5 }],
    frente: (t) => <EscritorioLap x={950} y={930} t={t} /> },
  { a: "s02b", full: (t, k) => <Celular k={k} titulo="Reseñas" msgs={[{ txt: "★★★★★ ¡Los mejores tacos de mi vida!", mio: true }, { txt: "Gracias, aquí están tus $200" }, { txt: "★★★★★ El pozole me hizo llorar", mio: true }, { txt: "Otros $200 :)" }]} manga="#FF7A2E" /> },
  { a: "s02c", set: cu, act: (t) => [
      { q: "tu", look: YO, x: 900, y: 870, sentado: true, emo: "feliz", yaw: 0.3, ...G.teclea(t) },
      { q: "x1", look: COMPA(1), y: 940, ...camina(t, S("s02c") + 1, S("s02c") + 5, 1900, 1400), emo: "feliz", manoD: <Bolsa col="#FFD23A" /> }],
    frente: (t) => <EscritorioLap x={950} y={930} t={t} /> },
  { a: "s02d", set: cu, act: (t, k) => [
      { q: "tu", look: YO, x: 900, y: 940, emo: k > 2 ? "orgullo" : "pensando", yaw: 0.1, mira: [0, -4], ...G.rasca(t) }], fijo: [900, 520, 1.8] },
  { a: "s02e", set: (t) => <g><Cuartito t={t} /><Tinte col="#1A2050" op={0.3} /></g>, act: (t) => [
      { q: "tu", look: YO, x: 900, y: 940, emo: "pensando", yaw: 0, mira: [0, -5], ...G.cruz, ladeo: Math.sin(t * 1.5) * 8 }] },

  // ===== s03 LA CASITA DEL PATIO =====
  { a: "s03a", set: patD, act: (t, k) => [
      { q: "tu", look: YO, x: 750, y: 940, emo: "orgullo", yaw: 0.5, ...(k > 2 ? G.senala(t) : G.cargar), manoD: k > 2 ? undefined : <Hoja /> },
      { q: "memo", look: MEMO, x: 450, y: 940, emo: "sorpresa", yaw: 0.5, ...G.rasca(t) }] },
  { a: "s03b", set: cu, act: (t) => [
      { q: "tu", look: YO, x: 900, y: 870, sentado: true, emo: "orgullo", yaw: 0.3, ...G.teclea(t), manoI: <Celu t={t} /> }],
    frente: (t) => <EscritorioLap x={950} y={930} t={t} /> },
  { a: "s03c", set: patD, act: (t) => [
      { q: "memo", look: MEMO, x: 500, y: 940, emo: "sorpresa", yaw: 0.5, ...G.senala(t) },
      { q: "tu", look: YO, x: 850, y: 940, flip: true, emo: "orgullo", yaw: 0.4, ...G.cintura }] },
  { a: "s03d", set: patD, act: (t) => [
      { q: "tu", look: YO, x: 850, y: 940, emo: "orgullo", yaw: 0.4, ...G.arriba(t) },
      { q: "memo", look: MEMO, x: 500, y: 940, emo: "pensando", yaw: 0.5, ...G.cabeza }], fijo: [700, 520, 1.6] },

  // ===== s04 LOS PLATILLOS FALSOS =====
  { a: "s04a", set: cu, act: (t) => [
      { q: "memo", look: MEMO, x: 650, y: 940, emo: "pensando", yaw: 0.5, bD: { h: 120, c: 40 }, manoD: <Camara />, inclina: 10 },
      { q: "tu", look: YO, x: 1300, y: 940, flip: true, emo: "orgullo", yaw: 0.4, ...G.da, manoD: <Fresa /> }],
    frente: () => <MesaFalsa x={1000} y={940} /> },
  { a: "s04b", set: cu, act: (t, k) => [
      { q: "tu", look: YO, x: 1100, y: 870, sentado: true, flip: true, emo: "feliz", yaw: 0.3, ...G.cruz },
      { q: "memo", look: MEMO, x: 600, y: 940, emo: "feliz", yaw: 0.5, bD: { h: 110, c: 40 }, manoD: <Camara />, salto: Math.abs(Math.sin(k * 5)) * 4 }],
    frente: () => <g><MesaChica x={1050} y={900} w={500} /><g transform="translate(980 960)"><PieHuevo /></g></g> },
  { a: "s04c", set: cu, act: (t, k) => [
      { q: "memo", look: MEMO, x: 700, y: 940, emo: k > 2 ? "preocupado" : "feliz", yaw: 0.4, ...G.boca, mira: [3, 3] },
      { q: "tu", look: YO, x: 1300, y: 940, flip: true, emo: "enojado", yaw: 0.4, ...G.senala(t) }],
    frente: () => <MesaFalsa x={1000} y={940} /> },
  { a: "s04d", set: cu, act: (t) => [
      { q: "tu", look: YO, x: 900, y: 870, sentado: true, emo: "orgullo", yaw: 0.3, ...G.teclea(t) }],
    frente: (t) => <EscritorioLap x={950} y={930} t={t} /> },

  // ===== s05 EL LUGAR 18 MIL =====
  { a: "s05a", full: (t, k) => <Libreta k={k} filas={[["La Casita del Patio", "Lugar 18,149"], ["Restaurantes en la ciudad", "18,149"], ["Platillos de verdad", "0"]]} total="El último de todos" manga="#FF7A2E" /> },
  { a: "s05b", set: cu, act: (t) => [
      { q: "x1", look: { ...COMPA(2), pelo: "chongo" as const, colPelo: "#B9B6AE" }, x: 700, y: 870, sentado: true, emo: "feliz", yaw: 0.4, ...G.teclea(t), boca: 0.4 + 0.3 * Math.sin(t * 9) },
      { q: "x2", look: COMPA(0), x: 1100, y: 940, flip: true, emo: "feliz", yaw: 0.4, bD: { h: 120, c: 40 }, manoD: <Celu t={t} /> },
      { q: "tu", look: YO, x: 1400, y: 940, flip: true, emo: "feliz", yaw: 0.4, ...G.arriba(t) }] },
  { a: "s05c", full: (t, k) => <Libreta k={k} filas={[["Semana 3", "Lugar 10,000"], ["Una llamada", "Lugar 1,456"], ["Agosto", "Lugar 156"]]} total="¡Sigue subiendo!" manga="#FF7A2E" /> },
  { a: "s05d", set: cu, act: (t, k) => [
      { q: "memo", look: MEMO, x: 800, y: 940, emo: "feliz", yaw: 0.5, ...G.arriba(t), salto: Math.abs(Math.sin(k * 6)) * 8 },
      { q: "tu", look: YO, x: 1150, y: 940, flip: true, emo: "feliz", yaw: 0.4, ...G.pecho }] },

  // ===== s06 EL TELÉFONO =====
  { a: "s06a", set: cu, act: (t) => [
      { q: "tu", look: YO, x: 900, y: 940, emo: "sorpresa", yaw: 0.3, ...G.oreja, manoD: <Celu t={t} vibra />, sudor: 0.6, salto: Math.abs(Math.sin(t * 7)) * 3 }] },
  { a: "s06b", set: patD, act: (t, k) => [
      { q: "x1", look: { ...EXTRA(4), pelo: "gorra" as const, colGorra: "#E8413C" }, y: 940, ...camina(t, S("s06b"), S("s06b") + 3, 1900, 1300), ...G.cargar, manoD: <Caja col="#E8A060" />, emo: "neutral" },
      { q: "tu", look: YO, x: 700, y: 940, emo: k > 3 ? "feliz" : "sorpresa", yaw: 0.4 }],
    frente: () => <g>{[0, 1, 2].map((i) => <g key={i} transform={`translate(${950 + i * 130} 950)`}><Caja col={["#E8A060", "#FF7AC0", "#5FD8D0"][i]} /></g>)}</g> },
  { a: "s06c", set: cu, act: (t) => [
      { q: "tu", look: YO, x: 900, y: 940, emo: "preocupado", yaw: 0.3, ...G.oreja, manoD: <Celu t={t} />, manoI: <Pan /> }], fijo: [900, 520, 1.7] },
  { a: "s06d", set: cu, act: (t) => [
      { q: "memo", look: MEMO, x: 1150, y: 870, sentado: true, flip: true, emo: "feliz", yaw: 0.3, ...G.habla(t), manoD: <Quesa /> },
      { q: "tu", look: YO, x: 750, y: 940, emo: "pensando", yaw: 0.4, ...G.oreja, manoD: <Celu t={t} vibra /> }] },
  { a: "s06e", set: patD, act: (t, k) => [
      { q: "tu", look: YO, x: 800, y: 940, emo: k > 4 ? "feliz" : "sorpresa", yaw: 0.4, ...(k > 4 ? G.arriba(t) : { bD: { h: 150, c: 40 } }), manoD: <Celu t={t} />, salto: k > 4 ? Math.abs(Math.sin(k * 6)) * 10 : 0 },
      { q: "memo", look: MEMO, x: 1200, y: 940, flip: true, emo: k > 4 ? "feliz" : "sorpresa", yaw: 0.4, ...(k > 4 ? G.arriba(t) : G.boca) }],
    frente: (t, k) => k > 4 ? <Confeti t={t} k={k} /> : null },

  // ===== s07 LA ÚNICA NOCHE =====
  { a: "s07a", set: patN, act: (t) => [
      { q: "tu", look: YO, x: 900, y: 940, emo: "pensando", yaw: 0.5, ...G.trabaja(t), manoD: <Charola /> }],
    frente: () => <g transform="translate(1250 930)"><rect x={-120} y={-130} width={240} height={130} rx={10} fill="#FBFBF7" stroke={TINTA} strokeWidth={5} /><rect x={-100} y={-110} width={150} height={90} fill="#2E2E2E" /><rect x={70} y={-110} width={30} height={90} fill="#C9CED6" stroke={TINTA} strokeWidth={3} /></g> },
  { a: "s07b", set: patN, act: (t) => [
      { q: "tu", look: YO, x: 700, y: 940, emo: "orgullo", yaw: 0.4, ...G.da },
      ...vendados(t, [1000, 1200], true)],
    frente: () => <Vendas xs={[1000, 1200]} /> },
  { a: "s07c", set: patN, act: (t, k) => [
      ...vendados(t, [700, 1000, 1300], true).map((v) => ({ ...v, sentado: true, y: 870 })),
      { q: "memo", look: MEMO, x: 400, y: 940, emo: "sorpresa", yaw: 0.5, ...G.cabeza }],
    frente: (t, k) => <g><MesasVela x={1000} y={900} t={t} /><Vendas xs={[700, 1000, 1300]} dy={-70} /><Gallina x={mx(-100, 2000, rr(k, 1, 5))} y={1000} t={t} /></g> },
  { a: "s07d", set: patN, act: (t) => [
      { q: "x2", look: { ...ELEG(1), camisa: "#B05AE0", falda: "#B05AE0" }, x: 900, y: 870, sentado: true, emo: "feliz", yaw: 0.4, ...G.boca, manoD: <Tenedor /> },
      { q: "tu", look: YO, x: 1300, y: 940, flip: true, emo: "preocupado", yaw: 0.3, sudor: 0.6 }],
    frente: (t) => <g><MesasVela x={1000} y={900} t={t} /><Vendas xs={[900]} dy={-70} /></g> },
  { a: "s07e", set: patN, act: (t, k) => [
      { q: "x3", look: ELEG(3), y: 940, ...camina(t, S("s07e"), S("s07e") + 3, 900, 1900), emo: "enojado" },
      ...vendados(t, [600, 800], true).map((v) => ({ ...v, emo: "feliz" as const, ...G.arriba(t) })),
      { q: "tu", look: YO, x: 1100, y: 940, emo: k > 3 ? "feliz" : "sorpresa", yaw: 0.4, ...G.pecho }],
    frente: () => <Vendas xs={[600, 800]} /> },

  // ===== s08 LA PRIMERA LECCIÓN =====
  { a: "s08a", set: red, act: (t) => [
      { q: "tu", look: YO, x: 700, y: 870, sentado: true, emo: "orgullo", yaw: 0.4, ...G.teclea(t) },
      ...[0, 1].map((i) => ({ q: `x${i + 1}`, look: COMPA(i), x: 1250 + i * 300, y: 940, flip: true, emo: "sorpresa" as const, yaw: 0.3, ...G.boca }))],
    frente: ESC },
  { a: "s08b", set: red, act: (t) => [
      { q: "tu", look: YO, x: 900, y: 940, emo: "orgullo", yaw: 0.5, ...G.habla(t) }], fijo: [900, 520, 1.8] },
  { a: "s08c", set: tia, act: (t) => [
      { q: "tu", look: YO, y: 940, ...camina(t, S("s08c"), S("s08c") + 5, 200, 900), emo: "pensando", ...G.rasca(t) }],
    frente: MJ },

  // ===== s02 LA REDACCIÓN =====
  { a: "s09a", set: red, act: (t) => [
      { q: "tu", look: YO, x: 700, y: 870, sentado: true, emo: "pensando", yaw: 0.4, ...G.teclea(t), ladeo: Math.sin(t * 3) * 4 },
      { q: "x1", look: COMPA(2), y: 940, ...camina(t, S("s09a") + 1, S("s09a") + 6, 1900, 1300), emo: "neutral", manoD: <Hoja /> }],
    frente: ESC },
  { a: "s09b", set: red, act: (t) => [
      { q: "rocio", look: ROCIO, x: 1250, y: 940, flip: true, emo: "enojado", yaw: 0.3, ...G.senala(t), salto: Math.abs(Math.sin(t * 6)) * 4 },
      { q: "tu", look: YO, x: 700, y: 870, sentado: true, emo: "sorpresa", yaw: 0.4 }],
    frente: ESC },
  { a: "s09c", set: red, act: (t) => [
      { q: "tu", look: YO, x: 700, y: 940, emo: "pensando", yaw: 0.5, ...G.habla(t) },
      { q: "rocio", look: ROCIO, x: 1150, y: 940, flip: true, emo: "pensando", yaw: 0.3, ...G.cruz }] },
  { a: "s09d", set: red, act: (t, k) => [
      { q: "rocio", look: ROCIO, x: 1150, y: 940, flip: true, emo: "orgullo", yaw: 0.3, ...(k > 2 ? G.da : G.senala(t)), manoD: k > 2 ? <Sobre /> : undefined },
      { q: "tu", look: YO, x: 750, y: 940, emo: k > 2.5 ? "feliz" : "sorpresa", yaw: 0.5 }] },
  { a: "s09e", set: red, act: (t) => [
      { q: "tu", look: YO, y: 940, ...camina(t, S("s09e"), S("s09e") + 4, 900, 100), emo: "orgullo", manoD: <Sobre /> },
      { q: "rocio", look: ROCIO, x: 1300, y: 940, flip: true, emo: "pensando", yaw: 0.2, ...G.rasca(t) }] },

  // ===== s03 LAS CUENTAS DEL LUJO =====
  { a: "s10a", set: (t) => <Redaccion t={t} pizarron={0} />, act: (t) => [
      { q: "tu", look: YO, x: 900, y: 940, emo: "pensando", yaw: 0.6, ...G.trabaja(t), manoD: <Plumon /> },
      { q: "memo", look: MEMO, x: 400, y: 870, sentado: true, emo: "neutral", yaw: 0.5, ...G.boca, manoD: <Pan /> }] },
  { a: "s10b", set: (t) => <Redaccion t={t} pizarron={rr(t, S("s10b"), S("s10b") + 8)} />, act: (t) => [
      { q: "tu", look: YO, x: 900, y: 940, emo: "pensando", yaw: 0.7, ...G.senala(t), manoD: <Plumon /> }], fijo: [1250, 380, 1.5] },
  { a: "s10c", set: (t) => <Redaccion t={t} pizarron={1} />, act: (t, k) => [
      { q: "tu", look: YO, x: 900, y: 940, emo: k > 3 ? "enojado" : "sorpresa", yaw: 0.5, ...G.arriba(t) },
      { q: "memo", look: MEMO, x: 400, y: 870, sentado: true, emo: "sorpresa", yaw: 0.5, manoD: <Pan /> }] },
  { a: "s10d", set: (t) => <Redaccion t={t} pizarron={1} />, act: (t) => [
      { q: "memo", look: MEMO, x: 500, y: 870, sentado: true, emo: "feliz", yaw: 0.5, ...G.habla(t), manoD: <Pan /> },
      { q: "tu", look: YO, x: 950, y: 940, flip: true, emo: "neutral", yaw: 0.4, ...G.cruz }] },
  { a: "s10e", set: (t) => <Redaccion t={t} pizarron={1} />, act: (t) => [
      { q: "tu", look: YO, x: 900, y: 940, emo: "orgullo", yaw: 0.6, ...G.senala(t), manoD: <Plumon /> },
      { q: "memo", look: MEMO, x: 450, y: 870, sentado: true, emo: "pensando", yaw: 0.5, ...G.rasca(t) }] },

  // ===== s04 EL TIANGUIS =====
  { a: "s11a", set: tia, act: (t) => [
      { q: "tu", look: YO, y: 940, ...camina(t, S("s11a"), S("s11a") + 6, 200, 900), emo: "pensando" },
      { q: "memo", look: MEMO, y: 940, ...camina(t, S("s11a") + 0.5, S("s11a") + 6.5, 0, 650), emo: "feliz", manoD: <Camara />, ...G.cargar }] },
  { a: "s11b", set: tia, act: (t, k) => [
      { q: "tu", look: YO, x: 800, y: 940, emo: k > 2 ? "sorpresa" : "pensando", yaw: 0.3, mira: [0, 3], ...G.cargar, manoD: <Jeans /> },
      { q: "x1", look: COMPA(0), x: 1250, y: 940, flip: true, emo: "feliz", yaw: 0.4, ...G.habla(t) }],
    frente: MJ, fijo: [850, 600, 1.7] },
  { a: "s11c", set: tia, act: (t) => [
      { q: "memo", look: MEMO, x: 550, y: 940, emo: "feliz", yaw: 0.5, ...G.habla(t, 1.3), manoD: <Camara /> },
      { q: "tu", look: YO, x: 900, y: 940, emo: "pensando", yaw: 0.3, ...G.cargar, manoD: <Jeans /> }],
    frente: MJ },
  { a: "s11d", set: tia, act: (t, k) => [
      { q: "tu", look: YO, x: 900, y: 940, emo: "orgullo", yaw: 0.5, ...G.arriba(t), manoD: <Jeans />, salto: k < 0.6 ? 10 : 0 },
      { q: "memo", look: MEMO, x: 550, y: 940, emo: "sorpresa", yaw: 0.5, ...G.boca }],
    frente: MJ },
  { a: "s11e", set: tia, act: (t) => [
      { q: "tu", look: YO, x: 900, y: 940, emo: "feliz", yaw: 0.5, ...G.da, manoD: <Fajo /> },
      { q: "x1", look: COMPA(0), x: 1250, y: 940, flip: true, emo: "feliz", yaw: 0.4, ...G.trabaja(t), manoD: <Bolsa col="#FF5AB0" /> }],
    frente: MJ },

  // ===== s05 EL PERSONAJE =====
  { a: "s12a", set: cu, act: (t) => [
      { q: "tu", look: YO, x: 900, y: 870, sentado: true, emo: "pensando", yaw: 0.3, ...G.teclea(t) },
      { q: "memo", look: MEMO, x: 1350, y: 940, flip: true, emo: "feliz", yaw: 0.4, ...G.boca, manoD: <Pan /> }],
    frente: (t) => <EscritorioLap x={950} y={930} t={t} /> },
  { a: "s12b", set: cu, act: (t, k) => [
      { q: "tu", look: YO, x: 900, y: 940, emo: "orgullo", yaw: 0.4, bD: { h: 110, c: 20 }, manoD: <TarjetaD />, salto: Math.abs(Math.sin(k * 3)) * 4 }], fijo: [900, 520, 1.9] },
  { a: "s12c", set: cu, act: (t) => [
      { q: "tu", look: GIO, x: 800, y: 940, emo: "orgullo", yaw: 0.6, ...G.habla(t, 1.4), ladeo: Math.sin(t * 2) * 8 },
      { q: "memo", look: MEMO, x: 1300, y: 940, flip: true, emo: "feliz", yaw: 0.4, ...G.boca, manoD: <Camara /> }] },
  { a: "s12d", set: cu, act: (t) => [
      { q: "memo", look: MEMO, x: 1250, y: 940, flip: true, emo: "feliz", yaw: 0.4, ...G.senala(t), manoD: <Camara /> },
      { q: "tu", look: GIO, x: 800, y: 940, emo: "triste", yaw: -0.3, mira: [-4, -2], ...G.cruz }] },
  { a: "s12e", set: cu, act: (t, k) => [
      { q: "tu", look: GIO, x: 900, y: 940, emo: "neutral", yaw: -0.5, mira: [-5, -3], ...G.cintura },
      { q: "memo", look: MEMO, x: 1300, y: 940, flip: true, emo: "orgullo", yaw: 0.3, bD: { h: 90, c: 60 }, manoD: <Camara /> }], fijo: [900, 520, 1.7] },

  // ===== s06 EL VIAJE =====
  { a: "s13a", set: (t) => <Avion t={t} />, act: (t) => [
      { q: "tu", look: GIO, x: 800, y: 870, sentado: true, emo: "preocupado", yaw: 0.4, ...G.cruz, salto: Math.abs(Math.sin(t * 9)) * 3 },
      { q: "memo", look: MEMO, x: 1130, y: 870, sentado: true, flip: true, emo: "neutral", yaw: 0.4, ...G.boca, manoD: <Pan /> }],
    frente: () => <Asientos x={480} /> },
  { a: "s13b", set: hot, act: (t) => [
      { q: "memo", look: MEMO, y: 940, ...camina(t, S("s13b") + 1, S("s13b") + 3, 900, 1700), emo: "preocupado", ...G.cargar, manoD: <Caja col="#E8413C" /> },
      { q: "tu", look: GIO, x: 600, y: 870, sentado: true, emo: "feliz", yaw: 0.5, ...G.rasca(t) }] },
  { a: "s13c", set: hot, act: (t) => [
      { q: "memo", look: MEMO, x: 1150, y: 940, flip: true, emo: "preocupado", yaw: 0.3, ...G.habla(t), sudor: 0.8 },
      { q: "tu", look: GIO, x: 600, y: 870, sentado: true, emo: "pensando", yaw: 0.5 }] },
  { a: "s13d", set: hot, act: (t) => [
      { q: "tu", look: GIO, x: 700, y: 940, emo: "orgullo", yaw: 0.5, ...G.habla(t), ...G.cintura },
      { q: "memo", look: MEMO, x: 1150, y: 940, flip: true, emo: "preocupado", yaw: 0.3, ...G.rasca(t) }] },
  { a: "s13e", set: pal, act: (t, k) => [
      { q: "tu", look: GIO, y: 940, ...camina(t, S("s13e"), S("s13e") + 4, 300, 800), emo: "sorpresa" },
      { q: "memo", look: MEMO, y: 940, ...camina(t, S("s13e") + 0.4, S("s13e") + 4.4, 100, 550), emo: "sorpresa", manoD: <Camara /> }] },

  // ===== s07 LA SEMANA DE LA MODA =====
  { a: "s14a", set: (t) => <Avion t={t} />, act: (t) => [
      { q: "memo", look: MEMO, x: 1130, y: 870, sentado: true, flip: true, emo: "pensando", yaw: 0.4, bD: { h: 120, c: 50 }, manoD: <Celu t={t} /> },
      { q: "tu", look: GIO, x: 800, y: 870, sentado: true, emo: "pensando", yaw: 0.4, ...G.teclea(t), manoD: <Pluma /> }],
    frente: () => <Asientos x={480} /> },
  { a: "s14b", set: pas, act: (t) => [
      ...gente(t, [300, 560, 1360, 1620]),
      { q: "x1", look: ELEG(4), y: 940, ...camina(t, S("s14b"), S("s14b") + 5, 960, 960), emo: "orgullo", yaw: 0 }],
    frente: () => <PrimeraFila /> },
  { a: "s14c", set: (t) => <Avion t={t} />, act: (t, k) => [
      { q: "memo", look: MEMO, x: 1130, y: 870, sentado: true, flip: true, emo: "sorpresa", yaw: 0.4, ...G.senala(t), manoD: <Celu t={t} /> },
      { q: "tu", look: GIO, x: 800, y: 870, sentado: true, emo: k > 2 ? "pensando" : "sorpresa", yaw: 0.4 }],
    frente: () => <Asientos x={480} /> },
  { a: "s14d", set: (t) => <Avion t={t} />, act: (t, k) => [
      { q: "tu", look: GIO, x: 800, y: 870, sentado: true, emo: "orgullo", yaw: 0.5, ...G.habla(t), salto: k > 3 ? 6 : 0 },
      { q: "memo", look: MEMO, x: 1130, y: 870, sentado: true, flip: true, emo: "preocupado", yaw: 0.4, ...G.cabeza }],
    frente: () => <Asientos x={480} />, fijo: [900, 520, 1.6] },

  // ===== s08 DÍA 1: LA ENTRADA =====
  { a: "s15a", set: par, act: (t) => [
      { q: "x1", look: ELEG(1), y: 940, ...camina(t, S("s15a"), S("s15a") + 6, 700, 1700), emo: "orgullo" },
      { q: "x2", look: ELEG(2), y: 940, ...camina(t, S("s15a"), S("s15a") + 6, 900, 1900), emo: "neutral" },
      { q: "tu", look: GIO, y: 940, ...camina(t, S("s15a") + 0.8, S("s15a") + 6.8, 200, 1200), emo: "pensando" },
      { q: "memo", look: MEMO, y: 940, ...camina(t, S("s15a") + 1.2, S("s15a") + 7.2, 0, 1000), emo: "feliz", manoD: <Camara /> }] },
  { a: "s15b", set: par, act: (t) => [
      { q: "x1", look: VAQUERO, x: 1200, y: 940, flip: true, emo: "feliz", yaw: 0.4, ...G.senala(t) },
      { q: "tu", look: GIO, x: 750, y: 940, emo: "sorpresa", yaw: 0.5 }] },
  { a: "s15c", set: pal, act: (t, k) => [
      { q: "x1", look: SEGU, x: 1200, y: 940, flip: true, emo: "pensando", yaw: 0.4, ...G.cruz },
      { q: "tu", look: GIO, x: 800, y: 940, emo: "neutral", yaw: -0.2, mira: [-4, -2], ...(k > 2 ? G.da : {}), manoD: k > 2 ? <TarjetaD /> : undefined }] },
  { a: "s15d", set: pal, act: (t, k) => [
      { q: "x1", look: SEGU, x: 1150, y: 940, flip: true, emo: k > 2 ? "feliz" : "pensando", yaw: 0.3, ...(k > 2 ? G.da : G.boca), manoD: <TarjetaD /> },
      { q: "tu", look: GIO, x: 800, y: 940, emo: "neutral", yaw: -0.2, mira: [-4, -2], sudor: 0.6 }], fijo: [980, 520, 1.6] },
  { a: "s15e", set: pal, act: (t) => [
      { q: "memo", look: MEMO, x: 550, y: 940, emo: "sorpresa", yaw: 0.5, ...G.cabeza, manoD: <Camara /> },
      { q: "tu", look: GIO, y: 940, ...camina(t, S("s15e") + 1, S("s15e") + 4, 800, 1300), emo: "orgullo" }] },

  // ===== s09 EL MODELO =====
  { a: "s16a", set: fie, act: (t) => [
      ...gente(t, [250, 1600]),
      { q: "klaus", look: KLAUS, y: 940, ...camina(t, S("s16a") + 1, S("s16a") + 4, 1500, 1150), emo: "sorpresa" },
      { q: "tu", look: GIO, x: 750, y: 940, emo: "neutral", yaw: -0.2, mira: [-3, -2], manoD: <Copa /> }] },
  { a: "s16b", set: fie, act: (t) => [
      { q: "klaus", look: KLAUS, x: 1150, y: 940, flip: true, emo: "sorpresa", yaw: 0.3, ...G.senala(t) },
      { q: "tu", look: GIO, x: 750, y: 940, emo: "neutral", yaw: 0.4, manoD: <Copa />, sudor: 0.5 }] },
  { a: "s16c", set: fie, act: (t) => [
      { q: "tu", look: GIO, x: 750, y: 940, emo: "orgullo", yaw: 0.4, ...G.habla(t, 0.6), ladeo: 6 },
      { q: "klaus", look: KLAUS, x: 1150, y: 940, flip: true, emo: "feliz", yaw: 0.3, ...G.pecho }], fijo: [900, 520, 1.6] },
  { a: "s16d", set: fie, act: (t, k) => [
      { q: "klaus", look: KLAUS_J, y: 940, ...camina(t, S("s16d") + 1, S("s16d") + 5, 1700, 900), emo: "orgullo", ...G.cintura },
      ...gente(t, [300, 1550]).map((g) => ({ ...g, ...G.arriba(t), emo: "feliz" as const })),
      { q: "tu", look: GIO, x: 600, y: 940, emo: k > 3 ? "feliz" : "sorpresa", yaw: 0.4, ...(k > 3 ? G.arriba(t) : {}) }] },
  { a: "s16e", set: fie, act: (t) => [
      { q: "franca", look: FRANCA, y: 940, ...camina(t, S("s16e"), S("s16e") + 4, 2000, 1300), emo: "pensando", manoD: <Lupa /> },
      { q: "tu", look: GIO, x: 750, y: 940, emo: "preocupado", yaw: 0.4, sudor: 0.5 }] },

  // ===== s10 LA COMPRADORA DE MILÁN =====
  { a: "s17a", set: fie, act: (t) => [
      { q: "franca", look: FRANCA, x: 1150, y: 940, flip: true, emo: "pensando", yaw: 0.3, ...G.oreja, manoD: <Lupa />, inclina: 14 },
      { q: "tu", look: GIO, x: 800, y: 940, emo: "neutral", yaw: 0.4, sudor: 0.6 }] },
  { a: "s17b", set: fie, act: (t) => [
      { q: "franca", look: FRANCA, x: 1150, y: 940, flip: true, emo: "pensando", yaw: 0.3, ...G.habla(t, 0.7), manoI: <Lupa /> },
      { q: "tu", look: GIO, x: 800, y: 940, emo: "preocupado", yaw: 0.4, sudor: 0.9 }], fijo: [1000, 520, 1.6] },
  { a: "s17c", set: fie, act: (t) => [
      { q: "tu", look: GIO, x: 800, y: 940, emo: "preocupado", yaw: 0.4, sudor: 1, ...G.rasca(t) },
      { q: "memo", look: MEMO, x: 400, y: 940, emo: "feliz", yaw: 0, mira: [0, -5], bD: { h: 150, c: 20 }, manoD: <Camara /> }] },
  { a: "s17d", set: fie, act: (t, k) => [
      { q: "franca", look: FRANCA, x: 1150, y: 940, flip: true, emo: "orgullo", yaw: 0.3, ...G.da, manoD: <Tarjeta /> },
      { q: "tu", look: GIO, x: 800, y: 940, emo: "neutral", yaw: 0.4, ...(k > 2 ? G.da : {}), manoD: k > 2 ? <TarjetaD /> : undefined }] },
  { a: "s17e", set: fie, act: (t) => [
      { q: "tu", look: GIO, x: 900, y: 940, emo: "feliz", yaw: 0.2, ...G.pecho, manoD: <Tarjeta />, rubor: 0.6 },
      { q: "memo", look: MEMO, x: 1250, y: 940, flip: true, emo: "feliz", yaw: 0.4, ...G.arriba(t) }] },

  // ===== s11 DÍA 2: PRIMERA FILA =====
  { a: "s18a", set: hot, act: (t) => [
      { q: "tu", look: GIO, x: 700, y: 870, sentado: true, emo: "orgullo", yaw: 0.4, ...G.teclea(t) },
      { q: "memo", look: MEMO, x: 1200, y: 940, flip: true, emo: "sorpresa", yaw: 0.4, bD: { h: 120, c: 40 }, manoD: <Celu t={t} vibra /> }],
    frente: (t) => <EscritorioLap x={760} y={930} t={t} /> },
  { a: "s18b", set: pal, act: (t) => [
      { q: "x1", look: { ...ELEG(1), camisa: "#FFFFFF", falda: "#FF5AB0" }, y: 940, ...camina(t, S("s18b") + 1, S("s18b") + 6, 300, 1300), emo: "orgullo" },
      { q: "tu", look: GIO, y: 940, ...camina(t, S("s18b") + 2, S("s18b") + 7, 100, 1130), emo: "pensando" },
      ...[0, 1].map((i) => ({ q: `x${i + 6}`, look: { ...EXTRA(i + 2), pelo: "gorra" as const, colGorra: "#2E2E2E" }, x: 1550 + i * 180, y: 940, flip: true, emo: "sorpresa" as const, yaw: 0.3, bD: { h: 120, c: 40 }, manoD: <Camara /> }))] },
  { a: "s18c", set: pas, act: (t, k) => [
      { q: "x1", look: { ...ELEG(1), camisa: "#FFFFFF", falda: "#FF5AB0" }, x: 900, y: 870, sentado: true, emo: "orgullo", yaw: 0.3 },
      { q: "tu", look: GIO, x: 1160, y: 870, sentado: true, emo: k > 2 ? "orgullo" : "sorpresa", yaw: 0.3, ...G.cruz }],
    frente: () => <PrimeraFila /> },
  { a: "s18d", set: pas, act: (t, k) => [
      { q: "tu", look: GIO, y: 940, ...camina(t, S("s18d"), S("s18d") + 6, 100, 1900), emo: "orgullo", ...G.da, manoD: <TarjetaD /> }],
    frente: (t, k) => <PrimeraFila n={Math.floor(rr(k, 0, 6) * 10)} /> },

  // ===== s12 EL BRINCOLÍN =====
  { a: "s19a", set: hot, act: (t, k) => [
      { q: "tu", look: GIO, x: 800, y: 940, emo: k > 2 ? "feliz" : "pensando", yaw: 0.3, bD: { h: 150, c: 40 }, manoD: <Celu t={t} vibra={k < 2} />, salto: k > 2 && k < 2.6 ? 10 : 0 },
      { q: "memo", look: MEMO, x: 1250, y: 940, flip: true, emo: "sorpresa", yaw: 0.4, ...G.boca }] },
  { a: "s19b", set: jar, act: (t) => [
      { q: "x1", look: ELEG(2), x: 700, y: 760 - brinca(t), emo: "feliz", yaw: 0.3, ...G.arriba(t), manoD: <Copa /> },
      { q: "x2", look: ELEG(3), x: 1200, y: 760 - brinca(t + 0.5), flip: true, emo: "feliz", yaw: 0.3, ...G.arriba(t + 1) },
      { q: "tu", look: GIO, x: 300, y: 940, emo: "sorpresa", yaw: 0.4 },
      { q: "memo", look: MEMO, x: 1700, y: 940, flip: true, emo: "sorpresa", yaw: 0.3, manoD: <Camara />, bD: { h: 120, c: 40 } }] },
  { a: "s19c", set: jar, act: (t) => [
      { q: "memo", look: MEMO, x: 1250, y: 940, flip: true, emo: "feliz", yaw: 0.4, ...G.habla(t), manoD: <Copa /> },
      { q: "tu", look: GIO, x: 850, y: 940, emo: "feliz", yaw: 0.4, ...G.boca, manoD: <Copa /> }] },
  { a: "s19d", set: jar, act: (t, k) => [
      { q: "tu", look: GIO, x: 800, y: 760 - brinca(t), emo: "feliz", yaw: 0.4, ...G.arriba(t) },
      { q: "x1", look: { ...ELEG(1), camisa: "#FFFFFF", falda: "#2F6FD0", pelo: "corto", colPelo: "#F2D16A" }, x: 1150, y: 760 - brinca(t + 0.3), flip: true, emo: k > 3 ? "sorpresa" : "feliz", yaw: 0.3, ...(k > 3 ? G.senala(t) : G.arriba(t)), boca: k > 4 ? 0.6 : 0 }] },
  { a: "s19e", set: jar, act: (t) => [
      ...gente(t, [300, 600, 1350, 1650]).map((g) => ({ ...g, ...G.arriba(t), emo: "feliz" as const })),
      { q: "tu", look: GIO, x: 960, y: 760 - brinca(t, 0.6), emo: "orgullo", yaw: 0, ...G.arriba(t) }],
    frente: (t, k) => <Confeti t={t} k={k} /> },

  // ===== s13 LA INFLUENCER =====
  { a: "s20a", set: jar, act: (t) => [
      { q: "bianca", look: BIANCA, y: 940, ...camina(t, S("s20a"), S("s20a") + 2.5, 1700, 1150), emo: "feliz", manoD: <Celu t={t} />, bD: { h: 150, c: 30 } },
      { q: "tu", look: GIO, x: 750, y: 940, emo: "sorpresa", yaw: 0.4, ...G.da, manoD: <Jeans /> }] },
  { a: "s20b", set: jar, act: (t) => [
      { q: "bianca", look: BIANCA, x: 1150, y: 940, flip: true, emo: "feliz", yaw: 0.3, ...G.habla(t), manoI: <Jeans />, ladeo: Math.sin(t * 3) * 6 },
      { q: "tu", look: GIO, x: 750, y: 940, emo: "orgullo", yaw: 0.4, ...G.cruz }] },
  { a: "s20c", full: (t, k) => <Celular k={k} titulo="Bianca" msgs={[{ txt: "Lo nuevo de Italia. Giorgio Vellutini" }, { txt: "40,000 me gusta" }, { txt: "¿Dónde los compro?" }, { txt: "¡Los necesito!" }, { txt: "¿Hacen envíos?" }]} manga="#FFD23A" /> },
  { a: "s20d", set: jar, act: (t) => [
      { q: "tu", look: GIO, x: 900, y: 940, emo: "preocupado", yaw: 0.1, mira: [0, 3], bD: { h: 150, c: 40 }, manoD: <Celu t={t} vibra />, sudor: 0.8 },
      { q: "memo", look: MEMO, x: 1300, y: 940, flip: true, emo: "feliz", yaw: 0.4, ...G.boca }], fijo: [900, 500, 1.9] },

  // ===== s14 DÍA 3: LAS CUENTAS =====
  { a: "s21a", set: hot, act: (t) => [
      { q: "tu", look: GIO, x: 700, y: 870, sentado: true, emo: "sorpresa", yaw: 0.3, ...G.cargar, manoD: <Hoja />, manoI: <Hoja /> },
      { q: "memo", look: MEMO, x: 1200, y: 940, flip: true, emo: "feliz", yaw: 0.4, ...G.saludo(t) }] },
  { a: "s21b", full: (t, k) => <Libreta k={k} filas={[["Boleto de avión", "$14,000"], ["Hotel 3 noches", "$3,300"], ["Jeans y tarjetas", "$1,100"], ["Comida y metro", "$5,400"]]} total="Quedan $1,200" manga="#3FBF7F" /> },
  { a: "s21c", set: hot, act: (t) => [
      { q: "tu", look: GIO, x: 800, y: 870, sentado: true, emo: "pensando", yaw: 0.2, mira: [0, 4], ...G.cargar, manoD: <Jeans /> }],
    fijo: [800, 520, 1.8] },
  { a: "s21d", set: hot, act: (t) => [
      { q: "tu", look: GIO, y: 940, ...camina(t, S("s21d"), S("s21d") + 3, 700, 1300), emo: "preocupado" },
      { q: "memo", look: MEMO, x: 500, y: 940, emo: "preocupado", yaw: 0.5, ...G.rasca(t) }] },

  // ===== s15 EL VESTIDO =====
  { a: "s22a", set: bou, act: (t) => [
      { q: "x1", look: VENDE, x: 1250, y: 940, flip: true, emo: "orgullo", yaw: 0.3, ...G.cintura },
      { q: "tu", look: GIO, y: 940, ...camina(t, S("s22a"), S("s22a") + 3, 200, 800), emo: "sorpresa" }] },
  { a: "s22b", set: bou, act: (t, k) => [
      { q: "x1", look: VENDE, x: 1200, y: 940, flip: true, emo: "feliz", yaw: 0.3, ...G.da },
      { q: "tu", look: GIO, x: 800, y: 940, emo: k > 3 ? "sorpresa" : "neutral", yaw: 0.4, ...G.habla(t, 0.6) }] },
  { a: "s22c", set: bou, act: (t) => [
      { q: "tu", look: GIO_V, x: 960, y: 940, emo: "pensando", yaw: 0.6, ...G.cintura, ladeo: Math.sin(t * 2) * 6 }], fijo: [960, 600, 1.4] },
  { a: "s22d", set: bou, act: (t, k) => [
      { q: "x1", look: VENDE, x: 1300, y: 940, flip: true, emo: "feliz", yaw: 0.3, ...G.arriba(t), salto: Math.abs(Math.sin(k * 5)) * 5 },
      { q: "tu", look: GIO_V, x: 850, y: 940, emo: "orgullo", yaw: 0.4, ...G.cintura }] },
  { a: "s22e", set: bou, act: (t) => [
      { q: "memo", look: MEMO, x: 450, y: 940, emo: "sorpresa", yaw: 0.5, ...G.boca, manoD: <Camara /> },
      { q: "tu", look: GIO_V, x: 850, y: 940, emo: "feliz", yaw: 0.4, ...G.saludo(t) }] },

  // ===== s16 LA OFERTA =====
  { a: "s23a", set: hot, act: (t, k) => [
      { q: "tu", look: GIO, x: 750, y: 870, sentado: true, emo: k > 1.5 ? "sorpresa" : "neutral", yaw: 0.3, bD: { h: 150, c: 40 }, manoD: <Celu t={t} vibra={k < 1.5} /> },
      { q: "memo", look: MEMO, x: 1200, y: 940, flip: true, emo: "pensando", yaw: 0.4, ...G.boca, manoD: <Pan /> }] },
  { a: "s23b", full: (t, k) => <Llamada k={k} quien="Sra. Franca (Milán)" noche /> },
  { a: "s23c", set: hot, act: (t, k) => [
      { q: "memo", look: MEMO, x: 1150, y: 940, flip: true, emo: k > 3 ? "sorpresa" : "pensando", yaw: 0.3, ...G.teclea(t), manoD: <Celu t={t} />, salto: k > 3 && k < 3.5 ? 12 : 0 },
      { q: "tu", look: GIO, x: 750, y: 870, sentado: true, emo: "sorpresa", yaw: 0.4 }] },
  { a: "s23d", set: hot, act: (t) => [
      { q: "memo", look: MEMO, x: 1100, y: 940, flip: true, emo: "feliz", yaw: 0.3, ...G.habla(t, 1.3), ladeo: -6 },
      { q: "tu", look: GIO, x: 750, y: 870, sentado: true, emo: "pensando", yaw: 0.4, ...G.rasca(t) }] },
  { a: "s23e", set: (t) => <g><HotelParis t={t} /><Tinte col="#1A2050" op={0.3} /></g>, act: (t) => [
      { q: "tu", look: GIO, x: 960, y: 870, sentado: true, emo: "pensando", yaw: 0, mira: [0, 4], bD: { h: 40, c: 110 } }], fijo: [960, 520, 2.0] },

  // ===== s17 LA VERDAD =====
  { a: "s24a", set: hot, act: (t) => [
      { q: "tu", look: GIO, x: 900, y: 940, emo: "orgullo", yaw: 0.3, ...G.oreja, manoD: <Celu t={t} /> },
      { q: "memo", look: MEMO, x: 1300, y: 940, flip: true, emo: "sorpresa", yaw: 0.4, ...G.cabeza }] },
  { a: "s24b", set: hot, act: (t, k) => [
      { q: "tu", look: GIO, x: 900, y: 940, emo: k > 3 ? "feliz" : "preocupado", yaw: 0.3, ...G.oreja, manoD: <Celu t={t} />, sudor: k < 3 ? 0.8 : 0 }], fijo: [900, 520, 1.8] },
  { a: "s24c", set: red, act: (t) => [
      { q: "tu", look: YO, x: 700, y: 870, sentado: true, emo: "orgullo", yaw: 0.4, ...G.teclea(t) },
      { q: "rocio", look: ROCIO, x: 1250, y: 940, flip: true, emo: "sorpresa", yaw: 0.3, bD: { h: 90, c: 40 }, manoD: <Hoja /> }],
    frente: ESC },
  { a: "s24d", set: red, act: (t, k) => [
      { q: "rocio", look: ROCIO, x: 1150, y: 940, flip: true, emo: "feliz", yaw: 0.3, ...G.arriba(t), manoD: <Hoja />, salto: Math.abs(Math.sin(k * 5)) * 5 },
      { q: "tu", look: YO, x: 750, y: 940, emo: "feliz", yaw: 0.5, ...G.pecho }] },
  { a: "s24e", set: red, act: (t) => [
      ...[0, 1, 2].map((i) => ({ q: `x${i + 1}`, look: COMPA(i), x: 400 + i * 550, y: 870, sentado: true, flip: i === 2, emo: (["sorpresa", "feliz", "enojado"] as const)[i], yaw: 0.3, ...G.teclea(t + i) })),
      { q: "tu", look: YO, y: 940, ...camina(t, S("s24e"), S("s24e") + 5, 200, 1700), emo: "orgullo" }] },

  // ===== s18 ¿POR QUÉ FUNCIONÓ? =====
  { a: "s25a", set: red, act: (t) => [
      ...[0, 1].map((i) => ({ q: `x${i + 1}`, look: COMPA(i), x: 1250 + i * 300, y: 870, sentado: true, flip: true, emo: "pensando" as const, yaw: 0.3, ...G.rasca(t + i) })),
      { q: "rocio", look: ROCIO, x: 500, y: 870, sentado: true, emo: "pensando", yaw: 0.4, ...G.cruz },
      { q: "tu", look: YO, x: 900, y: 940, emo: "neutral", yaw: 0.5, bD: { h: 60, c: 40 } }] },
  { a: "s25b", set: (t) => <Redaccion t={t} />, act: (t) => [
      { q: "tu", look: YO, x: 900, y: 940, emo: "orgullo", yaw: 0.6, ...G.senala(t), manoD: <Plumon /> },
      { q: "x1", look: COMPA(0), x: 1450, y: 870, sentado: true, flip: true, emo: "sorpresa", yaw: 0.3 }] },
  { a: "s25c", set: red, act: (t, k) => [
      { q: "tu", look: YO, x: 900, y: 940, emo: "feliz", yaw: 0.5, ...(k > 3 ? G.arriba(t) : G.habla(t)) },
      { q: "x1", look: COMPA(0), x: 1450, y: 870, sentado: true, flip: true, emo: "feliz", yaw: 0.3, ...G.boca }] },
  { a: "s25d", set: red, act: (t) => [
      { q: "tu", look: YO, x: 900, y: 940, emo: "pensando", yaw: 0.5, ...G.oreja },
      { q: "rocio", look: ROCIO, x: 500, y: 870, sentado: true, emo: "sorpresa", yaw: 0.4, ...G.pecho }], fijo: [800, 520, 1.6] },
  { a: "s25e", set: red, act: (t) => [
      { q: "rocio", look: ROCIO, x: 500, y: 940, emo: "feliz", yaw: 0.5, ...G.arriba(t) },
      ...[0, 1].map((i) => ({ q: `x${i + 1}`, look: COMPA(i), x: 1250 + i * 300, y: 940, flip: true, emo: "feliz" as const, yaw: 0.3, ...G.arriba(t + i) })),
      { q: "tu", look: YO, x: 900, y: 940, emo: "orgullo", yaw: 0.5, ...G.pecho, rubor: 0.5 }] },

  // ===== s19 EL NOMBRE =====
  { a: "s26a", set: (t) => <Redaccion t={t} noche />, act: (t) => [
      { q: "tu", look: YO, x: 750, y: 870, sentado: true, emo: "pensando", yaw: 0.4, ...G.teclea(t) }],
    frente: (t) => <EscritorioPC x={850} y={930} t={t} /> },
  { a: "s26b", set: (t) => <Redaccion t={t} noche />, act: (t, k) => [
      { q: "tu", look: YO, x: 750, y: 870, sentado: true, emo: k > 2 ? "sorpresa" : "pensando", yaw: 0.4, salto: k > 2 && k < 2.5 ? 12 : 0, ...G.cabeza }],
    frente: (t) => <EscritorioPC x={850} y={930} t={t} />, fijo: [800, 520, 1.8] },
  { a: "s26c", full: (t, k) => <Libreta k={k} filas={[["Giorgio Vellutini", "Registrado 1996"], ["Dueño", "Bodega de mezclilla"], ["Dirección", "La Lagunilla"]]} total="¡A 20 minutos de tu casa!" manga="#FF7A2E" /> },
  { a: "s26d", set: (t) => <Redaccion t={t} noche />, act: (t) => [
      { q: "tu", look: YO, x: 900, y: 940, emo: "preocupado", yaw: 0.5, ...G.cabeza, sudor: 0.8 }] },

  // ===== s20 DON ABEL =====
  { a: "s27a", set: bod, act: (t) => [
      { q: "tu", look: YO, y: 940, ...camina(t, S("s27a"), S("s27a") + 4, 200, 750), emo: "preocupado" },
      { q: "abel", look: ABEL, x: 1250, y: 940, flip: true, emo: "neutral", yaw: 0.3, ...G.trabaja(t), manoD: <Metro /> }] },
  { a: "s27b", set: bod, act: (t) => [
      { q: "abel", look: ABEL, x: 1200, y: 940, flip: true, emo: "orgullo", yaw: 0.3, ...G.pecho },
      { q: "tu", look: YO, x: 750, y: 940, emo: "sorpresa", yaw: 0.4 }] },
  { a: "s27c", set: bod, act: (t) => [
      { q: "abel", look: ABEL, x: 1200, y: 940, flip: true, emo: "feliz", yaw: 0.3, ...G.habla(t), manoI: <Jeans /> },
      { q: "tu", look: YO, x: 750, y: 940, emo: "sorpresa", yaw: 0.4, ...G.rasca(t) }] },
  { a: "s27d", set: bod, act: (t, k) => [
      { q: "abel", look: ABEL, x: 1250, y: k > 2 ? 870 : 940, sentado: k > 2, flip: true, emo: "feliz", yaw: 0.3, ...G.arriba(t), salto: Math.abs(Math.sin(k * 6)) * 4 },
      { q: "tu", look: YO, x: 750, y: 940, emo: "feliz", yaw: 0.4, ...G.habla(t, 1.4) }] },

  // ===== s21 LA LECCIÓN =====
  { a: "s28a", set: bod, act: (t) => [
      { q: "abel", look: ABEL, x: 1150, y: 940, flip: true, emo: "orgullo", yaw: 0.3, ...G.senala(t) },
      { q: "tu", look: YO, x: 750, y: 940, emo: "pensando", yaw: 0.4 }] },
  { a: "s28b", set: bod, act: (t) => [
      { q: "abel", look: ABEL, x: 1100, y: 940, flip: true, emo: "orgullo", yaw: 0.3, ...G.trabaja(t), manoD: <Jeans /> },
      { q: "tu", look: YO, x: 750, y: 940, emo: "feliz", yaw: 0.4, ...G.boca }], fijo: [950, 560, 1.6] },
  { a: "s28c", set: bod, act: (t, k) => [
      { q: "tu", look: YO, x: 750, y: 940, emo: "feliz", yaw: 0.4, ...G.da, manoD: <TarjetaD /> },
      { q: "abel", look: ABEL, x: 1100, y: 940, flip: true, emo: k > 2 ? "feliz" : "sorpresa", yaw: 0.3, ...(k > 2 ? G.pecho : G.da), manoD: <TarjetaD />, lagrima: rr(k, 3, 5) * 0.4 }] },

  // ===== s22 EL FINAL =====
  { a: "s29a", set: tia, act: (t) => [
      ...[0, 1, 2, 3].map((i) => ({ q: `x${i + 1}`, look: COMPA(i), x: 1150 + i * 170, y: 940, flip: true, emo: (i % 2 ? "feliz" : "neutral") as "feliz" | "neutral", yaw: 0.3, ladeo: Math.sin(t * 2 + i) * 4 })),
      { q: "tu", look: YO, y: 940, ...camina(t, S("s29a"), S("s29a") + 4, 200, 700), emo: "sorpresa" }] },
  { a: "s29b", set: (t) => <Tianguis t={t} letrero />, act: (t) => [
      { q: "abel", look: ABEL, x: 900, y: 940, emo: "feliz", yaw: 0.5, ...G.da, manoD: <Jeans /> },
      { q: "x1", look: BIANCA, x: 1300, y: 940, flip: true, emo: "feliz", yaw: 0.3, ...G.arriba(t), manoD: <Fajo /> }],
    frente: MJP },
  { a: "s29c", set: (t) => <Tianguis t={t} letrero />, act: (t) => [
      { q: "abel", look: ABEL, x: 900, y: 940, emo: "orgullo", yaw: 0.5, ...G.habla(t), ...G.cintura },
      { q: "tu", look: YO, x: 500, y: 940, emo: "feliz", yaw: 0.5, ...G.boca }],
    frente: MJP },
  { a: "s29d", set: (t) => <Tianguis t={t} letrero />, act: (t) => [
      { q: "tu", look: YO, x: 900, y: 940, emo: "orgullo", yaw: 0.4, ...G.cargar, manoD: <Jeans /> },
      { q: "memo", look: MEMO, x: 1300, y: 940, flip: true, emo: "feliz", yaw: 0.4, bD: { h: 120, c: 40 }, manoD: <Camara /> }],
    frente: (t) => <Rayos t={t} cx={960} cy={300} col="#FFFFFF" op={0.12} /> },
  { a: "s29e", set: (t) => <Tianguis t={t} letrero />, act: (t) => [
      { q: "abel", look: ABEL, x: 600, y: 940, emo: "feliz", yaw: 0.5, ...G.saludo(t) },
      { q: "tu", look: YO, x: 950, y: 940, emo: "feliz", yaw: 0.5, ...G.saludo(t + 1), manoI: <Jeans /> },
      { q: "memo", look: MEMO, x: 1300, y: 940, flip: true, emo: "feliz", yaw: 0.4, ...G.arriba(t) }],
    frente: (t, k) => <Confeti t={t} k={k} /> },
];

export const AMBIENTE: Record<string, Ambiente> = {s01:"exterior", s02:"interior", s03:"exterior", s04:"interior", s05:"interior", s06:"interior", s07:"exterior", s08:"interior", s09:"interior", s10:"interior", s11:"exterior", s12:"interior", s13:"interior", s14:"interior", s15:"exterior", s16:"interior", s17:"interior", s18:"interior", s19:"exterior", s20:"exterior", s21:"interior", s22:"interior", s23:"interior", s24:"interior", s25:"interior", s26:"interior", s27:"interior", s28:"interior", s29:"exterior"};

const s = (id: string) => S(id);
export const SONIDOS: { s: Sfx; t: number; v?: number }[] = [
  { s: "impacto", t: 0.1, v: 0.6 }, { s: "latido", t: s("s01a") + 1.5 }, { s: "boing", t: s("s01b") + 2, v: 0.4 }, { s: "vibracion", t: s("s01c") + 0.5 }, { s: "vibracion", t: s("s01c") + 3 }, { s: "notificacion", t: s("s01c") + 5 }, { s: "ding", t: s("s01d") + 2 }, { s: "whoosh", t: s("s01e") + 0.2 }, { s: "logro", t: s("s01e") + 6, v: 0.5 },
  { s: "click", t: s("s02a") + 0.5 }, { s: "click", t: s("s02a") + 1 }, { s: "notificacion", t: s("s02b") + 0.6 }, { s: "notificacion", t: s("s02b") + 2 }, { s: "pop", t: s("s02c") + 2 }, { s: "pasos", t: s("s02c") + 1 }, { s: "ding", t: s("s02d") + 2.5 }, { s: "latido", t: s("s02e") + 1 },
  { s: "golpe", t: s("s03a") + 1, v: 0.4 }, { s: "pop", t: s("s03a") + 3 }, { s: "click", t: s("s03b") + 1 }, { s: "click", t: s("s03b") + 3 }, { s: "boing", t: s("s03c") + 1.5, v: 0.4 }, { s: "ding", t: s("s03d") + 1 },
  { s: "click", t: s("s04a") + 1 }, { s: "click", t: s("s04a") + 4 }, { s: "click", t: s("s04b") + 2 }, { s: "boing", t: s("s04b") + 4, v: 0.4 }, { s: "pop", t: s("s04c") + 2 }, { s: "click", t: s("s04d") + 1 },
  { s: "notificacion", t: s("s05a") + 1 }, { s: "click", t: s("s05b") + 1 }, { s: "click", t: s("s05b") + 1.4 }, { s: "pop", t: s("s05b") + 5 }, { s: "ding", t: s("s05c") + 1 }, { s: "ding", t: s("s05c") + 3 }, { s: "logro", t: s("s05d") + 1, v: 0.5 },
  { s: "vibracion", t: s("s06a") + 0.3 }, { s: "vibracion", t: s("s06a") + 3 }, { s: "pasos", t: s("s06b") + 0.3 }, { s: "golpe", t: s("s06b") + 3.2, v: 0.4 }, { s: "vibracion", t: s("s06c") + 1 }, { s: "pop", t: s("s06d") + 2 }, { s: "campana", t: s("s06e") + 4, v: 0.5 }, { s: "logro", t: s("s06e") + 4.5, v: 0.7 },
  { s: "bip", t: s("s07a") + 2 }, { s: "ding", t: s("s07a") + 5 }, { s: "pasos", t: s("s07b") + 0.5 }, { s: "boing", t: s("s07c") + 2, v: 0.5 }, { s: "boing", t: s("s07c") + 3, v: 0.5 }, { s: "golpe", t: s("s07c") + 4, v: 0.4 }, { s: "clink", t: s("s07d") + 1 }, { s: "pasos", t: s("s07e") + 0.3 }, { s: "golpe_puerta", t: s("s07e") + 2.5 }, { s: "logro", t: s("s07e") + 4, v: 0.5 },
  { s: "click", t: s("s08a") + 0.5 }, { s: "ding", t: s("s08b") + 2 }, { s: "pasos", t: s("s08c") + 0.3 }, { s: "whoosh", t: s("s08c") + 4 },
  { s: "click", t: s("s09a") + 1 }, { s: "click", t: s("s09a") + 1.3 }, { s: "pasos", t: s("s09a") + 2 }, { s: "golpe", t: s("s09b") + 0.5, v: 0.5 }, { s: "ding", t: s("s09c") + 3 }, { s: "cajon", t: s("s09d") + 2.5 }, { s: "pasos", t: s("s09e") + 0.3 }, { s: "golpe_puerta", t: s("s09e") + 4 },
  { s: "click", t: s("s10a") + 0.5 }, { s: "pop", t: s("s10b") + 1 }, { s: "pop", t: s("s10b") + 3 }, { s: "pop", t: s("s10b") + 5 }, { s: "impacto", t: s("s10c") + 3, v: 0.5 }, { s: "boing", t: s("s10d") + 2, v: 0.4 }, { s: "ding", t: s("s10e") + 4 },
  { s: "pasos", t: s("s11a") + 0.3 }, { s: "bocina", t: s("s11a") + 4, v: 0.3 }, { s: "ding", t: s("s11b") + 2 }, { s: "boing", t: s("s11c") + 2, v: 0.4 }, { s: "logro", t: s("s11d") + 0.5, v: 0.5 }, { s: "clink", t: s("s11e") + 1 }, { s: "servir", t: s("s11e") + 3 },
  { s: "click", t: s("s12a") + 0.5 }, { s: "click", t: s("s12a") + 2 }, { s: "pop", t: s("s12b") + 1 }, { s: "boing", t: s("s12c") + 3, v: 0.5 }, { s: "click", t: s("s12d") + 1 }, { s: "ding", t: s("s12e") + 2 },
  { s: "motor", t: s("s13a"), v: 0.5 }, { s: "bip", t: s("s13a") + 3 }, { s: "puerta_abre", t: s("s13b") + 0.5 }, { s: "golpe", t: s("s13b") + 3, v: 0.4 }, { s: "latido", t: s("s13c") + 1 }, { s: "pasos", t: s("s13e") + 0.3 }, { s: "campana", t: s("s13e") + 3, v: 0.4 },
  { s: "click", t: s("s14a") + 1 }, { s: "pasos", t: s("s14b") + 0.5 }, { s: "click", t: s("s14b") + 2 }, { s: "click", t: s("s14b") + 4 }, { s: "pop", t: s("s14c") + 1 }, { s: "ding", t: s("s14d") + 3 },
  { s: "pasos", t: s("s15a") + 0.8 }, { s: "bocina", t: s("s15a") + 4, v: 0.3 }, { s: "boing", t: s("s15b") + 1, v: 0.4 }, { s: "latido", t: s("s15c") + 1 }, { s: "latido", t: s("s15c") + 2.5 }, { s: "click", t: s("s15d") + 2.5 }, { s: "logro", t: s("s15d") + 3, v: 0.5 }, { s: "pasos", t: s("s15e") + 1 },
  { s: "clink", t: s("s16a") + 0.5 }, { s: "pasos", t: s("s16a") + 1 }, { s: "ding", t: s("s16b") + 2 }, { s: "pop", t: s("s16c") + 2 }, { s: "whoosh", t: s("s16d") + 1 }, { s: "logro", t: s("s16d") + 4, v: 0.5 }, { s: "pasos", t: s("s16e") + 0.3 }, { s: "latido", t: s("s16e") + 3 },
  { s: "click", t: s("s17a") + 1 }, { s: "latido", t: s("s17b") + 1 }, { s: "latido", t: s("s17b") + 3 }, { s: "boing", t: s("s17c") + 2, v: 0.4 }, { s: "pop", t: s("s17d") + 1 }, { s: "logro", t: s("s17e") + 1, v: 0.5 },
  { s: "click", t: s("s18a") + 0.5 }, { s: "notificacion", t: s("s18a") + 2 }, { s: "notificacion", t: s("s18a") + 3 }, { s: "pasos", t: s("s18b") + 1 }, { s: "click", t: s("s18b") + 3 }, { s: "click", t: s("s18b") + 3.4 }, { s: "latido", t: s("s18c") + 1 }, { s: "pop", t: s("s18d") + 1 }, { s: "pop", t: s("s18d") + 2.5 }, { s: "pop", t: s("s18d") + 4 },
  { s: "notificacion", t: s("s19a") + 0.5 }, { s: "boing", t: s("s19b") + 2 }, { s: "boing", t: s("s19b") + 3 }, { s: "clink", t: s("s19c") + 1 }, { s: "boing", t: s("s19d") + 0.5 }, { s: "boing", t: s("s19d") + 2 }, { s: "campana", t: s("s19d") + 4, v: 0.5 }, { s: "logro", t: s("s19e") + 0.5, v: 0.6 },
  { s: "pasos", t: s("s20a") + 0.3 }, { s: "click", t: s("s20b") + 2 }, { s: "notificacion", t: s("s20c") + 0.6 }, { s: "notificacion", t: s("s20c") + 1.4 }, { s: "notificacion", t: s("s20c") + 2.2 }, { s: "vibracion", t: s("s20d") + 0.5 }, { s: "latido", t: s("s20d") + 3 },
  { s: "pop", t: s("s21a") + 0.5 }, { s: "click", t: s("s21b") + 1 }, { s: "ding", t: s("s21b") + 4 }, { s: "latido", t: s("s21c") + 2 }, { s: "pasos", t: s("s21d") + 0.3 },
  { s: "campana", t: s("s22a") + 0.3, v: 0.5 }, { s: "pasos", t: s("s22a") + 0.5 }, { s: "whoosh", t: s("s22b") + 3 }, { s: "boing", t: s("s22c") + 2, v: 0.4 }, { s: "logro", t: s("s22d") + 1, v: 0.5 }, { s: "click", t: s("s22e") + 1 },
  { s: "vibracion", t: s("s23a") + 0.3 }, { s: "bip", t: s("s23b") + 0.3 }, { s: "click", t: s("s23c") + 1 }, { s: "click", t: s("s23c") + 1.6 }, { s: "impacto", t: s("s23c") + 3, v: 0.6 }, { s: "latido", t: s("s23d") + 2 }, { s: "latido", t: s("s23e") + 1 }, { s: "latido", t: s("s23e") + 3 },
  { s: "latido", t: s("s24a") + 1 }, { s: "bip", t: s("s24b") + 5 }, { s: "click", t: s("s24c") + 1 }, { s: "logro", t: s("s24d") + 1, v: 0.6 }, { s: "notificacion", t: s("s24e") + 1 }, { s: "notificacion", t: s("s24e") + 2 }, { s: "notificacion", t: s("s24e") + 3 },
  { s: "pasos", t: s("s25a") + 0.5 }, { s: "pop", t: s("s25b") + 1 }, { s: "boing", t: s("s25c") + 3, v: 0.4 }, { s: "ding", t: s("s25d") + 2 }, { s: "logro", t: s("s25e") + 1, v: 0.5 },
  { s: "click", t: s("s26a") + 1 }, { s: "click", t: s("s26a") + 2 }, { s: "impacto", t: s("s26b") + 2, v: 0.6 }, { s: "latido", t: s("s26b") + 3 }, { s: "ding", t: s("s26c") + 1.5 }, { s: "latido", t: s("s26d") + 1 },
  { s: "puerta_abre", t: s("s27a") }, { s: "pasos", t: s("s27a") + 0.3 }, { s: "click", t: s("s27a") + 3 }, { s: "pop", t: s("s27b") + 2 }, { s: "ding", t: s("s27c") + 3 }, { s: "boing", t: s("s27d") + 2.5, v: 0.5 },
  { s: "pop", t: s("s28a") + 2 }, { s: "click", t: s("s28b") + 1 }, { s: "click", t: s("s28b") + 1.5 }, { s: "cajon", t: s("s28c") + 3 }, { s: "logro", t: s("s28c") + 4, v: 0.5 },
  { s: "pasos", t: s("s29a") + 0.3 }, { s: "campana", t: s("s29b") + 0.5, v: 0.5 }, { s: "clink", t: s("s29b") + 2 }, { s: "boing", t: s("s29c") + 3, v: 0.4 }, { s: "logro", t: s("s29d") + 2, v: 0.6 }, { s: "campana", t: s("s29e") + 1, v: 0.5 },
];

export const MUSICA: Musica[] = [
  { desde: 0, hasta: S("s12"), animo: "alegre" },
  { desde: S("s12"), hasta: S("s15c"), animo: "alegre" },
  { desde: S("s15c"), hasta: S("s15e"), animo: "tension" },
  { desde: S("s15e"), hasta: S("s17a"), animo: "alegre" },
  { desde: S("s17a"), hasta: S("s17e"), animo: "tension" },
  { desde: S("s17e"), hasta: S("s21c"), animo: "alegre" },
  { desde: S("s21c"), hasta: S("s24b") + 4, animo: "tension" },
  { desde: S("s24b") + 4, hasta: S("s26b"), animo: "alegre" },
  { desde: S("s26b"), hasta: S("s27b"), animo: "tension" },
  { desde: S("s27b"), hasta: S("s29e") + 60, animo: "alegre" },
];
