// MOTOR (no lo edita Claude): capas automáticas del QUIZ que salen del guion.
// HUD (etapa, vidas y puertas), tarjeta de la pregunta con A/B/C, cuenta atrás, revelación, sellos de resultado,
// subtítulos, destello de «giro» y el rebobinado del bucle.
import React from "react";
import { AbsoluteFill } from "remotion";
import { C, FONT_BIG, k, pop, rnd } from "./kit/util";
import { BUCLE, FIN, GUION, LINEAS, preguntaEn, rebobina } from "./kit/tiempo";
import { Banner, Confetti, Stamp } from "./kit/ui";
import { Cuenta, HUDEscape, TarjetaPregunta } from "./kit/quiz";

const O = C.ink;

export const Marcador: React.FC<{ t: number }> = ({ t }) => <HUDEscape t={t} />;

// ---------- la pregunta en pantalla: tarjeta, cuenta atrás y sello del resultado ----------
export const Quiz: React.FC<{ t: number }> = ({ t }) => {
  const tr = preguntaEn(t);
  if (!tr) return null;
  const r = tr.resultado;
  return (
    <>
      <TarjetaPregunta t={t} tr={tr} />
      <Cuenta t={t} tr={tr} />
      {r && t >= r.s && t < tr.e && (r.ok
        ? <><Stamp t={t} at={r.s} until={tr.e - 0.15} x={540} y={720} text="¡ABIERTA!" col={C.green} rot={-8} /><Confetti t={t} at={r.s} x={540} y={720} /></>
        : <Stamp t={t} at={r.s} until={tr.e - 0.15} x={540} y={720} text="¡TRAMPA!" col={C.red} rot={8} />)}
    </>
  );
};

// ---------- subtítulos: cada línea se parte en trozos cortos; *palabra* = amarillo, «frase» = verde ----------
// las líneas de la pregunta, las opciones y la cuenta ya salen escritas en la tarjeta: no llevan subtítulo
const SIN_SUB = new Set(["pregunta", "opciones", "cuenta"]);
type Trozo = { s: number; e: number; partes: [string, string?][]; grande: boolean };
const partir = (txt: string): string[] => {
  const pal = txt.replace(/\s+/g, " ").trim().split(" ");
  const out: string[] = [];
  let cur: string[] = [];
  const largo = (a: string[]) => a.join(" ").replace(/[*«»]/g, "").length;
  const dentro = (a: string[]) => (a.join(" ").match(/«/g)?.length ?? 0) > (a.join(" ").match(/»/g)?.length ?? 0);
  for (const p of pal) {
    cur.push(p);
    const fin = /[.,!?…:;»]$/.test(p);
    if (dentro(cur) && largo(cur) < 34) continue;
    if ((fin && largo(cur) >= 10) || largo(cur) >= 22 || cur.length >= 5) { out.push(cur.join(" ")); cur = []; }
  }
  if (cur.length) { if (out.length && largo(cur) < 7) out[out.length - 1] += " " + cur.join(" "); else out.push(cur.join(" ")); }
  return out;
};
const colorear = (txt: string): [string, string?][] => {
  const out: [string, string?][] = [];
  let verde = false, amarillo = false, cur = "";
  const col = () => (amarillo ? C.yellow : verde ? C.green : undefined);
  const corta = () => { if (cur) out.push([cur, col()]); cur = ""; };
  for (const ch of txt.toUpperCase()) {
    if (ch === "*") { corta(); amarillo = !amarillo; }
    else if (ch === "«") { corta(); verde = true; cur = ch; }
    else if (ch === "»") { cur += ch; corta(); verde = false; }
    else cur += ch;
  }
  corta();
  return out;
};
const TROZOS: Trozo[] = LINEAS.filter((l) => !l.nosub && !SIN_SUB.has(l.tipo ?? "") && l.txt?.trim()).flatMap((l, i) => {
  const ts = partir(l.txt);
  const tot = ts.reduce((a, x) => a + x.length + 4, 0);
  let acc = 0;
  const dur = Math.max(0.3, l.e - l.s);
  const grande = l.grande ?? (i === 0 && l.tipo === "gancho");
  return ts.map((x) => {
    const s = l.s + (dur * acc) / tot; acc += x.length + 4;
    return { s, e: l.s + (dur * acc) / tot, partes: colorear(x), grande };
  });
});
TROZOS.forEach((x, i) => { const sig = TROZOS[i + 1]; if (sig && sig.s - x.e < 0.6) x.e = sig.s; else x.e += 0.3; });

