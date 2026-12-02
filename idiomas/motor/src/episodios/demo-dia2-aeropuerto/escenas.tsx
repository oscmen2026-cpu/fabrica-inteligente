// REFERENCIA DE CALIDAD — Toño · Día 2 «¡Ganó el aeropuerto!». Úsala como nivel mínimo; no copies su tema.
// Todas las escenas usan un mismo componente (Aeropuerto) porque comparten cámara y lugar; también vale una por escena.
// El motor ya pone: HUD, subtítulos, tarjetas del ganador, lista de frases, votación, destellos y el rebobinado.
import React from "react";
import {
  Bubble, C, Cam, FONT_BIG, Brillos, Estrellitas, Maleta, Mesa, Mundo, Nube, Pasillo, Persona, Pronuncia, Puerta, Stamp,
  Terminal, Tono, TonoProps, Traduce, V, golpeZoom, io, k, lerp, mv, outC, pop, sacude, scr,
} from "../../kit";
import type { Sfx } from "../../Video";

const O = C.ink;
// momentos clave sacados de la voz real (nunca segundos a mano)
const dentro = (id: string, f: number) => V(id).s + (V(id).e - V(id).s) * f;
const T = {
  hookOut: V("s01a").e, intro: V("s01c").s, pase: V("s01d").s, enorme: V("s02a").s, perdido: V("s02c").s,
  guardia: V("s03a").s, excuse: V("s03b").s, gate5: V("s03c").s, senala: V("s03e").s, funciona: V("s03f").s,
  checkin: V("s04a").s, wa: V("s04b").s, window: V("s04c").s, aisle: V("s04d").s, ail: V("s04e").s, ese: V("s04f").s,
  dice: V("s04g").s, wp: dentro("s04g", 0.45), pase2: V("s04h").s,
  migra: V("s05a").s, purpose: V("s05c").s, cual: V("s05d").s, respira: V("s05e").s, business: dentro("s05e", 0.7), sello: V("s05f").s,
  tres: V("s06a").s, up: V("s06b").s,
  pero: V("s07a").s, last: V("s07b").s, vuelo: V("s07c").s, corre: V("s07d").s, cierra: V("s07e").s, avion: V("s07f").s, down: V("s07g").s,
  cards: V("s08a").s, outro: V("s08c").s,
};
const CHOQUE = T.cierra + 0.85;

const LIBRE = { x: 540, y: 1720, s: 0.9 }; // en la terminal / pasillo
const MESA = { x: 330, y: 1820, s: 0.82 }; // frente a un mostrador
const NPC = { x: 830, y: 1170 };

const HOOK: Cam = { cx: 540, cy: 900, z: 2.2 }; // el fotograma 0: primer plano (el bucle vuelve aquí solo)
const CORTES = [T.hookOut, T.intro, T.enorme, T.guardia, T.checkin, T.migra, T.pero, T.cierra, T.cards];

const camAt = (t: number): Cam => {
  let c: Cam;
  if (t < T.hookOut) c = mv(HOOK, { cx: 540, cy: 890, z: 2.4 }, k(t, 0, T.hookOut));
  else if (t < T.intro) c = { cx: 540, cy: 960, z: 1 };
  else if (t < T.enorme) c = mv({ cx: 540, cy: 980, z: 1.0 }, { cx: 560, cy: 940, z: 1.1 }, k(t, T.intro, T.enorme));
  else if (t < T.guardia) c = mv({ cx: 540, cy: 1000, z: 1.0 }, { cx: 540, cy: 1060, z: 0.78 }, io(k(t, T.enorme, T.perdido)));
  else if (t < T.checkin) c = mv({ cx: 540, cy: 1000, z: 1.0 }, { cx: 580, cy: 990, z: 1.08 }, k(t, T.guardia, T.checkin));
  else if (t < T.migra) c = mv({ cx: 600, cy: 990, z: 1.04 }, { cx: 600, cy: 980, z: 1.1 }, k(t, T.checkin, T.migra));
  else if (t < T.pero) c = mv({ cx: 600, cy: 1000, z: 1.0 }, { cx: 620, cy: 960, z: 1.16 }, io(k(t, T.migra, T.respira)));
  else if (t < T.cierra) c = t < T.corre ? mv({ cx: 540, cy: 1000, z: 1.05 }, { cx: 540, cy: 900, z: 1.5 }, io(k(t, T.last, T.vuelo + 0.6))) : { cx: 540, cy: 1060, z: 1.0 };
  else if (t < T.cards) c = mv({ cx: 540, cy: 1000, z: 1.0 }, { cx: 520, cy: 900, z: 1.35 }, io(k(t, CHOQUE, CHOQUE + 0.8)));
  else c = mv({ cx: 540, cy: 960, z: 1.3 }, { cx: 540, cy: 960, z: 1.0 }, io(k(t, T.cards, T.cards + 0.45)));
  return sacude(golpeZoom(c, t, CORTES), t, [CHOQUE]);
};

