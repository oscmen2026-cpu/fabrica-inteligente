// Video de muestra (19 s): un piso de la torre. Gancho, pregunta, cuenta, Chuy elige,
// los caminos equivocados muestran el desastre, sube por la escalera y el agua lo persigue.
import React, { useEffect, useState } from "react";
import { AbsoluteFill, Audio, Sequence, continueRender, delayRender, staticFile, useCurrentFrame } from "remotion";
import { Tono, TonoProps } from "./kit/tono";
import { aspectoPara } from "./kit/aspecto";
import { C, FONT_BIG, k, io, outC, lerp, pop } from "./kit/util";
import { X0, X1, W, Cuarto, Antorcha, Cristal, Piranha, ola } from "./Muestra";
import DUR from "./voz-muestra.json";

const INK = C.ink;
const FPS = 30;

const txt = (size: number, color = "#FFFFFF", trazo = 8): React.CSSProperties => ({
  fontFamily: FONT_BIG, fontSize: size, color, WebkitTextStroke: `${trazo}px ${INK}`, paintOrder: "stroke fill", lineHeight: 1.02, textAlign: "center",
});

// cuartos de abajo hacia arriba (R5 aparece cuando la cámara sube)
const R1 = { y: 1180, h: 420 }, R2 = { y: 880, h: 250 }, R3 = { y: 580, h: 250 }, R4 = { y: 270, h: 260 }, R5 = { y: -30, h: 250 };
const PISO1 = R1.y + R1.h - 28, PISO2 = R2.y + R2.h - 28;

// ---- los tiempos salen de lo que dura cada voz ----
const d = (id: string) => (DUR as Record<string, number>)[id] ?? 2;
const V: Record<string, { s: number; e: number }> = {};
const pon = (id: string, s0: number) => { V[id] = { s: s0, e: s0 + d(id) }; return V[id].e; };
const CHUY_HABLA = ["L02", "L06", "L07", "L09"];
const T = (() => {
  let c = pon("L01", 0.2);
  c = pon("L02", c + 0.05);
  const abre = c + 0.1;
  c = pon("L03", abre);
  const pregunta = c - 0.6;
  c = pon("L04", c + 0.15);
  c = pon("L05", c + 0.1);
  const opA = V.L05.s + 0.05, opB = V.L05.s + d("L05") * 0.36, opC = V.L05.s + d("L05") * 0.72;
  const cuenta = c + 0.3;
  pon("L06", cuenta + 1.0);
  const elige = cuenta + 5;
  c = pon("L07", elige);
  const revela = elige + 0.4;
  c = pon("L08", c + 0.05);
  const desastre = c + 0.1;
  c = pon("L09", desastre + 0.9);
  const camina = c + 0.05;
  pon("L10", camina + 0.2);
  const sube = camina + 1.0;
  const arriba = sube + 2.4;
  const pan = arriba;
  const logro = Math.max(arriba + 0.4, V.L10.e + 0.15);
  c = pon("L11", logro);
  const sigue = c + 0.2;
  c = pon("L12", sigue);
  return { gancho: 0, abre, pregunta, opA, opB, opC, cuenta, elige, revela, desastre, camina, sube, arriba, pan, logro, sigue, fin: c + 1.0 };
})();
export const DURACION_MUESTRA = Math.ceil(T.fin * 30) / 30;
const resbalon = T.sube + (T.arriba - T.sube) * 0.5;

/** globo de lo que grita Chuy */
const Globo: React.FC<{ t: number; x: number; y: number; texto: string; a: number; b: number }> = ({ t, x, y, texto, a, b }) => {
  if (t < a || t > b) return null;
  const w = texto.length * 24 + 50;
  return (
    <g transform={`translate(${x} ${y}) scale(${pop(t, a, 0.25) * (1 - k(t, b - 0.15, b))})`}>
      <rect x={-w / 2} y={-56} width={w} height={74} rx={24} fill="#FFFFFF" stroke={INK} strokeWidth={6} />
      <path d="M -16 16 L -4 46 L 18 16 Z" fill="#FFFFFF" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
      <rect x={-20} y={8} width={42} height={12} fill="#FFFFFF" />
      <text x={0} y={0} textAnchor="middle" fontFamily={FONT_BIG} fontSize={42} fill={INK}>{texto}</text>
    </g>
  );
};

