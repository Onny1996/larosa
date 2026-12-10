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
  // Logo della squadra (dal sito della lega), se c'è
  // Stemma della squadra; chi non l'ha caricato riceve un tondo con il colore della maglia
  const conLoghi = Object.values(sq).some((s) => s && s.logo);
  const logo = (id) => {
    const s = sq[id];
    if (s && s.logo) return `<img class="logo" src="${s.logo}" alt="">`;
    if (!conLoghi) return "";
    if (window.LaRosaCartoon && window.LaRosaCartoon.stemma && s) return window.LaRosaCartoon.stemma(s);
    const c = (s && s.colori && s.colori[0]) || "#888888";
    return `<span class="logo vuoto" style="--anello:${/^#[0-9a-f]{3,8}$/i.test(c) ? c : "#888888"}"></span>`;
  };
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
    return `<tr><td>${logo(p.casa)}<span class="${vc ? "vince" : ""}">${esc(breve(p.casa))}</span> – ${logo(p.ospite)}<span class="${vo ? "vince" : ""}">${esc(breve(p.ospite))}</span><small>${num(p.pt[0])} · ${num(p.pt[1])}</small></td><td class="gol">${p.gol[0]}-${p.gol[1]}</td></tr>`;
  }).join("");
  const prev = d.classificaPrecedente || [];
  $("classifica").innerHTML = (d.classifica || []).map((c, i) => {
    const prima = prev.indexOf(c.id);
    const mov = prima < 0 ? "" : prima > i ? '<span class="su">▲</span>' : prima < i ? '<span class="giu">▼</span>' : "";
    return `<tr><td class="pos">${i + 1}</td><td class="mov">${mov}</td><td>${logo(c.id)}${esc(sq[c.id] ? sq[c.id].nome : c.id)}</td><td class="pt">${c.pt}</td></tr>`;
  }).join("");
  if (d.demo) { $("demo-bollo").hidden = false; $("sito").textContent += " · edizione demo, lega inventata"; }
  $("pagelle").style.gridTemplateColumns = `repeat(${Math.ceil(T.pagelle.length / 2)}, 1fr)`;
  $("pagelle").innerHTML = T.pagelle.map((x) =>
    `<div class="pagella"><b>${logo(x.id)}${esc(breve(x.id))}</b><strong class="${x.voto >= 7 ? "alto" : x.voto < 5.5 ? "basso" : ""}">${num(x.voto).replace(",0", "")}</strong><p>${esc(x.giudizio)}</p></div>`).join("");

  // ---------- Immagini: foto vere se ci sono, altrimenti illustrazioni ----------
  const W = T.vincente, P = T.perdente;
  const partita = T.analisi.partite.find((p) => (p.casa === W && p.ospite === P) || (p.casa === P && p.ospite === W));
  const tema = (new URLSearchParams(location.search).get("tema")) || window.LA_ROSA_TEMA || C.tema || "classico";
  const cartoon = tema === "cartoon" && window.LaRosaCartoon;
  if (cartoon) {
    document.body.classList.add("cartoon");
    // un pizzico di disordine da fumetto: titolo e testata inclinati ogni volta in modo diverso
    // Un numero tra 0 e 1 per ogni "dado" n, ben mescolato anche con semi piccoli
    const giro = (n) => {
      let h = (seme ^ Math.imul(n + 1, 0x9e3779b9)) >>> 0;
      h = Math.imul(h ^ (h >>> 16), 0x45d9f3b); h = Math.imul(h ^ (h >>> 16), 0x45d9f3b); h ^= h >>> 16;
      return (h >>> 0) / 4294967296;
    };
    // tinta della carta e stampo della pagina, pescati dal seme
    const dado = (n, k) => Math.floor(giro(n) * k);
    const tinte = ["", "tinta-confetto", "tinta-pesca", "tinta-menta", "tinta-cielo", "tinta-vintage", "tinta-lampone"];
    const classi = [tinte[dado(1, tinte.length)], ["", "testata-pieno", "testata-contorno"][dado(5, 3)]];
    if (giro(7) < .5) classi.push("spec-promo");
    if (giro(11) < .5) classi.push("spec-apertura");
    if (giro(13) < .5) classi.push("spec-piede");
    if (giro(15) < .3) classi.push("testata-sx");
    if (giro(17) < .5) classi.push("fumetti-colore");
    classi.filter(Boolean).forEach((c) => document.body.classList.add(c));
    $("titolo").style.transform = `rotate(${(-3.2 + giro(3) * 4).toFixed(1)}deg)`;
    $("testata").style.transform = `rotate(${(-2.4 + giro(9) * 2.6).toFixed(1)}deg)`;
  }
  $("foto").innerHTML = cartoon ? window.LaRosaCartoon.scena(partita, sq, d.giornata, seme) : stadio(partita);
  $("foto").setAttribute("aria-label", `Il tabellone: ${breve(partita.casa)} ${partita.gol[0]}, ${breve(partita.ospite)} ${partita.gol[1]}`);
  const ai = vignettista(partita);
  const attese = [];
  attese.push(provaFoto($("foto"), [`../foto/${W}.jpg`, `../foto/${W}.png`].concat(ai.scena)));
  $("riquadro-foto").innerHTML = cartoon ? window.LaRosaCartoon.segnaletica(breve(P), d.giornata, sq[P], seme) : segnaletica(breve(P), d.giornata);
  attese.push(provaFoto($("riquadro-foto"), [`../foto/presidenti/${P}.jpg`, `../foto/presidenti/${P}.png`].concat(ai.ritratto)));
  attese.push(figurine());

  // ---------- Le figurine: i calciatori veri che hanno deciso la giornata ----------
  // Per ogni sfida l'eroe della squadra che vince (col pari il migliore dei due), più il bidone del giorno.
  // Le immagini sono i campioncini ufficiali di fantacalcio.it, passati da wsrv.nl che li rende stampabili.
  function figurine() {
    const fila = $("figurine-fila");
    if (!fila || C.figurine === false) return Promise.resolve();
    const dado = (n) => {
      let h = (seme ^ Math.imul(n + 211, 0x9e3779b9)) >>> 0;
      h = Math.imul(h ^ (h >>> 16), 0x45d9f3b); h = Math.imul(h ^ (h >>> 16), 0x45d9f3b); h ^= h >>> 16;
      return (h >>> 0) / 4294967296;
    };
    const pesca = (arr, n) => arr[Math.floor(dado(n) * arr.length)];
    const eroi = [], bidoni = [];
    T.analisi.partite.forEach((p) => {
      const det = p.det || p.dettagli || {};
      const cand = [p.casa, p.ospite].filter((id) => det[id] && det[id].migliore).map((id) => Object.assign({ squadra: id }, det[id].migliore));
      const eroe = p.W ? cand.find((g) => g.squadra === p.W) : cand.sort((a, b) => b.fv - a.fv)[0];
      if (eroe) eroi.push(eroe);
      [p.casa, p.ospite].forEach((id) => { if (det[id] && det[id].peggiore) bidoni.push(Object.assign({ squadra: id }, det[id].peggiore)); });
    });
    if (!eroi.length) return Promise.resolve();
    eroi.sort((a, b) => b.fv - a.fv);
    bidoni.sort((a, b) => a.fv - b.fv);
    const carte = eroi.map((g, i) => Object.assign({ tipo: i === 0 ? "mvp" : "eroe" }, g));
    if (bidoni[0]) carte.push(Object.assign({ tipo: "bidone" }, bidoni[0]));
    const MOTTI = {
      mvp: ["Figurina rarissima", "Santo subito", "Da incorniciare", "Valore inestimabile", "Introvabile in edicola", "Pallone d'oro di condominio"],
      eroe: ["Ce l'ho!", "Da attaccare subito", "Il presidente ringrazia", "Gli paghino la cena", "Uomo partita", "Vale il pacchetto", "Merita la lucida", "Figurina dorata"],
      bidone: ["Ce l'ho doppio", "Lo scambio con chiunque", "Figurina difettosa", "Vale un pacchetto di patatine", "Da regalare al cugino", "Rimborsatemi il pacchetto", "Spedire al mittente"]
    };
    const ETICHETTE = { mvp: "MVP", eroe: "Eroe", bidone: "Bidone" };
    const titoli = ["Le figurine della giornata", "Ce l'ho, ce l'ho, mi manca", "L'album della giornata", "Le figurine che contano", "Attaccateli nell'album"];
    $("figurine-titolo").textContent = pesca(titoli, 1);
    const sigla = (n) => n.replace(/\s+[A-Z]\.(\s*[A-Z]\.)*$/, "").split(/\s+/).map((x) => x[0]).join("").slice(0, 2).toUpperCase();
    const esa = (x) => /^#[0-9a-f]{6}$/i.test(x || "");
    const chiaro = (h) => { const n = parseInt(h.slice(1), 16); return 0.299 * (n >> 16) + 0.587 * ((n >> 8) & 255) + 0.114 * (n & 255) > 165; };
    // motti senza doppioni: ognuno pescato una volta sola
    const usati = new Set();
    const motto = (tipo, n) => {
      const liberi = MOTTI[tipo].filter((m) => !usati.has(m));
      const m = pesca(liberi.length ? liberi : MOTTI[tipo], n);
      usati.add(m);
      return m;
    };
    fila.style.gridTemplateColumns = `repeat(${carte.length}, 1fr)`;
    fila.innerHTML = carte.map((g, i) => {
      const s = sq[g.squadra] || {};
      const c = (s.colori || []).filter(esa);
      const c1 = c[0] || "#3a4a5c", c2 = c[1] || c[0] || "#18222e";
      // la fascia col nome della fantasquadra: colore scuro col testo bianco, o colore chiaro col testo nero
      const fascia = chiaro(c1) && !chiaro(c2) ? c2 : c1;
      const testoFascia = chiaro(fascia) ? "#161314" : "#ffffff";
      const nota = g.nota ? ` · ${esc(g.nota)}` : "";
      const piega = (-2.6 + dado(10 + i) * 5.2).toFixed(1);
      return `<figure class="figurina ${g.tipo}" style="--c1:${c1};--c2:${c2};--fascia:${fascia};--testo-fascia:${testoFascia};--piega:${piega}deg">
        <span class="figurina-bollo">${ETICHETTE[g.tipo]}</span>
        <div class="figurina-quadro" data-i="${i}">
          ${s.logo ? `<img class="figurina-stemma" src="${s.logo}" alt="">` : ""}
          <span class="figurina-sigla">${esc(sigla(g.nome))}</span>
        </div>
        <figcaption>
          <b class="figurina-nome">${esc(g.nome)}</b>
          <span class="figurina-club">${esc(g.squadraA || "")}${nota}</span>
          <span class="figurina-fanta">${esc(breve(g.squadra))}</span>
        </figcaption>
        <strong class="figurina-voto">${num(g.fv).replace(",0", "")}</strong>
        <em class="figurina-motto">${esc(motto(g.tipo, 20 + i))}</em>
      </figure>`;
    }).join("");
    $("figurine").hidden = false;
    // Il campioncino scontornato davanti allo stemma; se non si carica restano stemma e iniziali
    return Promise.all(carte.map((g, i) => {
      if (!g.campioncino) return Promise.resolve();
      const quadro = fila.querySelector(`.figurina-quadro[data-i="${i}"]`);
      const nudo = g.campioncino.replace(/^https?:\/\//, "");
      const fonti = [`https://wsrv.nl/?url=${encodeURIComponent(nudo)}&w=360&output=png`, g.campioncino];
      return new Promise((fatto) => {
        const tenta = (k) => {
          if (k >= fonti.length) return fatto();
          const img = new Image();
          img.alt = g.nome;
          img.className = "figurina-giocatore";
          if (k === 0) img.crossOrigin = "anonymous";
          img.onload = () => { quadro.appendChild(img); quadro.classList.add("con-foto"); fatto(); };
          img.onerror = () => tenta(k + 1);
          img.src = fonti[k];
        };
        tenta(0);
      });
    }));
  }

  // Prova le foto una dopo l'altra; la prima che si carica copre il disegno. Se nessuna va, resta il disegno.
  function provaFoto(box, srcs) {
    return new Promise((fatto) => {
      const tenta = (i) => {
        if (i >= srcs.length) return fatto();
        const img = new Image();
        img.alt = "";
        if (/^https?:/.test(srcs[i])) img.crossOrigin = "anonymous";
        img.onload = () => { box.appendChild(img); box.classList.add("con-foto"); fatto(); };
        img.onerror = () => tenta(i + 1);
        img.src = srcs[i];
      };
      tenta(0);
    });
  }

  // Il vignettista AI (Cloudflare Workers AI, gratuito): foto realistiche con le maglie della lega.
  // Si spegne con "vignettista": false nella configurazione.
  function vignettista(p) {
    const base = C.vignettista === false ? "" : (C.vignettista || window.LA_ROSA_VIGNETTISTA || "https://vignettista.del555.workers.dev/");
    if (!base) return { scena: [], ritratto: [] };
    const caso = (n, k) => {
      let h = (seme ^ Math.imul(n + 101, 0x9e3779b9)) >>> 0;
      h = Math.imul(h ^ (h >>> 16), 0x45d9f3b); h ^= h >>> 15;
      return (h >>> 0) % k;
    };
    const COLORI = [["#ffffff", "white"], ["#111111", "black"], ["#333333", "charcoal grey"], ["#9e9e9e", "grey"],
      ["#e3242b", "bright red"], ["#9b1b1b", "dark red"], ["#5c0909", "maroon"], ["#ffd23f", "yellow"], ["#d4a017", "gold"],
      ["#1b1464", "navy blue"], ["#0a23fb", "royal blue"], ["#3fa9f5", "sky blue"], ["#662d91", "purple"],
      ["#fd28fc", "magenta"], ["#ffdbdb", "light pink"], ["#1e9e4a", "green"], ["#ff7f00", "orange"]];
    const rgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
    const nome = (h) => {
      const a = rgb(h);
      let meglio = COLORI[0], dist = Infinity;
      for (const c of COLORI) { const b = rgb(c[0]); const dd = (a[0] - b[0]) ** 2 + (a[1] - b[1]) ** 2 + (a[2] - b[2]) ** 2; if (dd < dist) { dist = dd; meglio = c; } }
      return meglio[1];
    };
    const maglia = (id) => {
      const c = ((sq[id] && sq[id].colori) || []).filter((x) => /^#[0-9a-f]{6}$/i.test(x));
      if (!c.length) return "a plain soccer jersey";
      const a = nome(c[0]), b = c[1] ? nome(c[1]) : "";
      return b && b !== a ? `a ${a} soccer jersey with ${b} sleeves and trim` : `a plain ${a} soccer jersey`;
    };
    const mW = maglia(W), mP = maglia(P);
    const foto = " Photorealistic professional sports photography, telephoto lens, dramatic stadium floodlights, shallow depth of field, ultra detailed, the players fill the lower two thirds of the frame, empty dark sky at the top, no text, no letters, no numbers, no brand logos, no watermark.";
    const scene = p && p.pari ? [
      `Two exhausted soccer players, one wearing ${mW} and one wearing ${mP}, shake hands at the final whistle in heavy rain, steam rising from their bodies.`,
      `Two soccer players, one wearing ${mW} and one wearing ${mP}, argue forehead to forehead while the referee steps in between them.`,
      `Two soccer players, one wearing ${mW} and one wearing ${mP}, sit back to back on the grass, exhausted and disappointed, after a draw.`
    ] : [
      `Serie A stadium at night. In the foreground a soccer player wearing ${mW} screams with joy celebrating a goal, fists clenched; behind him a player wearing ${mP} kneels on the pitch with his hands on his head, devastated.`,
      `Football players wearing ${mW} jump in a group hug celebrating a victory, while a lonely player wearing ${mP} walks away with his head down.`,
      `A soccer player wearing ${mW} slides on his knees across the wet grass celebrating towards the crowd, rain and confetti; in the background a goalkeeper wearing ${mP} lies face down in the net.`,
      `Low angle shot: a soccer player wearing ${mW} raises both arms to the cheering crowd, one foot on the ball, while a defeated opponent wearing ${mP} sits on the grass staring at the ground.`
    ];
    const ritratti = [
      `Photorealistic portrait of a dejected middle-aged soccer fan wearing ${mP}, sitting alone in an empty stadium stand with his head in his hands.`,
      `Photorealistic photo of a middle-aged man wearing ${mP} on a sofa, staring at the TV in disbelief, remote control in hand, dim living room.`,
      `Photorealistic photo of a soaked soccer fan wearing ${mP} standing in the rain outside a stadium, staring blankly.`
    ];
    const s = (seme % 1000000) || 1;
    const url = (prompt, k) => `${base}?s=${s + k}&p=${encodeURIComponent(prompt)}`;
    return {
      scena: [url(scene[caso(1, scene.length)] + foto, 0)],
      ritratto: [url(ritratti[caso(2, ritratti.length)] + " Cinematic, shallow depth of field, no text, no brand logos, no watermark.", 1)]
    };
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
  // Si impagina quando i font e le foto sono pronti (le foto AI hanno al massimo 25 secondi)
  const foto = Promise.race([Promise.all(attese), new Promise((ok) => setTimeout(ok, 25000))]);
  Promise.all([document.fonts && document.fonts.ready ? document.fonts.ready : Promise.resolve(), foto]).then(impagina);
})();
