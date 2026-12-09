// Piezas de pantalla del QUIZ (no se mueven con la cámara). Las pone el motor solo, a partir del guion:
// HUDEscape (etapa, vidas y puertas), TarjetaPregunta (pregunta + A/B/C + lo que elige el personaje + revelación)
// y Cuenta (anillo 5 → 1). Las escenas NO las dibujan.
import React from "react";
import { C, FONT_BIG, k, pop } from "./util";
import { ETAPA, ETAPAS, GUION, Letra, PREGUNTAS, TramoPregunta, marcadorEn } from "./tiempo";
import { ASPECTO } from "./aspecto";

const O = C.ink;
const LETRAS: Letra[] = ["a", "b", "c"];
const COL_LETRA: Record<Letra, string> = { a: C.yellow, b: C.blue, c: C.pink };
const borde = (n: number) => ({ WebkitTextStroke: `${n}px ${O}`, paintOrder: "stroke fill" as const });

const Corazon: React.FC<{ lleno: boolean; s?: number; roto?: number }> = ({ lleno, s = 1, roto = 0 }) => (
  <svg width={54 * s} height={50 * s} viewBox="0 0 54 50" style={{ overflow: "visible" }}>
    <g transform={`translate(27 25) scale(${1 + 0.35 * roto}) translate(-27 -25)`}>
      <path d="M 27 46 Q 3 30 3 16 Q 3 4 15 4 Q 23 4 27 13 Q 31 4 39 4 Q 51 4 51 16 Q 51 30 27 46 Z" fill={lleno ? C.red : "#3A3F52"} stroke={lleno ? O : "#6A7088"} strokeWidth={4} strokeLinejoin="round" />
      {lleno && <path d="M 12 14 Q 14 9 19 9" stroke="#FFFFFF" strokeWidth={4} fill="none" strokeLinecap="round" opacity={0.7} />}
      {!lleno && <path d="M 27 13 L 22 22 L 30 28 L 25 40" stroke="#6A7088" strokeWidth={4} fill="none" strokeLinejoin="round" />}
    </g>
  </svg>
);

const PuertaMini: React.FC<{ abierta: boolean; s?: number }> = ({ abierta, s = 1 }) => (
  <svg width={40 * s} height={52 * s} viewBox="0 0 40 52">
    <path d="M 4 50 L 4 16 Q 4 3 20 3 Q 36 3 36 16 L 36 50 Z" fill={abierta ? C.yellow : "#7A4A26"} stroke={O} strokeWidth={4} strokeLinejoin="round" />
    {abierta
      ? <path d="M 4 50 L 4 16 Q 4 8 12 6 L 14 46 Z" fill="#7A4A26" stroke={O} strokeWidth={3} strokeLinejoin="round" />
      : <><line x1={20} y1={6} x2={20} y2={50} stroke={O} strokeWidth={3} /><circle cx={29} cy={30} r={3.5} fill={C.yellow} stroke={O} strokeWidth={2} /></>}
  </svg>
);

