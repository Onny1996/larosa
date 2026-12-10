/* La Rosa — le scenette con le caricature vere dei calciatori (campioncini di fantacalcio.it).
   Ogni edizione pesca una scena diversa, la specchia o no, e cambia battute e comparse. */
(function () {
  const CORONA = '<svg viewBox="0 0 70 50"><path d="M5 45 L9 12 L24 28 L35 5 L46 28 L61 12 L65 45 Z" fill="#ffd23f" stroke="#7a5a00" stroke-width="3" stroke-linejoin="round"/><circle cx="35" cy="34" r="5" fill="#e3305b"/><circle cx="17" cy="38" r="3.5" fill="#3fb4ea"/><circle cx="53" cy="38" r="3.5" fill="#3fb4ea"/></svg>';
  const CESTINO = '<svg viewBox="0 0 150 120"><path d="M14 18 H136 L124 118 H26 Z" fill="#5f6b73" stroke="#2c3338" stroke-width="4" stroke-linejoin="round"/><rect x="4" y="5" width="142" height="17" rx="6" fill="#77848c" stroke="#2c3338" stroke-width="4" transform="rotate(-7 75 13)"/><path d="M48 36 L53 108 M75 36 V108 M102 36 L97 108" stroke="#2c3338" stroke-width="4" opacity=".45"/></svg>';
  const MARTELLO = '<svg viewBox="0 0 90 60"><g transform="rotate(-24 45 30)"><rect x="8" y="10" width="40" height="24" rx="5" fill="#7a4a24" stroke="#3b2414" stroke-width="3"/><rect x="44" y="18" width="42" height="8" rx="3" fill="#a0683a" stroke="#3b2414" stroke-width="2.5"/></g><rect x="4" y="48" width="44" height="9" rx="3" fill="#5a3720" stroke="#3b2414" stroke-width="2.5"/></svg>';
  const KO = '<svg viewBox="0 0 170 130"><polygon points="85,2 100,38 140,14 124,52 168,60 126,78 150,118 104,98 85,128 68,98 22,118 46,80 2,62 46,52 30,12 70,38" fill="#ffd23f" stroke="#c8102e" stroke-width="5" stroke-linejoin="round"/><text x="85" y="82" text-anchor="middle" font-family="Anton, Impact, sans-serif" font-size="48" fill="#c8102e">KO!</text></svg>';
  const MOSCHE = '<svg viewBox="0 0 90 50"><g fill="#222"><ellipse cx="14" cy="30" rx="5" ry="3.5"/><ellipse cx="48" cy="12" rx="5" ry="3.5"/><ellipse cx="76" cy="34" rx="5" ry="3.5"/></g><g fill="none" stroke="#222" stroke-width="1.5" stroke-dasharray="3 4" opacity=".7"><path d="M14 30 C 24 4, 36 40, 48 12"/><path d="M48 12 C 64 0, 60 44, 76 34"/></g></svg>';

  function disegna(o) {
    const { carte, esc, num, breve } = o;
    let n = 300;
    const d = () => o.dado(n++);
    const pesca = (arr) => arr[Math.floor(d() * arr.length)];
    const mvp = carte.find((c) => c.tipo === "mvp");
    const bid = carte.find((c) => c.tipo === "bidone");
    const eroi = carte.filter((c) => c.tipo === "eroe");
    const specchio = d() < 0.5;
    const X = (x) => (specchio ? 1000 - x : x);
    const fv = (g) => num(g.fv).replace(",0", "");
    const nm = (g) => esc(g.nome);
    const fa = (g) => esc(breve(g.squadra));
    const stileG = (g) => `--c1:${g.c1};--c2:${g.c2};--fascia:${g.fascia};--testo-fascia:${g.testoFascia}`;
    const img = (g, cls) => `<img class="sc-img${cls ? " " + cls : ""}" src="${g.src}" data-orig="${g.orig || ""}" crossorigin="anonymous" alt="" data-sigla="${esc(g.sigla)}" data-colore="${g.c1}" data-c2="${g.c2}">`;
    // un calciatore: x è il centro (in una scena larga 1000), y la distanza dal fondo, w il lato
    const gioc = (g, x, y, w, op = {}) => {
      const cx = op.fisso ? x : X(x);
      const giro = op.fisso || !specchio ? op.giro || 0 : -(op.giro || 0);
      const gira = !!op.gira !== (specchio && !op.fisso);
      return `<span class="sc-g${op.cls ? " " + op.cls : ""}" style="left:${cx - w / 2}px;bottom:${y}px;width:${w}px;height:${w}px;z-index:${op.z || 2};transform:rotate(${giro}deg)">${img(g, gira ? "sc-gira" : "")}</span>`;
    };
    const el = (cls, x, y, w, h, dentro = "", z = 3, stile = "") =>
      `<span class="sc-el ${cls}" style="left:${X(x) - w / 2}px;bottom:${y}px;width:${w}px;height:${h}px;z-index:${z};${stile}">${dentro}</span>`;
    // fumetto: x è il bordo sinistro nella scena non specchiata, coda verso "sx" o "dx"
    const bolla = (testo, x, y, w, coda) => {
      const sx = specchio ? 1000 - x - w : x;
      const c = specchio ? (coda === "sx" ? "dx" : "sx") : coda;
      return `<span class="sc-bolla coda-${c}" style="left:${sx}px;top:${y}px;width:${w}px">${testo}</span>`;
    };
    const stage = (cls, dentro) => `<div class="sc ${cls}">${dentro}</div>`;

    // ---------------- le scene ----------------
    const SCENE = {
      album() {
        const MOTTI = {
          mvp: ["Figurina rarissima", "Santo subito", "Da incorniciare", "Valore inestimabile", "Introvabile in edicola", "Pallone d'oro di condominio", "Edizione limitata", "La lucida che tutti vogliono"],
          eroe: ["Ce l'ho!", "Da attaccare subito", "Il presidente ringrazia", "Gli paghino la cena", "Uomo partita", "Vale il pacchetto", "Merita la lucida", "Figurina dorata", "Da non scambiare", "Promosso in prima pagina"],
          bidone: ["Ce l'ho doppio", "Lo scambio con chiunque", "Figurina difettosa", "Vale un pacchetto di patatine", "Da regalare al cugino", "Rimborsatemi il pacchetto", "Spedire al mittente", "Stampata storta"]
        };
        const usati = new Set();
        const motto = (t) => { const l = MOTTI[t].filter((m) => !usati.has(m)); const m = pesca(l.length ? l : MOTTI[t]); usati.add(m); return m; };
        const ord = specchio ? carte.slice().reverse() : carte;
        return {
          titoli: ["Le figurine della giornata", "Ce l'ho, ce l'ho, mi manca", "L'album della giornata", "Le figurine che contano", "Attaccateli nell'album"],
          html: `<div class="sc-album" style="grid-template-columns:repeat(${ord.length},1fr)">` + ord.map((g) => {
            const piega = (-2.8 + d() * 5.6).toFixed(1);
            return `<figure class="figurina ${g.tipo}" style="${stileG(g)};--piega:${piega}deg">
              <span class="figurina-bollo">${{ mvp: "MVP", eroe: "Eroe", bidone: "Bidone" }[g.tipo]}</span>
              <div class="figurina-quadro">${g.logo ? `<img class="figurina-stemma" src="${g.logo}" alt="">` : ""}<span class="figurina-sigla">${esc(g.sigla)}</span>${img(g, "figurina-giocatore")}</div>
              <figcaption><b class="figurina-nome">${nm(g)}</b><span class="figurina-club">${esc(g.squadraA || "")}${g.nota ? " · " + esc(g.nota) : ""}</span><span class="figurina-fanta">${fa(g)}</span></figcaption>
              <strong class="figurina-voto">${fv(g)}</strong><em class="figurina-motto">${esc(motto(g.tipo))}</em></figure>`;
          }).join("") + "</div>"
        };
      },

      podio() {
        const top = [mvp].concat(eroi).slice(0, 3);
        const pos = [{ x: 500, h: 150, w: 205 }, { x: 368, h: 112, w: 165 }, { x: 632, h: 82, w: 160 }];
        let h = '<span class="sc-sfondo sc-notte"></span><span class="sc-sfondo sc-coriandoli"></span>';
        top.forEach((g, i) => {
          const p = pos[i];
          h += el(`sc-gradino${i === 0 ? " oro" : ""}`, p.x, 0, 132, p.h, `<b>${i + 1}</b><span>${nm(g)}</span><em>${fa(g)} · ${fv(g)}</em>`, 4);
          h += gioc(g, p.x, p.h - 10, p.w, { z: 3, gira: d() < 0.3 });
        });
        h += el("sc-corona", 500, 150 - 10 + 205 - 26, 74, 52, CORONA, 5, "transform:rotate(-8deg)");
        const resto = eroi.slice(2);
        if (resto.length) {
          resto.slice(0, 2).forEach((g, i) => { h += gioc(g, 90 + i * 118, 40, 150, { z: 2 }); });
          h += el("sc-tribuna", 150, 0, 270, 92, `<span>${resto.slice(0, 2).map(nm).join(" · ")}</span>`, 3);
          h += bolla(esc(pesca(["Il podio è truccato!", `Con ${fv(resto[0])} meritavo almeno il bronzo`, "Noi tifiamo e basta", "Chi ha fatto la classifica?", "Il prossimo anno tocca a noi"])), 24, 150, 230, "sx");
        }
        if (bid) {
          h += gioc(bid, 872, 30, 190, { z: 3, giro: -9 });
          h += el("sc-cestino", 872, 0, 156, 124, CESTINO + `<span>INDIFFERENZIATA</span>`, 4);
          h += el("sc-mosche", 872, 205, 90, 50, MOSCHE, 5);
          h += bolla(`<small>${nm(bid)} · ${fv(bid)}</small>` + esc(pesca(["Non è come sembra", "Almeno qui fa caldo", `${fv(bid)}? Pensavo fosse il numero di maglia`, "Riciclatemi, vi prego", "Torno presto (forse)", "Ditelo a mia madre che sono titolare"])), 760, 40, 220, "sx");
        }
        h += bolla(esc(pesca([`${fv(mvp)} punti e non ero nemmeno in forma`, `Dedico tutto a ${breve(mvp.squadra)}`, "Non ce n'è per nessuno", "Stasera pago io da bere", "Firmo autografi solo dopo cena", "Chiamatemi Re"])), 300, 20, 210, "dx");
        return { titoli: ["Il podio della giornata", "Medaglie e bidoni", "Sul podio (e nel cestino)", "La premiazione"], html: stage("sc-podio", h) };
      },

      talent() {
        let h = '<span class="sc-sfondo sc-palco"></span><span class="sc-sipario sx"></span><span class="sc-sipario dx"></span><span class="sc-faro"></span>';
        h += el("sc-pedana", 500, 30, 320, 70, "", 2);
        h += gioc(mvp, 500, 62, 250, { z: 3 });
        h += el("sc-cartellino", 500, 8, 300, 46, `<b>${nm(mvp)}</b><span>${fa(mvp)} · ${fv(mvp)}</span>`, 6, stileG(mvp));
        const giudici = eroi.slice(0, 4);
        const gx = [125, 265, 735, 875];
        const VOTI = ["10", "SÌ", "WOW", "9,5", "SÌ!", "TOP", "10+", "BIS"];
        giudici.forEach((g, i) => {
          h += gioc(g, gx[i], 36, 150, { z: 3, gira: i >= 2 });
          h += el("sc-voto", gx[i] + (i < 2 ? 34 : -34), 104, 64, 46, `<b>${pesca(VOTI)}</b>`, 6, `transform:rotate(${(-8 + d() * 16).toFixed(0)}deg)`);
        });
        const nomiG = (a) => a.map((g) => `<span>${nm(g)}</span>`).join("");
        if (giudici.length) h += el("sc-giuria", 195, 0, 330, 104, nomiG(giudici.slice(0, 2)), 5);
        if (giudici.length > 2) h += el("sc-giuria", 805, 0, 330, 104, nomiG(giudici.slice(2)), 5);
        if (bid) h += el("sc-eliminato", 880, 278, 170, 150, img(bid) + `<b>ELIMINATO · ${fv(bid)}</b>`, 4);
        h += bolla(esc(pesca([`Dedico questo ${fv(mvp)} a ${breve(mvp.squadra)}!`, "Volevo ringraziare la mia mamma e il mio fantallenatore", "Ho preparato anche un balletto", "Grazie, grazie, troppo buoni", "Questa la canto per tutti i bidoni"])), 120, 24, 240, "dx");
        if (giudici.length > 2) h += bolla(esc(pesca(["Per me è un sì!", "Mi hai emozionato", "Hai fatto piangere tutta la giuria", "Il migliore della serata", "Pelle d'oca!"])), 590, 196, 180, "dx");
        return { titoli: ["Fanta Factor", "Il FantaTalent", "Fantastar: la finale", "Il talento della giornata"], html: stage("sc-talent", h) };
      },

      tribunale() {
        let h = '<span class="sc-sfondo sc-legno"></span>';
        h += el("sc-motto-aula", 500, 398, 600, 30, "LA LEGGE È UGUALE PER TUTTI (TRANNE IL VAR)", 1);
        h += gioc(mvp, 500, 92, 228, { z: 4 });
        h += el("sc-banco", 500, 0, 330, 168, `<span>IL GIUDICE ${nm(mvp)}</span><em>${fa(mvp)} · ${fv(mvp)}</em>`, 5);
        h += el("sc-martello", 612, 160, 84, 56, MARTELLO, 6);
        h += gioc(bid, 150, 12, 220, { z: 3, gira: true });
        h += el("sc-gabbia", 150, 0, 250, 292, "", 4);
        h += el("sc-sbarra", 150, 0, 262, 74, `<span>IMPUTATO: ${nm(bid)}</span><em>${fa(bid)} · ${fv(bid)}</em>`, 5);
        const giuria = eroi.slice(0, 3);
        giuria.forEach((g, i) => { h += gioc(g, 770 + i * 88, 52, 128, { z: 3, gira: true }); });
        if (giuria.length) h += el("sc-balaustra", 858, 0, 290, 96, `<span>LA GIURIA</span><em>${giuria.map(nm).join(" · ")}</em>`, 4);
        h += bolla(esc(pesca([`${bid.nome}, ${fv(bid)} di fantavoto: come si dichiara?`, `Condanno ${bid.nome} a tre giornate di panchina!`, "Silenzio in aula!", `L'imputato ha rovinato la domenica di ${breve(bid.squadra)}`, "La seduta è tolta. Il bidone no."])), 640, 22, 230, "sx");
        h += bolla(esc(pesca(["Vostro onore, era fuorigioco il fantallenatore", "Non ricordo, avevo la testa in panchina", "Chiedo il patteggiamento: un caffè a testa", "Ho un alibi: giocavo per gli avversari", "Non sono stato io, è stato il modulo"])), 34, 34, 230, "sx");
        return { titoli: ["Il processo del lunedì", "Tribunale del fantacalcio", "In nome del fantavoto", "Sentenza della giornata"], html: stage("sc-tribunale", h) };
      },

      ring() {
        let h = '<span class="sc-sfondo sc-arena"></span><span class="sc-faro largo"></span>';
        h += el("sc-tappeto", 500, 0, 920, 92, "", 1);
        const arbitro = eroi[0];
        if (arbitro) h += gioc(arbitro, 520, 70, 150, { z: 2 });
        h += gioc(mvp, 320, 38, 255, { z: 3 });
        h += gioc(bid, 712, 8, 228, { z: 3, giro: 26, gira: true });
        h += el("sc-corde", 500, 58, 950, 128, "", 5);
        h += el("sc-ko", 790, 236, 170, 130, KO, 6);
        eroi.slice(1, 3).forEach((g, i) => { h += gioc(g, i ? 950 : 50, -60, 140, { z: 7, gira: !!i }); });
        h += el("sc-tabellone", 500, 362, 560, 62, (specchio ? [bid, mvp] : [mvp, bid]).map((g) => `<span>${nm(g)} <i>${fv(g)}</i></span>`).join("<b>VS</b>"), 6);
        if (arbitro) h += bolla(esc(pesca(["...8, 9, 10! Fuori!", "Mai visto un KO così", `Al tappeto per un ${fv(bid)}`, "Qualcuno chiami il presidente"])), 410, 112, 180, "sx");
        h += bolla(esc(pesca(["Torna quando avrai fatto almeno un 6", `Questa la dedico a ${breve(mvp.squadra)}`, `Leggero come una farfalla, pesante come un ${fv(mvp)}`, "Next!"])), 40, 96, 200, "dx");
        return { titoli: ["Il match della giornata", "Al tappeto!", `${mvp.nome} contro ${bid.nome}`, "Ring del lunedì"], html: stage("sc-ring", h) };
      },

      ricercati() {
        const poster = (g, grande, testa, reato, taglia) =>
          `<div class="sc-poster${grande ? " grande" : ""}${g.tipo === "bidone" ? " bidone" : ""}" style="${stileG(g)};transform:rotate(${(-4 + d() * 8).toFixed(1)}deg)">
            <b class="sc-poster-testa">${testa}</b><span class="sc-poster-foto">${img(g)}</span>
            <b class="sc-poster-nome">${nm(g)}</b><span class="sc-poster-reato">${esc(reato)}</span><span class="sc-poster-taglia">${esc(taglia)}</span></div>`;
        const piccoli = eroi.slice(0, 3).map((g) => poster(g, false, "RICERCATO", `${fv(g)} di fantavoto con ${breve(g.squadra)}`, pesca(["Taglia: una pizza", "Taglia: 3 crediti", "Taglia: un abbraccio", "Taglia: una birra"])));
        const grandeM = poster(mvp, true, "RICERCATO", pesca(["per aver vinto la partita da solo", "per eccesso di fantapunti", "per aver umiliato gli avversari", "per gol in pubblica via"]) + ` (${fv(mvp)})`, `Taglia: ${Math.round(mvp.fv * 7)} fantamilioni`);
        const grandeB = bid ? poster(bid, true, pesca(["WANTED", "SCOMPARSO"]), pesca(["per furto di fantapunti", "avvistato l'ultima volta in campo", "per tentata partita", "per aver rubato la maglia da titolare"]) + ` (${fv(bid)})`, pesca(["Taglia: un pacchetto di figurine", "Taglia: 2 crediti, trattabili", "Taglia: zero, tenetevelo"])) : "";
        const fila = [piccoli[0], grandeM, piccoli[1], grandeB, piccoli[2]].filter(Boolean);
        return { titoli: ["I più ricercati della giornata", "La bacheca dello sceriffo", "Ricercati vivi o in panchina"], html: stage("sc-ricercati", `<span class="sc-sfondo sc-saloon"></span><div class="sc-bacheca">${(specchio ? fila.reverse() : fila).join("")}</div>`) };
      },

      selfie() {
        let foto = "";
        const dietro = eroi.slice(0, 4);
        const bx = [95, 205, 345, 465];
        dietro.forEach((g, i) => { foto += gioc(g, bx[i], 118 + (i % 2) * 14, 165, { z: 2, fisso: true, gira: i % 2 === 1, giro: -6 + i * 4 }); });
        foto += gioc(mvp, 270, -6, 268, { z: 3, fisso: true });
        if (bid) foto += gioc(bid, 525, -70, 200, { z: 4, fisso: true, giro: -28 });
        const slug = (g) => "@" + breve(g.squadra).toLowerCase().replace(/[^a-z0-9]/g, "");
        const COMMENTI = ["Grandissimi!!!", "Chi è quello dietro?", "Foto dell'anno", "Taggami la prossima volta", "Io c'ero (in panchina)", "Che squadra ragazzi", "Ma chi l'ha invitato quello in basso?"];
        const usati = new Set();
        const commento = () => { const l = COMMENTI.filter((c) => !usati.has(c)); const c = pesca(l.length ? l : COMMENTI); usati.add(c); return c; };
        let post = `<div class="sc-post-testa">${mvp.logo ? `<img class="sc-avatar" src="${mvp.logo}" alt="">` : `<span class="sc-avatar" style="background:${mvp.c1}"></span>`}<b>${esc(slug(mvp))}</b></div>`;
        post += `<p class="sc-like">♥ ${(mvp.fv * 1000).toLocaleString("it-IT")} fantapunti</p>`;
        post += `<p class="sc-didascalia"><b>${esc(slug(mvp))}</b> ${esc(pesca([`${mvp.nome} e gli amici del ${fv(mvp)}`, "Squadra che vince non si cambia", "Domenica bestiale", "Tutti in posa tranne uno"]))}</p>`;
        dietro.slice(0, 2).forEach((g) => { post += `<p class="sc-commento"><b>${esc(slug(g))}</b> ${esc(commento())}</p>`; });
        if (bid) post += `<p class="sc-commento"><b>${esc(slug(bid))}</b> ${esc(pesca(["Toglietemi da lì", "Non sono io, è un sosia", "Era solo un " + fv(bid), "Archiviate questa foto"]))}</p>`;
        return { titoli: ["Il selfie della giornata", "Foto di gruppo (con intruso)", "Tutti in posa", "Il post della settimana"], html: stage("sc-selfie", `<span class="sc-sfondo sc-cielo"></span><div class="sc-foto" style="${stileG(mvp)}">${foto}</div><div class="sc-post">${post}</div>`) };
      },

      tg() {
        let h = '<span class="sc-sfondo sc-studio"></span>';
        if (bid) h += el("sc-monitor", 755, 150, 360, 228, img(bid) + `<b>LA VERGOGNA DELLA SETTIMANA</b><i>${fv(bid)}</i>`, 2);
        h += gioc(mvp, 300, 92, 250, { z: 3 });
        h += el("sc-scrivania", 300, 62, 430, 108, `<span>FantaTG</span>`, 4);
        const ticker = eroi.map((g) => `${nm(g)} ${fv(g)} (${fa(g)})`).join(" &nbsp;•&nbsp; ");
        h += `<div class="sc-sottopancia"><p><b>ULTIM'ORA</b><span>${esc(pesca([`${mvp.nome} firma un ${fv(mvp)}: festa a ${breve(mvp.squadra)}`, `Clamoroso: ${mvp.nome} trascina ${breve(mvp.squadra)}`, `${breve(mvp.squadra)} ringrazia ${mvp.nome} (${fv(mvp)})`]))}</span></p><p class="sc-ticker">${ticker}</p></div>`;
        h += bolla(esc(pesca(["Buonasera. Apriamo con me stesso.", `Notizia del giorno: io. ${fv(mvp)} di fantavoto`, `Linea a ${breve(mvp.squadra)}: festeggiano ancora`, "Le altre notizie? Non interessano"])), 40, 24, 230, "dx");
        return { titoli: ["FantaTG: edizione straordinaria", "Il telegiornale della giornata", "Ultim'ora dal campo", "Edizione delle 20"], html: stage("sc-tg", h) };
      }
    };

    const tutte = bid ? Object.keys(SCENE) : ["album", "podio", "talent", "ricercati", "selfie"];
    const scelta = o.scena && SCENE[o.scena] ? o.scena : tutte[Math.floor(o.dado(2) * tutte.length)];
    const r = SCENE[scelta]();
    return { tipo: scelta, titolo: r.titoli[Math.floor(o.dado(1) * r.titoli.length)], html: r.html };
  }

  window.LaRosaScenette = { disegna };
})();
