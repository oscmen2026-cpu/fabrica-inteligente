// MOTOR (no lo edita Claude): capas automáticas que salen del guion.
// HUD de días y nivel, subtítulos, tarjetas del ganador al inicio, lista de frases, destello de «giro»,
// votación final y el rebobinado del bucle.
import React from "react";
import { AbsoluteFill } from "remotion";
import { C, FONT_BIG, io, k, lerp, outC, pop, rnd } from "./kit/util";
import { BUCLE, FIN, GUION, LINEAS, rebobina, tipo } from "./kit/tiempo";
import { Banner, ChoiceCard, Confetti, HUD, Stamp, VS } from "./kit/ui";

const O = C.ink;

// ---------- nivel del idioma (sube y baja con las líneas que llevan "nivel") ----------
const CAMBIOS = LINEAS.filter((l) => typeof l.nivel === "number").map((l) => ({ t: l.s, n: l.nivel as number }));
export const nivelEn = (t: number) => {
  let n = GUION.nivelInicial ?? 0;
  let flash = 0, delta: { s: string; d: number } | undefined;
  for (const c of CAMBIOS) {
    if (t < c.t) break;
    const prev = n;
    n = lerp(prev, c.n, outC(k(t, c.t, c.t + (c.n < prev ? 0.3 : 0.5))));
    const d = c.n - prev;
    if (d < 0 && t < c.t + 0.8) flash = 1 - k(t, c.t, c.t + 0.8);
    if (t < c.t + 1.2) delta = { s: `${d > 0 ? "+" : ""}${Math.round(d)}%`, d: (t - c.t) / 1.2 };
    n = t >= c.t + 0.5 ? c.n : n;
  }
  return { n, flash, delta };
};

export const Marcador: React.FC<{ t: number }> = ({ t }) => {
  const { n, flash, delta } = nivelEn(t);
  return <HUD t={t} days={GUION.diasRestantes} dayFlip={0} glow={Math.max(0, Math.min(100, n))} glowFlash={flash} glowDelta={delta?.s} deltaT={delta?.d} idioma={(GUION.idioma || "inglés").toUpperCase()} />;
};

