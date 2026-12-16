// Video del quiz de KUK ART: 8 preguntas, fondo de rayos de color, mini video arriba, pregunta y opciones en medio
// y el personaje de medio cuerpo abajo. Los datos llegan por inputProps (motor/curioso.mjs); las tomas, de ./actual.
import React, { useEffect, useState } from "react";
import { AbsoluteFill, Audio, Img, Sequence, continueRender, delayRender, staticFile, useCurrentFrame } from "remotion";
import { INK, P, k, pop, osc, clamp, outC, io, azar, tono, RayosToma, Signos, Brillos, Confeti, Letrero } from "./kit";
import { Personaje, Ficha, FICHA_EJEMPLO } from "./Personaje";
import * as ACTUAL from "./actual";

export const FPS_C = 30;
/** la marca del canal; el logo vive en motor/public/marca/logo.png (si existe, el servidor pasa logo en las props) */
export const MARCA = "KUK ART";
let LOGO = "";
type Tramo = { s: number; e: number };
export type PreguntaC = { p: string; clave?: string; opciones: string[]; ok: number; explica: string };
export type TiemposC = { total: number; gancho: Tramo; cierre: Tramo; preguntas: { s: number; e: number; voz: Tramo; cuenta: Tramo; revela: Tramo }[] };
export type CuriosoProps = {
  tema: string;
  gancho: { txt: string; clave?: string };
  cierre: { txt: string; clave?: string };
  preguntas: PreguntaC[];
  personaje: Ficha;
  tiempos: TiemposC;
  audios: { src: string; s: number; env: number[] }[];
  logo?: string;
};
export const duracionCurioso = (p: CuriosoProps) => Math.max(30, Math.ceil((p.tiempos?.total || 10) * FPS_C));

type Toma = React.FC<{ t: number; d: number }>;
const TOMAS: Toma[][] = ((ACTUAL as unknown as { TOMAS?: Toma[][] }).TOMAS) || [];
const SFX_TOMAS: { s: string; q: number; toma: number; t: number; v?: number }[] = ((ACTUAL as unknown as { SFX?: { s: string; q: number; toma: number; t: number; v?: number }[] }).SFX) || [];

// fondos que cambian en cada pregunta: morado, azul, verde, naranja, rojo, turquesa, rosa, amarillo
const FONDOS: [string, string][] = [["#6A2FD6", "#7E45EA"], ["#2563DB", "#3C7CF0"], ["#1FA84F", "#35C468"], ["#F26B00", "#FF8A2A"], ["#E02E3E", "#F04B59"], ["#0FAE9F", "#22C6B6"], ["#E84FA0", "#F573B8"], ["#F2A900", "#FFC21F"]];
// la portada cambia de color en cada video según el tema y la primera pregunta
const fondoPortada = (tema: string, primera?: string) => { const s = `${tema}|${primera || ""}`; let h = 0; for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) >>> 0; return FONDOS[h % FONDOS.length]; };
const BIG = "TnAnton, Impact, sans-serif", TXT = "TnInter, Arial, sans-serif";

const useFuentes = () => {
  const [h] = useState(() => delayRender("fuentes"));
  useEffect(() => {
    const fs = [new FontFace("TnAnton", `url(${staticFile("fuentes/Anton-Regular.ttf")})`), new FontFace("TnInter", `url(${staticFile("fuentes/Inter.ttf")})`, { weight: "100 900" })];
    Promise.all(fs.map((x) => x.load())).then((l) => { l.forEach((x) => (document.fonts as unknown as { add: (f: FontFace) => void }).add(x)); continueRender(h); }).catch(() => continueRender(h));
  }, [h]);
};

const trazo = (px: number, color = "#FFFFFF"): React.CSSProperties => ({ fontFamily: BIG, color, WebkitTextStroke: `${px}px ${INK}`, paintOrder: "stroke fill" });