type Lugar = "terminal" | "info" | "checkin" | "migra" | "pasillo" | "puerta";
const lugarAt = (t: number): Lugar =>
  t >= T.cierra ? "puerta" : t >= T.pero ? "pasillo" : t >= T.migra ? "migra" : t >= T.checkin ? "checkin" : t >= T.guardia ? "info" : "terminal";

const HOOK_POSE = (t: number): TonoProps => ({ t, ...LIBRE, hold: null, eyes: "wide", mouth: "O", brow: -12, sweat: true, handL: [-250, -420], handR: [250, -420] });

const tonoAt = (t: number): TonoProps => {
  if (t < T.intro) return { ...HOOK_POSE(t), headDY: t > T.hookOut + 0.14 ? -14 * Math.sin(Math.PI * k(t, T.hookOut + 0.14, T.hookOut + 0.44)) : 0 };
  const libre: TonoProps = { t, ...LIBRE, hold: null, eyes: "open", mouth: "smile", handL: [-250, -420], handR: [250, -420] };
  if (t < T.enorme) {
    const u = outC(k(t, T.pase, T.pase + 0.3));
    return { ...libre, eyes: t > T.pase ? "sparkle" : "open", mouth: "grin", look: [0.6, -0.6], handR: [lerp(250, 300, u), lerp(-420, -1060, u)] };
  }
  if (t < T.guardia) {
    const lx = Math.sin((t - T.enorme) * 2.2) > 0 ? -0.9 : 0.9;
    return { ...libre, eyes: "wide", mouth: t > T.perdido ? "O" : "o", brow: -12, sweat: t > T.perdido - 2, look: [lx, -0.3], handL: [-200, -760], handR: [200, -760] };
  }
  const mesa: TonoProps = { t, ...MESA, hold: null, eyes: "open", mouth: "smile", look: [1, 0], handL: [-250, -420], handR: [250, -420] };
  if (t < T.checkin) {
    if (t < T.excuse) return { ...mesa, eyes: "up", look: [0.4, -0.9], mouth: "o", handR: [150 + Math.sin(t * 14) * 14, -1060] };
    if (t < T.senala) return { ...mesa, eyes: "open", mouth: "smile", handR: [270, -900] };
    return { ...mesa, eyes: t > T.funciona ? "sparkle" : "open", mouth: t > T.funciona ? "grin" : "smile", look: [1, -0.2] };
  }
  if (t < T.migra) {
    if (t < T.dice) return { ...mesa, eyes: t > T.ese ? "squint" : "open", mouth: "smile", look: [1, -0.2] };
    return { ...mesa, eyes: "sparkle", mouth: "grin", handR: [300, -700] };
  }
  if (t < T.pero) {
    if (t < T.respira) return { ...mesa, eyes: "wide", mouth: "flat", brow: -12, sweat: true, shiver: t > T.purpose ? 0.2 : 0 };
    if (t < T.business) return { ...mesa, eyes: "closed", mouth: "o", handL: [-250, -480], handR: [250, -480] };
    if (t < T.tres) return { ...mesa, eyes: "sparkle", mouth: "grin", handR: [300, -760] };
    const up = t > T.up ? outC(k(t, T.up, T.up + 0.3)) : 0;
    return { ...mesa, eyes: "sparkle", mouth: "grin", handL: [lerp(-250, -300, up), lerp(-420, -1050, up)], handR: [lerp(250, 300, up), lerp(-420, -1050, up)] };
  }
  if (t < T.cierra) {
    if (t < T.corre) return { ...libre, eyes: t > T.vuelo ? "wide" : "open", mouth: t > T.vuelo ? "scream" : "o", brow: -14, sweat: true, look: [0, -0.8], handL: [-220, -800], handR: [220, -800] };
    const ph = (t - T.corre) * 3.2;
    return { ...libre, eyes: "wide", mouth: "scream", brow: -14, sweat: true, walk: ph, handL: [-250 + Math.sin(ph * Math.PI * 2) * 70, -470], handR: [250 - Math.sin(ph * Math.PI * 2) * 70, -470] };
  }
  const u = k(t, T.cierra, CHOQUE);
  if (t < CHOQUE) { const ph = (t - T.cierra) * 3.2; return { ...libre, x: lerp(-260, 520, u), eyes: "wide", mouth: "scream", walk: ph, sweat: true, handL: [-250 + Math.sin(ph * Math.PI * 2) * 70, -470], handR: [250 - Math.sin(ph * Math.PI * 2) * 70, -470] }; }
  if (t < CHOQUE + 1.0) return { ...libre, x: 520 - 40 * outC(k(t, CHOQUE, CHOQUE + 0.3)), eyes: "x", mouth: "O", rot: -6 * Math.exp(-(t - CHOQUE) * 4) * Math.sin((t - CHOQUE) * 20) };
  if (t < T.cards) return { ...libre, x: 480, eyes: "tired", mouth: "disgust", brow: -10, look: [-0.8, -0.3], handL: [-250, -420], handR: [250, -420] };
  const lx = Math.sin((t - T.cards) * 2.6) > 0 ? -0.8 : 0.8;
  return { ...libre, x: 480, eyes: "up", look: [lx, -0.9], mouth: "o" };
};

