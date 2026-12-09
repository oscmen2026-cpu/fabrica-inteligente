// «Puerta del Corazón»: Don Chuy en el pasillo de roble del castillo. Cada puerta lleva un candado con forma de corazón.
// La tarjeta, las respuestas, la cuenta atrás, la revelación, los sellos y el HUD los pone el motor.
import React from "react";
import {
  Mundo, Cam, camara, golpeZoom, sacude, scr, Tono, TonoProps, Bubble, Brillos, Estrellitas,
  Castillo, PuertaEscape, Jaula, ASPECTO, altoCabeza, TRAMOS, PREGUNTAS, C, V, esc, k, io, outC, lerp, pop, rnd,
} from "../../kit";
import type { Sfx } from "../../Video";

const O = C.ink;
const GENERAL: Cam = { cx: 540, cy: 960, z: 1 };
const PIE = 1880;
const cabezaY = (y: number, s: number) => y - altoCabeza(ASPECTO) * s;
const ROBLE = "#9A6232";

// ---------- candado con forma de corazón (centro en x, y) ----------
const CandadoCorazon: React.FC<{ x: number; y: number; t: number; s?: number; rot?: number; cae?: number; brillo?: number }> = ({ x, y, t, s = 1, rot = 0, cae = 0, brillo = 1 }) => {
  if (cae >= 1) return null;
  const late = 1 + 0.06 * Math.max(0, Math.sin(t * 7.3)) * brillo;
  const dy = cae * cae * 520, dx = cae * 60;
  const corazon = "M 0 70 C -60 30 -95 0 -95 -35 C -95 -75 -45 -90 0 -50 C 45 -90 95 -75 95 -35 C 95 0 60 30 0 70 Z";
  return (
    <g transform={`translate(${x + dx} ${y + dy}) rotate(${rot + cae * 80}) scale(${s * late})`} opacity={1 - cae}>
      <circle r={150} fill="#FF6B7A" opacity={0.18 * brillo + 0.08 * Math.sin(t * 5)} />
      <path d="M -40 -50 L -40 -95 Q -40 -140 0 -140 Q 40 -140 40 -95 L 40 -50" stroke={O} strokeWidth={30} fill="none" />
      <path d="M -40 -50 L -40 -95 Q -40 -140 0 -140 Q 40 -140 40 -95 L 40 -50" stroke="#C9CED9" strokeWidth={16} fill="none" />
      <path d={corazon} fill={C.red} stroke={O} strokeWidth={10} strokeLinejoin="round" />
      <path d="M -62 -45 Q -60 -66 -38 -68" stroke="#FFFFFF" strokeWidth={12} fill="none" strokeLinecap="round" opacity={0.7} />
      <circle cx={0} cy={-8} r={13} fill={O} /><rect x={-5} y={-2} width={10} height={30} rx={4} fill={O} />
    </g>
  );
};

// ---------- pasillo de roble: el castillo con vigas y paneles de madera ----------
const Pasillo: React.FC<{ t: number; luz?: number; sombra?: number }> = ({ t, luz = 1, sombra = 0 }) => (
  <g>
    <Castillo t={t} luz={1} />
    {/* zócalo de paneles de roble */}
    {Array.from({ length: 14 }, (_, i) => {
      const x = -700 + i * 190;
      return <rect key={i} x={x + 8} y={1180} width={174} height={300} rx={14} fill={i % 2 ? "#8A5530" : ROBLE} stroke={O} strokeWidth={8} />;
    })}
    <rect x={-700} y={1160} width={2480} height={34} rx={8} fill="#6B3F22" stroke={O} strokeWidth={8} />
    {/* vigas del techo */}
    {[-200, 140, 540, 940, 1280].map((x) => <rect key={x} x={x - 30} y={-600} width={60} height={700} fill="#6B3F22" stroke={O} strokeWidth={8} />)}
    <rect x={-700} y={80} width={2480} height={50} fill="#6B3F22" stroke={O} strokeWidth={8} />
    {/* sombra que cruza al fondo */}
    {sombra > 0 && (
      <g transform={`translate(${lerp(-300, 1400, sombra)} 1180)`} opacity={0.55}>
        <ellipse cx={0} cy={-260} rx={70} ry={80} fill="#0B0D18" />
        <path d="M -110 0 Q -120 -200 -40 -200 L 40 -200 Q 120 -200 110 0 Z" fill="#0B0D18" />
        <circle cx={-22} cy={-266} r={9} fill={C.yellow} /><circle cx={22} cy={-266} r={9} fill={C.yellow} />
      </g>
    )}
    {luz < 1 && <rect x={-700} y={-600} width={2480} height={3100} fill="#0B0D18" opacity={1 - luz} />}
  </g>
);