/** pinta en amarillo la palabra clave dentro del texto */
const ConClave: React.FC<{ txt: string; clave?: string }> = ({ txt, clave }) => {
  if (!clave) return <>{txt}</>;
  const i = txt.toLowerCase().indexOf(clave.toLowerCase());
  if (i < 0) return <>{txt}</>;
  return <>{txt.slice(0, i)}<span style={{ color: P.amarillo }}>{txt.slice(i, i + clave.length)}</span>{txt.slice(i + clave.length)}</>;
};

const FondoRayos: React.FC<{ t: number; c: [string, string] }> = ({ t, c }) => (
  <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
    <rect width={1080} height={1920} fill={c[0]} />
    <g transform={`rotate(${t * 6} 540 760)`}>
      {Array.from({ length: 20 }, (_, i) => { const a0 = (i / 20) * Math.PI * 2, a1 = a0 + Math.PI / 20; return <path key={i} d={`M 540 760 L ${540 + Math.cos(a0) * 2400} ${760 + Math.sin(a0) * 2400} L ${540 + Math.cos(a1) * 2400} ${760 + Math.sin(a1) * 2400} Z`} fill={c[1]} />; })}
    </g>
    {Array.from({ length: 14 }, (_, i) => { const x = azar(i) * 1080, y = azar(i + 30) * 1920, s = 6 + azar(i + 7) * 8, b = 0.5 + 0.5 * osc(t, 0.6 + azar(i), azar(i + 2)); return <path key={i} d={`M ${x} ${y - s} L ${x + s * 0.3} ${y - s * 0.3} L ${x + s} ${y} L ${x + s * 0.3} ${y + s * 0.3} L ${x} ${y + s} L ${x - s * 0.3} ${y + s * 0.3} L ${x - s} ${y} L ${x - s * 0.3} ${y - s * 0.3} Z`} fill="#FFFFFF" opacity={0.25 + 0.35 * b} />; })}
  </svg>
);

/** toma genérica (si falta una toma): signos de pregunta, brillo y el tema */
const TomaGenerica: React.FC<{ t: number; d: number; tema: string; i: number }> = ({ t, tema, i }) => (
  <g>
    <RayosToma t={t} c1={FONDOS[i % FONDOS.length][0]} c2={FONDOS[i % FONDOS.length][1]} />
    <circle cx={480} cy={300} r={150 + osc(t, 0.8) * 8} fill="#FFFFFF" stroke={INK} strokeWidth={8} />
    <Letrero x={480} y={370} texto="?" size={220} color={P.amarillo} rot={osc(t, 0.6) * 8} />
    <Signos t={t} x={480} y={280} n={4} r={230} />
    <Brillos t={t} x={480} y={300} r={190} />
    <Letrero x={480} y={560} texto={tema.toUpperCase()} size={54} />
  </g>
);

/** el mini video de arriba: 4 tomas que cambian como cortes de cámara */
const MiniVideo: React.FC<{ t: number; tema: string; q: number; s: number; e: number; modo: "pregunta" | "gancho" | "cierre" }> = ({ t, tema, q, s, e, modo }) => {
  const d = (e - s) / 4;
  const i = clamp(Math.floor((t - s) / d), 0, 3);
  const tt = t - s - i * d;
  const corte = k(tt, 0, 0.12);
  const Tm = modo === "pregunta" ? TOMAS[q]?.[i] : undefined;
  return (
    <div style={{ position: "absolute", left: 60, top: 205, width: 960, height: 600, borderRadius: 36, overflow: "hidden", border: `10px solid ${INK}`, boxShadow: `0 14px 0 ${INK}`, boxSizing: "content-box", background: "#000" }}>
      <svg width={960} height={600} viewBox="0 0 960 600" style={{ display: "block", transform: `scale(${1 + (1 - outC(corte)) * 0.06})` }}>
        {modo === "gancho" ? <Intro t={t - s} tema={tema} /> : modo === "cierre" ? <Final t={t - s} /> : Tm ? <Tm t={tt} d={d} /> : <TomaGenerica t={tt} d={d} tema={tema} i={q + i} />}
      </svg>
      {/* destello del corte */}
      <div style={{ position: "absolute", inset: 0, background: "#FFFFFF", opacity: modo === "pregunta" ? (1 - corte) * 0.55 : 0 }} />
      {/* marco de «grabando» */}
      <div style={{ position: "absolute", left: 22, top: 18, display: "flex", alignItems: "center", gap: 10, fontFamily: BIG, fontSize: 30, color: "#FFFFFF", WebkitTextStroke: `5px ${INK}`, paintOrder: "stroke fill" }}>
        <div style={{ width: 22, height: 22, borderRadius: 11, background: P.rojo, border: `4px solid ${INK}`, opacity: osc(t, 1) > -0.3 ? 1 : 0.2 }} />
        {modo === "pregunta" ? `TOMA ${i + 1}` : "EN VIVO"}
      </div>
    </div>
  );
};

