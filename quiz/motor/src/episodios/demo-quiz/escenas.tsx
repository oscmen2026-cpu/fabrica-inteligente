// Episodio de referencia del quiz de escape: «Don Chuy y las tres puertas» (etapa 3, en el castillo).
// La tarjeta de la pregunta, la cuenta atrás, la revelación, los sellos y el HUD los pone el motor solo:
// aquí solo se dibuja el lugar, la puerta, las trampas y al personaje reaccionando.
import React from "react";
import {
  Mundo, Cam, camara, golpeZoom, sacude, scr, Tono, TonoProps, Bubble, Brillos, Estrellitas,
  Castillo, PuertaEscape, Jaula, ASPECTO, altoCabeza, TRAMOS, V, esc, k, io, outC, lerp,
} from "../../kit";
import type { Sfx } from "../../Video";
import G from "./guion.json";

const GENERAL: Cam = { cx: 540, cy: 960, z: 1 };
const PIE = 1880; // los pies del personaje
const cabezaY = (y: number, s: number) => y - altoCabeza(ASPECTO) * s; // centro de la cabeza en el mundo

// ---------- S01: gancho. Primer plano del susto y la cámara se abre al salón con la puerta cerrada ----------
const S01: React.FC<{ t: number }> = ({ t }) => {
  const s = 0.85, cy = cabezaY(PIE, s);
  let cam = camara(t, [
    { t: 0, cx: 540, cy, z: 2.3 }, { t: V("s01b").s + 0.4, cx: 540, cy: cy + 60, z: 1.6 },
    { t: V("s01c").s, cx: 540, cy: 1180, z: 1.05 }, { t: esc("s01").e, cx: 540, cy: 1140, z: 1.0 },
  ]);
  cam = golpeZoom(cam, t, [V("s01b").s, V("s01c").s]);
  const mira = t > V("s01c").s ? [0, -0.6] as [number, number] : [0.3, -0.2] as [number, number];
  const pose: Partial<TonoProps> = t < V("s01c").s
    ? { eyes: "wide", mouth: "scream", brow: -14, sweat: true, handL: [-300, -1000], handR: [300, -1000], shiver: 0.4 }
    : { eyes: "up", mouth: "o", brow: -8, handR: [160, -1030], handL: [-250, -420] };
  return (
    <Mundo cam={cam} fondo="#4E5468">
      <Castillo t={t} />
      <PuertaEscape x={540} y={1500} t={t} s={1} />
      <Tono t={t + 1.5} x={540} y={PIE} s={s} look={mira} {...pose} />
    </Mundo>
  );
};

// ---------- una pregunta: el personaje a la izquierda, la puerta a la derecha ----------
const PX = 270, PS = 0.6, DX = 830;
const Pregunta: React.FC<{ t: number; q: number; sid: string }> = ({ t, q, sid }) => {
  const tr = TRAMOS[q];
  const e = esc(sid);
  const r = tr.resultado;
  const revela = tr.revela ? tr.revela.s + (tr.revela.e - tr.revela.s) * 0.7 : e.e;
  const abre = r?.ok ? io(k(t, r.s, r.s + 0.9)) : 0;
  const jaula = r && !r.ok ? outC(k(t, r.s, r.s + 0.35)) : 0;
  // cámara: plano general que se acerca despacio; tras acertar, se acerca a la puerta abierta
  let cam: Cam = camara(t, [
    { t: e.s, ...GENERAL, z: 1.04 }, { t: r?.s ?? e.e, ...GENERAL, z: 1.0 },
    ...(r?.ok ? [{ t: r.s + 0.9, cx: 700, cy: 1150, z: 1.12 }, { t: e.e, cx: 760, cy: 1150, z: 1.25 }] : [{ t: e.e, ...GENERAL, z: 1.0 }]),
  ]);
  cam = golpeZoom(cam, t, [tr.s, revela]);
  if (r && !r.ok) cam = sacude(cam, t, [r.s + 0.35], 26);
  // poses del personaje según el momento
  const fase = (x?: { s: number }) => !!x && t >= x.s;
  let pose: Partial<TonoProps> = { eyes: "up", mouth: "o", handR: [160, -1030], handL: [-250, -420], look: [0.5, -0.8] };
  if (fase(tr.opciones)) pose = { eyes: "open", mouth: "flat", brow: -6, handR: [170, -1000], handL: [-250, -420], look: [0.4, -0.9] };
  if (fase(tr.cuenta)) pose = { eyes: "squint", mouth: "chatter", brow: -14, sweat: true, handL: [-200, -780], handR: [200, -780], shiver: 0.25 };
  if (fase(tr.elige)) pose = { eyes: "sparkle", mouth: "grin", handR: [330, -1060], handL: [-250, -420], look: [0.6, -0.6] };
  if (t >= revela) pose = { eyes: "wide", mouth: "O", brow: 4, handL: [-260, -700], handR: [260, -700], look: [0.6, -0.7] };
  if (r && t >= r.s) pose = r.ok
    ? { eyes: "sparkle", mouth: "grin", handL: [-300, -1060], handR: [300, -1060], look: [0.8, 0] }
    : { eyes: "x", mouth: "scream", brow: -14, sweat: true, handL: [-300, -1000], handR: [300, -1000] };
  const salta = r?.ok && t >= r.s ? -Math.abs(Math.sin((t - r.s) * 9)) * 40 * (1 - k(t, r.s, r.s + 1.2)) : 0;
  const [bx, by] = scr(cam, PX + 60, cabezaY(PIE, PS) - 140);
  return (
    <>
      <Mundo cam={cam} fondo="#4E5468">
        <Castillo t={t} />
        <PuertaEscape x={DX} y={1500} t={t} s={0.78} abre={abre} />
        {abre > 0.6 && <Brillos t={t} cx={DX} cy={1250} a={Math.min(1, (abre - 0.6) * 3)} r={260} />}
        <Tono t={t + 1.5} x={PX} y={PIE + salta} s={PS} {...pose} />
        {jaula > 0 && <Jaula x={PX} y={PIE + 10} baja={jaula} s={0.62} />}
        {r && !r.ok && <Estrellitas t={t} at={r.s + 0.35} x={PX} y={cabezaY(PIE, PS) - 140} />}
      </Mundo>
      {/* el personaje dice su respuesta en un bocadillo */}
      {tr.elige && <Bubble t={t} at={tr.elige.s + (tr.elige.e - tr.elige.s) * 0.55} until={revela} x={bx + 130} y={by} text={`¡LA ${(QUE[q] || "a").toUpperCase()}!`} size={70} />}
    </>
  );
};
// la letra que dice el personaje en cada pregunta (sale del guion)
const QUE = (G as unknown as { preguntas: { elige: string }[] }).preguntas.map((p) => p.elige);