// ---------- S01: gancho ----------
const S01: React.FC<{ t: number }> = ({ t }) => {
  const s = 0.82, cy = cabezaY(PIE, s);
  let cam = camara(t, [
    { t: 0, cx: 540, cy: cy + 60, z: 2.0 }, { t: V("s01b").s + 0.3, cx: 540, cy: cy + 120, z: 1.6 },
    { t: V("s01c").s, cx: 560, cy: 1180, z: 1.08 }, { t: esc("s01").e, cx: 600, cy: 1150, z: 1.0 },
  ]);
  cam = golpeZoom(cam, t, [V("s01b").s, V("s01c").s]);
  const pose: Partial<TonoProps> = t < V("s01c").s
    ? { eyes: "wide", mouth: "scream", brow: -14, sweat: true, handL: [-300, -1000], handR: [300, -1000], shiver: 0.4, look: [0.7, -0.2] }
    : { eyes: "up", mouth: "o", brow: -8, handR: [160, -1030], handL: [-250, -420], look: [0.8, -0.6] };
  return (
    <Mundo cam={cam} fondo="#4E5468">
      <Pasillo t={t} />
      <PuertaEscape x={720} y={1500} t={t} s={1} color={ROBLE} candado={false} />
      <CandadoCorazon x={760} y={1080} t={t} s={0.9} rot={Math.sin(t * 2) * 6} />
      <Tono t={t + 1.5} x={330} y={PIE} s={s} {...pose} />
    </Mundo>
  );
};