const useFuentes = () => {
  const [h] = useState(() => delayRender("fuentes"));
  useEffect(() => {
    const fs = [new FontFace("TnAnton", `url(${staticFile("fuentes/Anton-Regular.ttf")})`), new FontFace("TnInter", `url(${staticFile("fuentes/Inter.ttf")})`, { weight: "100 900" })];
    Promise.all(fs.map((x) => x.load())).then((l) => { l.forEach((x) => (document.fonts as unknown as { add: (f: FontFace) => void }).add(x)); continueRender(h); }).catch(() => continueRender(h));
  }, [h]);
};

/** burbujita de respuesta: aparece con rebote; la correcta se pone verde, las otras con ✕ */
const Opcion: React.FC<{ t: number; x: number; y: number; letra: string; color: string; texto: string; at: number; bien: boolean }> = ({ t, x, y, letra, color, texto, at, bien }) => {
  const s = pop(t, at, 0.35);
  if (s <= 0) return null;
  const rev = t >= T.revela;
  const mal = !bien && t >= T.desastre;
  const late = bien && rev ? 1 + Math.sin((t - T.revela) * 10) * 0.08 * (1 - k(t, T.revela, T.revela + 1.5)) : 1;
  const fill = bien && rev ? C.green : mal ? "#8A8A92" : color;
  return (
    <g transform={`translate(${x} ${y}) scale(${s * late})`} opacity={mal ? 0.85 : 1}>
      <circle r={52} fill={bien && rev ? C.green : "#FFFFFF"} opacity={0.3} />
      <circle r={40} fill={fill} stroke={INK} strokeWidth={7} />
      <text y={17} textAnchor="middle" fontFamily={FONT_BIG} fontSize={50} fill="#FFFFFF" stroke={INK} strokeWidth={6} paintOrder="stroke">{bien && rev ? "✓" : letra}</text>
      <rect x={-78} y={48} width={156} height={44} rx={22} fill={bien && rev ? "#D9F7E1" : "#FFFDF7"} stroke={INK} strokeWidth={6} />
      <text y={80} textAnchor="middle" fontFamily={FONT_BIG} fontSize={30} fill={INK}>{texto}</text>
      {mal && <g stroke={C.red} strokeWidth={14} strokeLinecap="round" transform={`scale(${pop(t, T.desastre, 0.3)})`}><line x1={-34} y1={-34} x2={34} y2={34} /><line x1={34} y1={-34} x2={-34} y2={34} /></g>}
    </g>
  );
};

const Murcielago: React.FC<{ t: number; x: number; y: number; f: number }> = ({ t, x, y, f }) => {
  const a = 0.6 + Math.abs(Math.sin(t * 9 + f)) * 0.5;
  return (
    <g transform={`translate(${x + Math.sin(t * 1.3 + f) * 14} ${y + Math.sin(t * 2.1 + f) * 8}) scale(1 ${a})`}>
      <path d="M 0 0 q -40 -30 -76 8 q 30 -6 40 16 q 16 -18 36 -18 q 20 0 36 18 q 10 -22 40 -16 q -36 -38 -76 -8 z" fill="#3A2A48" stroke={INK} strokeWidth={5} />
      <circle cx={-10} cy={2} r={5} fill="#FF3B3B" /><circle cx={10} cy={2} r={5} fill="#FF3B3B" />
    </g>
  );
};