/** el marcador de arriba: ETAPA n/10 · vidas · puertas abiertas de esta etapa */
export const HUDEscape: React.FC<{ t: number }> = ({ t }) => {
  const { abiertas, vidas, ultimo } = marcadorEn(t);
  const vidasMax = GUION.vidas ?? 3;
  const panel: React.CSSProperties = { position: "absolute", top: 90, height: 150, background: "#1C2030", border: "5px solid #FFFFFF", borderRadius: 22, boxShadow: `0 8px 0 ${O}`, boxSizing: "border-box" };
  const golpe = ultimo && t - ultimo.t < 0.6 ? 1 - (t - ultimo.t) / 0.6 : 0;
  const n = Math.max(1, PREGUNTAS.length);
  return (
    <>
      <div style={{ ...panel, left: 70, width: 400, display: "flex", alignItems: "center", gap: 16, paddingLeft: 26 }}>
        <svg width={70} height={78} viewBox="0 0 70 78">
          <path d="M 6 74 L 6 26 L 16 26 L 16 14 L 26 14 L 26 26 L 44 26 L 44 14 L 54 14 L 54 26 L 64 26 L 64 74 Z" fill="#8C93A8" stroke={O} strokeWidth={4} strokeLinejoin="round" />
          <path d="M 26 74 L 26 52 Q 26 42 35 42 Q 44 42 44 52 L 44 74 Z" fill="#3A2A22" stroke={O} strokeWidth={4} />
          <path d="M 35 14 L 35 0 L 50 5 L 35 10" fill={C.red} stroke={O} strokeWidth={3} strokeLinejoin="round" />
        </svg>
        <div style={{ fontFamily: FONT_BIG, fontSize: 48, color: "#FFFFFF", lineHeight: 1 }}>ETAPA</div>
        <div style={{ fontFamily: FONT_BIG, fontSize: 96, color: C.yellow, marginLeft: "auto", marginRight: 26, lineHeight: 1, ...borde(8) }}>
          {ETAPA}<span style={{ fontSize: 50, color: "#FFFFFF" }}>/{ETAPAS}</span>
        </div>
      </div>
      <div style={{ ...panel, left: 560, width: 450, padding: "14px 24px", display: "flex", flexDirection: "column", justifyContent: "space-between" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <span style={{ fontFamily: FONT_BIG, fontSize: 36, color: "#FFFFFF", width: 140 }}>VIDAS</span>
          {Array.from({ length: vidasMax }, (_, i) => <Corazon key={i} lleno={i < vidas} roto={ultimo && !ultimo.ok && i === vidas ? golpe : 0} />)}
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <span style={{ fontFamily: FONT_BIG, fontSize: 36, color: "#FFFFFF", width: 140 }}>PUERTAS</span>
          {Array.from({ length: n }, (_, i) => (
            <div key={i} style={{ transform: `scale(${ultimo?.ok && i === abiertas - 1 ? 1 + 0.4 * golpe : 1})` }}><PuertaMini abierta={i < abiertas} s={n > 4 ? 0.85 : 1} /></div>
          ))}
        </div>
      </div>
    </>
  );
};

/** la tarjeta de la pregunta, con sus 3 respuestas; sola, a partir de los tiempos del guion */
export const TarjetaPregunta: React.FC<{ t: number; tr: TramoPregunta }> = ({ t, tr }) => {
  const P = PREGUNTAS[tr.q];
  if (!P) return null;
  const entra = pop(t, tr.s, 0.32), sale = 1 - k(t, tr.e - 0.3, tr.e);
  const op = tr.opciones ?? { s: tr.s + 0.6, e: tr.s + 2.2 };
  const opAt = (i: number) => op.s + ((op.e - op.s) * i) / 3;
  const eligeAt = tr.elige ? tr.elige.s + (tr.elige.e - tr.elige.s) * 0.55 : 1e9;
  const revelaAt = tr.revela ? tr.revela.s + (tr.revela.e - tr.revela.s) * 0.7 : tr.resultado?.s ?? 1e9;
  const revelado = t >= revelaAt;
  const largoP = P.p.length;
  const fsP = largoP < 34 ? 74 : largoP < 56 ? 64 : largoP < 80 ? 54 : 46;
  const nombre = (GUION.personaje || "TOÑO").toUpperCase();
  return (
    <div style={{ position: "absolute", left: 50, top: 300, width: 980, transform: `scale(${entra * sale})`, transformOrigin: "50% 20%" }}>
      <div style={{ position: "absolute", left: 40, top: -34, zIndex: 2, background: C.yellow, border: `6px solid ${O}`, borderRadius: 18, padding: "2px 24px", fontFamily: FONT_BIG, fontSize: 44, color: O, transform: "rotate(-3deg)", boxShadow: `0 6px 0 ${O}` }}>
        PREGUNTA {tr.q + 1} DE {PREGUNTAS.length}
      </div>
      <div style={{ background: "#FFFDF7", border: `8px solid ${O}`, borderRadius: 34, boxShadow: `0 14px 0 ${O}`, padding: "44px 34px 30px", boxSizing: "border-box" }}>
        <div style={{ fontFamily: FONT_BIG, fontSize: fsP, color: O, textAlign: "center", lineHeight: 1.08, marginBottom: 24 }}>{P.p.toUpperCase()}</div>
        {LETRAS.map((L, i) => {
          const at = opAt(i);
          if (t < at) return <div key={L} style={{ height: 118, marginTop: 16 }} />;
          const pi = pop(t, at, 0.25);
          const esOk = L === P.ok, esElegida = L === P.elige && t >= eligeAt;
          let fondo = "#FFFFFF", tinta = O, opacidad = 1, sacude = 0, escala = 1;
          if (esElegida && !revelado) { fondo = "#FFF6C9"; escala = 1 + 0.025 * Math.sin((t - eligeAt) * 12); }
          if (revelado) {
            const u = k(t, revelaAt, revelaAt + 0.25);
            if (esOk) { fondo = C.green; tinta = "#FFFFFF"; escala = 1 + 0.07 * Math.sin(Math.PI * Math.min(1, (t - revelaAt) / 0.35)); }
            else if (L === P.elige) { fondo = C.red; tinta = "#FFFFFF"; sacude = (t - revelaAt < 0.45 ? Math.sin((t - revelaAt) * 70) * 14 * (1 - (t - revelaAt) / 0.45) : 0); }
            else opacidad = 1 - 0.55 * u;
          }
          const txt = (P[L] || "").toUpperCase();
          return (
            <div key={L} style={{ position: "relative", height: 118, marginTop: 16, display: "flex", alignItems: "center", gap: 22, background: fondo, border: `6px solid ${O}`,
              borderRadius: 26, padding: "0 22px", boxSizing: "border-box", opacity: opacidad, boxShadow: esElegida && !revelado ? `0 0 0 8px ${C.yellow}` : `0 6px 0 ${O}`,
              transform: `translateX(${sacude}px) scale(${pi * escala})`, transformOrigin: "30% 50%" }}>
              <div style={{ width: 84, height: 84, flexShrink: 0, borderRadius: 42, background: COL_LETRA[L], border: `6px solid ${O}`, display: "flex", alignItems: "center", justifyContent: "center",
                fontFamily: FONT_BIG, fontSize: 58, color: O }}>{L.toUpperCase()}</div>
              <div style={{ fontFamily: FONT_BIG, fontSize: txt.length > 24 ? 46 : txt.length > 16 ? 54 : 62, color: tinta, lineHeight: 1, flex: 1 }}>{txt}</div>
              {revelado && (esOk || L === P.elige) && (
                <div style={{ width: 80, height: 80, borderRadius: 40, background: "#FFFFFF", border: `6px solid ${O}`, display: "flex", alignItems: "center", justifyContent: "center",
                  fontFamily: FONT_BIG, fontSize: 56, color: esOk ? C.green : C.red, transform: `scale(${pop(t, revelaAt + (esOk ? 0.05 : 0.15), 0.25)})` }}>{esOk ? "✓" : "✕"}</div>
              )}
              {esElegida && (
                <div style={{ position: "absolute", right: -24, top: -40, transform: `scale(${pop(t, eligeAt, 0.25)}) rotate(4deg)`, background: ASPECTO.camisa, border: `5px solid ${O}`, borderRadius: 16,
                  padding: "0 16px", fontFamily: FONT_BIG, fontSize: 38, color: "#FFFFFF", boxShadow: `0 5px 0 ${O}`, ...borde(6) }}>{nombre} ELIGE</div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};

/** cuenta atrás 5 → 1 (dura lo que dura la línea «cuenta» del narrador) */
export const Cuenta: React.FC<{ t: number; tr: TramoPregunta }> = ({ t, tr }) => {
  const c = tr.cuenta;
  if (!c || t < c.s || t >= c.e + 0.25) return null;
  const u = Math.min(1, (t - c.s) / Math.max(0.5, c.e - c.s));
  const n = Math.max(1, 5 - Math.floor(u * 5));
  const tick = (u * 5) % 1;
  const col = n >= 4 ? C.green : n >= 2 ? C.yellow : C.red;
  const R = 92, L = 2 * Math.PI * R;
  const sc = pop(t, c.s, 0.25) * (1 - k(t, c.e, c.e + 0.25)) * (1 + 0.12 * (1 - Math.min(1, tick * 4)));
  return (
    <div style={{ position: "absolute", left: 540 - 125, top: 1015, width: 250, height: 250, transform: `scale(${sc})` }}>
      <svg width={250} height={250} viewBox="0 0 250 250">
        <circle cx={125} cy={125} r={118} fill="#1C2030" stroke={O} strokeWidth={8} />
        <circle cx={125} cy={125} r={R} fill="none" stroke="#3A3F52" strokeWidth={26} />
        <circle cx={125} cy={125} r={R} fill="none" stroke={col} strokeWidth={26} strokeDasharray={L} strokeDashoffset={L * u} transform="rotate(-90 125 125)" strokeLinecap="round" />
      </svg>
      <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: FONT_BIG, fontSize: 130, color: "#FFFFFF", ...borde(10) }}>{n}</div>
    </div>
  );
};