// ---------- subtítulos: cada línea se parte en trozos cortos; *palabra* = amarillo, «frase» = verde ----------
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
    if (dentro(cur) && largo(cur) < 34) continue; // no partir una frase en inglés corta
    if ((fin && largo(cur) >= 10) || largo(cur) >= 22 || cur.length >= 5) { out.push(cur.join(" ")); cur = []; }
  }
  if (cur.length) { if (out.length && largo(cur) < 7) out[out.length - 1] += " " + cur.join(" "); else out.push(cur.join(" ")); }
  return out;
};
// recorre el texto: «…» pone verde (comillas incluidas), *…* pone amarillo (los asteriscos no se ven)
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
const TROZOS: Trozo[] = LINEAS.filter((l) => !l.nosub && l.txt?.trim()).flatMap((l, i) => {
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
// cada trozo dura hasta que empieza el siguiente (sin huecos en blanco cortos)
TROZOS.forEach((x, i) => { const sig = TROZOS[i + 1]; if (sig && sig.s - x.e < 0.6) x.e = sig.s; else x.e += 0.3; });

export const Subtitulos: React.FC<{ t: number }> = ({ t }) => {
  const c = TROZOS.find((x) => t >= x.s && t < x.e);
  if (!c) return null;
  const p = pop(t, c.s, 0.22);
  const sc = (0.92 + 0.08 * p) * (c.grande ? 1.6 : 1);
  return (
    <div style={{ position: "absolute", left: 60, right: 60, top: c.grande ? 1270 : 1330, display: "flex", justifyContent: "center", textAlign: "center" }}>
      <div style={{ fontFamily: FONT_BIG, fontSize: 96, lineHeight: 1.04, color: C.white, transform: `scale(${sc})`, opacity: Math.min(1, p * 3),
        WebkitTextStroke: `22px ${O}`, paintOrder: "stroke fill", textShadow: `0 9px 0 ${O}`, letterSpacing: 1 }}>
        {c.partes.map(([txt, col], i) => <span key={i} style={{ color: col ?? C.white }}>{txt}</span>)}
      </div>
    </div>
  );
};

// ---------- apertura: la tarjeta que ganó en los comentarios ----------
const GANCHO = LINEAS.filter((l) => l.tipo === "gancho");
export const H_IN = GANCHO[0] ? Math.min(GANCHO[0].e, 1.2) : 0.8;
export const H_OUT = GANCHO[1]?.e ?? H_IN + 1.6;
export const H_SELLO = H_IN + 0.14;
export const Apertura: React.FC<{ t: number }> = ({ t }) => {
  const gana = GUION.ganador, pierde = GUION.perdedor;
  if (!gana || t < H_IN || t >= H_OUT) return null;
  const winE = io(k(t, H_IN, H_IN + 0.3));
  const caeD = Math.max(0, t - H_IN);
  return (
    <>
      {pierde && <ChoiceCard op={pierde} t={t} x={780 + caeD * 120} y={430 + 1600 * caeD * caeD} rot={5 + caeD * 40} s={1} dim={winE} sub="¿PRIMERO?" />}
      <ChoiceCard op={gana} t={t} x={lerp(pierde ? 300 : 540, 540, winE)} y={lerp(430, 560, winE)} rot={lerp(-5, -3, winE)} s={lerp(1, 1.3, winE) * (t > H_OUT - 0.2 ? 1 - outC(k(t, H_OUT - 0.2, H_OUT)) : 1)} sub="¿PRIMERO?" />
      <Banner t={t} at={H_IN + 0.08} text="¡LO ELIGIERON USTEDES!" y={268} col="#FFFFFF" />
      {t < H_OUT - 0.2 && <Stamp t={t} at={H_SELLO} x={560} y={700} />}
      <Confetti t={t} at={H_SELLO} x={540} y={540} />
    </>
  );
};

// ---------- repaso: lista de las frases aprendidas con ✓ ----------
const REPASO = tipo("repaso");
const R_FIN = REPASO ? (LINEAS.find((l) => l.s > REPASO.s && typeof l.nivel === "number")?.e ?? REPASO.e + 2.2) + 0.2 : 0;
export const Repaso: React.FC<{ t: number }> = ({ t }) => {
  const frases = GUION.frases ?? [];
  if (!REPASO || !frases.length || t < REPASO.s || t >= R_FIN) return null;
  const p = pop(t, REPASO.s, 0.3) * Math.min(1, (R_FIN - t) / 0.15);
  return (
    <div style={{ position: "absolute", left: 90, top: 420, width: 900, transform: `scale(${p}) rotate(-2deg)`, background: "#FFFDF0", border: `7px solid ${O}`, borderRadius: 30, boxShadow: `0 12px 0 ${O}`, padding: "26px 36px", boxSizing: "border-box" }}>
      {frases.slice(0, 4).map((f, i) => {
        const at = REPASO.s + 0.15 + i * 0.45;
        const txt = f.en.toUpperCase();
        return (
          <div key={i} style={{ display: "flex", alignItems: "center", gap: 24, margin: "10px 0" }}>
            <div style={{ width: 84, height: 84, flexShrink: 0, borderRadius: 20, border: `6px solid ${O}`, background: t >= at ? C.green : "#FFFFFF", display: "flex", alignItems: "center", justifyContent: "center",
              fontFamily: FONT_BIG, fontSize: 64, color: "#FFFFFF", transform: `scale(${t >= at ? pop(t, at, 0.22) : 1})` }}>{t >= at ? "✓" : ""}</div>
            <div style={{ fontFamily: FONT_BIG, fontSize: txt.length > 22 ? 48 : 60, color: O, lineHeight: 1 }}>{txt}</div>
          </div>
        );
      })}
    </div>
  );
};

// ---------- votación del día siguiente ----------
const VOTO = LINEAS.filter((l) => l.tipo === "votacion");
const CTA = tipo("cta");
export const V_IN = VOTO[0]?.s ?? 0;
export const Votacion: React.FC<{ t: number }> = ({ t }) => {
  const [a, b] = GUION.opciones ?? [];
  if (!VOTO.length || !a || !b || t < V_IN || t >= BUCLE) return null;
  const aIn = V_IN + 0.3, bIn = VOTO[1] ? VOTO[1].s + 0.1 : V_IN + 1.4;
  const sale = 1 - k(t, BUCLE - 0.25, BUCLE);
  const lat = (sg: number) => (CTA && t > CTA.s ? 1 + 0.07 * Math.max(0, sg * Math.sin((t - CTA.s) * 7)) : 1);
  return (
    <>
      <AbsoluteFill style={{ background: "rgba(10,12,20,0.35)", opacity: k(t, V_IN, V_IN + 0.3) * sale }} />
      <ChoiceCard op={a} t={t} x={300} y={600} rot={-5} s={pop(t, aIn, 0.3) * lat(1) * sale} />
      <ChoiceCard op={b} t={t} x={780} y={600} rot={5} s={pop(t, bIn, 0.3) * lat(-1) * sale} />
      {t < BUCLE - 0.2 && <VS t={t} at={bIn + 0.3} x={540} y={600} />}
      {CTA && <Banner t={t} at={CTA.s} until={BUCLE} text="¿TÚ QUÉ ELIGES?" y={800} />}
    </>
  );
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