// ---------- una pregunta ----------
const PX = 270, PS = 0.6, DX = 830;
const COLOR_PUERTA = [ROBLE, "#7E4A26", "#A8703C"];
const Pregunta: React.FC<{ t: number; q: number; sid: string }> = ({ t, q, sid }) => {
  const tr = TRAMOS[q];
  const e = esc(sid);
  const r = tr.resultado;
  const revela = tr.revela ? tr.revela.s + (tr.revela.e - tr.revela.s) * 0.7 : e.e;
  const abre = r?.ok ? io(k(t, r.s, r.s + 0.9)) : 0;
  const jaula = r && !r.ok ? outC(k(t, r.s, r.s + 0.35)) : 0;
  let cam: Cam = camara(t, [
    { t: e.s, ...GENERAL, z: 1.05 }, { t: r?.s ?? e.e, ...GENERAL, z: 1.0 },
    ...(r?.ok
      ? [{ t: r.s + 0.9, cx: 700, cy: 1150, z: 1.12 }, { t: e.e, cx: 760, cy: 1160, z: 1.25 }]
      : r ? [{ t: r.s + 0.4, cx: 420, cy: 1250, z: 1.12 }, { t: e.e, cx: 400, cy: 1300, z: 1.2 }] : [{ t: e.e, ...GENERAL, z: 1.0 }]),
  ]);
  cam = golpeZoom(cam, t, [tr.s, revela]);
  if (r && !r.ok) cam = sacude(cam, t, [r.s + 0.35], 26);

  const fase = (x?: { s: number }) => !!x && t >= x.s;
  let pose: Partial<TonoProps> = { eyes: "up", mouth: "o", handR: [160, -1030], handL: [-250, -420], look: [0.5, -0.8] };
  if (fase(tr.opciones)) pose = { eyes: "open", mouth: "flat", brow: -6, handR: [170, -1000], handL: [-250, -420], look: [0.4, -0.9] };
  if (fase(tr.cuenta)) pose = { eyes: "squint", mouth: "chatter", brow: -14, sweat: true, handL: [-200, -780], handR: [200, -780], shiver: 0.3 };
  if (fase(tr.elige)) pose = { eyes: "sparkle", mouth: "grin", handR: [330, -1060], handL: [-250, -420], look: [0.6, -0.6] };
  if (t >= revela) pose = { eyes: "wide", mouth: "O", brow: 4, handL: [-260, -700], handR: [260, -700], look: [0.6, -0.7] };
  if (r && t >= r.s) pose = r.ok
    ? { eyes: "sparkle", mouth: "grin", handL: [-300, -1060], handR: [300, -1060], look: [0.8, 0] }
    : t < r.s + 1.4
      ? { eyes: "x", mouth: "scream", brow: -14, sweat: true, handL: [-300, -1000], handR: [300, -1000] }
      : { eyes: "tired", mouth: "disgust", brow: -10, handL: [-200, -800], handR: [200, -800], look: [-0.3, 0.2] };
  const salta = r?.ok && t >= r.s ? -Math.abs(Math.sin((t - r.s) * 9)) * 40 * (1 - k(t, r.s, r.s + 1.2)) : 0;

  // pregunta 2: el candado gira y la luz tiembla; pregunta 3: una sombra cruza al fondo
  const luz = q === 1 && fase(tr.cuenta) && !(r && t >= r.s) ? 0.85 + 0.15 * Math.sin(t * 23) * Math.sin(t * 7) : 1;
  const giraCandado = q === 1 ? Math.sin(t * 3) * 25 : Math.sin(t * 2) * 6;
  const sombra = q === 2 ? k(t, tr.s + 0.5, (tr.cuenta?.s ?? tr.s + 4) + 0.5) : 0;
  const [bx, by] = scr(cam, PX + 60, cabezaY(PIE, PS) - 140);
  const letra = (PREGUNTAS[q]?.elige || "a").toUpperCase();
  const bajaPuerta = outC(k(t, e.s, e.s + 0.5));
  return (
    <>
      <Mundo cam={cam} fondo="#4E5468">
        <Pasillo t={t} luz={luz} sombra={sombra > 0 && sombra < 1 ? sombra : 0} />
        <g transform={`translate(0 ${(1 - bajaPuerta) * 40})`}>
          <PuertaEscape x={DX} y={1500} t={t} s={0.78} abre={abre} color={COLOR_PUERTA[q % 3]} candado={false} />
          <CandadoCorazon x={DX} y={1500 - 300 * 0.78} t={t} s={0.62} rot={giraCandado} cae={Math.min(1, abre * 3)} />
        </g>
        {abre > 0.6 && <Brillos t={t} cx={DX} cy={1250} a={Math.min(1, (abre - 0.6) * 3)} r={260} />}
        <Tono t={t + 1.5} x={PX} y={PIE + salta} s={PS} {...pose} />
        {jaula > 0 && <Jaula x={PX} y={PIE + 10} baja={jaula} s={0.62} />}
        {r && !r.ok && <Estrellitas t={t} at={r.s + 0.35} x={PX} y={cabezaY(PIE, PS) - 140} dur={1.6} />}
      </Mundo>
      {tr.elige && <Bubble t={t} at={tr.elige.s + (tr.elige.e - tr.elige.s) * 0.55} until={revela} x={bx + 130} y={by} text={`¡LA ${letra}!`} size={70} />}
    </>
  );
};

const S02: React.FC<{ t: number }> = ({ t }) => <Pregunta t={t} q={0} sid="s02" />;
const S03: React.FC<{ t: number }> = ({ t }) => <Pregunta t={t} q={1} sid="s03" />;
const S04: React.FC<{ t: number }> = ({ t }) => <Pregunta t={t} q={2} sid="s04" />;