export const Subtitulos: React.FC<{ t: number }> = ({ t }) => {
  const c = TROZOS.find((x) => t >= x.s && t < x.e);
  if (!c) return null;
  const p = pop(t, c.s, 0.22);
  const sc = 0.92 + 0.08 * p;
  const plano = c.partes.map(([x]) => x).join("");
  const ANCHO = 900, LETRA = 0.56;
  const fs = Math.floor(Math.min(c.grande ? 150 : 96,
    (ANCHO * 2) / (Math.max(1, plano.length) * LETRA),
    ANCHO / (Math.max(1, ...plano.split(" ").map((w) => w.length)) * LETRA)));
  // mientras hay una pregunta en pantalla, el subtítulo baja para no tapar la tarjeta
  const top = preguntaEn(t) ? 1560 : c.grande ? 1270 : 1330;
  return (
    <div style={{ position: "absolute", left: 60, right: 60, top, display: "flex", justifyContent: "center", textAlign: "center" }}>
      <div style={{ fontFamily: FONT_BIG, fontSize: fs, lineHeight: 1.04, maxWidth: 960, overflowWrap: "break-word", color: C.white, transform: `scale(${sc})`, opacity: Math.min(1, p * 3),
        WebkitTextStroke: `${Math.round(fs * 0.23)}px ${O}`, paintOrder: "stroke fill", textShadow: `0 ${Math.round(fs * 0.09)}px 0 ${O}`, letterSpacing: 1 }}>
        {c.partes.map(([txt, col], i) => <span key={i} style={{ color: col ?? C.white }}>{txt}</span>)}
      </div>
    </div>
  );
};

// ---------- apertura: el nombre del lugar del escape durante el gancho ----------
const GANCHO = LINEAS.filter((l) => l.tipo === "gancho");
export const A_IN = GANCHO[0] ? Math.min(GANCHO[0].e, 1.0) : 0.6;
export const A_OUT = GANCHO[GANCHO.length - 1]?.e ?? A_IN + 1.6;
export const Apertura: React.FC<{ t: number }> = ({ t }) => {
  if (!GUION.lugar || t < A_IN || t >= A_OUT) return null;
  return <Banner t={t} at={A_IN} until={A_OUT} text={`ATRAPADO EN ${GUION.lugar.toUpperCase()}`} y={300} col="#FFFFFF" size={60} />;
};

// ---------- destello blanco en cada «giro» («Pero…») ----------
const GIROS = LINEAS.filter((l) => l.tipo === "giro").map((l) => l.s);
export const Destellos: React.FC<{ t: number }> = ({ t }) => (
  <>{GIROS.map((c) => (t >= c && t < c + 0.12 ? <AbsoluteFill key={c} style={{ background: "#FFFFFF", opacity: 1 - k(t, c, c + 0.12) }} /> : null))}</>
);

// ---------- rebobinado (bucle): rayas de VHS y ◀◀ ----------
export const Rebobina: React.FC<{ t: number }> = ({ t }) => {
  if (!rebobina(t)) return null;
  const a = Math.min(k(t, BUCLE, BUCLE + 0.2), 1 - k(t, FIN - 0.4, FIN));
  const R = rnd(Math.floor(t * 30) + 1);
  return (
    <AbsoluteFill style={{ opacity: a, pointerEvents: "none" }}>
      {Array.from({ length: 6 }, (_, i) => <div key={i} style={{ position: "absolute", left: 0, right: 0, top: R() * 1920, height: 8 + R() * 26, background: "rgba(255,255,255,0.35)" }} />)}
      <div style={{ position: "absolute", left: 70, top: 300, fontFamily: FONT_BIG, fontSize: 110, color: "#FFFFFF", WebkitTextStroke: `10px ${O}`, paintOrder: "stroke fill", opacity: Math.sin(t * 10) > -0.3 ? 1 : 0.4 }}>◀◀</div>
    </AbsoluteFill>
  );
};