const S02: React.FC<{ t: number }> = ({ t }) => <Pregunta t={t} q={0} sid="s02" />;
const S03: React.FC<{ t: number }> = ({ t }) => <Pregunta t={t} q={1} sid="s03" />;
const S04: React.FC<{ t: number }> = ({ t }) => <Pregunta t={t} q={2} sid="s04" />;

// ---------- S05: giro (la última puerta tiene dos candados) y bucle ----------
const S05: React.FC<{ t: number }> = ({ t }) => {
  const giro = V("s05a").s;
  let cam = camara(t, [
    { t: esc("s05").s, cx: 540, cy: 1150, z: 1.0 }, { t: giro + 0.25, cx: 540, cy: 1150, z: 1.5 },
    { t: V("s05c").s, cx: 540, cy: 1200, z: 1.15 }, { t: esc("s05").e, cx: 540, cy: 1260, z: 1.3 },
  ]);
  cam = sacude(golpeZoom(cam, t, [giro, V("s05b").s]), t, [giro]);
  const s = 0.66;
  const pose: Partial<TonoProps> = t < giro
    ? { eyes: "sparkle", mouth: "grin", handL: [-300, -1060], handR: [300, -1060] }
    : t < V("s05c").s ? { eyes: "wide", mouth: "scream", brow: -16, sweat: true, handL: [-320, -1000], handR: [320, -1000], shiver: 0.5 }
      : { eyes: "up", mouth: "o", brow: -6, handR: [160, -1030], handL: [-250, -420], look: [0.5, -0.9] };
  // segundo candado (más grande, rojo) que cae en el giro
  const cae = outC(k(t, giro, giro + 0.3));
  return (
    <Mundo cam={cam} fondo="#4E5468">
      <Castillo t={t} luz={lerp(1, 0.75, k(t, giro, giro + 0.4))} />
      <PuertaEscape x={620} y={1500} t={t} s={1} color="#6B3A1E" />
      <g transform={`translate(${650} ${lerp(400, 1150, cae)}) scale(1.6)`}>
        <path d="M -26 0 L -26 -30 Q -26 -60 0 -60 Q 26 -60 26 -30 L 26 0" stroke="#201C21" strokeWidth={22} fill="none" />
        <rect x={-44} y={-4} width={88} height={76} rx={14} fill="#F04452" stroke="#201C21" strokeWidth={8} />
        <circle cx={0} cy={26} r={9} fill="#201C21" />
      </g>
      <Tono t={t + 1.5} x={250} y={PIE} s={s} look={[0.6, -0.5]} {...pose} />
    </Mundo>
  );
};

export const ESCENAS: Record<string, React.FC<{ t: number }>> = { s01: S01, s02: S02, s03: S03, s04: S04, s05: S05 };
export const SONIDOS: { s: Sfx; t: number; v?: number }[] = [
  { s: "alarma", t: 0.1, v: 0.7 },
  { s: "golpe", t: V("s05a").s + 0.3, v: 1 },
  { s: "boing", t: V("s03f").s + 0.35, v: 0.9 },
];