// ---------- S05: giro. La puerta abierta deja salir una sombra y el suelo se congela ----------
const S05: React.FC<{ t: number }> = ({ t }) => {
  const giro = V("s05a").s;
  let cam = camara(t, [
    { t: esc("s05").s, cx: 600, cy: 1150, z: 1.0 }, { t: giro + 0.3, cx: 560, cy: 1250, z: 1.3 },
    { t: V("s05b").s, cx: 500, cy: 1400, z: 1.4 }, { t: esc("s05").e, cx: 540, cy: 1300, z: 1.2 },
  ]);
  cam = sacude(golpeZoom(cam, t, [giro, V("s05b").s]), t, [giro, giro + 1.4]);
  const sale = io(k(t, giro, giro + 1.2));
  const hielo = outC(k(t, giro + 0.6, giro + 2.0));
  const resbala = k(t, giro + 1.4, giro + 2.2);
  const s = 0.66;
  const pose: Partial<TonoProps> = t < giro
    ? { eyes: "sparkle", mouth: "grin", handL: [-300, -1060], handR: [300, -1060], look: [0.6, -0.4] }
    : t < giro + 1.4
      ? { eyes: "wide", mouth: "scream", brow: -16, sweat: true, handL: [-320, -1000], handR: [320, -1000], shiver: 0.5, look: [0.7, -0.3] }
      : { eyes: "wide", mouth: "O", brow: -12, sweat: true, handL: [-380, -900], handR: [380, -760], look: [-0.4, 0.4] };
  const rot = lerp(0, -10, resbala) + (resbala > 0 ? Math.sin(t * 11) * 6 : 0);
  const px = 260 + resbala * 70;
  const R = rnd(9);
  const brillos = Array.from({ length: 10 }, () => [R() * 1200 - 60, 1540 + R() * 420, R() * 6]);
  return (
    <Mundo cam={cam} fondo="#4E5468">
      <Pasillo t={t} luz={lerp(1, 0.7, k(t, giro, giro + 0.4))} />
      <PuertaEscape x={720} y={1500} t={t} s={1} abre={1} color={COLOR_PUERTA[2]} candado={false} />
      {/* sombra que se desliza fuera de la puerta */}
      {sale > 0 && (
        <g transform={`translate(${lerp(720, 520, sale)} 1500) scale(${lerp(0.6, 1.2, sale)} ${lerp(0.6, 1, sale)})`} opacity={0.85}>
          <path d="M -150 0 Q -170 -380 -60 -470 Q 0 -520 60 -470 Q 170 -380 150 0 Q 75 -40 0 0 Q -75 -40 -150 0 Z" fill="#0B0D18" />
          <ellipse cx={-38} cy={-360} rx={18} ry={11} fill={C.yellow} />
          <ellipse cx={38} cy={-360} rx={18} ry={11} fill={C.yellow} />
        </g>
      )}
      {/* el hielo cubre el suelo desde la puerta */}
      {hielo > 0 && (
        <g>
          <path d={`M ${720 - 1500 * hielo} 1514 L ${720 + 1500 * hielo} 1514 L ${720 + 2200 * hielo} 2500 L ${720 - 2200 * hielo} 2500 Z`} fill={C.frost} opacity={0.85} stroke="#9FD4E6" strokeWidth={8} />
          {[[-200, 1640], [150, 1760], [-420, 1880], [380, 1600]].map(([dx, y], i) => (
            <path key={i} d={`M ${720 + dx * hielo} ${y} l 60 30 l -20 40 l 70 25`} stroke="#9FD4E6" strokeWidth={6} fill="none" opacity={hielo} />
          ))}
          {brillos.map(([x, y, ph], i) => {
            const sc = Math.abs(Math.sin(t * 4 + ph)) * hielo;
            return <path key={i} transform={`translate(${x} ${y}) scale(${sc * 1.4})`} d="M 0 -22 L 6 -6 L 22 0 L 6 6 L 0 22 L -6 6 L -22 0 L -6 -6 Z" fill="#FFFFFF" />;
          })}
        </g>
      )}
      <Tono t={t + 1.5} x={px} y={PIE} s={s} rot={rot} {...pose} />
      <Estrellitas t={t} at={giro + 1.5} x={px} y={cabezaY(PIE, s) - 120} dur={1.4} />
      {/* aparece un corazón nuevo de candado sobre la siguiente etapa (pequeño aviso) */}
      <g opacity={pop(t, V("s05b").s) > 0 ? 1 : 0}>
        <CandadoCorazon x={720} y={lerp(700, 860, pop(t, V("s05b").s))} t={t} s={0.5 * pop(t, V("s05b").s)} brillo={1} />
      </g>
    </Mundo>
  );
};

export const ESCENAS: Record<string, React.FC<{ t: number }>> = { s01: S01, s02: S02, s03: S03, s04: S04, s05: S05 };
export const SONIDOS: { s: Sfx; t: number; v?: number }[] = [
  { s: "alarma", t: 0.1, v: 0.7 },
  { s: "tic", t: V("s01c").s + 0.2, v: 0.6 },
  { s: "click", t: V("s02f").s + 0.1, v: 1 },
  { s: "puerta", t: V("s02f").s + 0.3, v: 0.9 },
  { s: "boing", t: V("s03f").s + 0.35, v: 0.9 },
  { s: "click", t: V("s04f").s + 0.1, v: 1 },
  { s: "puerta", t: V("s04f").s + 0.3, v: 0.9 },
  { s: "whoosh", t: V("s05a").s + 0.1, v: 1 },
  { s: "golpe", t: V("s05a").s + 1.5, v: 1 },
  { s: "pop", t: V("s05b").s, v: 0.8 },
];
