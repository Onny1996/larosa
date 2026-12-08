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

  function braccio(x1, y1, x2, y2, pelle) {
    return `<path d="M${x1} ${y1} L${x2} ${y2}" stroke="${INK}" stroke-width="24" stroke-linecap="round"/>
            <path d="M${x1} ${y1} L${x2} ${y2}" stroke="${pelle}" stroke-width="14" stroke-linecap="round"/>
            <circle cx="${x2}" cy="${y2}" r="13" fill="${pelle}" stroke="${INK}" stroke-width="5"/>`;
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
  function braccia(felice, posa, pelle) {
    if (felice) {
      if (posa === 1) return braccio(-46, -184, -100, -282, pelle) + braccio(46, -184, 70, -120, pelle);            // pugno al cielo
      if (posa === 2) return braccio(-46, -184, -126, -200, pelle) + braccio(46, -184, 126, -200, pelle);           // aeroplano
      return braccio(-46, -184, -92, -280, pelle) + braccio(46, -184, 92, -280, pelle);                            // braccia al cielo
    }
    if (posa === 1) return braccio(-48, -182, -46, -292, pelle) + braccio(48, -182, 46, -292, pelle);              // mani nei capelli
    return braccio(-48, -178, -64, -104, pelle) + braccio(48, -178, 64, -104, pelle);                              // braccia giù
  }

  // Un calciatore a fumetti: base dei piedi in (cx, base)
  function calciatore(cx, base, col, numero, felice, scala, look, posa) {
    look = look || { pelle: PELLI[0], capelli: CAPELLI[0], stile: "corti" };
    const P = look.pelle, testo = contrasto(col);
    const inclina = felice ? 0 : 8;
    const arti = braccia(felice, posa || 0, P);
    const sopra = felice || posa === 1; // braccia davanti alla maglia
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

  // Scena principale: viewBox 1000 x 1040
  function scena(p, sq, giornata, seme) {
    seme = seme == null ? giornata * 7919 : seme;
    const r = rng(seme ^ 0x9e3779b9);
    const vinto = !p.pari;
    const W = p.W || p.casa, L = p.L || p.ospite;
    const cW = colore(sq[W], 0), cL = colore(sq[L], 1);
    const golW = p.pari ? p.gol[0] : p.gw, golL = p.pari ? p.gol[1] : p.gl;
    const amb = AMBIENTI[scegli(r, Object.keys(AMBIENTI))](r);
    const prato = scegli(r, PRATI);
    const fuoco = scegli(r, FUOCHI);
    const botto = scegli(r, vinto ? BOTTI_VITTORIA : BOTTI_PARI);
    const sx = r() < .5;                       // il vincitore a sinistra o a destra
    const xW = sx ? 230 : 770, xL = sx ? 770 : 230;
    const nomeW = esc(((sq[W] && (sq[W].breve || sq[W].nome)) || "").toUpperCase()).slice(0, 14);
    const nomeL = esc(((sq[L] && (sq[L].breve || sq[L].nome)) || "").toUpperCase()).slice(0, 14);
    const scritte = vinto
      ? [`FORZA ${nomeW}!`, `${nomeL} DOVE SEI?`, "ARBITRO VENDUTO!", "VOGLIAMO IL BONUS", `${nomeW} OLÈ!`, "MAI UNA GIOIA"]
      : ["SVEGLIATEVI!", "RIDATECI I SOLDI", "CHE NOIA…", "VOGLIAMO IL BONUS"];
    const sorpresa = scegli(r, ["nuvola", "palloncini", "striscione", "pallone", "nuvola", "striscione"]);
    let extra = "";
    if (sorpresa === "nuvola") extra = nuvola(xL, 400);
    if (sorpresa === "palloncini" && vinto) extra = palloncini(r, xW + (sx ? -130 : 130), 520);
    if (sorpresa === "striscione" || (sorpresa === "palloncini" && !vinto)) extra = striscione(scegli(r, scritte).slice(0, 20));
    if (sorpresa === "pallone") extra = pallone(xW + (sx ? 112 : -112), 730);
    const posaW = Math.floor(r() * 3), posaL = Math.floor(r() * 2);
    const inclinaBotto = (r() - .5) * 14;
    return `<svg viewBox="0 0 1000 1040" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <defs>
        <linearGradient id="cielo-c" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${amb.cielo[0]}"/><stop offset="1" stop-color="${amb.cielo[1]}"/></linearGradient>
        <pattern id="retino" width="14" height="14" patternUnits="userSpaceOnUse"><circle cx="7" cy="7" r="2.6" fill="#ffffff" opacity=".3"/></pattern>
        <pattern id="retino-scuro" width="12" height="12" patternUnits="userSpaceOnUse"><circle cx="6" cy="6" r="2.2" fill="${INK}" opacity=".18"/></pattern>
      </defs>
      <rect width="1000" height="1040" fill="url(#cielo-c)"/>
      ${amb.extra}
      <rect width="1000" height="350" fill="url(#retino)"/>
      <rect x="0" y="340" width="1000" height="190" fill="#e8e1d4" stroke="${INK}" stroke-width="6"/>
      ${folla(r, cW, cL)}
      <rect x="0" y="520" width="1000" height="520" fill="${prato[0]}"/>
      ${[0, 1, 2, 3, 4, 5].map((i) => `<rect x="0" y="${570 + i * 80}" width="1000" height="40" fill="${prato[1]}"/>`).join("")}
      <rect x="0" y="520" width="1000" height="520" fill="url(#retino-scuro)"/>
      <line x1="0" y1="520" x2="1000" y2="520" stroke="${INK}" stroke-width="6"/>
      ${sorpresa === "striscione" || sorpresa === "nuvola" ? extra : ""}
      ${vinto ? coriandoli(r, xW, 520) : ""}
      ${calciatore(xW, 750, cW, String(golW), true, .92, aspetto(W, seme), posaW)}
      ${calciatore(xL, 750, cL, String(golL), !vinto, .92, aspetto(L, seme), vinto ? posaL : posaW)}
      ${sorpresa === "palloncini" || sorpresa === "pallone" ? extra : ""}
      <g transform="rotate(${inclinaBotto.toFixed(1)} 500 630)">
        ${esplosione(500, 630, 120, 9 + Math.floor(r() * 5), fuoco[0], r())}
        ${esplosione(500, 630, 82, 8 + Math.floor(r() * 3), fuoco[1], r())}
        <text x="500" y="610" text-anchor="middle" font-family="Bangers, sans-serif" font-size="${botto.length > 6 ? 46 : 56}" fill="#ffffff" stroke="${INK}" stroke-width="3" paint-order="stroke" letter-spacing="2">${botto}</text>
        <text x="500" y="680" text-anchor="middle" font-family="Bangers, sans-serif" font-size="74" fill="#ffd23f" stroke="${INK}" stroke-width="4" paint-order="stroke">${golW}-${golL}</text>
      </g>
    </svg>`;
  }

  // La "foto segnaletica" a fumetti del presidente sconfitto (stesso pupazzo del campo)
  function segnaletica(nomeSquadra, giornata, squadra, seme) {
    seme = seme == null ? giornata * 7919 : seme;
    const col = colore(squadra, 1);
    const righe = [0, 1, 2, 3, 4].map((i) => `<line x1="0" y1="${22 + i * 30}" x2="260" y2="${22 + i * 30}" stroke="#8b96a3" stroke-width="2"/>`).join("");
    return `<svg viewBox="0 0 260 154" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <rect width="260" height="154" fill="#d7dee6"/>${righe}
      ${calciatore(130, 232, col, "", false, .62, aspetto(squadra ? squadra.id : nomeSquadra, seme), 0)}
      <rect x="78" y="114" width="104" height="34" rx="3" fill="${INK}"/>
      <text x="130" y="131" font-size="15" fill="#fff" text-anchor="middle" font-family="Bangers, sans-serif" letter-spacing="1">${esc(nomeSquadra.toUpperCase().slice(0, 14))}</text>
      <text x="130" y="144" font-size="10" fill="#ddd" text-anchor="middle" font-family="Comic Neue, sans-serif" font-weight="700">GIORNATA ${giornata}</text>
    </svg>`;
  }

  window.LaRosaCartoon = { scena, segnaletica };
})();
