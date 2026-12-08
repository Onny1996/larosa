/* La Rosa — tema cartoon: scena a fumetti al posto della foto.
   Chi vince esulta, chi perde piange; in mezzo l'esplosione col risultato. */
(function () {
  "use strict";
  const INK = "#161314", PELLE = "#f6c9a0";
  const PALETTE = ["#e63946", "#1d4e9e", "#2a9d5c", "#f4a300", "#7b2cbf", "#0096c7", "#d62f7f", "#3a3a3a", "#ff6b1a", "#5b8c00"];
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));

  function colore(squadra, i) {
    if (squadra && squadra.colori && squadra.colori[0]) return squadra.colori[0];
    let h = 0; String(squadra ? squadra.id : i).split("").forEach((c) => { h = (h * 31 + c.charCodeAt(0)) >>> 0; });
    return PALETTE[h % PALETTE.length];
  }
  // Colore del numero leggibile sulla maglia
  function contrasto(hex) {
    const n = parseInt(hex.replace("#", "").slice(0, 6), 16);
    const l = 0.299 * (n >> 16) + 0.587 * ((n >> 8) & 255) + 0.114 * (n & 255);
    return l > 150 ? INK : "#ffffff";
  }

  function braccio(x1, y1, x2, y2) {
    return `<path d="M${x1} ${y1} L${x2} ${y2}" stroke="${INK}" stroke-width="24" stroke-linecap="round"/>
            <path d="M${x1} ${y1} L${x2} ${y2}" stroke="${PELLE}" stroke-width="14" stroke-linecap="round"/>
            <circle cx="${x2}" cy="${y2}" r="13" fill="${PELLE}" stroke="${INK}" stroke-width="5"/>`;
  }

  function faccia(felice) {
    if (felice) {
      return `<path d="M-30 -258 q10 -14 20 0 M10 -258 q10 -14 20 0" fill="none" stroke="${INK}" stroke-width="5" stroke-linecap="round"/>
        <circle cx="-34" cy="-236" r="9" fill="#ff8fa3" opacity=".7"/><circle cx="34" cy="-236" r="9" fill="#ff8fa3" opacity=".7"/>
        <path d="M-26 -236 Q0 -196 26 -236 Z" fill="#7a1f2b" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/>
        <path d="M-12 -214 Q0 -204 12 -214 Q6 -220 0 -219 Q-6 -220 -12 -214 Z" fill="#ff5d73"/>`;
    }
    return `<path d="M-30 -252 h20 M10 -252 h20" stroke="${INK}" stroke-width="5" stroke-linecap="round"/>
      <path d="M-30 -262 l18 5 M30 -262 l-18 5" stroke="${INK}" stroke-width="4" stroke-linecap="round"/>
      <path d="M-22 -248 q-6 22 -2 46" stroke="#4cc2ff" stroke-width="7" fill="none" stroke-linecap="round" opacity=".9"/>
      <path d="M22 -248 q6 22 2 46" stroke="#4cc2ff" stroke-width="7" fill="none" stroke-linecap="round" opacity=".9"/>
      <path d="M-18 -218 q9 -12 18 -2 q9 -10 18 2" fill="none" stroke="${INK}" stroke-width="5" stroke-linecap="round"/>
      <path d="M44 -292 q10 14 0 22 q-10 -8 0 -22 Z" fill="#8fd8ff" stroke="${INK}" stroke-width="3"/>`;
  }

  // Un calciatore a fumetti: base dei piedi in (cx, base)
  function calciatore(cx, base, col, numero, felice, scala) {
    const testo = contrasto(col);
    const inclina = felice ? 0 : 8;
    const braccia = felice
      ? braccio(-46, -184, -92, -280) + braccio(46, -184, 92, -280)
      : braccio(-48, -178, -64, -104) + braccio(48, -178, 64, -104);
    return `<g transform="translate(${cx} ${base}) scale(${scala})">
      <ellipse cx="0" cy="4" rx="78" ry="13" fill="rgba(0,0,0,.25)"/>
      <ellipse cx="-24" cy="-8" rx="24" ry="13" fill="${INK}"/><ellipse cx="24" cy="-8" rx="24" ry="13" fill="${INK}"/>
      <rect x="-34" y="-82" width="20" height="74" rx="8" fill="${PELLE}" stroke="${INK}" stroke-width="5"/>
      <rect x="14" y="-82" width="20" height="74" rx="8" fill="${PELLE}" stroke="${INK}" stroke-width="5"/>
      <rect x="-34" y="-48" width="20" height="36" fill="${col}" stroke="${INK}" stroke-width="5"/>
      <rect x="14" y="-48" width="20" height="36" fill="${col}" stroke="${INK}" stroke-width="5"/>
      <path d="M-42 -126 h84 l4 50 h-38 l-4 -14 l-4 14 h-38 Z" fill="#ffffff" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/>
      ${felice ? "" : braccia}
      <path d="M-54 -194 Q0 -206 54 -194 L46 -118 Q0 -110 -46 -118 Z" fill="${col}" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/>
      <text x="0" y="-140" text-anchor="middle" font-family="Bangers, sans-serif" font-size="46" fill="${testo}" stroke="${INK}" stroke-width="1.5">${esc(numero)}</text>
      ${felice ? braccia : ""}
      <g transform="rotate(${inclina} 0 -200)">
        <circle cx="0" cy="-244" r="54" fill="${PELLE}" stroke="${INK}" stroke-width="5"/>
        <path d="M-54 -252 Q-50 -306 0 -302 Q52 -306 54 -252 Q40 -276 0 -276 Q-38 -276 -54 -252 Z" fill="#4a2c1a" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/>
        ${faccia(felice)}
      </g>
    </g>`;
  }

  function esplosione(cx, cy, r, punte, fill) {
    let pts = [];
    for (let i = 0; i < punte * 2; i++) {
      const a = (Math.PI * i) / punte - Math.PI / 2;
      const rr = i % 2 ? r * 0.68 : r * (0.92 + ((i * 37) % 10) / 60);
      pts.push(`${(cx + Math.cos(a) * rr * 1.25).toFixed(1)},${(cy + Math.sin(a) * rr).toFixed(1)}`);
    }
    return `<polygon points="${pts.join(" ")}" fill="${fill}" stroke="${INK}" stroke-width="6" stroke-linejoin="round"/>`;
  }

  function coriandoli(cx, cy, seme) {
    let s = seme, out = "";
    const r = () => ((s = (s * 16807) % 2147483647) / 2147483647);
    for (let i = 0; i < 26; i++) {
      const x = cx + (r() - .5) * 300, y = cy + (r() - .5) * 220;
      out += `<rect x="${x.toFixed(0)}" y="${y.toFixed(0)}" width="12" height="7" rx="2" fill="${PALETTE[i % PALETTE.length]}" transform="rotate(${(r() * 180).toFixed(0)} ${x.toFixed(0)} ${y.toFixed(0)})"/>`;
    }
    return out;
  }

  function folla(seme) {
    let s = seme, out = "";
    const r = () => ((s = (s * 16807) % 2147483647) / 2147483647);
    for (let fila = 0; fila < 5; fila++) {
      for (let i = 0; i < 26; i++) {
        const x = i * 40 + (fila % 2) * 20 - 10, y = 376 + fila * 30;
        out += `<circle cx="${x}" cy="${y}" r="15" fill="${PALETTE[Math.floor(r() * PALETTE.length)]}" stroke="${INK}" stroke-width="3"/>
                <circle cx="${x}" cy="${y - 20}" r="10" fill="${PELLE}" stroke="${INK}" stroke-width="3"/>`;
      }
    }
    return out;
  }

  // Scena principale: viewBox 1000 x 980
  function scena(p, sq, giornata) {
    const vinto = !p.pari;
    const W = p.W || p.casa, L = p.L || p.ospite;
    const cW = colore(sq[W], 0), cL = colore(sq[L], 1);
    const golW = p.pari ? p.gol[0] : p.gw, golL = p.pari ? p.gol[1] : p.gl;
    return `<svg viewBox="0 0 1000 1040" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <defs>
        <linearGradient id="cielo-c" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3fb4ea"/><stop offset="1" stop-color="#b9e8ff"/></linearGradient>
        <pattern id="retino" width="14" height="14" patternUnits="userSpaceOnUse"><circle cx="7" cy="7" r="2.6" fill="#ffffff" opacity=".35"/></pattern>
        <pattern id="retino-scuro" width="12" height="12" patternUnits="userSpaceOnUse"><circle cx="6" cy="6" r="2.2" fill="${INK}" opacity=".18"/></pattern>
      </defs>
      <rect width="1000" height="1040" fill="url(#cielo-c)"/>
      <rect width="1000" height="350" fill="url(#retino)"/>
      <rect x="0" y="340" width="1000" height="190" fill="#e8e1d4" stroke="${INK}" stroke-width="6"/>
      ${folla(giornata * 131)}
      <rect x="0" y="520" width="1000" height="520" fill="#4fb35b"/>
      ${[0, 1, 2, 3, 4, 5].map((i) => `<rect x="0" y="${570 + i * 80}" width="1000" height="40" fill="#5fc26a"/>`).join("")}
      <rect x="0" y="520" width="1000" height="520" fill="url(#retino-scuro)"/>
      <line x1="0" y1="520" x2="1000" y2="520" stroke="${INK}" stroke-width="6"/>
      ${vinto ? coriandoli(230, 520, giornata * 7 + 3) : ""}
      ${calciatore(230, 750, cW, String(golW), true, .92)}
      ${calciatore(770, 750, cL, String(golL), !vinto, .92)}
      ${esplosione(500, 630, 120, 11, "#ffd23f")}
      ${esplosione(500, 630, 82, 9, "#ff5d3a")}
      <text x="500" y="610" text-anchor="middle" font-family="Bangers, sans-serif" font-size="56" fill="#ffffff" stroke="${INK}" stroke-width="3" paint-order="stroke" letter-spacing="2">${vinto ? "SBAM!" : "PATTA!"}</text>
      <text x="500" y="680" text-anchor="middle" font-family="Bangers, sans-serif" font-size="74" fill="#ffd23f" stroke="${INK}" stroke-width="4" paint-order="stroke">${golW}-${golL}</text>
    </svg>`;
  }

  // La "foto segnaletica" a fumetti del presidente sconfitto
  function segnaletica(nomeSquadra, giornata, squadra) {
    const col = colore(squadra, 1);
    const righe = [0, 1, 2, 3, 4].map((i) => `<line x1="0" y1="${22 + i * 30}" x2="260" y2="${22 + i * 30}" stroke="#8b96a3" stroke-width="2"/>`).join("");
    return `<svg viewBox="0 0 260 154" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <rect width="260" height="154" fill="#d7dee6"/>${righe}
      ${calciatore(130, 232, col, "", false, .62)}
      <rect x="78" y="114" width="104" height="34" rx="3" fill="${INK}"/>
      <text x="130" y="131" font-size="15" fill="#fff" text-anchor="middle" font-family="Bangers, sans-serif" letter-spacing="1">${esc(nomeSquadra.toUpperCase().slice(0, 14))}</text>
      <text x="130" y="144" font-size="10" fill="#ddd" text-anchor="middle" font-family="Comic Neue, sans-serif" font-weight="700">GIORNATA ${giornata}</text>
    </svg>`;
  }

  window.LaRosaCartoon = { scena, segnaletica };
})();