// ---------- piezas propias de este episodio (en coordenadas de pantalla) ----------
const Pase: React.FC<{ t: number; at: number; until: number; asiento?: boolean }> = ({ t, at, until, asiento = false }) => {
  if (t < at || t >= until) return null;
  const p = pop(t, at, 0.3) * Math.min(1, (until - t) / 0.15);
  return (
    <div style={{ position: "absolute", left: 600, top: 470, width: 420, transform: `scale(${p}) rotate(7deg)`, background: "#FFFFFF", border: `6px solid ${O}`, borderRadius: 22, boxShadow: `0 10px 0 ${O}`, overflow: "hidden" }}>
      <div style={{ background: C.blue, padding: "10px 22px", fontFamily: FONT_BIG, fontSize: 42, color: "#FFFFFF" }}>BOARDING PASS</div>
      <div style={{ padding: "12px 22px", fontFamily: FONT_BIG, color: O }}>
        <div style={{ fontSize: 40 }}>FLIGHT 22 · <span style={{ color: C.red }}>GATE 5</span></div>
        <div style={{ fontSize: 34, color: asiento ? "#1E7A43" : "#6A6A6A" }}>{asiento ? "SEAT 12A · WINDOW ✓" : "PASSENGER: TOÑO"}</div>
      </div>
    </div>
  );
};
const LastCall: React.FC<{ t: number }> = ({ t }) => {
  if (t < T.last || t >= T.cierra + 1.0) return null;
  const on = Math.sin((t - T.last) * 12) > -0.2;
  return (
    <div style={{ position: "absolute", left: 0, right: 0, top: 380, display: "flex", justifyContent: "center", transform: `scale(${pop(t, T.last, 0.3)})` }}>
      <div style={{ background: on ? C.red : "#8E1E26", border: `7px solid ${O}`, borderRadius: 22, boxShadow: `0 10px 0 ${O}`, padding: "14px 40px", fontFamily: FONT_BIG, fontSize: 76, color: "#FFFFFF", letterSpacing: 2 }}>LAST CALL · FLIGHT 22</div>
    </div>
  );
};
const ICONO_VENTANA = <g stroke={O} strokeWidth={7}><rect x={40} y={8} width={90} height={114} rx={44} fill="#FFFFFF" /><rect x={52} y={22} width={66} height={86} rx={33} fill="#8FD0FF" /></g>;
const ICONO_PASILLO = <g stroke={O} strokeWidth={6}>{[0, 1, 2].map((r) => <g key={r}><rect x={14} y={14 + r * 38} width={40} height={30} rx={6} fill={C.blue} /><rect x={116} y={14 + r * 38} width={40} height={30} rx={6} fill={C.blue} /></g>)}<path d="M 85 10 L 85 120" stroke={C.red} strokeWidth={10} strokeDasharray="14 10" /></g>;
const ICONO_FLECHA = <path d="M 14 50 L 104 50 L 104 22 L 158 65 L 104 108 L 104 80 L 14 80 Z" fill="#FFFFFF" stroke={O} strokeWidth={7} strokeLinejoin="round" />;