const Intro: React.FC<{ t: number; tema: string }> = ({ t, tema }) => (
  <g>
    <RayosToma t={t} c1={fondoPortada(tema)[0]} c2={fondoPortada(tema)[1]} />
    {Array.from({ length: 8 }, (_, i) => { const a = (i / 8) * Math.PI * 2 + t * 0.5, s = pop(t, 0.1 + i * 0.08); return <g key={i} transform={`translate(${480 + Math.cos(a) * 330} ${300 + Math.sin(a) * 210}) scale(${s}) rotate(${osc(t, 0.7, i * 0.1) * 15})`}><circle r={44} fill={[P.rojo, P.amarillo, P.turquesa, P.rosa][i % 4]} stroke={INK} strokeWidth={6} /><text y={24} textAnchor="middle" fontFamily={BIG} fontSize={64} fill="#FFFFFF" stroke={INK} strokeWidth={6} style={{ paintOrder: "stroke" }}>?</text></g>; })}
    <g transform={`translate(480 270) scale(${pop(t, 0, 0.45) * (1 + osc(t, 1.2) * 0.03)})`}>
      <circle r={150} fill={P.amarillo} stroke={INK} strokeWidth={10} />
      <text y={90} textAnchor="middle" fontFamily={BIG} fontSize={250} fill="#FFFFFF" stroke={INK} strokeWidth={16} style={{ paintOrder: "stroke" }}>8</text>
    </g>
    <Letrero x={480} y={545} texto={tema.toUpperCase()} size={62} s={pop(t, 0.4)} />
    <Brillos t={t} x={480} y={270} r={190} n={8} />
  </g>
);

const Final: React.FC<{ t: number }> = ({ t }) => (
  <g>
    <RayosToma t={t} c1="#D42A3A" c2="#EE4655" />
    <Confeti t={t} n={60} />
    <g transform={`translate(480 300) scale(${pop(t, 0.1, 0.45)}) rotate(${osc(t, 0.7) * 6})`}>
      <circle r={170} fill="#FFFFFF" stroke={INK} strokeWidth={10} />
      <text y={100} textAnchor="middle" fontFamily={BIG} fontSize={280} fill={P.rojo} stroke={INK} strokeWidth={14} style={{ paintOrder: "stroke" }}>?</text>
    </g>
    <Brillos t={t} x={480} y={300} r={220} n={10} />
  </g>
);

