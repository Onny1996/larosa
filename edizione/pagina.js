/* La Rosa — impaginazione: prende dati + battute e riempie la prima pagina. */
(function () {
  "use strict";
  const d = window.LA_ROSA_DATI;
  const $ = (id) => document.getElementById(id);
  if (!d) {
    document.body.innerHTML = '<p style="padding:40px;font:20px serif">Nessun dato: esegui <b>LaRosa.cmd</b> per scaricare la giornata, oppure <b>LaRosa.cmd -Demo</b>.</p>';
    return;
  }
  // Configurazione (config.json): testata, motto, soprannomi e articoli delle squadre
  const C = window.LA_ROSA_CONFIG || {};
  const DEF = { testata: "La Rosa", motto: "Tutto il rosa del fantacalcio", sito: "www.larosa.fanta", prezzo: "euro 0,00", direttore: "Ugo Tabellino" };
  d.lega = Object.assign({}, DEF, d.lega, C.lega || {});
  const ov = C.squadre || {};
  d.squadre = d.squadre.map((s) => Object.assign({}, s, ov[s.id] || {}));
  // Il seme dell'edizione: nuovo a ogni generazione, a meno che non venga indicato (?seme=123)
  // per rifare identica una pagina già vista.
  const seme = Number(new URLSearchParams(location.search).get("seme")) || Number(window.LA_ROSA_SEME) ||
    1 + Math.floor(Math.random() * 4294967294);
  d.seme = seme;
  document.body.dataset.seme = String(seme);
  const B = window.LaRosaBattute;
  const T = B.scrivi(d);
  const num = B.num;
  const sq = Object.fromEntries(d.squadre.map((s) => [s.id, s]));
  const breve = (id) => (sq[id] ? sq[id].breve || sq[id].nome : id);
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));

  // ---------- Testata ----------
  const L = d.lega;
  const giorno = new Date(d.data + "T12:00:00");
  const dataTxt = giorno.toLocaleDateString("it-IT", { weekday: "long", day: "numeric", month: "numeric", year: "numeric" });
  const anno = L.annoFondazione ? giorno.getFullYear() - L.annoFondazione + 1 : 1;
  document.title = `${L.testata} — ${d.giornata}ª giornata`;
  $("sito").textContent = L.sito || "";
  $("numero").innerHTML = `${esc(dataTxt.charAt(0).toUpperCase() + dataTxt.slice(1))} Anno ${anno} – numero ${d.giornata} <b>${esc(L.prezzo || "")}</b>`;
  // "Fanta Gazzetta dello Sport": la coda ("dello Sport") va piccola sotto, come nelle testate vere
  const coda = (L.testata || "").match(/^(.+?)\s+(del(?:lo|la|l'|le|)\s+\S.*)$/i);
  if (coda) {
    $("testata").textContent = coda[1];
    const s = document.createElement("span");
    s.className = "testata-coda";
    s.textContent = coda[2];
    $("testata").appendChild(s);
  } else $("testata").textContent = L.testata;
  const motto = (L.motto || "").split(/\s+/);
  const meta = Math.ceil(motto.length / 2);
  $("motto").innerHTML = `${esc(motto.slice(0, meta).join(" "))}<i></i>${esc(motto.slice(meta).join(" "))}`;

  // ---------- Pubblicità finte ----------
  (T.sponsor || []).slice(0, 2).forEach((s, i) => {
    $(`spot-${i + 1}-titolo`).textContent = s.titolo;
    $(`spot-${i + 1}-testo`).textContent = s.testo;
  });

  // ---------- Promo ----------
  $("promo-occhiello").textContent = T.promo.occhiello;
  $("promo-titolo").textContent = T.promo.titolo;
  $("promo-sotto").textContent = T.promo.sotto;
  $("promo-flop").innerHTML = T.flop
    ? `<small>il flop</small><strong>${esc(T.flop.fv)}</strong><span>${esc(T.flop.nome)}<br>${esc(T.flop.squadra)}</span>`
    : "";

  // ---------- Apertura ----------
  $("occhiello").textContent = T.occhiello;
  $("titolo").textContent = T.titolo;
  $("sommario-1").textContent = T.sommario[0];
  $("sommario-2").textContent = T.sommario[1];
  $("riquadro-etichetta").textContent = T.riquadro.etichetta;
  $("riquadro-nome").textContent = T.riquadro.nome;
  $("riquadro-frase").textContent = `«${T.riquadro.frase}»`;
  $("commento").innerHTML = T.commento.map((r) => `<span>${esc(r)}</span>`).join("<br>");
  $("commento-firma").textContent = T.commentoFirma;
  $("firma-inviati").textContent = T.firmaInviati;
  $("didascalia").textContent = T.didascalia;
  $("spalla-titolo").textContent = T.spalla.titolo;
  $("spalla-testo").textContent = T.spalla.testo;
  $("pungiglione").textContent = T.pungiglione;

  // ---------- Piede ----------
  $("sveglia-firma").textContent = L.direttore || "Il Direttore";
  $("sveglia-titolo").textContent = T.sveglia.titolo;
  $("sveglia-testo").innerHTML = T.sveglia.testo.map((f) => `<p>${esc(f)}</p>`).join("");
  $("tab-giornata").textContent = `${d.giornata}ª giornata`;
  $("risultati").innerHTML = d.partite.map((p) => {
    const vc = p.gol[0] > p.gol[1], vo = p.gol[1] > p.gol[0];
    return `<tr><td><span class="${vc ? "vince" : ""}">${esc(breve(p.casa))}</span> – <span class="${vo ? "vince" : ""}">${esc(breve(p.ospite))}</span><small>${num(p.pt[0])} · ${num(p.pt[1])}</small></td><td class="gol">${p.gol[0]}-${p.gol[1]}</td></tr>`;
  }).join("");
  const prev = d.classificaPrecedente || [];
  $("classifica").innerHTML = (d.classifica || []).map((c, i) => {
    const prima = prev.indexOf(c.id);
    const mov = prima < 0 ? "" : prima > i ? '<span class="su">▲</span>' : prima < i ? '<span class="giu">▼</span>' : "";
    return `<tr><td class="pos">${i + 1}</td><td class="mov">${mov}</td><td>${esc(sq[c.id] ? sq[c.id].nome : c.id)}</td><td class="pt">${c.pt}</td></tr>`;
  }).join("");
  if (d.demo) { $("demo-bollo").hidden = false; $("sito").textContent += " · edizione demo, lega inventata"; }
  $("pagelle").style.gridTemplateColumns = `repeat(${Math.ceil(T.pagelle.length / 2)}, 1fr)`;
  $("pagelle").innerHTML = T.pagelle.map((x) =>
    `<div class="pagella"><b>${esc(breve(x.id))}</b><strong class="${x.voto >= 7 ? "alto" : x.voto < 5.5 ? "basso" : ""}">${num(x.voto).replace(",0", "")}</strong><p>${esc(x.giudizio)}</p></div>`).join("");

  // ---------- Immagini: foto vere se ci sono, altrimenti illustrazioni ----------
  const W = T.vincente, P = T.perdente;
  const partita = T.analisi.partite.find((p) => (p.casa === W && p.ospite === P) || (p.casa === P && p.ospite === W));
  const tema = (new URLSearchParams(location.search).get("tema")) || window.LA_ROSA_TEMA || C.tema || "classico";
  const cartoon = tema === "cartoon" && window.LaRosaCartoon;
  if (cartoon) {
    document.body.classList.add("cartoon");
    // un pizzico di disordine da fumetto: titolo e testata inclinati ogni volta in modo diverso
    const giro = (n) => ((seme >>> n) % 100) / 100;
    $("titolo").style.transform = `rotate(${(-3.2 + giro(3) * 4).toFixed(1)}deg)`;
    $("testata").style.transform = `rotate(${(-2.4 + giro(9) * 2.6).toFixed(1)}deg)`;
  }
  $("foto").innerHTML = cartoon ? window.LaRosaCartoon.scena(partita, sq, d.giornata, seme) : stadio(partita);
  $("foto").setAttribute("aria-label", `Il tabellone: ${breve(partita.casa)} ${partita.gol[0]}, ${breve(partita.ospite)} ${partita.gol[1]}`);
  provaFoto($("foto"), [`../foto/${W}.jpg`, `../foto/${W}.png`]);
  $("riquadro-foto").innerHTML = cartoon ? window.LaRosaCartoon.segnaletica(breve(P), d.giornata, sq[P], seme) : segnaletica(breve(P), d.giornata);
  provaFoto($("riquadro-foto"), [`../foto/presidenti/${P}.jpg`, `../foto/presidenti/${P}.png`]);

  function provaFoto(box, srcs) {
    const tenta = (i) => {
      if (i >= srcs.length) return;
      const img = new Image();
      img.alt = "";
      img.onload = () => box.appendChild(img);
      img.onerror = () => tenta(i + 1);
      img.src = srcs[i];
    };
    tenta(0);
  }

  function stadio(p) {
    // Notturna allo stadio con il tabellone luminoso del risultato.
    let folla = "";
    let s = d.giornata * 97;
    const r = () => ((s = (s * 16807) % 2147483647) / 2147483647);
    for (let i = 0; i < 520; i++) {
      const x = r() * 1000, y = 300 + r() * 250;
      const lum = r();
      folla += `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${(lum > .97 ? 2.6 : 1.2 + r() * 1.4).toFixed(1)}" fill="${lum > .97 ? "#fff6d0" : lum > .6 ? "#5b7394" : "#34496a"}" opacity="${lum > .97 ? .95 : .7}"/>`;
    }
    const strisce = Array.from({ length: 9 }, (_, i) => {
      const y0 = 600 + i * 32, y1 = y0 + 32;
      return `<rect x="0" y="${y0}" width="1000" height="32" fill="${i % 2 ? "#24452f" : "#2c5338"}"/>`;
    }).join("");
    const nomeA = breve(p.casa).toUpperCase(), nomeB = breve(p.ospite).toUpperCase();
    return `<svg viewBox="0 0 1000 890" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <defs>
        <linearGradient id="cielo" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0b1a2c"/><stop offset=".6" stop-color="#1d3a5c"/><stop offset="1" stop-color="#2d5275"/></linearGradient>
        <radialGradient id="faro" cx=".5" cy="0" r="1"><stop offset="0" stop-color="#fffbe6" stop-opacity=".55"/><stop offset=".5" stop-color="#cfe1ff" stop-opacity=".12"/><stop offset="1" stop-color="#cfe1ff" stop-opacity="0"/></radialGradient>
        <pattern id="led" width="6" height="6" patternUnits="userSpaceOnUse"><circle cx="3" cy="3" r="2.1" fill="#ffd34d"/></pattern>
        <pattern id="led-spento" width="6" height="6" patternUnits="userSpaceOnUse"><circle cx="3" cy="3" r="2.1" fill="#2a2418"/></pattern>
        <mask id="testo-led"><rect width="1000" height="890" fill="black"/>
          <g fill="white" font-family="Barlow Condensed, Arial Narrow, sans-serif" font-weight="800">
            <text x="440" y="510" font-size="62" letter-spacing="2" text-anchor="end">${esc(nomeA.slice(0, 11))}</text>
            <text x="500" y="512" font-size="72" text-anchor="middle">${p.gol[0]}-${p.gol[1]}</text>
            <text x="560" y="510" font-size="62" letter-spacing="2">${esc(nomeB.slice(0, 11))}</text>
          </g></mask>
        <filter id="alone" x="-10%" y="-10%" width="120%" height="120%"><feGaussianBlur stdDeviation="5"/></filter>
      </defs>
      <rect width="1000" height="890" fill="url(#cielo)"/>
      <polygon points="-40,-20 -260,890 460,890" fill="url(#faro)"/>
      <polygon points="1040,-20 540,890 1260,890" fill="url(#faro)"/>

      <rect x="0" y="292" width="1000" height="270" fill="#152a44"/>
      ${folla}
      <rect x="0" y="556" width="1000" height="44" fill="#0e1d30"/>
      ${strisce}
      <rect x="436" y="536" width="10" height="64" fill="#0b1a2c"/><rect x="554" y="536" width="10" height="64" fill="#0b1a2c"/>
      <rect x="88" y="428" width="824" height="108" rx="6" fill="#0c0b09" stroke="#3a3a3a" stroke-width="4"/>
      <rect x="98" y="438" width="804" height="88" fill="url(#led-spento)"/>
      <rect x="98" y="438" width="804" height="88" fill="url(#led)" mask="url(#testo-led)" filter="url(#alone)" opacity=".7"/>
      <rect x="98" y="438" width="804" height="88" fill="url(#led)" mask="url(#testo-led)"/>
    </svg>`;
  }

  function segnaletica(squadra, g) {
    // La "foto segnaletica" del presidente sconfitto.
    const righe = [0, 1, 2, 3, 4].map((i) => {
      const y = 22 + i * 30;
      return `<line x1="0" y1="${y}" x2="260" y2="${y}" stroke="#7d8793" stroke-width="1.5"/><text x="6" y="${y - 4}" font-size="11" fill="#5c6672" font-family="Barlow Condensed, sans-serif">${190 - i * 10}</text>`;
    }).join("");
    return `<svg viewBox="0 0 260 154" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <rect width="260" height="154" fill="#cfd6dd"/>${righe}
      <ellipse cx="130" cy="62" rx="30" ry="36" fill="#2b2f36"/>
      <path d="M58 154 C62 112 92 98 130 98 C168 98 198 112 202 154 Z" fill="#2b2f36"/>
      <rect x="84" y="112" width="92" height="36" fill="#111"/>
      <text x="130" y="128" font-size="14" font-weight="800" fill="#fff" text-anchor="middle" font-family="Barlow Condensed, sans-serif">${esc(squadra.toUpperCase().slice(0, 12))}</text>
      <text x="130" y="143" font-size="11" fill="#ddd" text-anchor="middle" font-family="Barlow Condensed, sans-serif">GIORNATA ${g}</text>
    </svg>`;
  }

  // ---------- Adattamento dei titoli alla larghezza ----------
  function adatta(el, max, min) {
    let size = max;
    el.style.fontSize = size + "px";
    while (el.scrollWidth > el.clientWidth && size > min) {
      size -= 2;
      el.style.fontSize = size + "px";
    }
    return el.scrollWidth <= el.clientWidth;
  }
  function impagina() {
    adatta($("testata"), 210, 110);
    adatta($("promo-titolo"), 44, 24);
    const px = (el) => parseFloat(getComputedStyle(el).fontSize);
    const t = $("titolo");
    if (!adatta(t, 228, 118)) {
      t.classList.add("due-righe");
      t.style.fontSize = "150px";
      // al massimo due righe: con nomi lunghi si stringe, così non copre i giocatori
      const lh = () => parseFloat(getComputedStyle(t).lineHeight) || px(t) * 0.84;
      for (let s = 150; s > 80 && t.offsetHeight > lh() * 2.2; s -= 6) t.style.fontSize = s + "px";
    }
    // Il box degli inviati non deve uscire dalla foto d'apertura: se il testo è lungo, si stringe
    const box = document.querySelector(".didascalia"), ap = $("apertura"), sb = document.querySelector(".spalla b");
    for (let i = 0; i < 14 && box.getBoundingClientRect().bottom > ap.getBoundingClientRect().bottom - 16; i++) {
      box.style.fontSize = (px(box) - 1) + "px";
      sb.style.fontSize = (px(sb) - 2) + "px";
      sb.parentNode.style.fontSize = (px(sb.parentNode) - 1) + "px";
    }
    // Anche la frase del presidente nel riquadro giallo deve stare dentro la foto
    const fr = document.querySelector(".riquadro-frase");
    for (let i = 0; i < 12 && fr.getBoundingClientRect().bottom > ap.getBoundingClientRect().bottom - 10; i++) {
      fr.style.fontSize = (px(fr) - 1) + "px";
    }
    document.body.dataset.altezza = String(Math.ceil(document.documentElement.scrollHeight));
    document.body.dataset.pronto = "1";
  }
  (document.fonts && document.fonts.ready ? document.fonts.ready : Promise.resolve()).then(impagina);
})();