const Aeropuerto: React.FC<{ t: number }> = ({ t }) => {
  const cam = camAt(t);
  const tp = tonoAt(t);
  const lugar = lugarAt(t);
  const guardiaMano = t >= T.senala ? outC(k(t, T.senala, T.senala + 0.35)) * (1 - k(t, T.checkin - 0.4, T.checkin)) : 0;
  const agenteMano = t >= T.pase2 - 0.3 && t < T.pase2 + 0.6 ? Math.sin(Math.PI * k(t, T.pase2 - 0.3, T.pase2 + 0.6)) : 0;
  const [bTx, bTy] = scr(cam, MESA.x + 60, MESA.y - 1120 * MESA.s); // sobre la cabeza de Toño en el mostrador
  const [bNx, bNy] = scr(cam, NPC.x - 40, NPC.y - 640); // sobre el personaje del mostrador
  const [bLx, bLy] = scr(cam, LIBRE.x + 40, LIBRE.y - 1120 * LIBRE.s);
  const off = t >= T.corre ? (t - T.corre) * 900 : 0;
  const cierre = io(k(t, T.cierra + 0.1, CHOQUE - 0.05));
  const avX = lerp(-40, 700, k(t, T.avion, T.avion + 2.6));
  const avR = -14 * k(t, T.avion + 0.6, T.avion + 1.6);
  const maletaLibre = lugar === "terminal" || lugar === "pasillo";
  return (
    <>
      <Mundo cam={cam}>
        {lugar === "terminal" && <Terminal t={t} />}
        {(lugar === "info" || lugar === "checkin" || lugar === "migra") && <Terminal t={t} pantalla={false} carteles={false} />}
        {lugar === "info" && <Persona t={t} x={NPC.x} y={NPC.y} animo={t > T.funciona ? "sonrie" : "seria"} mano={guardiaMano} dir={1} manoAlta={160} camisa="#2E4A7A" gorra="#1C2B4A" bigote insignia="INFO" pelo="#2B1A10" piel="#C98E62" />}
        {lugar === "checkin" && <Persona t={t} x={NPC.x} y={NPC.y} animo="sonrie" habla={t >= T.wa && t < T.window} mano={agenteMano} camisa={C.red} coleta pelo="#6B3A1E" insignia="NY AIR" />}
        {lugar === "migra" && <Persona t={t} x={NPC.x} y={NPC.y} animo={t > T.sello ? "sonrie" : "ceno"} habla={t >= T.purpose && t < T.cual} camisa="#3B5A8C" gorra="#1C2B4A" bigote insignia="USA" pelo="#3B2414" piel="#E2B48A" />}
        {lugar === "info" && <Mesa letrero="INFO" col="#5470A8" />}
        {lugar === "checkin" && <Mesa letrero="CHECK-IN" col={C.red} />}
        {lugar === "migra" && <Mesa letrero="IMMIGRATION" col="#3B4A63" cabina />}
        {lugar === "pasillo" && <Pasillo t={t} off={off} />}
        {lugar === "puerta" && <Puerta t={t} cierre={cierre} avionX={avX} avionR={avR} luz={Math.sin(t * 10) > 0 ? 1 : 0} />}
        {maletaLibre && <Maleta x={LIBRE.x + (lugar === "pasillo" && t >= T.corre ? -330 : 330)} y={LIBRE.y} s={0.85} r={lugar === "pasillo" && t >= T.corre ? 18 + Math.sin(t * 20) * 4 : 0} />}
        {(lugar === "info" || lugar === "checkin" || lugar === "migra") && <Maleta x={90} y={MESA.y} s={0.72} />}
        {lugar === "puerta" && <Maleta x={t < CHOQUE ? tp.x - 330 : 120} y={LIBRE.y} s={0.85} r={t < CHOQUE ? 18 : -70} />}
        {/* t desplazado 1,5 s: el fotograma 0 no cae en un parpadeo (bucle limpio) */}
        <Tono {...tp} t={t + 1.5} />
        {t >= T.funciona && t < T.checkin && <Brillos t={t} cx={MESA.x} cy={MESA.y - 900 * MESA.s} a={1 - k(t, T.checkin - 0.3, T.checkin)} r={240} />}
        {t >= T.business && t < T.pero && <Brillos t={t} cx={MESA.x + 60} cy={MESA.y - 760 * MESA.s} r={330} />}
        <Estrellitas t={t} at={CHOQUE} x={tp.x} y={LIBRE.y - 1080 * LIBRE.s} />
        <Nube t={t} at={T.guardia - 0.05} x={540} y={1200} />
        <Nube t={t} at={T.pero - 0.05} x={540} y={1100} />
      </Mundo>
      <Pase t={t} at={T.pase} until={T.enorme} />
      <Bubble t={t} at={T.perdido} until={T.guardia} x={bLx} y={bLy} text="???" size={84} />
      <Bubble t={t} at={T.guardia + 1.0} until={T.excuse} x={bTx + 40} y={bTy} text="¡AJÁ!" bg="#FFF6C9" size={80} />
      <Bubble t={t} at={T.excuse + 0.68} until={T.gate5} x={bTx + 110} y={bTy} text="EXCUSE ME…" bg="#E2FFE9" ink="#1E7A43" />
      <Bubble t={t} at={T.gate5} until={T.senala} x={bTx + 230} y={bTy} text="EXCUSE ME, WHERE IS GATE 5?" bg="#E2FFE9" ink="#1E7A43" size={50} />
      <Traduce t={t} at={T.senala} until={T.checkin} x={760} en="GATE 5 →" es="por aquí" col={C.yellow} icono={ICONO_FLECHA} />
      <Bubble t={t} at={T.wa} until={T.window} x={bNx - 120} y={bNy} text="WINDOW OR AISLE?" cola="der" size={60} />
      <Traduce t={t} at={T.window} until={T.ail} x={300} en="WINDOW" es="ventana" col={C.blue} icono={ICONO_VENTANA} />
      <Traduce t={t} at={T.aisle} until={T.ail} x={780} en="AISLE" es="pasillo" col={C.yellow} icono={ICONO_PASILLO} rot={3} />
      <Pronuncia t={t} at={T.ail} until={T.dice} palabra="AISLE" tacha={[2]} tachaAt={T.ese + 0.1} dice="SE DICE «AIL»" />
      <Bubble t={t} at={T.wp} until={T.pase2} x={bTx + 150} y={bTy} text="WINDOW, PLEASE!" bg="#FFF6C9" />
      <Pase t={t} at={T.pase2} until={T.migra} asiento />
      <Bubble t={t} at={T.purpose} until={T.respira} x={bNx - 220} y={bNy} text="WHAT'S THE PURPOSE OF YOUR VISIT?" cola="der" size={44} />
      <Bubble t={t} at={T.business} until={T.tres} x={bTx + 110} y={bTy} text="BUSINESS!" bg="#E2FFE9" ink="#1E7A43" mark="ok" markAt={T.business + 0.4} size={76} />
      <Stamp t={t} at={T.sello} until={T.tres} x={770} y={635} text="APPROVED" col={C.green} />
      <LastCall t={t} />
    </>
  );
};

