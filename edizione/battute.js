/* La Rosa — motore delle battute.
   Legge i fatti della giornata e scrive i testi della prima pagina.
   Tutto ciò che c'è in dati.redazione sovrascrive il testo generato:
   così una battuta scritta a mano (o da Claude) vince sempre. */
(function () {
  "use strict";

  // Generatore pseudo-casuale con seme: stessa giornata, stessi testi.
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

  const num = (n) => Number(n).toLocaleString("it-IT", { minimumFractionDigits: 1, maximumFractionDigits: 1 });
  const fill = (tpl, v) => tpl.replace(/\{(\w+)\}/g, (_, k) => (v[k] !== undefined ? v[k] : ""));

  // Scuse dei presidenti: bonarie, niente temi personali.
  const SCUSE = [
    "Sono state le notifiche",
    "Avevo messo la formazione, giuro",
    "Il Wi-Fi del bar mi ha tradito",
    "Il modulo era giusto, i giocatori no",
    "Ho schierato col cuore, non con la testa",
    "L'app si è bloccata proprio sabato",
    "È un progetto a lungo termine",
    "Guardiamo il bicchiere mezzo pieno",
    "Il campionato è lungo",
    "Mi hanno sbagliato il consiglio di Fantacalcio.it",
    "Il mio portiere era in fase di rinnovo contrattuale",
    "Ho sognato il 3-5-2 e mi sono fidato",
    "Avevo letto le probabili di un altro sito",
    "Mia nonna diceva di non schierare mai chi ha la maglia sporca",
    "Era una partita da tripla, ho messo la doppia",
    "Non mi dimetto: mi hanno appena rinnovato il contratto a vita"
  ];

  // Pubblicità finte: due a numero, mai le stesse due di fila
  const SPOT = [
    { titolo: "BAR SPORT", testo: "caffè corretto gratis a chi perde di mezzo punto" },
    { titolo: "OTTICA PANCHINA", testo: "lenti progressive per vedere chi gioca davvero" },
    { titolo: "ASSICURAZIONI S.V.", testo: "ti rimborsiamo i titolari che non entrano" },
    { titolo: "SCUOLA FORMAZIONE", testo: "corso serale: inserirla entro sabato" },
    { titolo: "FARMACIA DEL LUNEDÌ", testo: "antiacidi per chi ha preso 4 gol" },
    { titolo: "AGENZIA FANTAVIAGGI", testo: "zona retrocessione, all inclusive" },
    { titolo: "PSICOLOGO DEL FANTA", testo: "seduta di gruppo: «Non è colpa tua»" },
    { titolo: "ASTA DI RIPARAZIONE", testo: "portate i crediti, non le scuse" },
    { titolo: "MAGO DEL MODULO", testo: "leggo il futuro nei fondi di caffè e nel 4-4-2" },
    { titolo: "RISTORANTE IL CAPPOTTO", testo: "menù degustazione: quattro portate, zero gol" }
  ];

  const TRIBUNA = [
    "{sv} titolari guardavano la partita dalla tribuna",
    "{sv} giocatori schierati e mai entrati in campo",
    "in formazione anche {sv} fantasmi senza voto"
  ];

  function analizza(d) {
    const sq = Object.fromEntries(d.squadre.map((s) => [s.id, s]));
    const partite = d.partite.map((p) => {
      const [gc, go] = p.gol, [pc, po] = p.pt;
      const vinceCasa = gc > go, pari = gc === go;
      const W = pari ? null : vinceCasa ? p.casa : p.ospite;
      const L = pari ? null : vinceCasa ? p.ospite : p.casa;
      return Object.assign({}, p, {
        W, L, pari,
        scarto: Math.abs(gc - go),
        diffPt: Math.abs(pc - po),
        gw: Math.max(gc, go), gl: Math.min(gc, go),
        ptW: pari ? pc : Math.max(pc, po), ptL: pari ? po : Math.min(pc, po),
        det: p.dettagli || {}
      });
    });
    const punteggi = [];
    partite.forEach((p) => {
      punteggi.push({ id: p.casa, pt: p.pt[0], partita: p });
      punteggi.push({ id: p.ospite, pt: p.pt[1], partita: p });
    });
    punteggi.sort((a, b) => b.pt - a.pt);
    const top = punteggi[0], flop = punteggi[punteggi.length - 1];

    // Giocatori migliori e peggiori della giornata
    const giocatori = [];
    partite.forEach((p) => Object.entries(p.det).forEach(([id, x]) => {
      if (x.migliore) giocatori.push(Object.assign({ squadra: id, tipo: "top" }, x.migliore));
      if (x.peggiore) giocatori.push(Object.assign({ squadra: id, tipo: "flop" }, x.peggiore));
    }));
    const topG = giocatori.filter((g) => g.tipo === "top").sort((a, b) => b.fv - a.fv)[0];
    const flopG = giocatori.filter((g) => g.tipo === "flop").sort((a, b) => a.fv - b.fv)[0];

    const cl = d.classifica || [];
    const leader = cl[0] && cl[0].id, ultimo = cl.length && cl[cl.length - 1].id;
    const prev = d.classificaPrecedente || [];
    const leaderPrima = prev[0];
    const sorpasso = leaderPrima && leader && leaderPrima !== leader;
    const vantaggio = cl.length > 1 ? cl[0].pt - cl[1].pt : 0;
    const senzaVittorie = cl.filter((c) => c.v === 0 && (c.n + c.p) >= 3);
    const maiVinto = (id) => senzaVittorie.find((c) => c.id === id);

    // Le storie, con un peso: la più forte va in prima.
    const storie = [];
    partite.forEach((p) => {
      if (sorpasso && p.W === leader) storie.push({ tipo: "sorpasso", peso: 95, p });
      if (!p.pari && p.scarto >= 3) storie.push({ tipo: "cappotto", peso: 70 + p.scarto * 5 + p.diffPt / 4, p });
      if (!p.pari && p.diffPt <= 1) storie.push({ tipo: "fotofinish", peso: 72 - p.diffPt * 10, p });
      if (!p.pari && p.ptL > p.ptW - 0.01 && p.ptL >= 72) storie.push({ tipo: "beffa", peso: 60, p });
      if (p.pari && p.gw >= 3) storie.push({ tipo: "pirotecnico", peso: 55, p });
      if (!p.pari && leaderPrima && p.L === leaderPrima) storie.push({ tipo: "capolistaKO", peso: 80, p });
      if (!p.pari && p.gl >= 3) storie.push({ tipo: "beffaGol", peso: 76 + (maiVinto(p.L) ? 8 : 0), p });
      if (!p.pari && maiVinto(p.L)) storie.push({ tipo: "maledizione", peso: 66, p });
    });
    if (!storie.length) {
      const p = partite.slice().sort((a, b) => b.diffPt - a.diffPt)[0];
      storie.push({ tipo: p.pari ? "pirotecnico" : "vittoria", peso: 10, p });
    }
    storie.sort((a, b) => b.peso - a.peso);
    return { sq, partite, top, flop, topG, flopG, leader, ultimo, sorpasso, vantaggio, storie, prev, senzaVittorie, maiVinto };
  }

  function scrivi(d) {
    // Ogni edizione ha il suo seme: a ogni generazione cambiano storia, battute e grafica.
    // Con lo stesso seme (d.seme) si ottiene di nuovo la stessa identica pagina.
    const r = rng(d.seme != null ? d.seme : (Math.random() * 4294967296) >>> 0);
    const pick = (arr) => arr[Math.floor(r() * arr.length)];
    const A = analizza(d);
    // La storia d'apertura non è sempre la più forte: si pesca tra quelle che se la giocano
    (function () {
      const top = A.storie[0].peso;
      const candidate = A.storie.filter((s) => s.peso >= top - 22);
      let tot = candidate.reduce((t, s) => t + s.peso - top + 30, 0), x = r() * tot;
      const scelta = candidate.find((s) => (x -= s.peso - top + 30) < 0) || candidate[0];
      A.storie.splice(A.storie.indexOf(scelta), 1);
      A.storie.unshift(scelta);
    })();
    const S = A.sq;
    const nome = (id) => (S[id] ? S[id].nome : id);
    const breve = (id) => (S[id] ? S[id].breve || S[id].nome : id);
    const pres = (id) => (S[id] && S[id].presidente) || "il presidente";
    // Articoli italiani: "il Divano", "lo Spritz", "l'Inter Nos". Si può forzare con squadre[].articolo
    const PREP = { il: ["del", "al"], lo: ["dello", "allo"], "l'": ["dell'", "all'"], la: ["della", "alla"], i: ["dei", "ai"] };
    const art = (id) => {
      const s = S[id] || {}; if (s.articolo) return s.articolo;
      const n = breve(id);
      if (/^[aeiouh]/i.test(n)) return "l'";
      if (/^(s[^aeiou]|z|gn|ps|x|y)/i.test(n)) return "lo";
      return "il";
    };
    const join = (a, n) => (a.endsWith("'") ? a + n : a + " " + n);
    const il = (id) => join(art(id), breve(id));
    const del = (id) => join(PREP[art(id)][0], breve(id));
    const al = (id) => join(PREP[art(id)][1], breve(id));
    const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);

    const main = A.storie[0];
    const p = main.p;
    const W = p.W || p.casa, L = p.L || p.ospite;
    const dW = p.det[W] || {}, dL = p.det[L] || {};
    const v = {
      W: breve(W), L: breve(L), Wn: nome(W), Ln: nome(L),
      gw: p.gw, gl: p.gl, ptW: num(p.ptW), ptL: num(p.ptL), diff: num(p.diffPt),
      bomber: dW.migliore ? dW.migliore.nome : "", fv: dW.migliore ? num(dW.migliore.fv) : "",
      sv: dL.sv || 0, presL: pres(L), presW: pres(W),
      ilW: il(W), IlW: cap(il(W)), ilL: il(L), IlL: cap(il(L)), delL: del(L), alL: al(L), alW: al(W)
    };
    const scusa = pick(SCUSE);
    const leaderTxt = A.leader
      ? (A.leader === W ? `${breve(A.leader)} in fuga, +${A.vantaggio} sulla seconda` : `In vetta resta ${breve(A.leader)}, +${A.vantaggio}`)
      : "";

    const T = {
      cappotto: {
        titolo: ["NOTTE FONDA", "CHE SBERLE", "{W} SPIETATO", "TUTTI A CASA", "LEZIONE {W}", "MANITA E CAREZZE", "{L} ASFALTATO", "SENZA PIETÀ", "CHIAMATE IL 118"],
        occhiello: ["{Wn} travolge {Ln} {gw}-{gl}: partita finita prima di cominciare", "{IlW} non fa prigionieri: {gw} gol a {gl} e {ptW} fantapunti", "{Ln} travolto {gl}-{gw}: a fine gara si cercano ancora i superstiti", "{IlW} gioca al gatto col topo: {gw}-{gl} e {ilL} chiede il cambio di lega"],
        commento: [["UNA FORMAZIONE", "DOPO L'ALTRA", "È L'ANNO ZERO"], ["IL FONDO", "NON ESISTE", "SI PUÒ SCAVARE"], ["SERVE", "UNA RIVOLUZIONE", "(O UNA APP NUOVA)"], ["NON È UNA SCONFITTA", "È UN DOCUMENTARIO", "SULLA NATURA"]]
      },
      fotofinish: {
        titolo: ["PER UN PELO", "MEZZO PUNTO", "AL FOTOFINISH", "CHE FORTUNA", "COL BRIVIDO", "CUORI DEBOLI", "AL MILLIMETRO"],
        occhiello: ["{Wn} batte {Ln} con {diff} punti di scarto: decide un dettaglio", "{ptW} a {ptL}: {ilW} vince col minimo sindacale", "Serve il fotofinish: {ilW} la spunta per {diff} punti", "{Ln} a un passo dall'impresa: {diff} punti, la distanza di un'ammonizione"],
        commento: [["IL CALCIO", "È FATTO", "DI CENTIMETRI"], ["UN BONUS", "VALE PIÙ", "DI MILLE TATTICHE"], ["VINCERE COSÌ", "È ANCORA", "PIÙ BELLO"], ["CHI PERDE COSÌ", "DORME MALE", "PER UNA SETTIMANA"]]
      },
      sorpasso: {
        titolo: ["SORPASSO", "{W} IN VETTA", "CAMBIO AL VERTICE", "NUOVO RE", "{W} SUL TRONO", "LASSÙ C'È {W}"],
        occhiello: ["{Wn} batte {Ln} e si prende la testa della classifica", "{IlW} vince {gw}-{gl} e guarda tutti dall'alto", "{gw}-{gl} {ilL}: {ilW} cambia indirizzo, ora abita in vetta", "Ribaltone in cima: {ilW} vince e si accomoda al primo posto"],
        commento: [["LA CORONA", "PESA", "SU UNA TESTA SOLA"], ["COMANDA", "CHI ALLENA", "DAL DIVANO"], ["GODETEVELA", "FINCHÉ DURA", "(POCO)"], ["IN VETTA", "SI RESPIRA", "ARIA DI SFOTTÒ"]]
      },
      capolistaKO: {
        titolo: ["CAPOLISTA KO", "TREMA LA VETTA", "{L} CADE", "IL RE È NUDO", "VERTIGINI {L}"],
        occhiello: ["La capolista inciampa: {Wn} passa {gw}-{gl}", "{IlL} perde e il campionato si riapre", "{IlW} fa lo sgambetto alla prima della classe: {gw}-{gl}", "Scivolone in vetta: {ilL} cade {gl}-{gw} e il gruppo esulta"],
        commento: [["NESSUNO", "È IMBATTIBILE", "NEMMENO LORO"], ["LA VETTA", "È UN POSTO", "SCOMODO"], ["PIÙ ALTO SALI", "PIÙ FORTE", "È IL TONFO"]]
      },
      beffa: {
        titolo: ["CHE BEFFA", "{L}, CHE ROSICATA", "BELLO MA INUTILE", "ROSICO D'AUTORE"],
        occhiello: ["{Ln} fa {ptL} punti e perde lo stesso", "Gran partita {delL}, ma {ilW} fa meglio", "{ptL} punti non bastano: {ilL} si arrende {alW}"],
        commento: [["GIOCARE BENE", "NON BASTA", "SERVE LA FORTUNA"], ["LA SFORTUNA", "HA UN NOME", "E UN CALENDARIO"]]
      },
      pirotecnico: {
        titolo: ["SPETTACOLO", "PARI E PATTA", "BOTTA E RISPOSTA", "FUOCHI D'ARTIFICIO", "TUTTI CONTENTI (NO)"],
        occhiello: ["{Wn} e {Ln} pareggiano {gw}-{gl}: nessuno vince, tutti si lamentano", "{gw}-{gl} tra {Wn} e {Ln}: tanti gol, nessun vincitore, molte recriminazioni"],
        commento: [["IL PAREGGIO", "SCONTENTA", "TUTTI"], ["UN PUNTO", "A TESTA", "E UN MUSO LUNGO"]]
      },
      beffaGol: {
        titolo: ["SEGNA {gl} E PERDE", "BEFFA {L}", "GOL INUTILI", "DIFESA IN FERIE", "{gl} GOL, ZERO PUNTI"],
        occhiello: ["{Ln} fa {gl} gol e ne prende {gw}: il calcio a volte è una barzelletta", "{IlW} vince {gw}-{gl}: per {ilL} gol bellissimi e punti zero", "{gl} gol non bastano {alL}: la difesa era in gita"],
        commento: [["SEGNARE", "NON BASTA", "SE POI NE PRENDI DI PIÙ"], ["LA DIFESA", "È UN OPTIONAL", "(COME LA VITTORIA)"], ["ATTACCO DA SERIE A", "DIFESA", "DA CALCETTO"]]
      },
      maledizione: {
        titolo: ["MALEDIZIONE {L}", "ANCORA ZERO", "CERCASI VITTORIA", "CHI L'HA VISTA?", "{L} SENZA PACE"],
        occhiello: ["{Ln} perde ancora: la prima vittoria resta un miraggio", "{IlW} passa {gw}-{gl} e {ilL} allunga la striscia: quella sbagliata", "Si cerca un esorcista: {ilL} perde anche contro {ilW}"],
        commento: [["C'È SEMPRE", "UNA PRIMA VOLTA", "(NON OGGI)"], ["LA SPERANZA", "È L'ULTIMA", "A MORIRE. QUASI"]]
      },
      vittoria: {
        titolo: ["{W} VOLA", "AVANTI {W}", "{W} C'È", "PRATICA {W}", "TRE PUNTI E VIA"],
        occhiello: ["{Wn} supera {Ln} {gw}-{gl}", "{IlW} vince e convince: {ptW} punti", "{IlW} batte {ilL} senza fronzoli: {gw}-{gl}"],
        commento: [["UNA VITTORIA", "CHE VALE", "UNA STAGIONE"], ["ZITTI ZITTI", "SI VA", "LONTANO"]]
      }
    }[main.tipo];

    const sottoA = (() => {
      if (main.tipo === "fotofinish") return `${v.Ln} si ferma a ${v.ptL}: ${v.diff} punti dal paradiso. ${v.bomber ? `Decide ${v.bomber} (${v.fv})` : "Decide un dettaglio"}`;
      if (v.sv >= 2) return `${v.Ln} si ferma a ${v.ptL}: ${fill(pick(TRIBUNA), v)}${v.bomber ? `. ${v.bomber} ne fa ${v.fv}` : ""}`;
      return `${v.Ln} chiude a ${v.ptL} contro i ${v.ptW} ${del(W)}${v.bomber ? `: ${v.bomber} da ${v.fv}` : ""}`;
    })();
    const sottoB = pick([
      `${leaderTxt}. Il presidente ${v.presL}: «${scusa}»`,
      `${leaderTxt}. ${v.presL} a fine gara: «${scusa}»`,
      `${leaderTxt}. Dal ${v.presL}-pensiero: «${scusa}»`
    ]);

    // Notizia di spalla: la seconda storia, o la partita più strana tra le altre.
    const altre = A.partite.filter((x) => x !== p);
    const storiaSpalla = A.storie.find((s) => s.p !== p && (s.tipo === "beffaGol" || s.tipo === "maledizione")) || A.storie.find((s) => s.p !== p) || { p: altre[0] };
    const spalla = storiaSpalla.p;
    const sW = spalla.W || spalla.casa, sL = spalla.L || spalla.ospite;
    const mv = A.maiVinto(sL);
    const spallaTesto = (!spalla.pari && (spalla.gl >= 3 || mv))
      ? { titolo: spalla.gl >= 3 ? `${breve(sL)}, ${spalla.gl} gol e KO` : `${breve(sL)}, ancora zero`,
          testo: spalla.gl >= 3
            ? `segna ${spalla.gl} gol, ne prende ${spalla.gw}${mv ? `: ${mv.p} sconfitte su ${mv.v + mv.n + mv.p}, la prima vittoria è un affare di Stato` : ""}`
            : `${mv.p} sconfitte e ${mv.n} pareggi: la vittoria è ufficialmente una leggenda metropolitana` }
      : spalla.pari
      ? { titolo: `${breve(spalla.casa)}-${breve(spalla.ospite)}`, testo: `pari ${spalla.gw}-${spalla.gl}, nessuno ride` }
      : spalla.diffPt <= 1
        ? { titolo: `${breve(sW)} di un soffio`, testo: `${num(spalla.ptW)} a ${num(spalla.ptL)}: ${il(sL)} recrimina` }
        : { titolo: `${breve(sW)} corsaro`, testo: `${spalla.gw}-${spalla.gl} ${al(sL)}, che parla di complotto` };

    // Il pungiglione: battuta di una riga sul flop della giornata.
    const flopG = A.flopG;
    const sfigato = A.senzaVittorie[0];
    const pungiglione = sfigato
      ? pick([
          `${cap(il(sfigato.id))} di ${pres(sfigato.id)} aspetta ancora la prima vittoria dopo ${sfigato.v + sfigato.n + sfigato.p} giornate. Chi l'ha vista, chiami il numero verde della Lega`,
          `${pres(sfigato.id)} (${breve(sfigato.id)}) ha chiesto alla Lega di introdurre il pareggio come vittoria morale. Domanda respinta`,
          `Ultim'ora: avvistata una vittoria ${del(sfigato.id)}. Era un miraggio. Il presidente ${pres(sfigato.id)} ci aveva creduto`,
          `${pres(sfigato.id)} ha comprato un quadrifoglio, un cornetto rosso e un ferro di cavallo. ${cap(il(sfigato.id))} ha perso lo stesso`,
          `La Lega valuta di intitolare a ${pres(sfigato.id)} il premio "Ci ho provato". Unico candidato, unico vincitore (finalmente)`,
          `Avviso ai naviganti: ${il(sfigato.id)} non vince da ${sfigato.v + sfigato.n + sfigato.p} giornate. Per scaramanzia, non nominatelo nel gruppo`
        ])
      : flopG
      ? pick([
          `${breve(flopG.squadra)}, ${flopG.nome} prende ${num(flopG.fv)}${flopG.nota ? ` (${flopG.nota})` : ""}. Il presidente ${pres(flopG.squadra)}: «Lo avevo schierato per scaramanzia»`,
          `${flopG.nome} chiude a ${num(flopG.fv)}: ${al(flopG.squadra)} valutano di schierare il magazziniere`,
          `${flopG.nome} (${num(flopG.fv)}) è stato visto in campo. Pare.`,
          `${flopG.nome}, ${num(flopG.fv)}: ${il(flopG.squadra)} chiede il rimborso del cartellino`,
          `Segnalato ${flopG.nome} (${num(flopG.fv)}) in giro per il campo con la cartina: cercava la porta`
        ])
      : `Classifica cortissima: tutti contro tutti, nessuno contro nessuno`;

    // La sveglia: editoriale del direttore, generato frase per frase.
    const frasi = [];
    frasi.push(fill(pick([
      "C'è una giornata che non dimenticheremo, ed è questa. Non per la qualità del gioco, che pure c'è stata, ma per quello che ci racconta di noi.",
      "Il fantacalcio è lo sport più crudele del mondo: ti illude il sabato e ti presenta il conto la domenica sera.",
      "Lunedì mattina, caffè, cornetto e classifica. Qualcuno sorride, qualcuno ha già silenziato il gruppo.",
      "Dicono che il fantacalcio sia un gioco. Lo dicono quelli che stanno in testa alla classifica.",
      "Un'altra giornata in archivio, un'altra settimana di sfottò garantiti. Ecco com'è andata, senza sconti per nessuno.",
      "Mettetevi comodi, spegnete le notifiche del gruppo e leggete con calma: qualcuno ne esce bene, qualcun altro no.",
      "Si è giocato, si è sofferto, si è imprecato contro il bonus mancato. In una parola: fantacalcio."
    ]), v));
    // Ogni frase di partita pesca da un mazzo e non si ripete nello stesso numero.
    const giaDette = new Set();
    const unica = (fns) => { const lib = fns.filter((f) => !giaDette.has(f)); const f = pick(lib.length ? lib : fns); giaDette.add(f); return f; };
    const MAZZO = {
      pari: [
        (x, a, b) => `Tra ${a} e ${b} finisce ${x.gol[0]}-${x.gol[1]}: un pareggio che non fa felice nessuno e accontenta solo il notaio.`,
        (x, a, b) => `${a} e ${b} si dividono la posta, ${num(x.pt[0])} a ${num(x.pt[1])}: tanto rumore, un punto a testa.`,
        (x, a, b) => `${x.gol[0]}-${x.gol[1]} tra ${a} e ${b}: la partita che nessuno ricorderà, tranne chi l'ha giocata.`,
        (x, a, b) => `${a} e ${b} non si fanno male: ${x.gol[0]}-${x.gol[1]}, stretta di mano e via al bar.`
      ],
      corto: [
        (x) => `${cap(il(x.W))} supera ${il(x.L)} per ${num(x.diffPt)}: in certi uffici lo chiamerebbero errore di arrotondamento, qui si chiama vittoria.`,
        (x) => `${cap(il(x.W))} vince di un soffio, ${num(x.ptW)} a ${num(x.ptL)}: ${il(x.L)} rivede il replay e non dorme.`,
        (x) => `Tra ${il(x.W)} e ${il(x.L)} ballano ${num(x.diffPt)} punti: basta un mezzo voto e cambia la settimana di due persone.`
      ],
      largo: [
        (x) => `${cap(il(x.W))} rifila ${x.gw} gol ${al(x.L)}: ${num(x.ptW)} a ${num(x.ptL)}, senza storia e senza pietà.`,
        (x) => `${x.gw}-${x.gl} ${del(x.W)} ${al(x.L)}: più che una partita, una lezione privata.`,
        (x) => `${cap(il(x.L))} esce dal campo con ${x.gw} gol sul groppone: ${il(x.W)} non ha avuto pietà, e nemmeno educazione.`
      ],
      normale: [
        (x) => `${cap(il(x.W))} porta a casa il ${x.gw}-${x.gl} contro ${il(x.L)}: nessun miracolo, solo buon senso.`,
        (x) => `${cap(il(x.L))} cede ${x.gl}-${x.gw} ${al(x.W)} e scopre che sperare non è una tattica.`,
        (x) => `${cap(il(x.W))} batte ${il(x.L)} ${x.gw}-${x.gl}, con la serenità di chi aveva letto le probabili formazioni.`,
        (x) => `${cap(il(x.W))} passa ${x.gw}-${x.gl} contro ${il(x.L)}: niente di spettacolare, tre punti e a casa.`,
        (x) => `${cap(il(x.W))} la spunta ${x.gw}-${x.gl} contro ${il(x.L)}, ${num(x.ptW)} a ${num(x.ptL)}: vittoria da ragionieri, ma vittoria.`,
        (x) => `${x.gw}-${x.gl} ${del(x.W)} contro ${il(x.L)}: chi ha fatto la formazione merita un caffè pagato.`
      ]
    };
    A.partite.forEach((x) => {
      const a = breve(x.casa), b = breve(x.ospite);
      const tipo = x.pari ? "pari" : x.diffPt <= 1 ? "corto" : x.scarto >= 3 ? "largo" : "normale";
      frasi.push(unica(MAZZO[tipo])(x, a, b));
    });
    if (A.topG) frasi.push(`Il migliore in campo è ${A.topG.nome}, ${num(A.topG.fv)} di fantavoto: ${il(A.topG.squadra)} ringrazia e prenota la cena.`);
    A.senzaVittorie.forEach((s) => frasi.push(`Una parola per ${il(s.id)} di ${pres(s.id)}: zero vittorie in ${s.v + s.n + s.p} giornate. Gli scienziati della Lega studiano il caso; i tifosi, più semplicemente, hanno smesso di guardare.`));
    if (A.ultimo && !A.maiVinto(A.ultimo)) frasi.push(`In fondo alla classifica resta ${il(A.ultimo)}. Ma il campionato è lungo, dicono. Lo dicono sempre quelli in fondo.`);

    const titoloSveglia = pick(["Il lunedì dei verdetti", "La legge del più forte", "Caffè amaro per qualcuno", "Una giornata da ricordare",
      "Chi ride e chi rosica", "Il bello e il brutto", "Lezioni di vita (e di formazione)", "Verdetti senza appello", "Il giorno dopo"]);

    // Promo: il migliore della giornata
    const promo = A.topG
      ? { occhiello: "IL TOP DELLA GIORNATA", titolo: `${A.topG.nome.toUpperCase()} ${num(A.topG.fv)}`, sotto: `Il fantavoto più alto: lo ha schierato ${il(A.topG.squadra)}` }
      : { occhiello: "IL TOP DELLA GIORNATA", titolo: `${breve(A.top.id).toUpperCase()} ${num(A.top.pt)}`, sotto: "Il punteggio più alto della giornata" };

    // Le pagelle dei presidenti: voto dai fantapunti, giudizio dai fatti.
    const GIUDIZI = {
      top: ["Spietato. Nemmeno il CT avrebbe fatto meglio.", "Formazione perfetta: ha indovinato pure il portiere.", "Da incorniciare e appendere al bar.", "Mago. Qualcuno controlli se ha la sfera di cristallo.", "Lezione di fantacalcio: prendete appunti."],
      buono: ["Concreto come un ombrello a novembre.", "Pratico, cinico, antipatico. Bravo.", "Sa quello che fa. Sembra.", "Niente fuochi d'artificio, ma la luce l'ha accesa.", "Solido. Noioso. Efficace."],
      medio: ["Il minimo sindacale, ma sindacale vero.", "Né carne né pesce: contorno.", "Compitino svolto, niente lode.", "Sei politico. Molto politico.", "Presente. Giustificato."],
      scarso: ["Rimandato a settembre.", "Distratto: guardava il fantamercato.", "Ha schierato col cuore. Il cuore ha sbagliato.", "La formazione l'ha fatta in fila alla posta.", "Ci ha provato. Si è visto poco."],
      disastro: ["Formazione fatta dal gatto.", "Chiamate qualcuno. Chiunque.", "Da rivedere. Tutto. Anche il nome della squadra.", "Ha confuso il fantacalcio con la tombola.", "Non giudicabile: serve un perito."]
    };
    const usati = new Set();
    const prendi = (arr) => { const lib = arr.filter((x) => !usati.has(x)); const x = pick(lib.length ? lib : arr); usati.add(x); return x; };
    const pagelle = A.partite.flatMap((x) => [x.casa, x.ospite].map((id, k) => {
      const pt = x.pt[k], avv = x.pt[1 - k], dd = x.det[id] || {};
      const voto = Math.max(3, Math.min(9, Math.round((4 + (pt - 56) / 6) * 2) / 2));
      let g;
      const mvp = A.maiVinto(id);
      if (mvp && x.L === id && x.gl >= 3) g = `Segna ${x.gl} gol e perde. Ne servivano ${x.gw + 1}. Prossima volta ne fa 9.`;
      else if (mvp && x.L === id) g = `Zero vittorie in ${mvp.v + mvp.n + mvp.p} giornate: almeno è coerente.`;
      else if ((dd.sv || 0) >= 2) g = `${dd.sv} giocatori in tribuna: serviva un pullman.`;
      else if (x.W === id && x.diffPt <= 1) g = `Vince di ${num(x.diffPt)}: santo subito chi ha fatto il bonus.`;
      else if (x.L === id && x.diffPt <= 1) g = `Perde di ${num(x.diffPt)}. Ci penserà fino a Pasqua.`;
      else if (dd.peggiore && dd.peggiore.nota) g = `${dd.peggiore.nome} ${dd.peggiore.nota}: la giornata in una parola.`;
      else g = prendi(voto >= 8 ? GIUDIZI.top : voto >= 7 ? GIUDIZI.buono : voto >= 6 ? GIUDIZI.medio : voto >= 5 ? GIUDIZI.scarso : GIUDIZI.disastro);
      return { id, voto, giudizio: g, pt };
    })).sort((a, b) => b.pt - a.pt);

    const s1 = pick(SPOT), s2 = pick(SPOT.filter((s) => s !== s1));
    const out = {
      sponsor: [s1, s2],
      pagelle,
      tipo: main.tipo,
      vincente: W, perdente: L,
      occhiello: fill(pick(T.occhiello), v).toUpperCase(),
      titolo: fill(pick(T.titolo), v).toUpperCase(),
      sommario: [sottoA, sottoB],
      commento: pick(T.commento),
      commentoFirma: d.lega.direttore || "Il Direttore",
      riquadro: {
        etichetta: `IL PRESIDENTE ${del(L).toUpperCase()}`,
        nome: v.presL, frase: scusa
      },
      didascalia: pick([
        `La gioia ${del(W)}, la delusione ${del(L)}. Nel riquadro: il presidente ${v.presL}`,
        `Festa grande ${del(W)}, musi lunghi ${del(L)}. Nel riquadro: ${v.presL} cerca spiegazioni`,
        `${cap(il(W))} esulta, ${il(L)} si consola al bar. Nel riquadro: il presidente ${v.presL}, irraggiungibile al telefono`
      ]),
      firmaInviati: pick(["di INVIATI SPECIALI AL BAR", "dal NOSTRO INVIATO IN CURVA", "di CORRISPONDENTI DAL DIVANO", "dalla REDAZIONE SPORTIVA (E SPORTIVISSIMA)"]),
      spalla: spallaTesto,
      pungiglione,
      sveglia: { titolo: titoloSveglia, testo: frasi },
      promo,
      flop: A.flopG ? { nome: A.flopG.nome, fv: num(A.flopG.fv), squadra: breve(A.flopG.squadra) } : null,
      analisi: A
    };
    // Le scelte della redazione vincono sempre
    return Object.assign(out, d.redazione || {});
  }

  window.LaRosaBattute = { scrivi, num };
})();
