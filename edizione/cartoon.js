/* Fanta Gazzetta — tema cartoon: scena a fumetti al posto della foto.
   Chi vince esulta, chi perde piange; in mezzo l'esplosione col risultato.
   Ogni edizione ha un seme: cielo, pupazzi, pose, esplosione e sorprese cambiano a ogni generazione. */
(function () {
  "use strict";
  const INK = "#161314";
  const PALETTE = ["#e63946", "#1d4e9e", "#2a9d5c", "#f4a300", "#7b2cbf", "#0096c7", "#d62f7f", "#3a3a3a", "#ff6b1a", "#5b8c00"];
  const PELLI = ["#f6c9a0", "#eab68b", "#cf9466", "#9a6440"];
  const CAPELLI = ["#4a2c1a", "#161314", "#e2b04a", "#b5532a", "#9a9a9a", "#6b3f1f"];
  const STILI = ["corti", "ciuffo", "calvo", "ricci", "cresta", "fascia"];
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));

  function rng(seed) {
    let s = seed >>> 0 || 1;
    return function () {
      s = (s + 0x6d2b79f5) >>> 0;
      let t = s;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  const hash = (str) => { let h = 2166136261; String(str).split("").forEach((c) => { h = Math.imul(h ^ c.charCodeAt(0), 16777619); }); return h >>> 0; };
  const scegli = (r, arr) => arr[Math.floor(r() * arr.length)];

  function colore(squadra, i) {
    if (squadra && squadra.colori && squadra.colori[0]) return squadra.colori[0];
    return PALETTE[hash(squadra ? squadra.id : i) % PALETTE.length];
  }
  function contrasto(hex) {
    const n = parseInt(hex.replace("#", "").slice(0, 6), 16);
    const l = 0.299 * (n >> 16) + 0.587 * ((n >> 8) & 255) + 0.114 * (n & 255);
    return l > 150 ? INK : "#ffffff";
  }
  // Aspetto di un pupazzo: stesso seme + stessa squadra = stesso pupazzo (in campo e nella foto segnaletica)
  function aspetto(id, seme) {
    const r = rng(hash(id) ^ (seme >>> 0));
    return { pelle: scegli(r, PELLI), capelli: scegli(r, CAPELLI), stile: scegli(r, STILI) };
  }

  function braccio(x1, y1, x2, y2, pelle, guanto) {
    return `<path d="M${x1} ${y1} L${x2} ${y2}" stroke="${INK}" stroke-width="24" stroke-linecap="round"/>
            <path d="M${x1} ${y1} L${x2} ${y2}" stroke="${pelle}" stroke-width="14" stroke-linecap="round"/>
            ${guanto
              ? `<circle cx="${x2}" cy="${y2}" r="25" fill="${guanto}" stroke="${INK}" stroke-width="5"/><path d="M${x2 - 12} ${y2 - 8} q8 -8 18 0" stroke="#ffffff" stroke-width="4" fill="none" opacity=".6"/>`
              : `<circle cx="${x2}" cy="${y2}" r="13" fill="${pelle}" stroke="${INK}" stroke-width="5"/>`}`;
  }

  function capigliatura(stile, c) {
    const b = `stroke="${INK}" stroke-width="5" stroke-linejoin="round"`;
    switch (stile) {
      case "calvo": return `<path d="M-30 -292 q10 -6 20 -2" stroke="#ffffff" stroke-width="6" fill="none" stroke-linecap="round" opacity=".7"/>`;
      case "ciuffo": return `<path d="M-54 -252 Q-50 -306 0 -302 Q52 -306 54 -252 Q40 -276 0 -276 Q-38 -276 -54 -252 Z" fill="${c}" ${b}/>
        <path d="M-6 -300 Q30 -340 52 -312 Q28 -318 10 -296 Z" fill="${c}" ${b}/>`;
      case "ricci": return [-42, -22, 0, 22, 42].map((x, i) => `<circle cx="${x}" cy="${-288 + (i % 2) * 6}" r="${i % 2 ? 18 : 20}" fill="${c}" ${b}/>`).join("") +
        `<circle cx="-50" cy="-262" r="14" fill="${c}" ${b}/><circle cx="50" cy="-262" r="14" fill="${c}" ${b}/>`;
      case "cresta": return `<path d="M-14 -292 L-8 -336 L0 -300 L8 -340 L14 -292 Z" fill="${c}" ${b}/>`;
      case "fascia": return `<path d="M-54 -252 Q-50 -306 0 -302 Q52 -306 54 -252 Q40 -276 0 -276 Q-38 -276 -54 -252 Z" fill="${c}" ${b}/>
        <path d="M-55 -262 Q0 -282 55 -262 L54 -248 Q0 -268 -54 -248 Z" fill="#e63946" stroke="${INK}" stroke-width="4"/>
        <path d="M54 -256 l22 -6 l-4 16 Z" fill="#e63946" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/>`;
      default: return `<path d="M-54 -252 Q-50 -306 0 -302 Q52 -306 54 -252 Q40 -276 0 -276 Q-38 -276 -54 -252 Z" fill="${c}" ${b}/>`;
    }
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

  // Pose: chi vince ha tre modi di esultare, chi perde due modi di disperarsi
  function braccia(felice, posa, pelle, g) {
    if (posa === 3) return braccio(-46, -184, -42, -318, pelle, g) + braccio(46, -184, 42, -318, pelle, g);          // alza la coppa
    if (posa === 4) return braccio(-46, -180, 40, -170, pelle, g) + braccio(46, -180, 110, -176, pelle, g);          // tira verso destra
    if (posa === 5) return braccio(46, -180, -40, -170, pelle, g) + braccio(-46, -180, -110, -176, pelle, g);        // tira verso sinistra
    if (felice) {
      if (posa === 1) return braccio(-46, -184, -100, -282, pelle, g) + braccio(46, -184, 70, -120, pelle, g);      // pugno al cielo
      if (posa === 2) return braccio(-46, -184, -126, -200, pelle, g) + braccio(46, -184, 126, -200, pelle, g);     // aeroplano
      return braccio(-46, -184, -92, -280, pelle, g) + braccio(46, -184, 92, -280, pelle, g);                      // braccia al cielo
    }
    if (posa === 1) return braccio(-48, -182, -46, -292, pelle) + braccio(48, -182, 46, -292, pelle);              // mani nei capelli
    return braccio(-48, -178, -64, -104, pelle) + braccio(48, -178, 64, -104, pelle);                              // braccia giù
  }

  // Un calciatore a fumetti: base dei piedi in (cx, base)
  function calciatore(cx, base, col, numero, felice, scala, look, posa, opz) {
    opz = opz || {};
    look = look || { pelle: PELLI[0], capelli: CAPELLI[0], stile: "corti" };
    const P = look.pelle, testo = contrasto(col);
    const inclina = felice ? 0 : 8;
    const arti = braccia(felice, posa || 0, P, opz.guanti) + (opz.coppa ? coppa(0, -322) : "");
    const sopra = felice || posa >= 1; // braccia davanti alla maglia
    return `<g transform="translate(${cx} ${base}) scale(${scala})">
      <ellipse cx="0" cy="4" rx="78" ry="13" fill="rgba(0,0,0,.25)"/>
      <ellipse cx="-24" cy="-8" rx="24" ry="13" fill="${INK}"/><ellipse cx="24" cy="-8" rx="24" ry="13" fill="${INK}"/>
      <rect x="-34" y="-82" width="20" height="74" rx="8" fill="${P}" stroke="${INK}" stroke-width="5"/>
      <rect x="14" y="-82" width="20" height="74" rx="8" fill="${P}" stroke="${INK}" stroke-width="5"/>
      <rect x="-34" y="-48" width="20" height="36" fill="${col}" stroke="${INK}" stroke-width="5"/>
      <rect x="14" y="-48" width="20" height="36" fill="${col}" stroke="${INK}" stroke-width="5"/>
      <path d="M-42 -126 h84 l4 50 h-38 l-4 -14 l-4 14 h-38 Z" fill="#ffffff" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/>
      ${sopra ? "" : arti}
      <path d="M-54 -194 Q0 -206 54 -194 L46 -118 Q0 -110 -46 -118 Z" fill="${col}" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/>
      <text x="0" y="-140" text-anchor="middle" font-family="Bangers, sans-serif" font-size="46" fill="${testo}" stroke="${INK}" stroke-width="1.5">${esc(numero)}</text>
      ${sopra ? arti : ""}
      <g transform="rotate(${inclina} 0 -200)">
        <circle cx="0" cy="-244" r="54" fill="${P}" stroke="${INK}" stroke-width="5"/>
        ${capigliatura(look.stile, look.capelli)}
        ${faccia(felice)}
      </g>
    </g>`;
  }

  function coppa(x, y) {
    return `<g transform="translate(${x} ${y})">
      <path d="M-34 -80 h68 q0 58 -34 66 q-34 -8 -34 -66 Z" fill="#ffc933" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/>
      <path d="M-34 -70 q-30 0 -24 22 q6 16 26 14 M34 -70 q30 0 24 22 q-6 16 -26 14" fill="none" stroke="${INK}" stroke-width="5"/>
      <rect x="-8" y="-16" width="16" height="16" fill="#ffc933" stroke="${INK}" stroke-width="4"/>
      <rect x="-24" y="-2" width="48" height="12" rx="3" fill="#b07d1a" stroke="${INK}" stroke-width="4"/>
      <path d="M-18 -70 q4 30 12 40" stroke="#fff6c9" stroke-width="5" fill="none" stroke-linecap="round"/></g>`;
  }

  function esplosione(cx, cy, r, punte, fill, ruota) {
    const pts = [];
    for (let i = 0; i < punte * 2; i++) {
      const a = (Math.PI * i) / punte - Math.PI / 2 + ruota;
      const rr = i % 2 ? r * 0.68 : r * (0.92 + ((i * 37) % 10) / 60);
      pts.push(`${(cx + Math.cos(a) * rr * 1.25).toFixed(1)},${(cy + Math.sin(a) * rr).toFixed(1)}`);
    }
    return `<polygon points="${pts.join(" ")}" fill="${fill}" stroke="${INK}" stroke-width="6" stroke-linejoin="round"/>`;
  }

  function coriandoli(r, cx, cy) {
    let out = "";
    for (let i = 0; i < 26; i++) {
      const x = cx + (r() - .5) * 300, y = cy + (r() - .5) * 220;
      out += `<rect x="${x.toFixed(0)}" y="${y.toFixed(0)}" width="12" height="7" rx="2" fill="${PALETTE[i % PALETTE.length]}" transform="rotate(${(r() * 180).toFixed(0)} ${x.toFixed(0)} ${y.toFixed(0)})"/>`;
    }
    return out;
  }

  // La curva: tifosi con i colori delle due squadre, mescolati a quelli neutrali
  function folla(r, cW, cL) {
    let out = "";
    const colori = [cW, cW, cL, cL].concat(PALETTE);
    for (let fila = 0; fila < 5; fila++) {
      for (let i = 0; i < 26; i++) {
        const x = i * 40 + (fila % 2) * 20 - 10, y = 376 + fila * 30, su = r() < .15 ? -8 : 0;
        out += `<circle cx="${x}" cy="${y + su}" r="15" fill="${scegli(r, colori)}" stroke="${INK}" stroke-width="3"/>
                <circle cx="${x}" cy="${y - 20 + su}" r="10" fill="${scegli(r, PELLI)}" stroke="${INK}" stroke-width="3"/>`;
      }
    }
    return out;
  }

  const AMBIENTI = {
    giorno: (r) => ({ cielo: ["#3fb4ea", "#b9e8ff"], extra: `<circle cx="${(120 + r() * 760).toFixed(0)}" cy="90" r="46" fill="#ffe066" stroke="${INK}" stroke-width="5"/>` }),
    tramonto: (r) => ({ cielo: ["#ff7a59", "#ffd27a"], extra: `<circle cx="${(150 + r() * 700).toFixed(0)}" cy="300" r="90" fill="#ffb347" stroke="${INK}" stroke-width="5"/>` }),
    notte: (r) => {
      let stelle = "";
      for (let i = 0; i < 40; i++) stelle += `<circle cx="${(r() * 1000).toFixed(0)}" cy="${(r() * 320).toFixed(0)}" r="${(1.5 + r() * 2.5).toFixed(1)}" fill="#fff8cf"/>`;
      return {
        cielo: ["#0f2250", "#3b5ba5"],
        extra: stelle + `<circle cx="${(120 + r() * 760).toFixed(0)}" cy="100" r="40" fill="#fff3b0" stroke="${INK}" stroke-width="5"/>
          <polygon points="60,0 -60,560 300,560" fill="#fff8cf" opacity=".16"/><polygon points="940,0 700,560 1060,560" fill="#fff8cf" opacity=".16"/>`
      };
    },
    pioggia: (r) => {
      let gocce = "";
      for (let i = 0; i < 90; i++) { const x = r() * 1040, y = r() * 520; gocce += `<path d="M${x.toFixed(0)} ${y.toFixed(0)} l-10 26" stroke="#e8f4ff" stroke-width="3" stroke-linecap="round" opacity=".75"/>`; }
      return { cielo: ["#6d7f96", "#c6d1dd"], extra: gocce };
    }
  };
  const PRATI = [["#4fb35b", "#5fc26a"], ["#3f9d4a", "#52b55e"], ["#67ba4b", "#79ca5c"], ["#2f9a6a", "#41ad7c"]];
  const BOTTI_VITTORIA = ["SBAM!", "BOOM!", "KAPOW!", "CRASH!", "ZAC!", "PAFF!", "GOAL!", "TOMBOLA!", "SDENG!"];
  const BOTTI_PARI = ["PATTA!", "PARI!", "BOH!", "MEH!", "ZZZ…"];
  const FUOCHI = [["#ffd23f", "#ff5d3a"], ["#7ee0ff", "#2f6fd6"], ["#c3f56b", "#2a9d5c"], ["#ffb3d9", "#d62f7f"], ["#ffd23f", "#7b2cbf"]];

  function nuvola(cx, cy) {
    let gocce = "";
    for (let i = 0; i < 7; i++) gocce += `<path d="M${cx - 60 + i * 20} ${cy + 40} l-6 ${30 + (i % 3) * 14}" stroke="#4cc2ff" stroke-width="5" stroke-linecap="round"/>`;
    return `<g>${gocce}<path d="M${cx - 80} ${cy + 30} q-10 -40 30 -44 q10 -36 50 -24 q30 -26 60 6 q40 0 30 62 Z" fill="#8c96a3" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/></g>`;
  }
  function palloncini(r, cx, cy) {
    return [0, 1, 2].map((i) => {
      const x = cx - 40 + i * 40, y = cy - 40 * (i % 2) - r() * 20, c = PALETTE[Math.floor(r() * PALETTE.length)];
      return `<path d="M${x} ${y + 36} q-8 40 6 90" stroke="${INK}" stroke-width="2" fill="none"/>
        <ellipse cx="${x}" cy="${y}" rx="26" ry="34" fill="${c}" stroke="${INK}" stroke-width="4"/>
        <ellipse cx="${x - 9}" cy="${y - 12}" rx="6" ry="10" fill="#ffffff" opacity=".5"/>`;
    }).join("");
  }
  function striscione(testo) {
    return `<g transform="rotate(-2 500 470)">
      <rect x="330" y="440" width="340" height="54" fill="#ffffff" stroke="${INK}" stroke-width="5"/>
      <text x="500" y="481" text-anchor="middle" font-family="Bangers, sans-serif" font-size="32" fill="#e63946" letter-spacing="1">${esc(testo)}</text></g>`;
  }
  function pallone(x, y) {
    return `<g transform="translate(${x} ${y})"><circle r="22" fill="#ffffff" stroke="${INK}" stroke-width="4"/>
      <polygon points="0,-8 8,-2 5,8 -5,8 -8,-2" fill="${INK}"/></g>`;
  }

  // ---------- Sfondi ----------
  function defs(cielo) {
    return `<defs>
        <linearGradient id="cielo-c" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${cielo[0]}"/><stop offset="1" stop-color="${cielo[1]}"/></linearGradient>
        <pattern id="retino" width="14" height="14" patternUnits="userSpaceOnUse"><circle cx="7" cy="7" r="2.6" fill="#ffffff" opacity=".3"/></pattern>
        <pattern id="retino-scuro" width="12" height="12" patternUnits="userSpaceOnUse"><circle cx="6" cy="6" r="2.2" fill="${INK}" opacity=".18"/></pattern>
        <pattern id="rete" width="22" height="22" patternUnits="userSpaceOnUse"><path d="M0 0 L22 22 M22 0 L0 22" stroke="#ffffff" stroke-width="2" opacity=".75"/></pattern>
      </defs>`;
  }
  function stadio(r, cW, cL) {
    const amb = AMBIENTI[scegli(r, Object.keys(AMBIENTI))](r);
    const prato = scegli(r, PRATI);
    return `${defs(amb.cielo)}
      <rect width="1000" height="1040" fill="url(#cielo-c)"/>
      ${amb.extra}
      <rect width="1000" height="350" fill="url(#retino)"/>
      <rect x="0" y="340" width="1000" height="190" fill="#e8e1d4" stroke="${INK}" stroke-width="6"/>
      ${folla(r, cW, cL)}
      <rect x="0" y="520" width="1000" height="520" fill="${prato[0]}"/>
      ${[0, 1, 2, 3, 4, 5].map((i) => `<rect x="0" y="${570 + i * 80}" width="1000" height="40" fill="${prato[1]}"/>`).join("")}
      <rect x="0" y="520" width="1000" height="520" fill="url(#retino-scuro)"/>
      <line x1="0" y1="520" x2="1000" y2="520" stroke="${INK}" stroke-width="6"/>`;
  }
  // Palazzetto della boxe: buio, occhi di bue e un ring
  function arena(r, cW, cL, giornata) {
    const tappeto = scegli(r, ["#3d7bd9", "#d64545", "#2a9d5c", "#7b2cbf"]);
    return `${defs(["#140b26", "#3b2a63"])}
      <rect width="1000" height="1040" fill="url(#cielo-c)"/>
      <polygon points="250,0 130,640 420,640" fill="#fff8cf" opacity=".14"/><polygon points="750,0 580,640 870,640" fill="#fff8cf" opacity=".14"/>
      <rect width="1000" height="350" fill="url(#retino)" opacity=".4"/>
      <rect x="0" y="340" width="1000" height="190" fill="#2c2440" stroke="${INK}" stroke-width="6"/>
      ${folla(r, cW, cL)}
      <rect x="0" y="340" width="1000" height="190" fill="#140b26" opacity=".35"/>
      <polygon points="40,600 960,600 1000,1040 0,1040" fill="${tappeto}" stroke="${INK}" stroke-width="6"/>
      <rect x="0" y="600" width="1000" height="440" fill="url(#retino-scuro)"/>
      ${[0, 1, 2].map((i) => `<line x1="40" y1="${470 + i * 46}" x2="960" y2="${470 + i * 46}" stroke="${INK}" stroke-width="12"/><line x1="40" y1="${470 + i * 46}" x2="960" y2="${470 + i * 46}" stroke="${["#e63946", "#ffffff", "#1d4e9e"][i]}" stroke-width="6"/>`).join("")}
      <rect x="22" y="440" width="34" height="180" rx="6" fill="#d9d9d9" stroke="${INK}" stroke-width="5"/>
      <rect x="944" y="440" width="34" height="180" rx="6" fill="#d9d9d9" stroke="${INK}" stroke-width="5"/>
      <g transform="rotate(4 880 410)"><rect x="812" y="384" width="140" height="52" rx="6" fill="#ffffff" stroke="${INK}" stroke-width="5"/>
      <text x="882" y="421" text-anchor="middle" font-family="Bangers, sans-serif" font-size="30" fill="${INK}" letter-spacing="1">ROUND ${giornata}</text></g>`;
  }

  function botto(r, cx, cy, raggio, scritta, punteggio, fuoco) {
    const k = raggio / 120;
    return `<g transform="rotate(${((r() - .5) * 14).toFixed(1)} ${cx} ${cy})">
        ${esplosione(cx, cy, raggio, 9 + Math.floor(r() * 5), fuoco[0], r())}
        ${esplosione(cx, cy, raggio * .68, 8 + Math.floor(r() * 3), fuoco[1], r())}
        <text x="${cx}" y="${cy - 20 * k}" text-anchor="middle" font-family="Bangers, sans-serif" font-size="${(Math.min(56, 330 / Math.max(scritta.length, 1)) * k).toFixed(1)}" fill="#ffffff" stroke="${INK}" stroke-width="3" paint-order="stroke" letter-spacing="2">${scritta}</text>
        <text x="${cx}" y="${cy + 50 * k}" text-anchor="middle" font-family="Bangers, sans-serif" font-size="${74 * k}" fill="#ffd23f" stroke="${INK}" stroke-width="4" paint-order="stroke">${punteggio}</text>
      </g>`;
  }
  function stelline(cx, cy) {
    const stella = (x, y, s) => `<polygon transform="translate(${x} ${y}) scale(${s})" points="0,-14 4,-4 14,-4 6,3 9,13 0,7 -9,13 -6,3 -14,-4 -4,-4" fill="#ffd23f" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>`;
    return `<ellipse cx="${cx}" cy="${cy}" rx="70" ry="18" fill="none" stroke="#ffd23f" stroke-width="3" stroke-dasharray="8 10"/>` +
      stella(cx - 66, cy, 1.1) + stella(cx + 62, cy - 4, 1) + stella(cx - 10, cy - 18, .9) + stella(cx + 24, cy + 16, .8);
  }

  // ---------- Le vignette ----------
  // Duello: uno esulta, l'altro piange, in mezzo l'esplosione
  function vignettaDuello(k) {
    const { r, sx, vinto } = k;
    const xW = sx ? 230 : 770, xL = sx ? 770 : 230;
    const scritte = vinto
      ? [`FORZA ${k.nomeW}!`, `${k.nomeL} DOVE SEI?`, "ARBITRO VENDUTO!", "VOGLIAMO IL BONUS", `${k.nomeW} OLÈ!`, "MAI UNA GIOIA"]
      : ["SVEGLIATEVI!", "RIDATECI I SOLDI", "CHE NOIA…", "VOGLIAMO IL BONUS"];
    const sorpresa = scegli(r, ["nuvola", "palloncini", "striscione", "pallone", "nuvola", "striscione"]);
    const dietro = sorpresa === "nuvola" ? nuvola(xL, 400)
      : (sorpresa === "striscione" || (sorpresa === "palloncini" && !vinto)) ? striscione(scegli(r, scritte).slice(0, 20)) : "";
    const davanti = sorpresa === "palloncini" && vinto ? palloncini(r, xW + (sx ? -130 : 130), 520)
      : sorpresa === "pallone" ? pallone(xW + (sx ? 112 : -112), 730) : "";
    const posaW = Math.floor(r() * 3), posaL = Math.floor(r() * 2);
    return stadio(r, k.cW, k.cL) + dietro +
      (vinto ? coriandoli(r, xW, 520) : "") +
      calciatore(xW, 750, k.cW, String(k.golW), true, .92, k.lookW, posaW) +
      calciatore(xL, 750, k.cL, String(k.golL), !vinto, .92, k.lookL, vinto ? posaL : posaW) +
      davanti + botto(r, 500, 630, 120, k.scritta, `${k.golW}-${k.golL}`, k.fuoco);
  }

  // Ring: il vincitore coi guantoni, il perdente KO a terra con le stelline
  function vignettaRing(k) {
    const { r, sx } = k;
    const X = (x) => (sx ? x : 1000 - x);
    const piedi = X(560), verso = sx ? 1 : -1, testa = piedi + verso * 0.85 * 244;
    const guantiW = scegli(r, ["#e63946", "#1d4e9e", "#f4a300"]);
    return arena(r, k.cW, k.cL, k.giornata) +
      coriandoli(r, X(260), 520) +
      calciatore(X(250), 790, k.cW, String(k.golW), true, .9, k.lookW, Math.floor(r() * 2), { guanti: guantiW }) +
      `<g transform="translate(${piedi} 800) rotate(${sx ? 90 : -90})">${calciatore(0, 0, k.cL, String(k.golL), false, .85, k.lookL, 0, { guanti: "#8c96a3" })}</g>` +
      stelline(testa, 718) +
      botto(r, X(620), 560, 100, scegli(r, ["KO!", "K.O.!", "TKO!", "DING DING!"]), `${k.golW}-${k.golL}`, k.fuoco);
  }

  // Rigore: chi vince calcia, chi perde si tuffa dalla parte sbagliata
  function vignettaRigore(k) {
    const { r, sx } = k;
    const X = (x) => (sx ? x : 1000 - x);
    const g0 = sx ? 590 : 50, g1 = g0 + 360, centro = (g0 + g1) / 2;
    const tuffo = r() < .5 ? -1 : 1;                     // da che parte si butta il portiere
    const pallaX = centro - tuffo * 120, pallaY = 486;
    const piede = X(300);
    return stadio(r, k.cW, k.cL) +
      `<rect x="${g0}" y="440" width="360" height="290" fill="url(#rete)"/>
       <rect x="${g0}" y="440" width="360" height="290" fill="none" stroke="${INK}" stroke-width="16"/>
       <rect x="${g0}" y="440" width="360" height="290" fill="none" stroke="#ffffff" stroke-width="8"/>
       <path d="M${piede} 735 Q ${(piede + pallaX) / 2} 380 ${pallaX} ${pallaY}" fill="none" stroke="#ffffff" stroke-width="5" stroke-dasharray="14 12"/>` +
      pallone(pallaX, pallaY) +
      `<g transform="translate(${centro - tuffo * 40} 725) rotate(${tuffo * 55})">${calciatore(0, 0, k.cL, String(k.golL), false, .8, k.lookL, 3)}</g>` +
      calciatore(X(200), 765, k.cW, String(k.golW), true, .9, k.lookW, 1) +
      botto(r, X(440), 480, 86, scegli(r, ["GOL!", "RETE!", "IMPARABILE!", "CUCCHIAIO!"]), `${k.golW}-${k.golL}`, k.fuoco);
  }

  // Podio: il vincitore alza la coppa, il secondo posto è "libero", chi perde piange di lato
  function vignettaPodio(k) {
    const { r, sx } = k;
    const lato = sx ? 1 : -1;                            // da che parte sta chi perde
    const gradino = (x, y, w, n, c) => `<rect x="${x}" y="${y}" width="${w}" height="${1040 - y}" fill="${c}" stroke="${INK}" stroke-width="6"/>
      <text x="${x + w / 2}" y="${y + 66}" text-anchor="middle" font-family="Bangers, sans-serif" font-size="64" fill="${INK}">${n}</text>`;
    const xL = 500 + lato * 360, xB = 500 - lato * 350;
    return stadio(r, k.cW, k.cL) +
      gradino(200, 745, 200, 2, "#e8e1d4") + gradino(600, 770, 200, 3, "#e8e1d4") + gradino(400, 700, 200, 1, "#ffd23f") +
      `<g transform="rotate(-6 300 712)"><rect x="252" y="690" width="96" height="40" rx="4" fill="#ffffff" stroke="${INK}" stroke-width="4"/>
       <text x="300" y="717" text-anchor="middle" font-family="Bangers, sans-serif" font-size="17" fill="#e63946">POSTO LIBERO</text></g>` +
      coriandoli(r, 500, 430) +
      calciatore(500, 700, k.cW, String(k.golW), true, .78, k.lookW, 3, { coppa: true }) +
      calciatore(xL, 768, k.cL, String(k.golL), false, .82, k.lookL, 1) +
      botto(r, xB, 560, 88, scegli(r, ["CAMPIONI!", "OLÈ!", "TOMBOLA!", "EVVIVA!"]), `${k.golW}-${k.golL}`, k.fuoco);
  }

  // Tiro alla fune (pareggi): nessuno molla, nessuno vince
  function vignettaFune(k) {
    const { r } = k;
    const felici = r() < .5;
    return stadio(r, k.cW, k.cL) +
      `<path d="M150 612 Q 500 ${640 + r() * 20} 850 612" fill="none" stroke="${INK}" stroke-width="16" stroke-linecap="round"/>
       <path d="M150 612 Q 500 ${640} 850 612" fill="none" stroke="#c99a5b" stroke-width="9" stroke-linecap="round" stroke-dasharray="14 6"/>
       <path d="M500 628 l-26 60 h52 Z" fill="#e63946" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/>` +
      `<g transform="rotate(-12 240 750)">${calciatore(240, 750, k.cW, String(k.golW), felici, .9, k.lookW, 4)}</g>` +
      `<g transform="rotate(12 760 750)">${calciatore(760, 750, k.cL, String(k.golL), felici, .9, k.lookL, 5)}</g>` +
      botto(r, 500, 480, 82, k.scritta, `${k.golW}-${k.golL}`, k.fuoco);
  }

  // =====================================================================
  //  ALTRI SOGGETTI: animali, navi, razzi, montagne, squali, bilance.
  //  Le figure senza scritte si possono specchiare con scale(-1 1).
  // =====================================================================
  const tratto = `stroke="${INK}" stroke-width="6" stroke-linejoin="round" stroke-linecap="round"`;
  function gruppo(x, y, scala, destra, dentro) {
    return `<g transform="translate(${x} ${y}) scale(${(destra ? 1 : -1) * scala} ${scala})">${dentro}</g>`;
  }
  function cartello(x, y, testo, col) {
    return `<g transform="rotate(-3 ${x} ${y})">
      <rect x="${x - 5}" y="${y}" width="10" height="70" fill="#8b5a2b" stroke="${INK}" stroke-width="4"/>
      <rect x="${x - 86}" y="${y - 40}" width="172" height="46" rx="6" fill="#fffdf3" stroke="${INK}" stroke-width="5"/>
      <rect x="${x - 86}" y="${y - 40}" width="14" height="46" fill="${col}" stroke="${INK}" stroke-width="5"/>
      <text x="${x + 7}" y="${y - 8}" text-anchor="middle" font-family="Bangers, sans-serif" font-size="${Math.min(28, 300 / Math.max(testo.length, 1))}" fill="${INK}" letter-spacing="1">${testo}</text></g>`;
  }
  function cielo(id, a, b) {
    return `<defs><linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient>
      <pattern id="retino" width="14" height="14" patternUnits="userSpaceOnUse"><circle cx="7" cy="7" r="2.6" fill="#ffffff" opacity=".3"/></pattern></defs>
      <rect width="1000" height="1040" fill="url(#${id})"/>`;
  }
  const lacrime = `<path d="M-14 4 q-6 22 -2 40 M14 4 q6 22 2 40" stroke="#4cc2ff" stroke-width="6" fill="none" stroke-linecap="round"/>`;

  // --- Savana: il leone (chi vince) e la lumaca (chi perde)
  function leone(col) {
    let criniera = "";
    for (let i = 0; i < 32; i++) { const a = (Math.PI * i) / 16, rr = i % 2 ? 72 : 104; criniera += `${(110 + Math.cos(a) * rr).toFixed(1)},${(-170 + Math.sin(a) * rr).toFixed(1)} `; }
    return `<path d="M-120 -96 q-70 -10 -84 -76" fill="none" stroke="${INK}" stroke-width="12" stroke-linecap="round"/>
      <circle cx="-206" cy="-176" r="17" fill="${col}" ${tratto}/>
      ${[-92, -40, 30, 84].map((x) => `<rect x="${x - 17}" y="-74" width="34" height="76" rx="13" fill="#f2a33a" ${tratto}/>`).join("")}
      <ellipse cx="-4" cy="-104" rx="134" ry="64" fill="#f2a33a" ${tratto}/>
      <polygon points="${criniera}" fill="${col}" ${tratto}/>
      <circle cx="68" cy="-228" r="17" fill="#f6b24a" ${tratto}/><circle cx="152" cy="-228" r="17" fill="#f6b24a" ${tratto}/>
      <circle cx="110" cy="-170" r="64" fill="#f6b24a" ${tratto}/>
      <path d="M84 -192 q8 -10 16 0 M120 -192 q8 -10 16 0" fill="none" stroke="${INK}" stroke-width="5" stroke-linecap="round"/>
      <path d="M100 -170 h20 l-10 12 Z" fill="${INK}"/>
      <ellipse cx="112" cy="-132" rx="32" ry="24" fill="#7a1f2b" ${tratto}/>
      <path d="M90 -146 l6 10 l6 -10 M118 -146 l6 10 l6 -10" fill="#ffffff" stroke="${INK}" stroke-width="2"/>
      <circle cx="74" cy="-150" r="9" fill="#ff8fa3" opacity=".7"/><circle cx="148" cy="-150" r="9" fill="#ff8fa3" opacity=".7"/>`;
  }
  function lumaca(col) {
    return `<path d="M-160 0 q-14 -44 34 -50 h176 q44 0 42 32 q0 18 -24 18 Z" fill="#b6d27a" ${tratto}/>
      <path d="M-122 -46 l-22 -84 M-98 -48 l-2 -88" stroke="${INK}" stroke-width="8" stroke-linecap="round"/>
      <circle cx="-146" cy="-134" r="16" fill="#ffffff" ${tratto}/><circle cx="-100" cy="-140" r="16" fill="#ffffff" ${tratto}/>
      <circle cx="-150" cy="-130" r="6" fill="${INK}"/><circle cx="-104" cy="-136" r="6" fill="${INK}"/>
      <path d="M-150 -118 q-6 18 -2 34" stroke="#4cc2ff" stroke-width="6" fill="none" stroke-linecap="round"/>
      <path d="M-136 -22 q10 -8 20 0" fill="none" stroke="${INK}" stroke-width="5" stroke-linecap="round"/>
      <circle cx="40" cy="-104" r="80" fill="${col}" ${tratto}/>
      <path d="M40 -104 m-10 0 a10 10 0 1 1 20 0 a22 22 0 1 1 -44 0 a36 36 0 1 1 72 0 a54 54 0 1 1 -108 0" fill="none" stroke="${INK}" stroke-width="6"/>
      <path d="M100 -196 q10 14 0 22 q-10 -8 0 -22 Z" fill="#8fd8ff" stroke="${INK}" stroke-width="3"/>`;
  }
  function vignettaSavana(k) {
    const { r, sx } = k;
    const X = (x) => (sx ? x : 1000 - x);
    let erba = "";
    for (let i = 0; i < 40; i++) { const x = r() * 1000, y = 640 + r() * 380; erba += `<path d="M${x.toFixed(0)} ${y.toFixed(0)} l-6 -18 M${x.toFixed(0)} ${y.toFixed(0)} l6 -20" stroke="#7a8f2e" stroke-width="4" stroke-linecap="round"/>`; }
    return cielo("cielo-sv", "#ffb15e", "#ffe7a8") +
      `<circle cx="${X(760)}" cy="420" r="120" fill="#ff7b3a" opacity=".85"/>
       <path d="M0 600 Q 250 560 500 600 T 1000 590 V1040 H0 Z" fill="#d9c05a" stroke="${INK}" stroke-width="6"/>
       <path d="M${X(870)} 600 l0 -110 M${X(870)} 520 q-60 -30 -110 -10 M${X(870)} 500 q60 -40 110 -14" stroke="#5a3b1e" stroke-width="14" fill="none" stroke-linecap="round"/>
       <ellipse cx="${X(870)}" cy="470" rx="130" ry="34" fill="#3f6b2a" ${tratto}/>` + erba +
      gruppo(X(250), 760, .95, sx, leone(k.cW)) +
      gruppo(X(740), 760, .9, !sx, lumaca(k.cL)) +
      `<text x="${X(330)}" y="470" text-anchor="middle" font-family="Bangers, sans-serif" font-size="58" fill="#ffffff" stroke="${INK}" stroke-width="3" paint-order="stroke" transform="rotate(${sx ? -8 : 8} ${X(330)} 470)">ROAR!</text>` +
      botto(r, 500, 400, 84, k.scritta, `${k.golW}-${k.golL}`, k.fuoco);
  }

  // --- Mare: il galeone di chi vince, la nave di chi perde che affonda
  function galeone(col) {
    return `<rect x="-7" y="-340" width="14" height="300" fill="#6b4423" ${tratto}/>
      <path d="M-120 -310 q120 -34 240 0 v120 q-120 30 -240 0 Z" fill="#fffdf3" ${tratto}/>
      <path d="M-100 -176 q100 -26 200 0 v100 q-100 24 -200 0 Z" fill="#fffdf3" ${tratto}/>
      <circle cx="0" cy="-246" r="30" fill="${col}" ${tratto}/>
      <path d="M7 -340 l80 20 l-80 22 Z" fill="${col}" ${tratto}/>
      <path d="M-190 -60 L190 -60 L140 40 L-140 40 Z" fill="#8b5a2b" ${tratto}/>
      <rect x="-176" y="-44" width="344" height="18" fill="${col}" stroke="${INK}" stroke-width="4"/>
      ${[-110, -40, 30, 100].map((x) => `<circle cx="${x}" cy="0" r="11" fill="#3a2614" stroke="${INK}" stroke-width="4"/>`).join("")}`;
  }
  function vignettaMare(k) {
    const { r, sx } = k;
    const X = (x) => (sx ? x : 1000 - x);
    const onde = (y, c) => `<path d="M0 ${y} ${Array.from({ length: 11 }, (_, i) => `q 50 -26 100 0`).join(" ")} V1040 H0 Z" fill="${c}" stroke="${INK}" stroke-width="6"/>`;
    let bolle = "";
    for (let i = 0; i < 9; i++) bolle += `<circle cx="${(X(720) + (r() - .5) * 160).toFixed(0)}" cy="${(560 + r() * 90).toFixed(0)}" r="${(6 + r() * 12).toFixed(0)}" fill="#ffffff" stroke="${INK}" stroke-width="3" opacity=".9"/>`;
    return cielo("cielo-mr", "#4fb7f0", "#d4f1ff") +
      `<circle cx="${X(150)}" cy="440" r="54" fill="#ffe066" stroke="${INK}" stroke-width="5"/>
       <path d="M${X(600)} 440 q30 -30 60 0 q30 -30 60 0" stroke="${INK}" stroke-width="4" fill="none"/>` +
      onde(600, "#2f7fd1") +
      `<g transform="translate(${X(720)} 690) rotate(${sx ? 32 : -32}) scale(.8)">${galeone(k.cL)}</g>` +
      `<text x="${X(780)}" y="520" text-anchor="middle" font-family="Bangers, sans-serif" font-size="46" fill="#ffffff" stroke="${INK}" stroke-width="3" paint-order="stroke">SOS!</text>` +
      bolle + onde(668, "#2468b8") +
      `<g transform="translate(${X(860)} 720)"><circle r="30" fill="none" stroke="${INK}" stroke-width="22"/><circle r="30" fill="none" stroke="#ff5d3a" stroke-width="14" stroke-dasharray="23 24"/></g>` +
      `<g transform="translate(${X(290)} 700) scale(.92)">${galeone(k.cW)}</g>` +
      onde(742, "#1d5aa3") +
      botto(r, 520, 470, 80, k.scritta, `${k.golW}-${k.golL}`, k.fuoco);
  }

  // --- Spazio: il razzo di chi vince decolla, quello di chi perde è piantato sulla luna
  function razzo(col) {
    return `<path d="M-30 40 q30 110 60 0 Z" fill="#ffb347" ${tratto}/><path d="M-14 40 q14 60 28 0 Z" fill="#ff5d3a"/>
      <path d="M-52 0 l-46 70 l46 -14 Z M52 0 l46 70 l-46 -14 Z" fill="${col}" ${tratto}/>
      <path d="M0 -190 q66 66 54 230 h-108 q-12 -164 54 -230 Z" fill="#f4f4f4" ${tratto}/>
      <path d="M0 -190 q32 32 44 74 h-88 q12 -42 44 -74 Z" fill="${col}" ${tratto}/>
      <circle cx="0" cy="-60" r="26" fill="#7ee0ff" ${tratto}/><path d="M-10 -70 q8 -8 16 -2" stroke="#ffffff" stroke-width="4" fill="none"/>`;
  }
  function vignettaSpazio(k) {
    const { r, sx } = k;
    const X = (x) => (sx ? x : 1000 - x);
    let stelle = "";
    for (let i = 0; i < 70; i++) stelle += `<circle cx="${(r() * 1000).toFixed(0)}" cy="${(r() * 700).toFixed(0)}" r="${(1.5 + r() * 3).toFixed(1)}" fill="#fff8cf"/>`;
    let fumo = "";
    for (let i = 0; i < 6; i++) fumo += `<circle cx="${(X(720) + (r() - .5) * 120).toFixed(0)}" cy="${(560 - i * 26).toFixed(0)}" r="${(20 + i * 5).toFixed(0)}" fill="#b8b8c8" stroke="${INK}" stroke-width="4" opacity=".9"/>`;
    return cielo("cielo-sp", "#0b0a24", "#2d2266") + stelle +
      `<circle cx="${X(840)}" cy="430" r="70" fill="#ff8f5a" ${tratto}/><ellipse cx="${X(840)}" cy="430" rx="130" ry="24" fill="none" stroke="#ffd23f" stroke-width="10" transform="rotate(-14 ${X(840)} 430)"/>
       <path d="M0 700 Q 500 640 1000 700 V1040 H0 Z" fill="#9a9aae" ${tratto}/>
       <ellipse cx="${X(200)}" cy="760" rx="60" ry="16" fill="#7c7c92" stroke="${INK}" stroke-width="4"/><ellipse cx="${X(560)}" cy="720" rx="40" ry="10" fill="#7c7c92" stroke="${INK}" stroke-width="4"/>` +
      fumo +
      `<g transform="translate(${X(720)} 700) rotate(${sx ? 155 : -155}) scale(.75)">${razzo(k.cL)}</g>` +
      `<path d="M${X(250)} 640 q${sx ? 20 : -20} -80 ${sx ? 60 : -60} -150" stroke="#ffffff" stroke-width="6" stroke-dasharray="4 14" fill="none" stroke-linecap="round"/>` +
      `<g transform="translate(${X(330)} 520) rotate(${sx ? 24 : -24}) scale(.85)">${razzo(k.cW)}</g>` +
      botto(r, 520, 470, 78, k.scritta, `${k.golW}-${k.golL}`, k.fuoco);
  }

  // --- Montagna: bandiera di chi vince in vetta, chi perde rotola giù come una palla di neve
  function vignettaVetta(k) {
    const { r, sx } = k;
    const X = (x) => (sx ? x : 1000 - x);
    const pt = (pts) => pts.map(([x, y]) => `${X(x)},${y}`).join(" ");
    return cielo("cielo-mt", "#7fc8f8", "#e8f6ff") +
      `<polygon points="${pt([[420, 1040], [700, 560], [1000, 820], [1000, 1040]])}" fill="#8aa0b8" ${tratto}/>
       <polygon points="${pt([[-20, 1040], [330, 440], [760, 1040]])}" fill="#7d8fa6" ${tratto}/>
       <polygon points="${pt([[260, 560], [330, 440], [400, 560], [370, 540], [340, 570], [300, 536]])}" fill="#ffffff" ${tratto}/>
       <rect x="${X(330) - 5}" y="340" width="10" height="104" fill="#5a3b1e" stroke="${INK}" stroke-width="4"/>
       <path d="M${X(330)} 344 ${sx ? "l90 22 l-90 24" : "l-90 22 l90 24"} Z" fill="${k.cW}" ${tratto}/>
       <path d="M${X(500)} 640 q${sx ? 60 : -60} 20 ${sx ? 140 : -140} 70" stroke="#ffffff" stroke-width="7" stroke-dasharray="18 12" fill="none"/>
       <g transform="translate(${X(700)} 720)">
         <path d="M-80 -20 l-50 -40 M80 -20 l50 -46 M-40 60 l-30 50 M40 60 l34 46" stroke="${k.cL}" stroke-width="18" stroke-linecap="round"/>
         <circle r="84" fill="#ffffff" ${tratto}/>
         <path d="M-34 -18 h20 M14 -18 h20" stroke="${INK}" stroke-width="5" stroke-linecap="round"/>
         <g transform="translate(0 -6)">${lacrime}</g>
         <path d="M-18 30 q18 -14 36 0" fill="none" stroke="${INK}" stroke-width="5" stroke-linecap="round"/>
         <circle cx="-40" cy="-48" r="14" fill="${k.cL}" stroke="${INK}" stroke-width="4"/>
       </g>` +
      botto(r, X(640), 470, 80, k.scritta, `${k.golW}-${k.golL}`, k.fuoco);
  }

  // --- Abissi: lo squalo di chi vince insegue il pesciolino di chi perde
  function squalo(col) {
    return `<path d="M-215 0 l-80 -78 l24 78 l-24 78 Z" fill="${col}" ${tratto}/>
      <path d="M-40 -76 l46 -100 l44 96 Z" fill="${col}" ${tratto}/>
      <path d="M-230 0 q120 -116 340 -44 q44 14 66 44 q-22 30 -66 44 q-220 72 -340 -44 Z" fill="#8fa3b3" ${tratto}/>
      <path d="M-200 14 q150 50 330 20" fill="none" stroke="#dfe7ee" stroke-width="18" stroke-linecap="round"/>
      <path d="M40 -20 q-6 20 0 40 M20 -24 q-6 24 0 46" stroke="${INK}" stroke-width="4" fill="none"/>
      <circle cx="120" cy="-26" r="13" fill="#ffffff" ${tratto}/><circle cx="124" cy="-26" r="5" fill="${INK}"/>
      <path d="M100 10 q50 0 70 -10 q-10 34 -70 30 Z" fill="#7a1f2b" ${tratto}/>
      <path d="M108 10 l8 12 l8 -12 l8 12 l8 -12 l8 10" fill="#ffffff" stroke="${INK}" stroke-width="2"/>`;
  }
  function pesciolino(col) {
    return `<path d="M-50 0 l-40 -34 v68 Z" fill="${col}" ${tratto}/>
      <ellipse cx="10" cy="0" rx="66" ry="42" fill="${col}" ${tratto}/>
      <circle cx="40" cy="-10" r="17" fill="#ffffff" ${tratto}/><circle cx="46" cy="-10" r="7" fill="${INK}"/>
      <path d="M50 20 q10 -8 20 0" fill="none" stroke="${INK}" stroke-width="5" stroke-linecap="round"/>
      <path d="M-120 -20 h-50 M-110 0 h-70 M-120 20 h-50" stroke="#ffffff" stroke-width="6" stroke-linecap="round"/>
      <path d="M70 -50 q10 14 0 22 q-10 -8 0 -22 Z" fill="#8fd8ff" stroke="${INK}" stroke-width="3"/>`;
  }
  function vignettaAbissi(k) {
    const { r, sx } = k;
    const X = (x) => (sx ? x : 1000 - x);
    let bolle = "", alghe = "";
    for (let i = 0; i < 16; i++) bolle += `<circle cx="${(r() * 1000).toFixed(0)}" cy="${(380 + r() * 400).toFixed(0)}" r="${(4 + r() * 10).toFixed(0)}" fill="none" stroke="#ffffff" stroke-width="3" opacity=".7"/>`;
    for (let i = 0; i < 7; i++) { const x = 60 + i * 150 + r() * 40; alghe += `<path d="M${x.toFixed(0)} 1040 q-30 -80 0 -160 q30 -80 0 -160" fill="none" stroke="#2a9d5c" stroke-width="16" stroke-linecap="round"/>`; }
    return cielo("cielo-ab", "#2a9fd6", "#0b3d6b") +
      `<polygon points="200,0 120,780 320,780" fill="#ffffff" opacity=".08"/><polygon points="700,0 600,780 820,780" fill="#ffffff" opacity=".08"/>` +
      alghe + bolle +
      `<path d="M0 860 Q 500 800 1000 860 V1040 H0 Z" fill="#e9d79a" ${tratto}/>` +
      gruppo(X(740), 600, 1, sx, pesciolino(k.cL)) +
      gruppo(X(300), 620, .95, sx, squalo(k.cW)) +
      botto(r, X(560), 470, 76, k.scritta, `${k.golW}-${k.golL}`, k.fuoco);
  }

  // --- Bilancia (pareggi): stesso peso, nessun vincitore
  function vignettaBilancia(k) {
    const { r } = k;
    const piatto = (x, col, n) => `<path d="M${x} 470 L${x - 80} 610 M${x} 470 L${x + 80} 610" stroke="${INK}" stroke-width="5"/>
      <rect x="${x - 50}" y="548" width="100" height="62" rx="8" fill="${col}" ${tratto}/>
      <text x="${x}" y="596" text-anchor="middle" font-family="Bangers, sans-serif" font-size="44" fill="${contrasto(col)}" stroke="${INK}" stroke-width="1.5">${n}</text>
      <path d="M${x - 100} 610 q100 50 200 0 Z" fill="#d4af37" ${tratto}/>`;
    return cielo("cielo-bl", "#f7d9e3", "#fff4d6") +
      `<rect width="1000" height="1040" fill="url(#retino)"/>
       <path d="M0 860 H1000 V1040 H0 Z" fill="#c98b5b" stroke="${INK}" stroke-width="6"/>
       <g transform="translate(500 560) scale(1.45) translate(-500 -560)">
       <path d="M420 770 h160 l-30 -40 h-100 Z" fill="#b08d2a" ${tratto}/>
       <rect x="490" y="440" width="20" height="300" fill="#d4af37" ${tratto}/>
       <rect x="280" y="456" width="440" height="22" rx="10" fill="#d4af37" ${tratto}/>
       <circle cx="500" cy="440" r="24" fill="#d4af37" ${tratto}/>` +
      piatto(300, k.cW, k.golW) + piatto(700, k.cL, k.golL) + `</g>` +
      botto(r, 500, 330, 84, k.scritta, `${k.golW}-${k.golL}`, k.fuoco);
  }

  // =====================================================================
  //  STILI DI DISEGNO: la stessa vignetta passata in un filtro diverso
  // =====================================================================
  function filtroStile(stile, id, pixel, seme) {
    const area = `filterUnits="userSpaceOnUse" x="0" y="0" width="1000" height="1040"`;
    if (stile === "china") return `<filter id="${id}" ${area}>
        <feTurbulence type="fractalNoise" baseFrequency=".035" numOctaves="2" seed="${seme % 97}" result="rumore"/>
        <feDisplacementMap in="SourceGraphic" in2="rumore" scale="5" xChannelSelector="R" yChannelSelector="G"/></filter>`;
    if (stile === "pixel") return `<filter id="${id}" ${area}>
        <feFlood x="${pixel / 4}" y="${pixel / 4}" width="${pixel / 2}" height="${pixel / 2}"/><feComposite x="0" y="0" width="${pixel}" height="${pixel}"/><feTile result="griglia"/>
        <feComposite in="SourceGraphic" in2="griglia" operator="in"/><feMorphology operator="dilate" radius="${pixel / 4}" result="blocchi"/>
        <feComponentTransfer in="blocchi"><feFuncR type="discrete" tableValues="0 .3 .6 .85 1"/><feFuncG type="discrete" tableValues="0 .3 .6 .85 1"/><feFuncB type="discrete" tableValues="0 .3 .6 .85 1"/></feComponentTransfer></filter>`;
    if (stile === "matita") return `<filter id="${id}" ${area}>
        <feTurbulence type="fractalNoise" baseFrequency=".022" numOctaves="3" seed="${seme % 97}" result="rumore"/>
        <feDisplacementMap in="SourceGraphic" in2="rumore" scale="10" xChannelSelector="R" yChannelSelector="G" result="mosso"/>
        <feColorMatrix in="mosso" type="saturate" values=".3" result="spento"/>
        <feComponentTransfer in="spento"><feFuncR type="linear" slope=".78" intercept=".24"/><feFuncG type="linear" slope=".78" intercept=".22"/><feFuncB type="linear" slope=".74" intercept=".2"/></feComponentTransfer></filter>`;
    if (stile === "poster") return `<filter id="${id}" ${area}>
        <feComponentTransfer result="piatto"><feFuncR type="discrete" tableValues="0 .55 1"/><feFuncG type="discrete" tableValues="0 .45 .9"/><feFuncB type="discrete" tableValues=".1 .5 .85"/></feComponentTransfer>
        <feOffset in="piatto" dx="5" dy="3" result="spostato"/>
        <feBlend in="piatto" in2="spostato" mode="multiply"/></filter>`;
    if (stile === "seppia") return `<filter id="${id}" ${area}>
        <feColorMatrix type="matrix" values=".39 .77 .19 0 0  .35 .69 .17 0 0  .27 .53 .13 0 0  0 0 0 1 0" result="seppia"/>
        <feTurbulence type="fractalNoise" baseFrequency=".85" numOctaves="2" seed="${seme % 89}" result="grana"/>
        <feColorMatrix in="grana" type="matrix" values="0 0 0 0 .55  0 0 0 0 .45  0 0 0 0 .35  0 0 0 -1.4 1.1" result="puntini"/>
        <feBlend in="seppia" in2="puntini" mode="multiply"/></filter>`;
    return "";
  }
  // Cosa si aggiunge sopra al disegno per completare lo stile (tratteggio, cornice da stampa...)
  function rifinitura(stile, w, h, id) {
    if (stile === "matita") return `<defs><pattern id="${id}-tr" width="10" height="10" patternUnits="userSpaceOnUse" patternTransform="rotate(35)"><line x1="0" y1="0" x2="0" y2="10" stroke="#3b3b3b" stroke-width="1.4"/></pattern></defs>
      <rect width="${w}" height="${h}" fill="url(#${id}-tr)" opacity=".16"/>`;
    if (stile === "seppia") return `<defs><radialGradient id="${id}-vg"><stop offset=".55" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#2b1a0a" stop-opacity=".55"/></radialGradient></defs>
      <rect width="${w}" height="${h}" fill="url(#${id}-vg)"/>`;
    if (stile === "poster") return `<defs><pattern id="${id}-rt" width="9" height="9" patternUnits="userSpaceOnUse"><circle cx="4.5" cy="4.5" r="1.6" fill="#000" opacity=".22"/></pattern></defs>
      <rect width="${w}" height="${h}" fill="url(#${id}-rt)"/>`;
    return "";
  }
  // Lo stile dell'edizione dipende solo dal seme: la foto del presidente segue la scena
  function stileDa(seme) {
    const r = rng((seme >>> 0) ^ 0x2545f491);
    return scegli(r, ["fumetto", "fumetto", "fumetto", "matita", "pixel", "poster", "seppia"]);
  }
  function conStile(stile, contenuto, w, h, id, pixel, seme) {
    if (stile === "fumetto") return contenuto;
    return `<defs>${filtroStile(stile, id, pixel, seme).replace(/width="1000" height="1040"/, `width="${w}" height="${h}"`)}</defs>
      <g filter="url(#${id})">${contenuto}</g>${rifinitura(stile, w, h, id)}`;
  }

  // =====================================================================
  //  MASCOTTE IN STILE CHINA: ogni squadra ha il suo animale (o oggetto)
  //  con la maglia della squadra. Disegnate rivolte a destra, piedi in (0,0).
  // =====================================================================
  const MASCOTTE = ["toro", "polpo", "leone", "cane", "re", "bottiglia", "mago", "pappagallo", "sedia", "gatto"];
  const PELLE_M = {
    toro: "#a8452f", polpo: "#e0584c", leone: "#f2b24c", cane: "#fbf7ee", re: "#f1c27d",
    bottiglia: "#a9dccf", mago: "#f1c27d", pappagallo: "#2e9e4f", sedia: "#b9783f", gatto: "#9aa3ad"
  };
  const REGOLE_M = [
    [/polp|octop|kraken|calamar/, "polpo"], [/bull|toro|tori\b|bufal/, "toro"], [/leon|lion|tigr/, "leone"],
    [/\bgin\b|gin |vodka|\brum\b|birr|spritz|vino|amaro/, "bottiglia"], [/magic|mago|wizard|strega|merlin/, "mago"],
    [/cadreg|sedi|divan|panchin|poltron/, "sedia"], [/aristo|conte|baron|duca|marches|lord|nobil/, "gatto"],
    [/iebell|\bre\b|king|real|royal|coron|regin/, "re"], [/joga|brasil|samba|pappag|canarin/, "pappagallo"],
    [/rebek|dog|cane|snoop|lupo|wolf|volp/, "cane"]
  ];
  function mascottaDi(squadra, nomeRiserva) {
    if (squadra && MASCOTTE.includes(squadra.mascotte)) return squadra.mascotte;
    const nome = ((squadra && squadra.nome) || nomeRiserva || "").toLowerCase();
    for (const [re, m] of REGOLE_M) if (re.test(nome)) return m;
    return MASCOTTE[hash(String((squadra && squadra.id) || nome)) % MASCOTTE.length];
  }
  // Una vignetta su tre-quattro usa gli omini, le altre le mascotte
  function famigliaDa(seme) {
    const r = rng((seme >>> 0) ^ 0x1b873593);
    return r() < 0 ? "mascotte" : "classica"; // mascotte disattivate: lo stile non è piaciuto
  }
  const patternTr = (tr) => `<pattern id="${tr}" width="9" height="9" patternUnits="userSpaceOnUse" patternTransform="rotate(40)"><line x1="0" y1="0" x2="0" y2="9" stroke="${INK}" stroke-width="2.3"/></pattern>`;

  function arto(x1, y1, x2, y2, c, w) {
    const d = `M${x1} ${y1} L${x2} ${y2}`;
    return `<path d="${d}" stroke="${INK}" stroke-width="${w + 12}" stroke-linecap="round" fill="none"/><path d="${d}" stroke="${c}" stroke-width="${w}" stroke-linecap="round" fill="none"/>
      <circle cx="${x2}" cy="${y2}" r="${w * .85}" fill="${c}" stroke="${INK}" stroke-width="6"/>`;
  }
  function tentacolo(d, c, w) {
    return `<path d="${d}" stroke="${INK}" stroke-width="${w + 12}" stroke-linecap="round" fill="none"/><path d="${d}" stroke="${c}" stroke-width="${w}" stroke-linecap="round" fill="none"/>`;
  }
  function stella(x, y, rr, c) {
    let p = "";
    for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + (Math.PI * i) / 5, q = i % 2 ? rr * .45 : rr; p += `${(x + Math.cos(a) * q).toFixed(1)},${(y + Math.sin(a) * q).toFixed(1)} `; }
    return `<polygon points="${p}" fill="${c}" stroke="${INK}" stroke-width="3"/>`;
  }

  // La faccia: (x,y) è il punto tra gli occhi, by la distanza della bocca (null = niente bocca)
  function muso(x, y, s, umore, by) {
    const occhio = (cx, dx, dy) => `<ellipse cx="${cx}" cy="0" rx="13" ry="16" fill="#ffffff" stroke="${INK}" stroke-width="4"/><circle cx="${cx + dx}" cy="${dy}" r="6" fill="${INK}"/>`;
    const goccia = (gx, gy) => `<path d="M${gx} ${gy} q-9 16 0 22 q9 -6 0 -22 Z" fill="#5bc0f8" stroke="${INK}" stroke-width="3"/>`;
    let d = "";
    if (umore === "felice") {
      d = occhio(-20, 5, 2) + occhio(20, 5, 2) +
        `<path d="M-36 -30 L-8 -19 M8 -19 L36 -30" stroke="${INK}" stroke-width="7" stroke-linecap="round"/>` +
        (by == null ? "" : `<path d="M-28 ${by - 8} Q0 ${by + 34} 28 ${by - 8} Z" fill="#7a1f2b" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/><path d="M-24 ${by - 6} H24 L21 ${by + 2} H-21 Z" fill="#ffffff"/>`);
    } else if (umore === "ko") {
      d = `<path d="M-30 -10 l20 20 M-10 -10 l-20 20 M10 -10 l20 20 M30 -10 l-20 20" stroke="${INK}" stroke-width="6" stroke-linecap="round"/>` +
        (by == null ? "" : `<path d="M-20 ${by} q10 -8 20 0 q10 8 20 0" stroke="${INK}" stroke-width="5" fill="none" stroke-linecap="round"/><ellipse cx="8" cy="${by + 11}" rx="9" ry="12" fill="#ff8fa3" stroke="${INK}" stroke-width="3"/>`);
    } else if (umore === "meh") {
      d = occhio(-20, 3, 5) + occhio(20, 3, 5) +
        `<path d="M-34 -16 H-6 M6 -16 H34" stroke="${INK}" stroke-width="7" stroke-linecap="round"/>` +
        `<path d="M-33 -1 H-7 M7 -1 H33" stroke="${INK}" stroke-width="4"/>` +
        (by == null ? "" : `<path d="M-18 ${by} H18" stroke="${INK}" stroke-width="5" stroke-linecap="round"/>`) + goccia(38, -40);
    } else {
      d = occhio(-20, 0, 6) + occhio(20, 0, 6) +
        `<path d="M-34 -20 L-8 -31 M8 -31 L34 -20" stroke="${INK}" stroke-width="7" stroke-linecap="round"/>` +
        (by == null ? "" : `<path d="M-20 ${by + 8} Q0 ${by - 10} 20 ${by + 8}" stroke="${INK}" stroke-width="5" fill="none" stroke-linecap="round"/>`) +
        goccia(-26, 14) + goccia(40, -42);
    }
    return `<g transform="translate(${x} ${y}) scale(${s})">${d}</g>`;
  }

  // Le teste: centrate intorno a (0,-235)
  const TESTE = {
    toro: (p, u, tr) => `<path d="M-48 -282 Q-108 -290 -112 -350 Q-84 -312 -40 -300 Z" fill="#f4ead2" ${tratto}/>
      <path d="M48 -282 Q108 -290 112 -350 Q84 -312 40 -300 Z" fill="#f4ead2" ${tratto}/>
      <ellipse cx="-74" cy="-255" rx="24" ry="12" fill="${p}" ${tratto} transform="rotate(-20 -74 -255)"/>
      <ellipse cx="74" cy="-255" rx="24" ry="12" fill="${p}" ${tratto} transform="rotate(20 74 -255)"/>
      <ellipse cx="0" cy="-240" rx="70" ry="64" fill="${p}" ${tratto}/>
      <path d="M-66 -232 Q-66 -190 -30 -180 Q-56 -214 -46 -270 Z" fill="url(#${tr})"/>
      <path d="M-30 -300 q15 -26 30 -6 q15 -20 30 6 q-30 12 -60 0 Z" fill="#5a2418"/>
      <ellipse cx="14" cy="-194" rx="50" ry="32" fill="#f0a49a" ${tratto}/>
      <ellipse cx="-4" cy="-198" rx="7" ry="10" fill="${INK}"/><ellipse cx="32" cy="-198" rx="7" ry="10" fill="${INK}"/>
      <path d="M2 -168 a12 12 0 1 0 24 0" fill="none" stroke="#d4af37" stroke-width="7"/>` + muso(8, -256, .82, u, null),
    polpo: (p, u, tr) => `<path d="M-84 -175 Q-100 -335 0 -335 Q100 -335 84 -175 Q0 -152 -84 -175 Z" fill="${p}" ${tratto}/>
      <path d="M-84 -175 Q-100 -335 0 -335 Q-62 -300 -50 -168 Z" fill="url(#${tr})"/>
      <circle cx="-34" cy="-300" r="10" fill="#b8362c"/><circle cx="34" cy="-312" r="7" fill="#b8362c"/><circle cx="58" cy="-272" r="9" fill="#b8362c"/>` + muso(10, -236, .9, u, 46),
    leone: (p, u, tr) => {
      let pt = "";
      for (let i = 0; i < 24; i++) { const a = (Math.PI * i) / 12, q = i % 2 ? 84 : 110; pt += `${(Math.cos(a) * q).toFixed(1)},${(-235 + Math.sin(a) * q).toFixed(1)} `; }
      return `<polygon points="${pt}" fill="#b0602a" ${tratto}/><polygon points="${pt}" fill="url(#${tr})" opacity=".55"/>
      <circle cx="-50" cy="-292" r="17" fill="${p}" ${tratto}/><circle cx="50" cy="-292" r="17" fill="${p}" ${tratto}/>
      <circle cx="0" cy="-232" r="66" fill="${p}" ${tratto}/>
      <ellipse cx="12" cy="-200" rx="36" ry="24" fill="#fbe3b0" ${tratto}/>
      <path d="M0 -222 h26 l-13 15 Z" fill="${INK}"/>` + muso(4, -252, .82, u, 62);
    },
    cane: (p, u, tr) => `<ellipse cx="-62" cy="-222" rx="22" ry="48" fill="#8b5a2b" ${tratto} transform="rotate(16 -62 -222)"/>
      <ellipse cx="0" cy="-240" rx="66" ry="62" fill="${p}" ${tratto}/>
      <path d="M-66 -240 Q-60 -190 -24 -180 Q-48 -220 -40 -290 Z" fill="url(#${tr})"/>
      <ellipse cx="22" cy="-252" rx="27" ry="24" fill="#d9b48a"/>
      <ellipse cx="36" cy="-208" rx="40" ry="28" fill="${p}" ${tratto}/>
      <ellipse cx="68" cy="-222" rx="15" ry="11" fill="${INK}"/>
      <ellipse cx="-34" cy="-286" rx="16" ry="34" fill="#8b5a2b" ${tratto} transform="rotate(-48 -34 -286)"/>` + muso(10, -252, .8, u, 60),
    re: (p, u, tr) => `<circle cx="0" cy="-236" r="66" fill="${p}" ${tratto}/>
      <path d="M-66 -236 Q-62 -186 -24 -172 Q-50 -210 -44 -286 Z" fill="url(#${tr})"/>
      <path d="M-58 -288 L-58 -342 L-30 -314 L0 -354 L30 -314 L58 -342 L58 -288 Z" fill="#f5c518" ${tratto}/>
      <circle cx="0" cy="-322" r="7" fill="#e63946" stroke="${INK}" stroke-width="3"/><circle cx="-38" cy="-306" r="5" fill="#3fb4ea"/><circle cx="38" cy="-306" r="5" fill="#3fb4ea"/>
      <circle cx="-38" cy="-212" r="10" fill="#ff8fa3" opacity=".6"/><circle cx="46" cy="-212" r="10" fill="#ff8fa3" opacity=".6"/>
      <path d="M-30 -204 q15 -16 34 -4 q15 -12 34 4 q-17 12 -34 2 q-17 10 -34 -2 Z" fill="#6b3e1e" stroke="${INK}" stroke-width="3"/>` + muso(6, -248, .82, u, 66),
    bottiglia: (p, u, tr, verso) => `<rect x="-20" y="-364" width="40" height="30" rx="5" fill="#c48a4a" ${tratto}/>
      <rect x="-26" y="-338" width="52" height="48" fill="${p}" ${tratto}/>
      <path d="M-26 -292 Q-74 -282 -74 -230 V-168 H74 V-230 Q74 -282 26 -292 Z" fill="${p}" ${tratto}/>
      <path d="M-74 -230 V-168 H-40 V-232 Q-40 -270 -20 -290 Q-74 -282 -74 -230 Z" fill="url(#${tr})"/>
      <path d="M48 -262 V-200" stroke="#ffffff" stroke-width="9" stroke-linecap="round" opacity=".85"/>
      <rect x="-60" y="-214" width="120" height="38" fill="#fffdf3" ${tratto}/>
      <g transform="scale(${verso} 1)"><text x="0" y="-186" text-anchor="middle" font-family="Bangers, sans-serif" font-size="28" fill="${INK}" letter-spacing="2">GIN</text></g>` + muso(4, -250, .78, u, 26),
    mago: (p, u, tr) => `<circle cx="0" cy="-228" r="60" fill="${p}" ${tratto}/>
      <path d="M-56 -222 Q-50 -150 6 -118 Q56 -150 58 -222 Q0 -196 -56 -222 Z" fill="#f4f4f4" ${tratto}/>
      <path d="M-30 -196 q6 30 20 52 M14 -196 q-2 30 -8 60" stroke="#c9c9c9" stroke-width="4" fill="none"/>
      <path d="M-64 -274 Q-10 -330 30 -432 Q42 -350 66 -274 Z" fill="#34449a" ${tratto}/>
      <path d="M-64 -274 Q-10 -330 30 -432 Q-10 -340 -20 -280 Z" fill="url(#${tr})"/>
      <ellipse cx="0" cy="-272" rx="86" ry="18" fill="#34449a" ${tratto}/>` +
      stella(6, -318, 13, "#ffd23f") + stella(28, -376, 9, "#ffd23f") + muso(6, -240, .78, u, 38),
    pappagallo: (p, u, tr) => `<path d="M-34 -288 q-48 -56 -16 -86 q6 44 30 78 Z" fill="#2f6fd6" ${tratto}/>
      <path d="M-10 -298 q-8 -72 32 -88 q-10 46 -8 84 Z" fill="#f7c21b" ${tratto}/>
      <ellipse cx="0" cy="-236" rx="64" ry="68" fill="${p}" ${tratto}/>
      <path d="M-64 -236 Q-60 -186 -24 -170 Q-48 -214 -40 -296 Z" fill="url(#${tr})"/>
      <ellipse cx="6" cy="-250" rx="34" ry="27" fill="#ffffff" ${tratto}/>
      ${u === "felice" ? `<path d="M44 -212 Q78 -204 90 -188 Q64 -172 44 -194 Z" fill="#d99b0f" ${tratto}/>` : ""}
      <path d="M38 -252 Q112 -254 106 -196 Q88 -214 46 -212 Z" fill="#f7c21b" ${tratto}/>` + muso(4, -252, .74, u, null),
    sedia: (p, u, tr) => `<rect x="-68" y="-352" width="20" height="190" fill="${p}" ${tratto}/><rect x="48" y="-352" width="20" height="190" fill="${p}" ${tratto}/>
      <rect x="-78" y="-364" width="156" height="28" rx="9" fill="#9a5f2e" ${tratto}/>
      <rect x="-50" y="-326" width="100" height="148" fill="#d39a5c" ${tratto}/>
      <path d="M-40 -310 q20 8 40 0 t40 0 M-40 -190 q20 -8 40 0 t40 0" stroke="#9a5f2e" stroke-width="3" fill="none"/>
      <rect x="-50" y="-326" width="22" height="148" fill="url(#${tr})"/>` + muso(2, -264, .76, u, 50),
    gatto: (p, u, tr) => `<polygon points="-58,-266 -46,-324 -16,-292" fill="${p}" ${tratto}/><polygon points="58,-266 46,-324 16,-292" fill="${p}" ${tratto}/>
      <circle cx="0" cy="-238" r="64" fill="${p}" ${tratto}/>
      <path d="M-64 -238 Q-60 -188 -24 -176 Q-48 -216 -42 -290 Z" fill="url(#${tr})"/>
      <rect x="-40" y="-376" width="80" height="72" fill="${INK}"/><rect x="-40" y="-326" width="80" height="13" fill="#b03a48"/>
      <ellipse cx="0" cy="-302" rx="60" ry="11" fill="${INK}"/>
      <ellipse cx="14" cy="-206" rx="28" ry="17" fill="#e8eaee" ${tratto}/>
      <path d="M6 -222 h16 l-8 9 Z" fill="#ff8fa3" stroke="${INK}" stroke-width="2"/>
      <path d="M36 -208 L86 -218 M36 -202 L86 -196 M-8 -208 L-50 -216 M-8 -202 L-50 -194" stroke="${INK}" stroke-width="3"/>
      <circle cx="26" cy="-250" r="19" fill="none" stroke="#d4af37" stroke-width="5"/>
      <path d="M44 -244 q22 40 -8 84" stroke="#d4af37" stroke-width="3" fill="none"/>` + muso(6, -250, .8, u, 48)
  };

  // La mascotte intera: testa + maglia della squadra + braccia in posa
  function mascotte(tipo, col, umore, opz) {
    opz = opz || {};
    const tr = opz.tr, verso = opz.verso || 1, c2 = opz.col2 || INK;
    const p = PELLE_M[tipo] || "#f1c27d";
    const posa = opz.posa || (umore === "felice" ? "su" : umore === "meh" ? "mano" : "giu");
    const A = {
      su: [[58, -152, 114, -258], [-58, -152, -92, -98]],
      giu: [[58, -152, 82, -70], [-58, -152, -82, -70]],
      braccia: [[58, -152, 118, -252], [-58, -152, -118, -252]],
      mano: [[58, -152, 122, -136], [-58, -152, -86, -92]]
    }[posa];
    const polpo = tipo === "polpo";
    const arm = (a) => polpo
      ? tentacolo(`M${a[0]} ${a[1]} Q${(a[0] + a[2]) / 2 + (a[2] > 0 ? 30 : -30)} ${(a[1] + a[3]) / 2 + 26} ${a[2]} ${a[3]} q${a[2] > 0 ? 16 : -16} -4 ${a[2] > 0 ? 8 : -8} -18`, p, 18)
      : arto(a[0], a[1], a[2], a[3], p, 18);
    const manica = (x) => `<circle cx="${x}" cy="-150" r="23" fill="${col}" ${tratto}/>`;
    let gambe = "";
    if (polpo) {
      for (const x of [-48, -24, 0, 24, 48]) {
        const v = x >= 0 ? 1 : -1;
        gambe += tentacolo(`M${x} -70 Q${x * 1.4} -30 ${x * 2 + v * 6} -10 q${v * 16} 8 ${v * 26} -6`, p, 18) +
          `<circle cx="${x * 1.5}" cy="-30" r="4" fill="#f6c1b6"/>`;
      }
    } else {
      gambe = `<path d="M-28 -50 V-10 M28 -50 V-10" stroke="${INK}" stroke-width="36" stroke-linecap="round"/>
        <path d="M-28 -50 V-10 M28 -50 V-10" stroke="${p}" stroke-width="24" stroke-linecap="round"/>
        <ellipse cx="-22" cy="-5" rx="28" ry="14" fill="${INK}"/><ellipse cx="38" cy="-5" rx="28" ry="14" fill="${INK}"/>`;
    }
    const nome = (opz.nome || "").slice(0, 10);
    const fs = Math.min(30, 190 / Math.max(nome.length, 1));
    return `<g transform="scale(${verso} 1)">
      <ellipse cx="6" cy="0" rx="92" ry="14" fill="url(#${tr})"/>
      ${gambe}
      ${arm(A[1])}${manica(-58)}
      <path d="M-58 -82 H58 L62 -42 H8 L0 -56 L-8 -42 H-62 Z" fill="#2b2b2b" ${tratto}/>
      <path d="M-62 -166 Q-72 -120 -64 -74 H64 Q72 -120 62 -166 Q0 -186 -62 -166 Z" fill="${col}" ${tratto}/>
      <path d="M-62 -166 Q-72 -120 -64 -74 H-30 Q-38 -120 -30 -176 Z" fill="url(#${tr})"/>
      <path d="M-26 -176 Q0 -150 26 -176" fill="none" stroke="${c2}" stroke-width="8"/>
      ${nome ? `<g transform="scale(${verso} 1)"><text x="0" y="-100" text-anchor="middle" font-family="Bangers, sans-serif" font-size="${fs.toFixed(1)}" fill="${contrasto(col)}" letter-spacing="1">${nome}</text></g>` : ""}
      ${TESTE[tipo] ? TESTE[tipo](p, umore, tr, verso) : ""}
      ${arm(A[0])}${manica(58)}
    </g>`;
  }

  // Sfondi da illustrazione a china: prato o città, carta rosata, tratteggi
  function sfondoChina(r, tr) {
    let s = `<rect width="1000" height="1040" fill="#fbece4"/>`;
    const sx = 140 + r() * 720;
    s += `<circle cx="${sx.toFixed(0)}" cy="440" r="46" fill="#ffd77a" ${tratto}/>`;
    for (let i = 0; i < 10; i++) { const a = (Math.PI * 2 * i) / 10; s += `<path d="M${(sx + Math.cos(a) * 60).toFixed(0)} ${(440 + Math.sin(a) * 60).toFixed(0)} L${(sx + Math.cos(a) * 82).toFixed(0)} ${(440 + Math.sin(a) * 82).toFixed(0)}" stroke="${INK}" stroke-width="5" stroke-linecap="round"/>`; }
    if (r() < .5) {
      let x = -20;
      while (x < 1000) {
        const w = 70 + r() * 70, h = 90 + r() * 150;
        s += `<rect x="${x.toFixed(0)}" y="${(700 - h).toFixed(0)}" width="${w.toFixed(0)}" height="${h.toFixed(0)}" fill="#ecd5ce" stroke="${INK}" stroke-width="4"/>
          <rect x="${(x + w - 18).toFixed(0)}" y="${(700 - h).toFixed(0)}" width="18" height="${h.toFixed(0)}" fill="url(#${tr})"/>`;
        for (let y = 700 - h + 16; y < 680; y += 34) for (let wx = x + 12; wx < x + w - 30; wx += 26) s += `<rect x="${wx.toFixed(0)}" y="${y.toFixed(0)}" width="12" height="16" fill="${r() < .3 ? "#ffd77a" : "#fbece4"}" stroke="${INK}" stroke-width="2"/>`;
        x += w + 6;
      }
    } else {
      s += `<path d="M0 620 Q 180 560 380 610 T 760 590 T 1000 600 V760 H0 Z" fill="#e3efc6" stroke="${INK}" stroke-width="4"/>
        <path d="M0 640 Q 300 600 520 640 V760 H0 Z" fill="url(#${tr})" opacity=".5"/>`;
      for (let i = 0; i < 3; i++) { const bx = 120 + r() * 760, by = 470 + r() * 80; s += `<path d="M${bx.toFixed(0)} ${by.toFixed(0)} q12 -12 24 0 q12 -12 24 0" stroke="${INK}" stroke-width="4" fill="none"/>`; }
    }
    s += `<path d="M0 700 Q 250 ${(660 + r() * 30).toFixed(0)} 500 690 T 1000 ${(675 + r() * 25).toFixed(0)} V1040 H0 Z" fill="#cfe5a6" ${tratto}/>
      <path d="M0 790 Q 500 750 1000 790 V1040 H0 Z" fill="url(#${tr})" opacity=".55"/>`;
    for (let i = 0; i < 26; i++) { const x = r() * 1000, y = 720 + r() * 300; s += `<path d="M${x.toFixed(0)} ${y.toFixed(0)} l-6 -16 M${x.toFixed(0)} ${y.toFixed(0)} l2 -20 M${x.toFixed(0)} ${y.toFixed(0)} l9 -15" stroke="${INK}" stroke-width="3" stroke-linecap="round"/>`; }
    return s;
  }
  const defsChina = (tr) => `<defs>${patternTr(tr)}</defs>`;
  // Secondo colore della maglia (bordino del colletto)
  function secondo(squadra) {
    const c = squadra && squadra.colori && squadra.colori[1];
    return /^#[0-9a-f]{6}$/i.test(c || "") ? c : INK;
  }
  // Stemma disegnato per chi non ha caricato il logo: la testa della mascotte in un tondo coi colori sociali
  function stemma(squadra) {
    const m = mascottaDi(squadra);
    const id = "st-" + hash(String((squadra && squadra.id) || m)).toString(36);
    const c1 = colore(squadra, 0), c2 = secondo(squadra) === INK ? "#ffffff" : secondo(squadra);
    return `<svg class="logo stemma" viewBox="-140 -385 280 280" aria-hidden="true">
      <defs>${patternTr(id + "t")}<clipPath id="${id}c"><circle cx="0" cy="-245" r="126"/></clipPath></defs>
      <circle cx="0" cy="-245" r="128" fill="${c1}"/>
      <g clip-path="url(#${id}c)"><circle cx="0" cy="-245" r="104" fill="${c2}"/>
        <g transform="translate(0 30)">${TESTE[m](PELLE_M[m], "felice", id + "t", 1)}</g></g>
      <circle cx="0" cy="-245" r="126" fill="none" stroke="${INK}" stroke-width="12"/>
    </svg>`;
  }

  // Chi vince pianta la bandiera sopra chi perde
  function vignettaTrionfo(k) {
    const { r, sx, tr } = k;
    const X = (x) => (sx ? x : 1000 - x), d = sx ? 1 : -1;
    const hx = X(500) + d * 92, hy = 706 - 258 * .8;
    const cartelli = ["GAME OVER", "FINE DEI GIOCHI", "R.I.P.", "ZERO TITULI", "CHIUSO PER FERIE"];
    return defsChina(tr) + sfondoChina(r, tr) +
      `<ellipse cx="${X(470)}" cy="840" rx="210" ry="22" fill="url(#${tr})"/>` +
      `<g transform="translate(${X(610)} 772) rotate(${sx ? -90 : 90})">${mascotte(k.mL, k.cL, "ko", { tr, nome: k.nomeL, posa: "giu", verso: d, col2: k.c2L })}</g>` +
      `<g transform="translate(${X(500)} 706) scale(.8)">${mascotte(k.mW, k.cW, "felice", { tr, nome: k.nomeW, posa: "su", verso: d, col2: k.c2W })}</g>` +
      `<path d="M${hx} ${hy + 70} V${hy - 190}" stroke="${INK}" stroke-width="9" stroke-linecap="round"/>
       <path d="M${hx} ${hy - 190} q${d * 60} -16 ${d * 115} 0 t${d * 115} 0 v96 q${-d * 60} -16 ${-d * 115} 0 t${-d * 115} 0 Z" fill="#fffdf3" ${tratto}/>
       <text x="${hx + d * 115}" y="${hy - 146}" text-anchor="middle" font-family="Bangers, sans-serif" font-size="${Math.min(40, 330 / Math.max(k.nomeW.length, 1)).toFixed(1)}" fill="${INK}" letter-spacing="1">${k.nomeW}</text>
       <text x="${hx + d * 115}" y="${hy - 108}" text-anchor="middle" font-family="Bangers, sans-serif" font-size="36" fill="#e63946" letter-spacing="2">C'È!</text>` +
      cartello(X(860), 700, scegli(r, cartelli), k.cL) +
      botto(r, X(200), 470, 72, k.scritta, `${k.golW}-${k.golL}`, k.fuoco);
  }

  // Faccia a faccia: chi vince ride, chi perde piange (al pari tutti e due perplessi)
  function vignettaFaccia(k) {
    const { r, sx, tr } = k;
    const X = (x) => (sx ? x : 1000 - x), d = sx ? 1 : -1;
    const uW = k.vinto ? "felice" : "meh", uL = k.vinto ? "triste" : "meh";
    const pW = k.vinto ? scegli(r, ["su", "braccia"]) : "giu";
    const lampo = k.vinto ? `<g transform="translate(${X(740)} 330)">
        <path d="M-70 40 q-40 0 -36 -34 q4 -32 40 -28 q10 -36 50 -30 q38 4 38 40 q36 0 32 30 q-4 24 -34 22 Z" fill="#9aa3ad" ${tratto}/>
        <path d="M-6 44 l-22 44 h20 l-14 40 l42 -56 h-20 l16 -28 Z" fill="#ffd23f" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/></g>` : "";
    const risata = k.vinto ? `<text x="${X(150)}" y="440" text-anchor="middle" font-family="Bangers, sans-serif" font-size="44" fill="${INK}" transform="rotate(${-d * 10} ${X(150)} 440)">AH AH!</text>` : "";
    return defsChina(tr) + sfondoChina(r, tr) + lampo + risata +
      `<g transform="translate(${X(270)} 782) scale(1.02)">${mascotte(k.mW, k.cW, uW, { tr, nome: k.nomeW, posa: pW, verso: d, col2: k.c2W })}</g>` +
      `<g transform="translate(${X(730)} 782) scale(1.02)">${mascotte(k.mL, k.cL, uL, { tr, nome: k.nomeL, posa: "giu", verso: -d, col2: k.c2L })}</g>` +
      botto(r, 500, 560, 76, k.scritta, `${k.golW}-${k.golL}`, k.fuoco);
  }

  // Chi perde finisce in una buca, chi vince esulta sul bordo
  function vignettaBuca(k) {
    const { r, sx, tr } = k;
    const X = (x) => (sx ? x : 1000 - x), d = sx ? 1 : -1;
    const bx = X(690);
    return defsChina(tr) + sfondoChina(r, tr) +
      `<path d="M${bx + d * 140} 770 q${d * 40} -70 ${d * 120} -60 q${d * 50} 20 ${d * 40} 64 Z" fill="#a0703f" ${tratto}/>
       <path d="M${bx + d * 200} 770 q${d * 20} -50 ${d * 60} -44 q${d * 20} 30 ${d * 4} 48 Z" fill="url(#${tr})"/>
       <path d="M${bx + d * 250} 700 l${d * -30} -120" stroke="#8b5a2b" stroke-width="10" stroke-linecap="round"/>
       <path d="M${bx + d * 236} 570 l${d * -20} -50 l${d * -26} 10 l${d * 12} 50 Z" fill="#c9ced6" ${tratto}/>
       <ellipse cx="${bx}" cy="770" rx="160" ry="44" fill="#3b2a20" ${tratto}/>
       <defs><clipPath id="${tr}-buca"><rect x="0" y="0" width="1000" height="772"/></clipPath></defs>
       <g clip-path="url(#${tr}-buca)"><g transform="translate(${bx} 930)">${mascotte(k.mL, k.cL, "triste", { tr, nome: k.nomeL, posa: "braccia", verso: -d, col2: k.c2L })}</g></g>
       <path d="M${bx - 160} 770 A160 44 0 0 0 ${bx + 160} 770" fill="none" stroke="${INK}" stroke-width="7"/>
       <text x="${bx + d * 120}" y="560" text-anchor="middle" font-family="Bangers, sans-serif" font-size="40" fill="${INK}" transform="rotate(${d * 8} ${bx + d * 120} 560)">AIUTO!</text>` +
      `<g transform="translate(${X(270)} 782) scale(1.02)">${mascotte(k.mW, k.cW, "felice", { tr, nome: k.nomeW, posa: "braccia", verso: d, col2: k.c2W })}</g>` +
      botto(r, X(470), 470, 70, k.scritta, `${k.golW}-${k.golL}`, k.fuoco);
  }

  // Pareggio: stretta di mano, facce poco convinte
  function vignettaStretta(k) {
    const { r, tr } = k;
    return defsChina(tr) + sfondoChina(r, tr) +
      `<g transform="translate(360 782) scale(1.02)">${mascotte(k.mW, k.cW, "meh", { tr, nome: k.nomeW, posa: "mano", verso: 1, col2: k.c2W })}</g>` +
      `<g transform="translate(640 782) scale(1.02)">${mascotte(k.mL, k.cL, "meh", { tr, nome: k.nomeL, posa: "mano", verso: -1, col2: k.c2L })}</g>` +
      `<path d="M470 560 l-20 -26 M500 548 v-32 M530 560 l20 -26" stroke="${INK}" stroke-width="5" stroke-linecap="round"/>` +
      botto(r, 500, 440, 66, k.scritta, `${k.golW}-${k.golL}`, k.fuoco);
  }

  // Scena principale: viewBox 1000 x 1040. Ogni edizione pesca una vignetta diversa.
  function scena(p, sq, giornata, seme) {
    seme = seme == null ? giornata * 7919 : seme;
    const r = rng(seme ^ 0x9e3779b9);
    const vinto = !p.pari;
    const W = p.W || p.casa, L = p.L || p.ospite;
    const nome = (id) => esc(((sq[id] && (sq[id].breve || sq[id].nome)) || "").toUpperCase()).slice(0, 14);
    const k = {
      r, vinto, giornata,
      cW: colore(sq[W], 0), cL: colore(sq[L], 1),
      golW: p.pari ? p.gol[0] : p.gw, golL: p.pari ? p.gol[1] : p.gl,
      lookW: aspetto(W, seme), lookL: aspetto(L, seme),
      nomeW: nome(W), nomeL: nome(L),
      fuoco: scegli(r, FUOCHI),
      scritta: scegli(r, vinto ? BOTTI_VITTORIA : BOTTI_PARI),
      sx: r() < .5,
      mW: mascottaDi(sq[W]), mL: mascottaDi(sq[L]),
      c2W: secondo(sq[W]), c2L: secondo(sq[L]),
      tr: "tr-" + (seme >>> 0)
    };
    const famiglia = famigliaDa(seme);
    const tipo = famiglia === "mascotte"
      ? scegli(r, vinto ? ["trionfo", "faccia", "buca"] : ["stretta", "faccia"])
      : scegli(r, vinto
        ? ["duello", "ring", "rigore", "podio", "savana", "mare", "spazio", "vetta", "abissi"]
        : ["duello", "fune", "bilancia"]);
    const disegna = {
      duello: vignettaDuello, ring: vignettaRing, rigore: vignettaRigore, podio: vignettaPodio, fune: vignettaFune,
      savana: vignettaSavana, mare: vignettaMare, spazio: vignettaSpazio, vetta: vignettaVetta, abissi: vignettaAbissi, bilancia: vignettaBilancia,
      trionfo: vignettaTrionfo, faccia: vignettaFaccia, buca: vignettaBuca, stretta: vignettaStretta
    }[tipo];
    const stile = famiglia === "mascotte" ? "china" : stileDa(seme);
    return `<svg viewBox="0 0 1000 1040" preserveAspectRatio="xMidYMid slice" aria-hidden="true" data-vignetta="${tipo}" data-stile="${stile}">${conStile(stile, disegna(k), 1000, 1040, "stile-scena-" + (seme >>> 0), 12, seme)}</svg>`;
  }

  // La foto del presidente sconfitto: segnaletica, manifesto da ricercato o schermo TV
  function segnaletica(nomeSquadra, giornata, squadra, seme) {
    seme = seme == null ? giornata * 7919 : seme;
    const r = rng((seme >>> 0) ^ 0x51ed270b);
    const col = colore(squadra, 1);
    const look = aspetto(squadra ? squadra.id : nomeSquadra, seme);
    const nome = esc(nomeSquadra.toUpperCase().slice(0, 14));
    const tipo = scegli(r, ["segnaletica", "ricercato", "tv"]);
    const conMascotte = famigliaDa(seme) === "mascotte";
    const stile = conMascotte ? "china" : stileDa(seme);
    // Nella foto: la mascotte in lacrime oppure l'omino, a seconda dell'edizione
    const trf = "trf-" + (seme >>> 0);
    const ritratto = (cx, base, s, posa) => conMascotte
      ? `<defs>${patternTr(trf)}</defs><g transform="translate(130 192) scale(.5)">${mascotte(mascottaDi(squadra, nomeSquadra), col, "triste", { tr: trf, posa: "giu", col2: secondo(squadra) })}</g>`
      : calciatore(cx, base, col, "", false, s, look, posa);
    const foto = (dentro) => `<svg viewBox="0 0 260 154" preserveAspectRatio="xMidYMid slice" aria-hidden="true" data-stile="${stile}">${conStile(stile, dentro, 260, 154, "stile-foto-" + (seme >>> 0), 3, seme)}</svg>`;
    if (tipo === "ricercato") {
      return foto(`
        <rect width="260" height="154" fill="#f1dfae"/><rect x="6" y="6" width="248" height="142" fill="none" stroke="#7a4b1d" stroke-width="3" stroke-dasharray="6 4"/>
        <text x="130" y="30" text-anchor="middle" font-family="Bangers, sans-serif" font-size="26" fill="#8a2a12" letter-spacing="3">RICERCATO</text>
        ${ritratto(130, 246, .6, 0)}
        <rect x="52" y="118" width="156" height="30" fill="#8a2a12"/>
        <text x="130" y="132" font-size="14" fill="#fff" text-anchor="middle" font-family="Bangers, sans-serif" letter-spacing="1">${nome}</text>
        <text x="130" y="144" font-size="9.5" fill="#ffe3b3" text-anchor="middle" font-family="Comic Neue, sans-serif" font-weight="700">TAGLIA: ZERO FANTAPUNTI</text>`);
    }
    if (tipo === "tv") {
      return foto(`
        <rect width="260" height="154" fill="#1a1a2e"/><rect x="0" y="0" width="260" height="154" fill="#2f6fd6" opacity=".55"/>
        ${[0, 1, 2, 3].map((i) => `<rect x="${20 + i * 60}" y="20" width="40" height="60" fill="#ffffff" opacity=".08"/>`).join("")}
        ${ritratto(130, 232, .62, 1)}
        <rect x="10" y="10" width="76" height="20" rx="3" fill="#e63946"/><circle cx="20" cy="20" r="4" fill="#fff"/>
        <text x="52" y="25" font-size="12" fill="#fff" text-anchor="middle" font-family="Bangers, sans-serif" letter-spacing="1">IN DIRETTA</text>
        <rect x="0" y="116" width="260" height="38" fill="#ffd23f"/><rect x="0" y="116" width="74" height="38" fill="${INK}"/>
        <text x="37" y="140" font-size="13" fill="#ffd23f" text-anchor="middle" font-family="Bangers, sans-serif">ULTIM'ORA</text>
        <text x="80" y="134" font-size="14" fill="${INK}" font-family="Bangers, sans-serif" letter-spacing="1">${nome}</text>
        <text x="80" y="148" font-size="10" fill="${INK}" font-family="Comic Neue, sans-serif" font-weight="700">GIORNATA ${giornata}: «NO COMMENT»</text>`);
    }
    const righe = [0, 1, 2, 3, 4].map((i) => `<line x1="0" y1="${22 + i * 30}" x2="260" y2="${22 + i * 30}" stroke="#8b96a3" stroke-width="2"/>`).join("");
    return foto(`
      <rect width="260" height="154" fill="#d7dee6"/>${righe}
      ${ritratto(130, 232, .62, 0)}
      <rect x="78" y="114" width="104" height="34" rx="3" fill="${INK}"/>
      <text x="130" y="131" font-size="15" fill="#fff" text-anchor="middle" font-family="Bangers, sans-serif" letter-spacing="1">${nome}</text>
      <text x="130" y="144" font-size="10" fill="#ddd" text-anchor="middle" font-family="Comic Neue, sans-serif" font-weight="700">GIORNATA ${giornata}</text>`);
  }

  window.LaRosaCartoon = { scena, segnaletica, stemma };
})();