const Cabecera: React.FC<{ t: number; tema: string; n: number; total: number }> = ({ t, tema, n, total }) => (
  <>
    <div style={{ position: "absolute", left: 60, top: 70, background: "#0E1B30", color: "#FFFFFF", borderRadius: 40, padding: "12px 30px 14px", fontFamily: BIG, fontSize: 46, letterSpacing: 3, border: "5px solid #FFFFFF", boxShadow: `0 8px 0 ${INK}`, display: "flex", alignItems: "center", gap: 14 }}>
      {LOGO ? <Img src={staticFile(LOGO)} style={{ height: 70, width: 70, objectFit: "cover", borderRadius: 35, border: "3px solid #2BC4D6", margin: "-12px 0 -12px -20px" }} /> : <div style={{ width: 20, height: 20, borderRadius: 10, background: P.amarillo }} />}{MARCA}
    </div>
    <div style={{ position: "absolute", left: 500, top: 64, transform: `rotate(${-7 + osc(t, 0.4) * 1.5}deg) scale(${1 + osc(t, 0.9) * 0.02})`, background: P.rojo, border: `6px solid ${INK}`, borderRadius: 14, padding: "6px 22px 10px", boxShadow: `0 8px 0 ${INK}`, maxWidth: 300, ...trazo(7), fontSize: tema.length > 14 ? 36 : 46, lineHeight: 1.05, textAlign: "center", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "clip" }}>
      {tema.toUpperCase()}
    </div>
    {n > 0 && <div style={{ position: "absolute", left: 818, top: 62, width: 170, height: 92, borderRadius: 46, background: "#FFFFFF", border: `6px solid ${INK}`, boxShadow: `0 8px 0 ${INK}`, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: BIG, fontSize: 56, color: INK }}>
      {n}<span style={{ color: "#8A84A0", fontSize: 40, marginLeft: 4 }}>/{total}</span>
    </div>}
  </>
);