export const ESCENAS: Record<string, React.FC<{ t: number }>> = {
  s01: Aeropuerto, s02: Aeropuerto, s03: Aeropuerto, s04: Aeropuerto, s05: Aeropuerto, s06: Aeropuerto, s07: Aeropuerto, s08: Aeropuerto, s09: Aeropuerto,
};

export const SONIDOS: { s: Sfx; t: number; v?: number }[] = [
  { s: "pop", t: T.pase, v: 1.2 }, { s: "ding", t: T.pase + 0.2, v: 0.5 },
  { s: "whoosh", t: T.enorme, v: 1 }, { s: "campana", t: T.enorme + 0.5, v: 0.4 },
  { s: "pop", t: T.perdido }, { s: "ding", t: T.guardia + 1.0, v: 0.8 },
  { s: "pop", t: T.excuse + 0.68 }, { s: "pop", t: T.gate5 }, { s: "whoosh", t: T.senala }, { s: "dings", t: T.funciona, v: 0.9 },
  { s: "pop", t: T.wa }, { s: "pop", t: T.window }, { s: "pop", t: T.aisle }, { s: "pop", t: T.ail, v: 1.2 }, { s: "whoosh", t: T.ese + 0.1, v: 0.8 },
  { s: "pop", t: T.wp }, { s: "chirp", t: T.pase2 + 0.2 },
  { s: "golpe", t: T.migra, v: 0.6 }, { s: "pop", t: T.purpose }, { s: "pop", t: T.business }, { s: "sello", t: T.sello },
  { s: "alarma", t: T.last }, { s: "pasos", t: T.corre }, { s: "pasos", t: T.corre + 1.0 }, { s: "puerta", t: T.cierra + 0.1 },
  { s: "golpe", t: CHOQUE, v: 1.2 }, { s: "boing", t: CHOQUE + 0.05, v: 0.7 }, { s: "avion", t: T.avion, v: 0.8 },
];