export const MuestraVideo: React.FC = () => {
  useFuentes();
  const f = useCurrentFrame();
  const t = f / FPS;
  const chuy = aspectoPara("Don Chuy", "cueva");

  // ---- el agua: sube despacio y, cuando él escapa, sube rápido detrás ----
  const agua = t < T.camina ? lerp(1592, 1555, k(t, 0, T.camina)) : lerp(1555, 1150, io(k(t, T.camina, T.sigue + 1.5)));

  // ---- cámara ----
  const zoomIni = 2.1;
  let z = lerp(zoomIni, 1, io(k(t, T.abre, T.abre + 1.0)));
  let cx = lerp(430, 540, io(k(t, T.abre, T.abre + 1.0)));
  let cy = lerp(1420, 960, io(k(t, T.abre, T.abre + 1.0)));
  cy -= 300 * io(k(t, T.pan, T.pan + 1.4)); // sube con él al siguiente piso
  if (t > T.sigue) { z += 0.06 * k(t, T.sigue, DURACION_MUESTRA); }
  const sacude = (at: number, fuerza = 16) => (t > at && t < at + 0.5 ? Math.sin(t * 90) * fuerza * (1 - k(t, at, at + 0.5)) : 0);
  const sx = sacude(T.desastre, 18) + sacude(0.15, 12) + sacude(1.2, 10);
  const mundo = `translate(${540 + sx} 960) scale(${z}) translate(${-cx} ${-cy})`;

  // ---- Chuy: dónde está y qué cara pone ----
  let px = 430, py = PISO1, walk = 0;
  let pose: Partial<TonoProps> = { eyes: "wide", mouth: "O", brow: -16, sweat: true, shiver: 0.5, handL: [-200, -880], handR: [200, -880], look: [0.3, -0.3] };
  if (t >= T.abre) pose = { eyes: "up", mouth: "o", brow: -10, sweat: true, handL: [-250, -420], handR: [170, -1030], look: [0.4, -0.9] };
  if (t >= T.cuenta) pose = { eyes: "wide", mouth: "chatter", brow: -16, sweat: true, shiver: 0.4, handL: [-200, -780], handR: [200, -780], look: [0.7, -0.4] };
  if (t >= T.elige - 0.2) pose = { eyes: "open", mouth: "O", brow: -6, handL: [-250, -420], handR: [330, -1060], look: [0.9, -0.3] };
  if (t >= T.desastre) pose = { eyes: "wide", mouth: "O", brow: -18, sweat: true, shiver: 0.3, handL: [-260, -900], handR: [260, -900], look: [-0.8, 0] };
  if (t >= T.desastre + 0.6) pose = { ...pose, look: [0.8, 0.2] };
  if (t >= T.camina) {
    const u = io(k(t, T.camina, T.sube));
    px = lerp(430, 630, u); walk = t < T.sube ? (t - T.camina) * 2.2 : 0;
    pose = { eyes: "wide", mouth: "O", brow: -14, sweat: true, handL: [-150, -500], handR: [150, -500], look: [0.8, -0.4] };
  }
  if (t >= T.sube) {
    const u = k(t, T.sube, T.arriba);
    py = lerp(PISO1, PISO2, u);
    const paso = Math.sin(u * Math.PI * 8);
    pose = { eyes: "squint", mouth: "chatter", brow: -12, sweat: true, handL: [-130, -900 - paso * 120], handR: [130, -900 + paso * 120], look: [0, -1] };
  }
  if (t >= T.arriba) {
    px = lerp(630, 500, io(k(t, T.arriba, T.arriba + 0.6))); py = PISO2;
    pose = { eyes: "closed", mouth: "flat", brow: 2, handL: [-250, -420], handR: [250, -420] };
  }
  if (t >= T.sigue) pose = { eyes: "wide", mouth: "O", brow: -18, sweat: true, shiver: 0.6, handL: [-200, -880], handR: [200, -880], look: [0, 1] };
  // resbalón en la escalera
  const caida = t > resbalon && t < resbalon + 0.8 ? Math.sin(k(t, resbalon, resbalon + 0.8) * Math.PI) * 80 : 0;
  if (caida > 0) { py += caida; pose = { ...pose, eyes: "wide", mouth: "O", brow: -20, handL: [-150, -1000], handR: [150, -1000] }; }
  // Chuy mueve la boca cuando habla
  const habla = CHUY_HABLA.some((id) => t >= V[id].s && t <= V[id].e);
  if (habla) pose = { ...pose, mouth: Math.sin(t * 28) > 0 ? "O" : "o" };

  // ---- los caminos equivocados ----
  const abrePuerta = outC(k(t, T.desastre, T.desastre + 0.25));
  const chorro = k(t, T.desastre + 0.05, T.desastre + 0.5);
  const caeCuerda = k(t, T.desastre + 0.35, T.desastre + 1.1);
  const fase = (t * 90) % 135;
  // pez que salta junto a Chuy
  const salto = (a: number) => { const u = k(t, a, a + 1.1); return u > 0 && u < 1 ? u : -1; };
  const s1 = salto(T.cuenta + 1.5), s2 = salto(T.desastre + 0.6), s3 = salto(T.sigue + 1.5);
  const sj = s1 >= 0 ? s1 : s2 >= 0 ? s2 : s3;
  const pezX = sj >= 0 ? lerp(700, 520, sj) : -999, pezY = sj >= 0 ? agua + 40 - Math.sin(sj * Math.PI) * 230 : 0;
  // la piraña que muerde justo debajo de sus pies cuando resbala
  const sm = k(t, resbalon - 0.1, resbalon + 0.9);
  const muerde = sm > 0 && sm < 1;
  const mordida = muerde ? { x: 690 - sm * 80, y: agua + 40 - Math.sin(sm * Math.PI) * Math.max(120, agua - py + 10), rot: lerp(-60, 50, sm) } : null;
  const cuenta = t >= T.cuenta && t < T.elige ? 5 - Math.floor(t - T.cuenta) : 0;
  const flama = (i: number) => 1 + Math.sin(t * 14 + i) * 0.08;
  void flama;

  // sonidos
  const SFX: { s: string; t: number; v?: number }[] = [
    { s: "alarma", t: 0.05, v: 0.5 }, { s: "golpe", t: 0.15, v: 0.9 }, { s: "whoosh", t: T.abre, v: 0.9 },
    { s: "whoosh", t: T.pregunta, v: 0.8 }, { s: "pop", t: T.opA }, { s: "pop", t: T.opB }, { s: "pop", t: T.opC },
    ...[0, 1, 2, 3, 4].map((i) => ({ s: "tic", t: T.cuenta + i, v: 1.1 })),
    { s: "click", t: T.elige }, { s: "dings", t: T.revela }, { s: "puerta", t: T.desastre, v: 1 }, { s: "error", t: T.desastre + 0.1, v: 0.8 },
    { s: "boing", t: T.desastre + 0.4, v: 0.9 }, { s: "pasos", t: T.camina, v: 0.8 }, { s: "whoosh", t: T.pan, v: 0.8 },
    { s: "logro", t: T.logro }, { s: "sello", t: T.logro + 0.05 }, { s: "alarma", t: T.sigue, v: 0.4 }, { s: "boing", t: resbalon, v: 0.9 }, { s: "golpe", t: resbalon + 0.15, v: 0.7 }, { s: "whoosh", t: V.L10.s, v: 0.6 },
  ];

  return (
    <AbsoluteFill style={{ background: "#3A2466", overflow: "hidden" }}>
      <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: "absolute", inset: 0 }}>
        <defs>
          <radialGradient id="luzNaranja"><stop offset="0" stopColor="#FFC24A" stopOpacity={0.9} /><stop offset="1" stopColor="#FFB347" stopOpacity={0} /></radialGradient>
          <radialGradient id="luzDia"><stop offset="0" stopColor="#FFF3B0" stopOpacity={0.75} /><stop offset="1" stopColor="#FFF3B0" stopOpacity={0} /></radialGradient>
          <radialGradient id="oro"><stop offset="0" stopColor="#FFE32E" stopOpacity={0.8} /><stop offset="1" stopColor="#FFE32E" stopOpacity={0} /></radialGradient>
          <linearGradient id="agua" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#4FE0FF" /><stop offset="1" stopColor="#1F78E8" /></linearGradient>
          <linearGradient id="roca" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#3A2466" /><stop offset="0.5" stopColor="#5E3D96" /><stop offset="1" stopColor="#3A2466" /></linearGradient>
        </defs>
        <g transform={mundo}>
          {/* roca */}
          <rect x={-400} y={-900} width={1880} height={3200} fill="url(#roca)" />
          {Array.from({ length: 50 }, (_, i) => {
            const x = (i * 263) % 1080, y = -500 + ((i * 397) % 2400), r = 24 + ((i * 17) % 40);
            return <ellipse key={i} cx={x} cy={y} rx={r} ry={r * 0.6} fill="#4E3180" />;
          })}
          <Cristal x={70} y={760} s={0.9} color="#6FFFF2" rot={-20} />
          <Cristal x={1010} y={1040} s={0.8} color="#F09CFF" rot={18} />
          <Cristal x={80} y={1380} s={0.7} color="#F09CFF" rot={-10} />
          <Cristal x={1000} y={480} s={0.7} color="#6FFFF2" rot={14} />
          <Cristal x={70} y={150} s={0.8} color="#F09CFF" rot={-14} />

          {/* piso 5 (aparece al subir la cámara): la araña */}
          <Cuarto y={R5.y} h={R5.h} fondo="#9C7EC4" fondo2="#8A6AB4" />
          <line x1={700} y1={R5.y + 4} x2={700} y2={R5.y + 90 + Math.sin(t * 2) * 20} stroke="#FFFFFF" strokeWidth={4} />
          <g transform={`translate(700 ${R5.y + 110 + Math.sin(t * 2) * 20})`}>
            {[-1, 1].map((d) => [0, 1, 2].map((i) => <path key={`${d}${i}`} d={`M 0 0 Q ${d * 40} ${-20 + i * 18} ${d * 60} ${10 + i * 18}`} stroke={INK} strokeWidth={7} fill="none" />))}
            <circle r={34} fill="#3A2A48" stroke={INK} strokeWidth={6} />
            <circle cx={-12} cy={-6} r={8} fill="#FF3B3B" /><circle cx={12} cy={-6} r={8} fill="#FF3B3B" />
          </g>
          <Antorcha x={330} y={R5.y + 110} />

          {/* piso 4: la salida con el cofre */}
          <Cuarto y={R4.y} h={R4.h} fondo="#F2B266" fondo2="#E09A50" />
          <rect x={700} y={R4.y + 14} width={200} height={170} rx={20} fill="#9ED8FF" stroke={INK} strokeWidth={9} />
          <path d={`M 700 ${R4.y + 130} Q 800 ${R4.y + 100} 900 ${R4.y + 130} L 900 ${R4.y + 184} L 700 ${R4.y + 184} Z`} fill="#6CC35A" />
          <circle cx={850} cy={R4.y + 56} r={24} fill={C.yellow} />
          <circle cx={760} cy={R4.y + 140} r={260} fill="url(#luzDia)" />
          <g transform={`translate(430 ${R4.y + R4.h - 32})`}>
            <circle cx={0} cy={-60} r={130 + Math.sin(t * 3) * 10} fill="url(#oro)" />
            <rect x={-80} y={-70} width={160} height={70} rx={8} fill="#A0612E" stroke={INK} strokeWidth={8} />
            <path d="M -80 -70 Q 0 -150 80 -70 Z" fill="#B8733A" stroke={INK} strokeWidth={8} />
            {[-50, -20, 10, 40].map((x, i) => <circle key={x} cx={x} cy={-78 - (i % 2) * 14} r={16} fill={C.yellow} stroke={INK} strokeWidth={4} />)}
            <rect x={-14} y={-50} width={28} height={30} rx={5} fill={C.yellow} stroke={INK} strokeWidth={5} />
          </g>
          <text x={700} y={R4.y + 230} fontFamily={FONT_BIG} fontSize={40} fill={C.yellow} stroke={INK} strokeWidth={7} paintOrder="stroke">⬆ SALIDA</text>
          <Antorcha x={250} y={R4.y + 110} />

          {/* piso 3: mina de cristales */}
          <Cuarto y={R3.y} h={R3.h} fondo="#C48AE6" fondo2="#AE72D4" />
          <Cristal x={300} y={R3.y + R3.h - 60} s={1.1} color="#6FFFF2" />
          <Cristal x={420} y={R3.y + R3.h - 50} s={0.8} color="#F09CFF" rot={12} />
          <Cristal x={780} y={R3.y + R3.h - 58} s={1} color="#F09CFF" rot={-8} />
          <g transform={`translate(600 ${R3.y + R3.h - 40})`}>
            <rect x={-70} y={-60} width={140} height={60} rx={6} fill="#6B6B78" stroke={INK} strokeWidth={7} />
            <circle cx={-40} cy={4} r={16} fill="#3A3A44" stroke={INK} strokeWidth={5} /><circle cx={40} cy={4} r={16} fill="#3A3A44" stroke={INK} strokeWidth={5} />
          </g>
          <Antorcha x={860} y={R3.y + 100} />

          {/* piso 2: murciélagos */}
          <Cuarto y={R2.y} h={R2.h} fondo="#9C7EC4" fondo2="#8A6AB4" />
          {[230, 380, 760, 860].map((x, i) => <path key={x} d={`M ${x - 24} ${R2.y + 4} L ${x} ${R2.y + 70 + (i % 2) * 26} L ${x + 24} ${R2.y + 4} Z`} fill="#C8B2D8" stroke={INK} strokeWidth={6} />)}
          <Murcielago t={t} x={300} y={R2.y + 120} f={0} />
          <Murcielago t={t} x={800} y={R2.y + 130} f={2} />
          <Antorcha x={700} y={R2.y + 110} />

          {/* piso 1: Chuy y los 3 caminos */}
          <Cuarto y={R1.y} h={R1.h} fondo="#E39A5A" fondo2="#CC8246" />
          <Antorcha x={520} y={R1.y + 96} />
          {/* grieta con chorro */}
          <path d={`M ${X1} ${R1.y + 40} L ${X1 - 30} ${R1.y + 80} L ${X1 - 8} ${R1.y + 120}`} stroke={INK} strokeWidth={8} fill="none" />
          <path d={`M ${X1 - 10} ${R1.y + 80} Q ${X1 - 120} ${R1.y + 140} ${X1 - 150} ${agua}`} stroke="#6FE6FF" strokeWidth={40} fill="none" />
          <path d={`M ${X1 - 10} ${R1.y + 80} Q ${X1 - 120} ${R1.y + 140} ${X1 - 150} ${agua}`} stroke="#FFFFFF" strokeWidth={8} fill="none" strokeDasharray="18 24" strokeDashoffset={-t * 300} opacity={0.8} />
          {/* A: puerta que se abre y escupe agua */}
          <path d={`M 190 ${PISO1} L 190 ${R1.y + 200} Q 190 ${R1.y + 130} 260 ${R1.y + 130} Q 330 ${R1.y + 130} 330 ${R1.y + 200} L 330 ${PISO1} Z`} fill="#3A2466" stroke={INK} strokeWidth={9} />
          <g transform={`translate(190 0) scale(${1 - abrePuerta * 0.8} 1) translate(-190 0)`}>
            <path d={`M 190 ${PISO1} L 190 ${R1.y + 200} Q 190 ${R1.y + 130} 260 ${R1.y + 130} Q 330 ${R1.y + 130} 330 ${R1.y + 200} L 330 ${PISO1} Z`} fill={C.wood} stroke={INK} strokeWidth={9} />
            {[225, 260, 295].map((x) => <line key={x} x1={x} y1={R1.y + 145} x2={x} y2={PISO1 - 4} stroke={C.woodDark} strokeWidth={6} />)}
            <circle cx={312} cy={R1.y + 290} r={11} fill={C.yellow} stroke={INK} strokeWidth={5} />
          </g>
          {chorro > 0 && <g opacity={1 - k(t, T.desastre + 2.5, T.desastre + 3.2)}>
            <path d={`M 200 ${R1.y + 160} Q ${200 + chorro * 220} ${R1.y + 150} ${200 + chorro * 330} ${agua} L 200 ${agua} Z`} fill="#6FE6FF" stroke={INK} strokeWidth={6} />
            {[0, 1, 2, 3, 4].map((i) => <circle key={i} cx={200 + chorro * (120 + i * 50)} cy={R1.y + 170 + i * 40 + Math.sin(t * 20 + i) * 8} r={16} fill="#FFFFFF" />)}
          </g>}
          {/* B: escalera */}
          <rect x={560} y={R2.y + R2.h - 32} width={140} height={84} fill="#4A2E78" />
          <line x1={580} y1={R2.y + R2.h - 90} x2={588} y2={PISO1 + 30} stroke={C.woodDark} strokeWidth={20} />
          <line x1={680} y1={R2.y + R2.h - 90} x2={672} y2={PISO1 + 30} stroke={C.woodDark} strokeWidth={20} />
          {Array.from({ length: 9 }, (_, i) => <line key={i} x1={582} y1={R2.y + R2.h - 70 + i * 60} x2={678} y2={R2.y + R2.h - 70 + i * 60} stroke={C.wood} strokeWidth={14} />)}
          {/* C: cuerda que se rompe */}
          <ellipse cx={830} cy={R1.y + 6} rx={60} ry={20} fill="#4A2E78" stroke={INK} strokeWidth={6} />
          <path d={`M 830 ${R1.y + 6} Q 836 ${R1.y + 60} 834 ${R1.y + 110}`} stroke="#D9B26A" strokeWidth={16} fill="none" />
          <g transform={`translate(${caeCuerda * 30} ${caeCuerda * caeCuerda * 420}) rotate(${caeCuerda * 40} 834 ${R1.y + 110})`} opacity={1 - k(caeCuerda, 0.8, 1)}>
            <path d={`M 834 ${R1.y + 110} Q 842 ${R1.y + 220} 826 ${R1.y + 330}`} stroke="#D9B26A" strokeWidth={16} fill="none" />
            <circle cx={826} cy={R1.y + 342} r={16} fill="#D9B26A" stroke={INK} strokeWidth={5} />
          </g>
          {t > T.desastre + 0.35 && t < T.desastre + 0.8 && <g stroke={C.yellow} strokeWidth={6} strokeLinecap="round">{[0, 60, 120, 180, 240, 300].map((a) => <line key={a} x1={834} y1={R1.y + 110} x2={834 + Math.cos((a * Math.PI) / 180) * 40} y2={R1.y + 110 + Math.sin((a * Math.PI) / 180) * 40} />)}</g>}

          {/* respuestas */}
          <Opcion t={t} x={260} y={R1.y + 60} letra="A" color="#F2A71B" texto="SATURNO" at={T.opA} bien={false} />
          <Opcion t={t} x={630} y={R1.y + 150} letra="B" color={C.blue} texto="JÚPITER" at={T.opB} bien />
          <Opcion t={t} x={760} y={R1.y + 220} letra="C" color={C.pink} texto="NEPTUNO" at={T.opC} bien={false} />

          {/* cuenta atrás */}
          {cuenta > 0 && <g transform={`translate(380 ${R2.y + R2.h / 2}) scale(${1 + (1 - k(t - T.cuenta - (5 - cuenta), 0, 0.25)) * 0.25})`}>
            <circle r={70} fill="#1C2030" stroke={INK} strokeWidth={8} />
            <circle r={55} fill="none" stroke="#3B4052" strokeWidth={14} />
            <circle r={55} fill="none" stroke={cuenta <= 2 ? C.red : C.yellow} strokeWidth={14} strokeDasharray={`${2 * Math.PI * 55 * (1 - k(t, T.cuenta, T.elige))} 999`} transform="rotate(-90)" strokeLinecap="round" />
            <text y={30} textAnchor="middle" fontFamily={FONT_BIG} fontSize={84} fill="#FFFFFF">{cuenta}</text>
          </g>}

          {/* gotas que caen del techo de cada cuarto */}
          {[R1, R2, R3, R4].map((r, ri) => [0.22, 0.71].map((fx, j) => {
            const y = r.y + 14 + ((t * 420 + ri * 97 + j * 211) % (r.h - 50));
            return <path key={`${ri}${j}`} d={`M ${X0 + W * fx} ${y} q 8 14 0 20 q -8 -6 0 -20 z`} fill="#9EE6FF" stroke={INK} strokeWidth={3} />;
          }))}
          {/* piedritas que se desprenden con los golpes */}
          {[0.15, T.desastre].map((a0, n) => [0, 1, 2, 3, 4].map((i) => {
            const u = k(t, a0 + i * 0.06, a0 + i * 0.06 + 0.9);
            if (u <= 0 || u >= 1) return null;
            return <circle key={`${n}${i}`} cx={X0 + 120 + i * 150 + n * 40} cy={R1.y + 10 + u * u * 420} r={8 + (i % 3) * 3} fill="#6B5A7A" stroke={INK} strokeWidth={3} />;
          }))}
          {/* Chuy */}
          <Tono t={t + 2} x={px} y={py + 14} s={0.22} aspecto={chuy} walk={walk} {...pose} />
          <Globo t={t} x={px} y={py - 330} texto="¡AY, MAMITA!" a={V.L02.s} b={V.L02.e + 0.3} />
          <Globo t={t} x={px} y={py - 330} texto="¡PIENSA, PIENSA!" a={V.L06.s} b={V.L06.e + 0.3} />
          <Globo t={t} x={px} y={py - 330} texto="¡LA B!" a={V.L07.s} b={V.L07.e + 0.4} />
          <Globo t={t} x={px} y={py - 330} texto="¡POR POQUITO!" a={V.L09.s} b={V.L09.e + 0.3} />

          {/* agua con olas, espuma y pirañas */}
          <path d={ola(agua, 40, -fase)} fill="url(#agua)" opacity={0.92} stroke={INK} strokeWidth={8} />
          <path d={ola(agua + 70, 26, fase - 135)} fill="#2A8CF0" opacity={0.45} />
          {Array.from({ length: 17 }, (_, i) => <circle key={i} cx={((i * 70 + t * 60) % 1190) - 50} cy={agua - 16 + Math.sin(t * 5 + i) * 8} r={14 + (i % 4) * 5} fill="#FFFFFF" opacity={0.9} />)}
          {sj >= 0 && <Piranha x={pezX} y={pezY} s={0.75} rot={lerp(-40, 40, sj)} />}
          {mordida && <g transform={`translate(${mordida.x} ${mordida.y}) rotate(${mordida.rot}) scale(${0.8 + Math.abs(Math.sin(t * 20)) * 0.06})`}><Piranha x={0} y={0} s={1} /></g>}
          <Piranha x={300 + Math.sin(t * 0.8) * 200} y={agua + 200} s={0.6} rot={Math.cos(t * 0.8) > 0 ? 8 : 8} />
          {[[160, 100], [470, 170], [720, 90], [930, 200], [380, 290]].map(([x, d], i) => <circle key={i} cx={x} cy={agua + d - ((t * 60 + i * 30) % 80)} r={8 + (i % 3) * 6} fill="none" stroke="#FFFFFF" strokeWidth={4} opacity={0.7} />)}
          <rect x={-400} y={agua + 60} width={1880} height={2000} fill="#1F78E8" opacity={0.35} />
        </g>
      </svg>

      {/* alarma roja del gancho */}
      <AbsoluteFill style={{ background: C.red, opacity: t < T.abre ? 0.18 + Math.abs(Math.sin(t * 6)) * 0.18 : t > T.sigue ? Math.abs(Math.sin(t * 6)) * 0.14 : 0 }} />

      {/* textos grandes */}
      {t < V.L02.s + 0.3 && <div style={{ position: "absolute", left: 0, right: 0, top: 300, transform: `scale(${pop(t, 0.1, 0.35)})`, opacity: 1 - k(t, V.L02.s, V.L02.s + 0.3), ...txt(120, "#FFFFFF", 14) }}>¡LA CUEVA<br /><span style={{ color: C.yellow }}>SE INUNDA!</span></div>}
      {t >= T.abre && t < T.pregunta + 1.2 && <div style={{ position: "absolute", left: 0, right: 0, top: 1700, transform: `scale(${pop(t, T.abre, 0.3)})`, opacity: 1 - k(t, T.pregunta + 0.9, T.pregunta + 1.2), ...txt(70, "#FFFFFF", 11) }}>¡TIENE QUE LLEGAR<br />A LA <span style={{ color: C.yellow }}>SALIDA!</span> ⬆</div>}
      {t >= T.logro && t < T.sigue + 0.2 && <div style={{ position: "absolute", left: 0, right: 0, top: 760, transform: `scale(${pop(t, T.logro, 0.3)}) rotate(-6deg)`, ...txt(100, C.green, 13) }}>¡PISO 1<br />SUPERADO!</div>}
      {t >= T.sigue && <div style={{ position: "absolute", left: 0, right: 0, top: 1640, transform: `scale(${pop(t, T.sigue, 0.3)})`, ...txt(78, "#FFFFFF", 12) }}>¡PERO EL AGUA<br /><span style={{ color: C.yellow }}>SIGUE SUBIENDO!</span></div>}

      {/* pregunta (baja desde arriba) */}
      {t >= T.pregunta && t < T.camina + 0.6 && (
        <div style={{ position: "absolute", left: 40, right: 40, top: 46, transform: `translateY(${(1 - outC(k(t, T.pregunta, T.pregunta + 0.4))) * -260 + k(t, T.camina, T.camina + 0.5) * -300}px)`, padding: "16px 24px 20px", background: "#FFFDF7", border: `7px solid ${INK}`, borderRadius: 26, boxShadow: `0 9px 0 ${INK}` }}>
          <div style={{ ...txt(46, INK, 0) }}>¿CUÁL ES EL PLANETA MÁS GRANDE DEL SISTEMA SOLAR?</div>
        </div>
      )}
      {t >= V.L10.s && t < T.logro + 0.2 && (
        <div style={{ position: "absolute", left: 60, right: 60, top: 46, transform: `translateY(${(1 - outC(k(t, V.L10.s, V.L10.s + 0.4))) * -280 + k(t, T.logro, T.logro + 0.2) * -300}px)`, padding: "16px 24px 20px", background: "#FFF6C8", border: `7px solid ${INK}`, borderRadius: 26, boxShadow: `0 9px 0 ${INK}` }}>
          <div style={{ ...txt(44, INK, 0) }}>💡 ¡EN JÚPITER CABEN MÁS DE <span style={{ color: C.red }}>1,300</span> TIERRAS!</div>
        </div>
      )}
      {t >= T.pregunta && <div style={{ position: "absolute", right: 60, top: 18, padding: "4px 18px", background: C.yellow, border: `5px solid ${INK}`, borderRadius: 16, transform: `scale(${t >= T.logro ? 1 + (1 - k(t, T.logro, T.logro + 0.4)) * 0.5 : 1})`, ...txt(30, INK, 0) }}>{t >= T.logro ? "2/10" : "1/10"}</div>}

      {/* sonidos */}
      <Audio src={staticFile("sfx/musica.wav")} loop volume={0.07} />
      {Object.keys(V).map((id) => (
        <Sequence key={id} from={Math.round(V[id].s * FPS)} layout="none"><Audio src={staticFile(`voz-muestra/${id}.wav`)} volume={1} /></Sequence>
      ))}
      {SFX.map((s, i) => (
        <Sequence key={i} from={Math.round(s.t * FPS)} layout="none"><Audio src={staticFile(`sfx/${s.s}.wav`)} volume={0.8 * (s.v ?? 1)} /></Sequence>
      ))}
    </AbsoluteFill>
  );
};