export const Curioso: React.FC<CuriosoProps> = (props) => {
  useFuentes();
  LOGO = props.logo || "";
  const frame = useCurrentFrame();
  const t = frame / FPS_C;
  const { tiempos: T, preguntas: Q } = props;
  const ficha = props.personaje?.ropa ? props.personaje : FICHA_EJEMPLO;

  // ¿en qué parte vamos?
  const qi = T.preguntas.findIndex((p) => t >= p.s && t < p.e);
  const enCierre = t >= T.cierre.s;
  const modo: "gancho" | "pregunta" | "cierre" = qi >= 0 ? "pregunta" : enCierre ? "cierre" : "gancho";
  const fondo = modo === "pregunta" ? FONDOS[qi % FONDOS.length] : modo === "cierre" ? FONDOS[1] : fondoPortada(props.tema);
  const tramo = modo === "pregunta" ? T.preguntas[qi] : modo === "cierre" ? T.cierre : T.gancho;

  // boca: lo fuerte que suena la voz en este cuadro
  let habla = 0;
  for (const a of props.audios) { const f = frame - Math.round(a.s * FPS_C); if (f >= 0 && f < a.env.length) habla = Math.max(habla, a.env[f]); }

  // golpe de entrada en cada pregunta
  const entra = modo === "pregunta" ? pop(t, tramo.s, 0.35) : 1;

  let centro: React.ReactNode = null;
  let apunta: [number, number] = [560, 1150];
  let feliz = 0;
  let explica: React.ReactNode = null;
  if (modo === "pregunta") {
    const q = Q[qi], tq = T.preguntas[qi];
    const rev = t >= tq.revela.s;
    const pr = pop(t, tq.revela.s, 0.35);
    feliz = rev ? 1 : 0;
    centro = (
      <>
        <div style={{ position: "absolute", left: 50, width: 980, top: 838, height: 200, display: "flex", alignItems: "center", justifyContent: "center", textAlign: "center", ...trazo(11), fontSize: q.p.length > 70 ? 54 : q.p.length > 48 ? 62 : 72, lineHeight: 1.08, transform: `scale(${entra})` }}>
          <span><ConClave txt={q.p} clave={q.clave} /></span>
        </div>
        {q.opciones.map((o, i) => {
          const aparece = outC(k(t, tq.voz.s + 0.35 + i * 0.28, tq.voz.s + 0.65 + i * 0.28));
          const esOk = i === q.ok;
          const bg = rev && esOk ? P.verde : "#FFFFFF";
          const ap = rev && !esOk ? 0.38 : 1;
          const sc = rev && esOk ? 1 + 0.08 * Math.sin(Math.PI * clamp((t - tq.revela.s) / 0.35)) : 1;
          return (
            <div key={i} style={{ position: "absolute", left: 90, width: 900, top: 1060 + i * 116, height: 96, borderRadius: 24, background: bg, border: `7px solid ${INK}`, boxShadow: `0 9px 0 ${INK}`, opacity: aparece * ap, transform: `translateX(${(1 - aparece) * 300}px) scale(${sc})`, filter: rev && !esOk ? "grayscale(1)" : "none", display: "flex", alignItems: "center", boxSizing: "border-box" }}>
              <div style={{ width: 74, height: 74, marginLeft: 10, borderRadius: 37, background: rev && esOk ? "#FFFFFF" : [P.rojo, P.azul, P.naranja][i], border: `6px solid ${INK}`, display: "flex", alignItems: "center", justifyContent: "center", ...trazo(rev && esOk ? 0 : 6), color: rev && esOk ? P.verdeOsc : "#FFFFFF", fontSize: 46, boxSizing: "border-box" }}>{rev && esOk ? "✓" : "ABC"[i]}</div>
              <div style={{ flex: 1, paddingLeft: 22, paddingRight: 20, fontFamily: TXT, fontWeight: 900, fontSize: o.length > 30 ? 36 : 44, color: rev && esOk ? "#FFFFFF" : INK, lineHeight: 1.05, WebkitTextStroke: rev && esOk ? `5px ${INK}` : "0px", paintOrder: "stroke fill" }}>{o}</div>
            </div>
          );
        })}
        {/* cuenta regresiva de 3 */}
        {t >= tq.cuenta.s - 0.2 && t < tq.revela.s + 0.25 && (() => {
          const pc = k(t, tq.cuenta.s, tq.cuenta.e);
          const n = Math.max(1, 3 - Math.floor(pc * 3));
          const pn = k(t, tq.cuenta.s + (3 - n) * ((tq.cuenta.e - tq.cuenta.s) / 3), tq.cuenta.s + (3 - n) * ((tq.cuenta.e - tq.cuenta.s) / 3) + 0.22);
          const s = pop(t, tq.cuenta.s - 0.2) * (1 - k(t, tq.revela.s, tq.revela.s + 0.25));
          const ang = pc * 360;
          return (
            <div style={{ position: "absolute", left: 846, top: 708, width: 170, height: 170, transform: `scale(${s})` }}>
              <svg width={170} height={170} style={{ position: "absolute", inset: 0 }}>
                <circle cx={85} cy={85} r={76} fill="#FFFFFF" stroke={INK} strokeWidth={9} />
                <path d={`M 85 85 L 85 15 A 70 70 0 ${ang > 180 ? 1 : 0} 1 ${85 + Math.sin((ang * Math.PI) / 180) * 70} ${85 - Math.cos((ang * Math.PI) / 180) * 70} Z`} fill={P.rojo} opacity={0.25} />
              </svg>
              <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center", ...trazo(8, n === 1 ? P.rojo : P.amarillo), fontSize: 112, transform: `scale(${0.6 + 0.4 * outC(pn) + (1 - pn) * 0.4})` }}>{n}</div>
            </div>
          );
        })()}
      </>
    );
    apunta = rev ? [760, 1540] : t < tq.voz.e ? [540, 920] : [540, 1180];
    if (rev) {
      const pe = pop(t, tq.revela.s + 0.3, 0.35);
      explica = (
        <div style={{ position: "absolute", left: 520, width: 500, top: 1440, minHeight: 150, transform: `scale(${pe})`, transformOrigin: "0% 50%", background: "#FFFFFF", border: `7px solid ${INK}`, borderRadius: 30, boxShadow: `0 9px 0 ${INK}`, padding: "18px 24px", boxSizing: "border-box", fontFamily: TXT, fontWeight: 800, fontSize: q.explica.length > 70 ? 31 : 36, color: INK, lineHeight: 1.18 }}>
          <div style={{ position: "absolute", left: -38, top: 46, width: 0, height: 0, borderTop: "24px solid transparent", borderBottom: "24px solid transparent", borderRight: `38px solid ${INK}` }} />
          <div style={{ position: "absolute", left: -26, top: 54, width: 0, height: 0, borderTop: "16px solid transparent", borderBottom: "16px solid transparent", borderRight: "28px solid #FFFFFF" }} />
          <span style={{ color: P.verdeOsc, fontFamily: BIG, fontWeight: 400, fontSize: 40 }}>¡{"ABC"[q.ok]}! </span>{q.explica}
        </div>
      );
      void pr;
    }
  } else {
    const g = modo === "gancho" ? props.gancho : props.cierre;
    const s = pop(t, tramo.s + 0.1, 0.4);
    centro = (
      <div style={{ position: "absolute", left: 50, width: 980, top: 860, height: 520, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", textAlign: "center", ...trazo(13), fontSize: g.txt.length > 60 ? 76 : 88, lineHeight: 1.08, transform: `scale(${s}) rotate(${osc(t, 0.5) * 1.2}deg)` }}>
        <span><ConClave txt={g.txt} clave={g.clave} /></span>
        {modo === "cierre" && <div style={{ marginTop: 30, ...trazo(8, "#FFFFFF"), fontSize: 90, transform: `translateY(${Math.abs(osc(t, 1.4)) * 20}px)` }}>▼</div>}
      </div>
    );
    apunta = [560, 1060];
    feliz = modo === "cierre" ? 1 : 0.4;
  }

  return (
    <AbsoluteFill style={{ background: fondo[0] }}>
      <FondoRayos t={t} c={fondo} />
      <Cabecera t={t} tema={props.tema} n={modo === "pregunta" ? qi + 1 : 0} total={Q.length} />
      <MiniVideo t={t} tema={props.tema} q={Math.max(0, qi)} s={tramo.s} e={tramo.e} modo={modo} />
      {centro}
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
        <Personaje f={ficha} x={265} y={1610} t={t} habla={habla} apunta={apunta} feliz={feliz} s={1} />
      </svg>
      {explica}

      {/* sonido */}
      <Audio src={staticFile("sfx/musica.wav")} loop volume={0.06} />
      {props.audios.map((a, i) => <Sequence key={`v${i}`} from={Math.round(a.s * FPS_C)} layout="none"><Audio src={staticFile(a.src)} volume={1} /></Sequence>)}
      {T.preguntas.map((p, i) => (
        <React.Fragment key={`s${i}`}>
          <Sequence from={Math.round(p.s * FPS_C)} layout="none"><Audio src={staticFile("sfx/whoosh.wav")} volume={0.5} /></Sequence>
          {[0, 1, 2].map((j) => <Sequence key={j} from={Math.round((p.voz.s + 0.35 + j * 0.28) * FPS_C)} layout="none"><Audio src={staticFile("sfx/pop.wav")} volume={0.35} /></Sequence>)}
          {[0, 1, 2].map((j) => <Sequence key={`t${j}`} from={Math.round((p.cuenta.s + (j * (p.cuenta.e - p.cuenta.s)) / 3) * FPS_C)} layout="none"><Audio src={staticFile("sfx/tic.wav")} volume={0.7} /></Sequence>)}
          <Sequence from={Math.round(p.revela.s * FPS_C)} layout="none"><Audio src={staticFile("sfx/ding.wav")} volume={0.7} /></Sequence>
          {[1, 2, 3].map((j) => <Sequence key={`c${j}`} from={Math.round((p.s + (j * (p.e - p.s)) / 4) * FPS_C)} layout="none"><Audio src={staticFile("sfx/click.wav")} volume={0.18} /></Sequence>)}
        </React.Fragment>
      ))}
      {SFX_TOMAS.map((x, i) => {
        const p = T.preguntas[x.q]; if (!p) return null;
        const d = (p.e - p.s) / 4, at = p.s + x.toma * d + x.t;
        return <Sequence key={`x${i}`} from={Math.max(0, Math.round(at * FPS_C))} layout="none"><Audio src={staticFile(`sfx/${x.s}.wav`)} volume={0.6 * (x.v ?? 1)} /></Sequence>;
      })}
      <Sequence from={Math.round(T.cierre.s * FPS_C)} layout="none"><Audio src={staticFile("sfx/logro.wav")} volume={0.6} /></Sequence>
    </AbsoluteFill>
  );
};
