// Hoja de prueba (no sale en los videos): varios personajes del quiz, cada uno sacado de su nombre.
import React from "react";
import { AbsoluteFill } from "remotion";
import { Tono } from "./kit/tono";
import { aspectoPara, PROPORCION } from "./kit/aspecto";
import { C, FONT_BIG } from "./kit/util";

export const Personajes: React.FC<{ nombres: string[] }> = ({ nombres }) => (
  <AbsoluteFill style={{ background: "#4E5468" }}>
    <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: "absolute", inset: 0 }}>
      {nombres.slice(0, 6).map((n, i) => {
        const x = 270 + (i % 2) * 540, y = 590 + Math.floor(i / 2) * 620;
        const a = aspectoPara(n, "");
        return <g key={n}>
          <ellipse cx={x} cy={y} rx={200} ry={26} fill="#3B4052" />
          <Tono t={1.5 + i} x={x} y={y} s={0.48} aspecto={a} eyes={i % 3 === 0 ? "sparkle" : "open"} mouth={i % 2 ? "grin" : "smile"} handL={[-250, -420]} handR={i % 2 ? [300, -1000] : [250, -420]} />
        </g>;
      })}
    </svg>
    {nombres.slice(0, 6).map((n, i) => {
      const a = aspectoPara(n, "");
      return <div key={n} style={{ position: "absolute", left: (i % 2) * 540, width: 540, top: 612 + Math.floor(i / 2) * 620, textAlign: "center", fontFamily: FONT_BIG, fontSize: 40, color: "#FFFFFF", WebkitTextStroke: `7px ${C.ink}`, paintOrder: "stroke fill" }}>
        {n.toUpperCase()} <br /><span style={{ fontSize: 26, color: C.yellow }}>· {a.cuerpo} · {a.peinado}{a.sombrero && a.sombrero !== "nada" ? ` · ${a.sombrero}` : ""}{a.lentes ? " · lentes" : ""}{a.ropa && a.ropa !== "normal" ? ` · ${a.ropa}` : ""}</span>
      </div>;
    })}
  </AbsoluteFill>
);
void PROPORCION;
