// Dibujos de las tarjetas (SVG hecho a mano, sin fotos).
window.ARTE = {
  // logo de KUK ART: hexágono de neón con una K cortada y un destello (también es el ícono de la app)
  logo: (fondo = true) => `
<svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="KUK ART">
  <defs>
    <linearGradient id="kG" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ff6a1f"/><stop offset=".5" stop-color="#ff2e88"/><stop offset="1" stop-color="#22e4ff"/></linearGradient>
    <linearGradient id="kF" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1d1240"/><stop offset="1" stop-color="#07050f"/></linearGradient>
    <filter id="kB" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="2.2" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
  </defs>
  ${fondo ? `<path d="M50 4 L90 27 L90 73 L50 96 L10 73 L10 27 Z" fill="url(#kF)"/>` : ""}
  <path d="M50 4 L90 27 L90 73 L50 96 L10 73 L10 27 Z" fill="none" stroke="url(#kG)" stroke-width="4.5" stroke-linejoin="round" filter="url(#kB)"/>
  <g filter="url(#kB)">
    <path d="M31 26 H43 V45 L60 26 H74 L53 49 L75 74 H61 L43 54 V74 H31 Z" fill="url(#kG)"/>
    <path d="M43 45 L60 26 H66 L47 47 Z" fill="#fff" opacity=".35"/>
  </g>
  <path d="M77 15 l2.2 5.3 5.3 2.2 -5.3 2.2 -2.2 5.3 -2.2 -5.3 -5.3 -2.2 5.3 -2.2 Z" fill="#ffe23a" filter="url(#kB)"/>
</svg>`,

  // progreso del Escape: el personaje sube la torre al ritmo del porcentaje, con la lava detrás
  torreEscape: (pct, lugar = "volcan") => {
    const p = Math.max(0, Math.min(1, pct)), piso = (i) => 168 - i * 15;
    const yP = 168 - p * 150, yL = Math.min(178, 182 - Math.max(0, p - 0.12) * 150);
    const lava = lugar?.colores || (lugar === "cueva" ? ["#7fe0ff", "#1f7fd6"] : ["#ffe14a", "#e8331c"]);
    let pisos = "";
    for (let i = 0; i <= 10; i++) pisos += `<rect x="150" y="${piso(i)}" width="100" height="4" fill="${i / 10 <= p ? "#2bff9a" : "#3a2d57"}"/>` +
      (i ? `<text x="258" y="${piso(i) + 4}" font-family="Orbitron, sans-serif" font-weight="700" font-size="8" fill="${i / 10 <= p ? "#2bff9a" : "#5a4d77"}">${i}</text>` : "");
    return `
<svg viewBox="0 0 400 190" xmlns="http://www.w3.org/2000/svg">
  <defs><linearGradient id="tL" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${lava[0]}"/><stop offset="1" stop-color="${lava[1]}"/></linearGradient>
  <filter id="tB" x="-20%" y="-50%" width="140%" height="200%"><feGaussianBlur stdDeviation="3" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter></defs>
  <rect width="400" height="190" fill="#0d0718"/>
  <rect x="156" y="10" width="8" height="170" fill="#2a1f45"/><rect x="236" y="10" width="8" height="170" fill="#2a1f45"/>
  ${pisos}
  <path d="M0 ${yL} q25 -8 50 0 t50 0 t50 0 t50 0 t50 0 t50 0 t50 0 t50 0 V190 H0 Z" fill="url(#tL)" filter="url(#tB)" opacity=".95"/>
  <g transform="translate(200 ${yP})">
    <path d="M-7 -17 L-14 -30 M7 -17 L14 -30" stroke="#f2c49b" stroke-width="4" stroke-linecap="round"/>
    <rect x="-6" y="-8" width="5" height="8" rx="2" fill="#2f5fd0"/><rect x="1" y="-8" width="5" height="8" rx="2" fill="#2f5fd0"/>
    <rect x="-9" y="-22" width="18" height="15" rx="6" fill="#3fd06a"/>
    <circle cx="0" cy="-30" r="10" fill="#f2c49b"/>
    <ellipse cx="-4" cy="-31" rx="3" ry="4" fill="#fff"/><ellipse cx="4" cy="-31" rx="3" ry="4" fill="#fff"/>
    <circle cx="-4" cy="-30" r="1.4" fill="#111"/><circle cx="4" cy="-30" r="1.4" fill="#111"/><ellipse cx="0" cy="-24" rx="2.4" ry="3" fill="#5a1a1a"/>
  </g>
  <text x="14" y="24" font-family="Orbitron, sans-serif" font-weight="900" font-size="12" fill="#22e4ff">PISO ${Math.round(p * 10)} / 10</text>
</svg>`;
  },

  // volcán con lava, bolas de fuego y el personaje asustado en una roca
  escape: () => `
<svg viewBox="0 0 400 250" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <linearGradient id="eCielo" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#12061f"/><stop offset=".55" stop-color="#3b0a2a"/><stop offset="1" stop-color="#7a1a1a"/></linearGradient>
    <linearGradient id="eLava" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffe14a"/><stop offset=".35" stop-color="#ff8a1c"/><stop offset="1" stop-color="#c8200e"/></linearGradient>
    <linearGradient id="eMonte" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3a1a2e"/><stop offset="1" stop-color="#150912"/></linearGradient>
    <radialGradient id="eHalo" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#ffb02e" stop-opacity=".85"/><stop offset="1" stop-color="#ff4d1c" stop-opacity="0"/></radialGradient>
    <filter id="eBrillo" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="4" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
  </defs>
  <rect width="400" height="250" fill="url(#eCielo)"/>
  <g fill="#fff" opacity=".7"><circle cx="30" cy="22" r="1.2"/><circle cx="88" cy="40" r=".9"/><circle cx="350" cy="30" r="1.3"/><circle cx="300" cy="60" r=".8"/><circle cx="55" cy="75" r=".8"/><circle cx="378" cy="88" r="1"/></g>
  <ellipse cx="205" cy="70" rx="120" ry="70" fill="url(#eHalo)"/>
  <!-- humo -->
  <g fill="#5a2a3a" opacity=".55"><circle cx="190" cy="40" r="16"/><circle cx="212" cy="30" r="20"/><circle cx="236" cy="42" r="14"/></g>
  <!-- volcán -->
  <path d="M40 250 L168 84 Q205 74 242 84 L372 250 Z" fill="url(#eMonte)"/>
  <path d="M168 84 Q205 74 242 84 L236 96 Q205 88 174 96 Z" fill="#ff6a1a" filter="url(#eBrillo)"/>
  <!-- ríos de lava por la ladera -->
  <path d="M190 92 C185 120 200 140 186 170 C178 190 190 215 176 250 L196 250 C206 214 196 192 204 170 C214 142 200 118 206 92 Z" fill="url(#eLava)" filter="url(#eBrillo)"/>
  <path d="M226 94 C236 120 228 150 248 180 C258 196 262 220 276 250 L262 250 C250 222 244 200 232 184 C218 160 224 124 214 94 Z" fill="url(#eLava)" opacity=".9"/>
  <!-- erupción -->
  <g filter="url(#eBrillo)">
    <path d="M178 86 C170 60 190 50 186 30 C200 44 204 20 214 10 C216 34 232 40 226 60 C236 56 238 72 232 86 Z" fill="url(#eLava)"/>
    <circle cx="140" cy="48" r="7" fill="#ffb02e"/><path d="M140 48 Q160 56 176 80" stroke="#ff7a1c" stroke-width="3" fill="none" opacity=".6"/>
    <circle cx="282" cy="38" r="8" fill="#ffd23a"/><path d="M282 38 Q256 50 236 78" stroke="#ff7a1c" stroke-width="3" fill="none" opacity=".6"/>
    <circle cx="316" cy="96" r="5" fill="#ff9a2a"/>
    <circle cx="104" cy="104" r="4.5" fill="#ff9a2a"/>
  </g>
  <!-- lava que sube abajo -->
  <path d="M0 214 Q25 204 50 214 T100 214 T150 214 T200 214 T250 214 T300 214 T350 214 T400 214 V250 H0 Z" fill="url(#eLava)" filter="url(#eBrillo)"/>
  <g fill="#fff3a0" opacity=".8"><circle cx="70" cy="228" r="3"/><circle cx="160" cy="236" r="2.4"/><circle cx="330" cy="230" r="3.2"/></g>
  <!-- roca y personaje asustado -->
  <path d="M286 214 L296 176 Q318 166 342 176 L352 214 Z" fill="#2a1420"/>
  <path d="M296 176 Q318 166 342 176 L338 184 Q318 176 300 184 Z" fill="#4a2636"/>
  <g transform="translate(319 176)">
    <!-- brazos arriba -->
    <path d="M-9 -22 L-19 -42" stroke="#f2c49b" stroke-width="5" stroke-linecap="round"/>
    <path d="M9 -22 L19 -42" stroke="#f2c49b" stroke-width="5" stroke-linecap="round"/>
    <circle cx="-19" cy="-43" r="3.5" fill="#f2c49b"/><circle cx="19" cy="-43" r="3.5" fill="#f2c49b"/>
    <!-- piernas -->
    <rect x="-8" y="-10" width="6" height="10" rx="2" fill="#2f5fd0"/><rect x="2" y="-10" width="6" height="10" rx="2" fill="#2f5fd0"/>
    <!-- cuerpo -->
    <rect x="-11" y="-28" width="22" height="20" rx="8" fill="#3fd06a"/>
    <!-- cabeza -->
    <circle cx="0" cy="-40" r="13" fill="#f2c49b"/>
    <path d="M-13 -44 Q0 -60 13 -44 Q8 -50 0 -50 Q-8 -50 -13 -44 Z" fill="#3a2418"/>
    <ellipse cx="-5" cy="-41" rx="4" ry="5" fill="#fff"/><ellipse cx="5" cy="-41" rx="4" ry="5" fill="#fff"/>
    <circle cx="-5" cy="-40" r="1.8" fill="#201c21"/><circle cx="5" cy="-40" r="1.8" fill="#201c21"/>
    <ellipse cx="0" cy="-32" rx="3.2" ry="4" fill="#5a1a1a"/>
    <path d="M14 -50 q3 5 0 7 q-3 -2 0 -7 Z" fill="#7fd8ff"/><path d="M-16 -46 q3 5 0 7 q-3 -2 0 -7 Z" fill="#7fd8ff"/>
  </g>
  <!-- globito -->
  <g transform="translate(340 112)">
    <path d="M-26 -16 H26 Q32 -16 32 -10 V6 Q32 12 26 12 H4 L-4 22 L-4 12 H-26 Q-32 12 -32 6 V-10 Q-32 -16 -26 -16 Z" fill="#fff" stroke="#201c21" stroke-width="2"/>
    <text x="0" y="5" text-anchor="middle" font-family="Orbitron, sans-serif" font-weight="900" font-size="12" fill="#e8331c">¡AY, AY!</text>
  </g>
</svg>`,

  // tarjetas que aún no están: un dibujo sencillo del tema
  granja: () => `
<svg viewBox="0 0 400 250" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg">
  <rect width="400" height="250" fill="#6ec6ff"/><circle cx="330" cy="50" r="26" fill="#ffe14a"/>
  <path d="M0 170 Q100 130 200 165 T400 150 V250 H0 Z" fill="#46c24a"/><path d="M0 200 Q120 180 240 205 T400 195 V250 H0 Z" fill="#35a63a"/>
  <path d="M120 175 L180 150 L240 175 L240 215 L120 215 Z" fill="#c9cfd6"/><path d="M110 178 L180 140 L250 178" stroke="#e8331c" stroke-width="10" fill="none" stroke-linecap="round"/>
  <rect x="166" y="185" width="28" height="30" fill="#6b4a2a"/>
  <circle cx="290" cy="170" r="22" fill="#9ad0ff" stroke="#2f5fd0" stroke-width="6"/>
</svg>`,
  vuelta: () => `
<svg viewBox="0 0 400 250" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg">
  <rect width="400" height="250" fill="#1d2a52"/><circle cx="200" cy="125" r="80" fill="none" stroke="#ffcf3a" stroke-width="10" stroke-dasharray="40 18"/>
  <path d="M200 70 L200 125 L240 150" stroke="#fff" stroke-width="10" stroke-linecap="round" fill="none"/><circle cx="200" cy="125" r="9" fill="#ff5a7a"/>
</svg>`,
  idiomas: () => `
<svg viewBox="0 0 400 250" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg">
  <rect width="400" height="250" fill="#2a8f7a"/>
  <path d="M70 60 H220 Q236 60 236 76 V140 Q236 156 220 156 H130 L100 186 V156 H70 Q54 156 54 140 V76 Q54 60 70 60 Z" fill="#fff"/>
  <text x="145" y="122" text-anchor="middle" font-family="Orbitron, sans-serif" font-weight="900" font-size="34" fill="#2a8f7a">HELLO</text>
  <path d="M190 120 H330 Q346 120 346 136 V184 Q346 200 330 200 H310 V226 L284 200 H190 Q174 200 174 184 V136 Q174 120 190 120 Z" fill="#ffe14a"/>
  <text x="260" y="174" text-anchor="middle" font-family="Orbitron, sans-serif" font-weight="900" font-size="26" fill="#201c21">¡HOLA!</text>
</svg>`,
};
