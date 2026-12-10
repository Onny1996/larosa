/* La Rosa — motore delle battute.
   Legge i fatti della giornata e scrive i testi della prima pagina.
   Ogni testo pesca da mazzi grandi e da strutture diverse, così due generazioni
   non si somigliano. Tutto ciò che c'è in dati.redazione sovrascrive il testo generato. */
(function () {
  "use strict";

  // Generatore pseudo-casuale con seme: stesso seme, stessi testi.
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
    "Sono state le notifiche", "Avevo messo la formazione, giuro", "Il Wi-Fi del bar mi ha tradito",
    "Il modulo era giusto, i giocatori no", "Ho schierato col cuore, non con la testa", "L'app si è bloccata proprio sabato",
    "È un progetto a lungo termine", "Guardiamo il bicchiere mezzo pieno", "Il campionato è lungo",
    "Mi hanno sbagliato il consiglio", "Il mio portiere era in fase di rinnovo contrattuale", "Ho sognato il 3-5-2 e mi sono fidato",
    "Avevo letto le probabili di un altro sito", "Mia nonna diceva di non schierare mai chi ha la maglia sporca",
    "Era una partita da tripla, ho messo la doppia", "Non mi dimetto: ho un contratto a vita",
    "Da domani solo analcolici", "Era tutto calcolato, tranne il risultato", "Colpa dell'arbitro. Quale? Tutti",
    "Ho fatto la formazione in ascensore, c'era poco campo", "Il mio attaccante aveva il ciclo lunare sbagliato",
    "Ho seguito l'oroscopo: Sagittario, ascendente panchina", "Stavo testando una tattica segreta",
    "La prossima giornata la vinco, l'ho promesso al gatto", "Mi ha distratto il gruppo WhatsApp",
    "Ho cliccato il giocatore sbagliato, avevo le dita unte di patatine", "Pensavo valesse il triplo dei gol subiti",
    "È stato un sacrificio per il bene della lega", "Non guardo la classifica, mi fa male agli occhi",
    "Sto costruendo per il 2031", "I miei giocatori erano stanchi per le mie aspettative",
    "Questa sconfitta non la riconosco", "Volevo far divertire gli altri", "Avevo il mal di schiena da panchina",
    "Ripartiamo dalle cose buone. Appena ne trovo una"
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
    { titolo: "RISTORANTE IL CAPPOTTO", testo: "menù degustazione: quattro portate, zero gol" },
    { titolo: "PALESTRA PANCHINARO", testo: "allenati a stare seduto 90 minuti" },
    { titolo: "PIZZERIA AUTOGOL", testo: "la margherita la paghi tu, la sconfitta pure" },
    { titolo: "LAVANDERIA ROSICONE", testo: "smacchiamo anche le figuracce" },
    { titolo: "AUTOSCUOLA FUORIGIOCO", testo: "impara a fermarti al momento giusto" },
    { titolo: "GELATERIA BONUS", testo: "+3 gusti se segni, -1 se ammonito" },
    { titolo: "TAXI CONTROPIEDE", testo: "ti riportiamo a casa prima della fine" },
    { titolo: "AGENZIA MATRIMONIALE", testo: "trova la tua anima gemella: un centrocampista che segna" },
    { titolo: "CORSO DI YOGA", testo: "respira: è solo fantacalcio (ripetilo)" },
    { titolo: "SARTORIA SU MISURA", testo: "maglie da titolare per chi scalda la panchina" },
    { titolo: "ENOTECA DEL LUNEDÌ", testo: "vini per dimenticare la formazione" },
    { titolo: "CALL CENTER VAR", testo: "un operatore vi risponderà dopo il replay" },
    { titolo: "MERCATINO DELL'USATO", testo: "compriamo attaccanti che non segnano" },
    { titolo: "CARTOMANTE LA SFERA", testo: "leggo le probabili e anche la mano" },
    { titolo: "FERRAMENTA CATENACCIO", testo: "lucchetti per difese che non chiudono" },
    { titolo: "ONORANZE AL FANTAVOTO", testo: "ricordiamo con affetto il vostro 4,5" }
  ];

  const TRIBUNA = [
    "{sv} titolari guardavano la partita dalla tribuna", "{sv} giocatori schierati e mai entrati in campo",
    "in formazione anche {sv} fantasmi senza voto", "{sv} senza voto: erano al bar con noi",
    "{sv} titolari dispersi, avvistati in panchina", "{sv} s.v.: formazione da fanta-escursionisti"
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

    // Le storie, con un peso: le più forti se la giocano per l'apertura.
    const storie = [];
    partite.forEach((p) => {
      if (sorpasso && p.W === leader) storie.push({ tipo: "sorpasso", peso: 95, p });
      if (!p.pari && p.scarto >= 3) storie.push({ tipo: "cappotto", peso: 70 + p.scarto * 5 + p.diffPt / 4, p });
      if (!p.pari && p.diffPt <= 1) storie.push({ tipo: "fotofinish", peso: 72 - p.diffPt * 10, p });
      if (!p.pari && p.ptL > p.ptW - 0.01 && p.ptL >= 72) storie.push({ tipo: "beffa", peso: 60, p });
      if (p.pari && p.gw >= 3) storie.push({ tipo: "pirotecnico", peso: 55, p });
      if (p.pari && p.gw <= 1) storie.push({ tipo: "noia", peso: 42, p });
      if (!p.pari && leaderPrima && p.L === leaderPrima) storie.push({ tipo: "capolistaKO", peso: 80, p });
      if (!p.pari && p.gl >= 3) storie.push({ tipo: "beffaGol", peso: 76 + (maiVinto(p.L) ? 8 : 0), p });
      if (!p.pari && maiVinto(p.L)) storie.push({ tipo: "maledizione", peso: 66, p });
      if (p.gw + p.gl >= 6) storie.push({ tipo: "goleada", peso: 58 + (p.gw + p.gl), p });
      if (topG && !p.pari && p.W === topG.squadra && topG.fv >= 10) storie.push({ tipo: "bomber", peso: 62 + topG.fv, p });
      if (flopG && !p.pari && p.L === flopG.squadra && flopG.fv <= 4.5) storie.push({ tipo: "bidone", peso: 56, p });
    });
    if (!storie.length || storie.every((s) => s.peso < 50)) {
      partite.filter((x) => !x.pari).forEach((p) => storie.push({ tipo: "vittoria", peso: 40 + p.diffPt / 2, p }));
    }
    if (!storie.length) storie.push({ tipo: "pirotecnico", peso: 10, p: partite[0] });
    storie.sort((a, b) => b.peso - a.peso);
    return { sq, partite, top, flop, topG, flopG, leader, ultimo, sorpasso, vantaggio, storie, prev, senzaVittorie, maiVinto, cl };
  }

  function scrivi(d) {
    // Ogni edizione ha il suo seme: a ogni generazione cambiano storia, battute e grafica.
    const r = rng(d.seme != null ? d.seme : (Math.random() * 4294967296) >>> 0);
    const pick = (arr) => arr[Math.floor(r() * arr.length)];
    const A = analizza(d);
    // La storia d'apertura non è sempre la più forte: si pesca largo tra quelle che hanno senso
    (function () {
      const top = A.storie[0].peso;
      const candidate = A.storie.filter((s) => s.peso >= top - 40);
      let tot = candidate.reduce((t, s) => t + s.peso - top + 45, 0), x = r() * tot;
      const scelta = candidate.find((s) => (x -= s.peso - top + 45) < 0) || candidate[0];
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
    const topG = A.topG, flopG = A.flopG;
    const v = {
      W: breve(W), L: breve(L), Wn: nome(W), Ln: nome(L),
      gw: p.gw, gl: p.gl, tot: p.gw + p.gl, ptW: num(p.ptW), ptL: num(p.ptL), diff: num(p.diffPt),
      bomber: dW.migliore ? dW.migliore.nome : "", fv: dW.migliore ? num(dW.migliore.fv) : "",
      top: topG ? topG.nome : "", topfv: topG ? num(topG.fv) : "", TOP: topG ? topG.nome.toUpperCase() : "",
      flop: dL.peggiore ? dL.peggiore.nome : (flopG ? flopG.nome : ""), flopfv: dL.peggiore ? num(dL.peggiore.fv) : (flopG ? num(flopG.fv) : ""),
      FLOP: (dL.peggiore ? dL.peggiore.nome : (flopG ? flopG.nome : "")).toUpperCase(),
      sv: dL.sv || 0, presL: pres(L), presW: pres(W),
      ilW: il(W), IlW: cap(il(W)), ilL: il(L), IlL: cap(il(L)), delL: del(L), delW: del(W), alL: al(L), alW: al(W)
    };
    const scusa = pick(SCUSE);
    const leaderTxt = A.leader
      ? pick(A.leader === W
        ? [`${breve(A.leader)} in fuga, +${A.vantaggio} sulla seconda`, `${cap(il(A.leader))} comanda con ${A.vantaggio} punti di margine`, `Vetta ${del(A.leader)}: +${A.vantaggio} e vista panoramica`]
        : [`In vetta resta ${breve(A.leader)}, +${A.vantaggio}`, `${cap(il(A.leader))} guarda tutti dall'alto (+${A.vantaggio})`, `Comanda sempre ${il(A.leader)}, ${A.vantaggio} punti di vantaggio`, `Lassù c'è ancora ${il(A.leader)}`])
      : "";

    const T = {
      cappotto: {
        titolo: ["NOTTE FONDA", "CHE SBERLE", "{W} SPIETATO", "TUTTI A CASA", "LEZIONE {W}", "MANITA E CAREZZE", "{L} ASFALTATO", "SENZA PIETÀ", "CHIAMATE IL 118", "TRAVOLTI", "{gw} SCHIAFFI", "RULLO {W}", "FINE DEI GIOCHI", "MASSACRO", "UMILIAZIONE"],
        occhiello: ["{Wn} travolge {Ln} {gw}-{gl}: partita finita prima di cominciare", "{IlW} non fa prigionieri: {gw} gol a {gl} e {ptW} fantapunti", "{Ln} travolto {gl}-{gw}: a fine gara si cercano ancora i superstiti", "{IlW} gioca al gatto col topo: {gw}-{gl} e {ilL} chiede il cambio di lega", "{gw}-{gl}: {ilL} chiede il recupero della partita. A porte chiuse", "Allenamento a porta vuota per {ilW}: {gw} gol {alL}", "{IlL} prende {gw} gol e un'idea chiara: rifare la squadra", "Domenica da incubo {delL}: {gw}-{gl}, il resto è silenzio"],
        commento: [["UNA FORMAZIONE", "DOPO L'ALTRA", "È L'ANNO ZERO"], ["IL FONDO", "NON ESISTE", "SI PUÒ SCAVARE"], ["SERVE", "UNA RIVOLUZIONE", "(O UNA APP NUOVA)"], ["NON È UNA SCONFITTA", "È UN DOCUMENTARIO", "SULLA NATURA"], ["CERTE PARTITE", "NON SI GIOCANO", "SI SUBISCONO"], ["IL PUNTEGGIO", "È SOLO", "UN CONSIGLIO"], ["CHI SEMINA VENTO", "RACCOGLIE", "GOL SUBITI"]]
      },
      fotofinish: {
        titolo: ["PER UN PELO", "MEZZO PUNTO", "AL FOTOFINISH", "CHE FORTUNA", "COL BRIVIDO", "CUORI DEBOLI", "AL MILLIMETRO", "INFARTO", "SUL FILO", "DI UN SOFFIO", "LA SPUNTA {W}", "CHE ANSIA"],
        occhiello: ["{Wn} batte {Ln} con {diff} punti di scarto: decide un dettaglio", "{ptW} a {ptL}: {ilW} vince col minimo sindacale", "Serve il fotofinish: {ilW} la spunta per {diff} punti", "{Ln} a un passo dall'impresa: {diff} punti, la distanza di un'ammonizione", "{diff} punti: tanto basta {alW} per far piangere {ilL}", "Ricalcolo, ricorso, ricalcolo: alla fine vince {ilW} per {diff}", "{IlL} perde per {diff} punti e chiede la prova TV", "Mezzo voto e cambia il mondo: {ilW} supera {ilL} {ptW} a {ptL}"],
        commento: [["IL CALCIO", "È FATTO", "DI CENTIMETRI"], ["UN BONUS", "VALE PIÙ", "DI MILLE TATTICHE"], ["VINCERE COSÌ", "È ANCORA", "PIÙ BELLO"], ["CHI PERDE COSÌ", "DORME MALE", "PER UNA SETTIMANA"], ["LA FORTUNA", "È CIECA", "MA CI VEDE BENE"], ["MEZZO PUNTO", "È UN ABISSO", "SE TI MANCA"]]
      },
      sorpasso: {
        titolo: ["SORPASSO", "{W} IN VETTA", "CAMBIO AL VERTICE", "NUOVO RE", "{W} SUL TRONO", "LASSÙ C'È {W}", "RIBALTONE", "AVANTI IL NUOVO", "PRIMA DELLA CLASSE"],
        occhiello: ["{Wn} batte {Ln} e si prende la testa della classifica", "{IlW} vince {gw}-{gl} e guarda tutti dall'alto", "{gw}-{gl} {alL}: {ilW} cambia indirizzo, ora abita in vetta", "Ribaltone in cima: {ilW} vince e si accomoda al primo posto", "{IlW} scala la classifica: vista mare dal primo piano", "Si ordina una corona: {ilW} è in vetta"],
        commento: [["LA CORONA", "PESA", "SU UNA TESTA SOLA"], ["COMANDA", "CHI ALLENA", "DAL DIVANO"], ["GODETEVELA", "FINCHÉ DURA", "(POCO)"], ["IN VETTA", "SI RESPIRA", "ARIA DI SFOTTÒ"], ["PRIMI OGGI", "BERSAGLI", "DOMANI"]]
      },
      capolistaKO: {
        titolo: ["CAPOLISTA KO", "TREMA LA VETTA", "{L} CADE", "IL RE È NUDO", "VERTIGINI {L}", "SCIVOLONE", "GIÙ DAL TRONO", "CROLLO IN VETTA"],
        occhiello: ["La capolista inciampa: {Wn} passa {gw}-{gl}", "{IlL} perde e il campionato si riapre", "{IlW} fa lo sgambetto alla prima della classe: {gw}-{gl}", "Scivolone in vetta: {ilL} cade {gl}-{gw} e il gruppo esulta", "{IlL} scopre la gravità: {gl}-{gw} contro {ilW}", "Festa in tutta la lega: {ilL} perde"],
        commento: [["NESSUNO", "È IMBATTIBILE", "NEMMENO LORO"], ["LA VETTA", "È UN POSTO", "SCOMODO"], ["PIÙ ALTO SALI", "PIÙ FORTE", "È IL TONFO"], ["CHI COMANDA", "PRIMA O POI", "INCIAMPA"]]
      },
      beffa: {
        titolo: ["CHE BEFFA", "{L}, CHE ROSICATA", "BELLO MA INUTILE", "ROSICO D'AUTORE", "PUNTI BUTTATI", "SFORTUNA NERA"],
        occhiello: ["{Ln} fa {ptL} punti e perde lo stesso", "Gran partita {delL}, ma {ilW} fa meglio", "{ptL} punti non bastano: {ilL} si arrende {alW}", "Con {ptL} punti {ilL} avrebbe battuto chiunque. Tranne {ilW}", "{IlL} fa la partita della vita contro la squadra sbagliata"],
        commento: [["GIOCARE BENE", "NON BASTA", "SERVE LA FORTUNA"], ["LA SFORTUNA", "HA UN NOME", "E UN CALENDARIO"], ["IL CALENDARIO", "È IL VERO", "AVVERSARIO"]]
      },
      pirotecnico: {
        titolo: ["SPETTACOLO", "PARI E PATTA", "BOTTA E RISPOSTA", "FUOCHI D'ARTIFICIO", "TUTTI CONTENTI (NO)", "PAREGGIO PAZZO", "NESSUN VINCITORE"],
        occhiello: ["{Wn} e {Ln} pareggiano {gw}-{gl}: nessuno vince, tutti si lamentano", "{gw}-{gl} tra {Wn} e {Ln}: tanti gol, nessun vincitore, molte recriminazioni", "Pari spettacolare: {gw}-{gl} e due presidenti con il mal di testa", "{IlW} e {ilL} si fermano {gw}-{gl}: divertimento sì, punti no"],
        commento: [["IL PAREGGIO", "SCONTENTA", "TUTTI"], ["UN PUNTO", "A TESTA", "E UN MUSO LUNGO"], ["TANTO RUMORE", "PER UN PUNTO", "SOLO"]]
      },
      noia: {
        titolo: ["CHE NOIA", "SBADIGLI", "ZZZ", "ADDORMENTATI", "PARTITA DA TISANA", "BRODINO", "PAREGGIO DA DIVANO"],
        occhiello: ["{Wn} e {Ln} non si fanno male: {gw}-{gl} e tutti a nanna", "{gw}-{gl} tra {ilW} e {ilL}: lo spettacolo è rimandato", "Due squadre, zero emozioni: {ilW} e {ilL} pareggiano {gw}-{gl}", "I tifosi chiedono il rimborso: {gw}-{gl} tra {ilW} e {ilL}"],
        commento: [["ANCHE LA NOIA", "È UNA", "TATTICA"], ["CHI NON RISCHIA", "NON PERDE", "E NON VINCE"], ["UN PUNTO", "E UNA CAMOMILLA", "PER TUTTI"]]
      },
      beffaGol: {
        titolo: ["SEGNA {gl} E PERDE", "BEFFA {L}", "GOL INUTILI", "DIFESA IN FERIE", "{gl} GOL, ZERO PUNTI", "COLABRODO", "PORTA GIREVOLE"],
        occhiello: ["{Ln} fa {gl} gol e ne prende {gw}: il calcio a volte è una barzelletta", "{IlW} vince {gw}-{gl}: per {ilL} gol bellissimi e punti zero", "{gl} gol non bastano {alL}: la difesa era in gita", "{IlL} segna {gl} volte, ma la difesa apre il portone"],
        commento: [["SEGNARE", "NON BASTA", "SE POI NE PRENDI DI PIÙ"], ["LA DIFESA", "È UN OPTIONAL", "(COME LA VITTORIA)"], ["ATTACCO DA SERIE A", "DIFESA", "DA CALCETTO"]]
      },
      maledizione: {
        titolo: ["MALEDIZIONE {L}", "ANCORA ZERO", "CERCASI VITTORIA", "CHI L'HA VISTA?", "{L} SENZA PACE", "SERVE UN ESORCISTA", "IL DIGIUNO CONTINUA"],
        occhiello: ["{Ln} perde ancora: la prima vittoria resta un miraggio", "{IlW} passa {gw}-{gl} e {ilL} allunga la striscia: quella sbagliata", "Si cerca un esorcista: {ilL} perde anche contro {ilW}", "{IlL} ci prova, ci spera, perde: {gl}-{gw}", "Avviso ai tifosi {delL}: la vittoria è ancora in spedizione"],
        commento: [["C'È SEMPRE", "UNA PRIMA VOLTA", "(NON OGGI)"], ["LA SPERANZA", "È L'ULTIMA", "A MORIRE. QUASI"], ["PERDERE", "È UN'ARTE", "E LORO SONO ARTISTI"]]
      },
      goleada: {
        titolo: ["{tot} GOL!", "PIOGGIA DI GOL", "TIRO AL BERSAGLIO", "DIFESE IN SCIOPERO", "FESTIVAL DEL GOL", "PALLOTTOLIERE"],
        occhiello: ["{tot} gol tra {ilW} e {ilL}: i portieri chiedono il trasferimento", "{gw}-{gl}: {ilW} e {ilL} giocano a chi segna di più", "Partita da flipper: {IlW} {gw}, {ilL} {gl}", "Il tabellone si inceppa: {gw}-{gl} tra {ilW} e {ilL}"],
        commento: [["I PORTIERI", "ERANO", "DI CARTONE"], ["LA DIFESA", "È UNA", "LEGGENDA"], ["CHI SI DIVERTE", "NON VINCE", "SEMPRE"]]
      },
      bomber: {
        titolo: ["{TOP} SHOW", "TUTTI PAZZI PER {TOP}", "{TOP} DA {topfv}", "IL FENOMENO", "UNO SPETTACOLO", "CHE GIOCATORE", "{TOP} STELLARE"],
        occhiello: ["{top} fa {topfv} e {ilW} batte {ilL} {gw}-{gl}", "Il migliore della giornata è {top}: {topfv} di fantavoto, {ilW} ringrazia", "{IlW} vince grazie a {top}: {topfv} e gli avversari a guardare", "{top} da {topfv}: {ilL} ancora non ha capito da dove arrivava"],
        commento: [["UN GIOCATORE", "VALE", "UNA SQUADRA"], ["COMPRATELO", "A QUALSIASI", "PREZZO"], ["IL TALENTO", "NON SI ALLENA", "SI SCHIERA"]]
      },
      bidone: {
        titolo: ["BIDONE D'ORO", "{FLOP} CHE COMBINI?", "IL GRANDE BIDONE", "DISPERSO IN CAMPO", "{FLOP} DA {flopfv}", "NOTTE DA DIMENTICARE"],
        occhiello: ["{flop} prende {flopfv} e {ilL} cade contro {ilW}", "{IlL} perde {gl}-{gw}: sul banco degli imputati {flop} ({flopfv})", "Il presidente {delL} cerca {flop}: ultimo avvistamento, panchina", "{flop} da {flopfv}: {ilW} ringrazia sentitamente"],
        commento: [["CI SONO GIORNATE", "IN CUI", "È MEGLIO DORMIRE"], ["IL FANTAVOTO", "NON MENTE", "PURTROPPO"], ["SCHIERARLO", "ERA UN ATTO", "DI FEDE"]]
      },
      vittoria: {
        titolo: ["{W} VOLA", "AVANTI {W}", "{W} C'È", "PRATICA {W}", "TRE PUNTI E VIA", "{W} RIDE", "OK {W}", "MISSIONE COMPIUTA"],
        occhiello: ["{Wn} supera {Ln} {gw}-{gl}", "{IlW} vince e convince: {ptW} punti", "{IlW} batte {ilL} senza fronzoli: {gw}-{gl}", "{gw}-{gl} {delW}: {ilL} applaude per educazione", "{IlW} fa il suo: tre punti e un messaggio al gruppo"],
        commento: [["UNA VITTORIA", "CHE VALE", "UNA STAGIONE"], ["ZITTI ZITTI", "SI VA", "LONTANO"], ["SENZA RUMORE", "MA CON", "TRE PUNTI"]]
      }
    }[main.tipo];

    // Sommario: due righe, ciascuna pescata tra strutture diverse
    const sottoA = pick([
      main.tipo === "fotofinish" ? `${v.Ln} si ferma a ${v.ptL}: ${v.diff} punti dal paradiso. ${v.bomber ? `Decide ${v.bomber} (${v.fv})` : "Decide un dettaglio"}` : null,
      v.sv >= 2 ? `${v.Ln} si ferma a ${v.ptL}: ${fill(pick(TRIBUNA), v)}${v.bomber ? `. ${v.bomber} ne fa ${v.fv}` : ""}` : null,
      `${v.Ln} chiude a ${v.ptL} contro i ${v.ptW} ${del(W)}${v.bomber ? `: ${v.bomber} da ${v.fv}` : ""}`,
      v.bomber ? `${v.bomber} (${v.fv}) trascina ${il(W)}: ${v.ptW} a ${v.ptL}, ${il(L)} non trova contromisure` : null,
      v.flop ? `In casa ${del(L)} si processa ${v.flop} (${v.flopfv}). ${v.ptW} a ${v.ptL} il conto finale` : null,
      `${v.ptW} contro ${v.ptL}: ${il(W)} gioca, ${il(L)} guarda${v.bomber ? `. Applausi per ${v.bomber}` : ""}`,
      `${cap(il(L))} prova a reagire ma si ferma a ${v.ptL}${v.flop ? `; ${v.flop} da ${v.flopfv} non aiuta` : ""}`
    ].filter(Boolean));
    const sottoB = pick([
      `${leaderTxt}. Il presidente ${v.presL}: «${scusa}»`,
      `${leaderTxt}. ${v.presL} a fine gara: «${scusa}»`,
      `${leaderTxt}. Dal ${v.presL}-pensiero: «${scusa}»`,
      `${v.presL} non ci sta: «${scusa}». ${leaderTxt}`,
      `«${scusa}», giura ${v.presL}. Intanto: ${leaderTxt.charAt(0).toLowerCase() + leaderTxt.slice(1)}`,
      `${leaderTxt}. ${v.presW}, invece, se la ride: «Nessun commento, solo applausi»`,
      `${leaderTxt}. Al bar ${v.presL} spiega: «${scusa}». Nessuno gli crede`
    ]);

    // Notizia di spalla: una storia diversa dall'apertura, pescata a caso
    const altre = A.partite.filter((x) => x !== p);
    const candSpalla = A.storie.filter((s) => s.p !== p);
    const storiaSpalla = candSpalla.length ? pick(candSpalla) : { p: pick(altre.length ? altre : A.partite) };
    const spalla = storiaSpalla.p;
    const sW = spalla.W || spalla.casa, sL = spalla.L || spalla.ospite;
    const mv = A.maiVinto(sL);
    const sdL = spalla.det[sL] || {}, sdW = spalla.det[sW] || {};
    const opzSpalla = [];
    if (!spalla.pari && spalla.gl >= 3) opzSpalla.push({ titolo: `${breve(sL)}, ${spalla.gl} gol e KO`, testo: `segna ${spalla.gl} gol, ne prende ${spalla.gw}${mv ? `: ${mv.p} sconfitte su ${mv.v + mv.n + mv.p}, la prima vittoria è un affare di Stato` : ". Difesa cercasi"}` });
    if (!spalla.pari && mv) opzSpalla.push({ titolo: pick([`${breve(sL)}, ancora zero`, `${breve(sL)} senza vittorie`, `${breve(sL)}: il digiuno continua`]), testo: pick([`${mv.p} sconfitte e ${mv.n} pareggi: la vittoria è ufficialmente una leggenda metropolitana`, `${mv.v + mv.n + mv.p} giornate, zero vittorie: si valuta un pellegrinaggio`, `anche stavolta niente: ${spalla.gw}-${spalla.gl} ${al(sW)}`]) });
    if (spalla.pari) opzSpalla.push({ titolo: pick([`${breve(spalla.casa)}-${breve(spalla.ospite)}`, "Pari e patta", "Nessuno vince"]), testo: pick([`pari ${spalla.gw}-${spalla.gl}, nessuno ride`, `${spalla.gw}-${spalla.gl} e stretta di mano (finta)`, `un punto a testa, zero sorrisi`]) });
    if (!spalla.pari && spalla.diffPt <= 1.5) opzSpalla.push({ titolo: `${breve(sW)} di un soffio`, testo: `${num(spalla.ptW)} a ${num(spalla.ptL)}: ${il(sL)} recrimina` });
    if (!spalla.pari) opzSpalla.push({ titolo: pick([`${breve(sW)} corsaro`, `${breve(sW)} fa il colpo`, `${breve(sW)} sorride`, `Ok ${breve(sW)}`]), testo: pick([`${spalla.gw}-${spalla.gl} ${al(sL)}, che parla di complotto`, `${spalla.gw}-${spalla.gl} contro ${il(sL)}: nessun miracolo, solo punti`, `${num(spalla.ptW)} fantapunti e ${il(sL)} a casa`]) });
    if (sdW.migliore) opzSpalla.push({ titolo: `${sdW.migliore.nome} da ${num(sdW.migliore.fv)}`, testo: `${il(sW)} ringrazia: ${spalla.gw}-${spalla.gl} ${al(sL)}` });
    if (sdL.peggiore && sdL.peggiore.fv <= 5) opzSpalla.push({ titolo: `${sdL.peggiore.nome}, che fai?`, testo: `${num(sdL.peggiore.fv)} di fantavoto e ${il(sL)} saluta la partita` });
    const spallaTesto = pick(opzSpalla);

    // Il pungiglione: battuta di una riga, da uno dei mazzi disponibili
    const sfigato = A.senzaVittorie.length ? pick(A.senzaVittorie) : null;
    const mazziP = [];
    if (sfigato) {
      const gg = sfigato.v + sfigato.n + sfigato.p, ps = pres(sfigato.id), sq = sfigato.id;
      mazziP.push([
        `${cap(il(sq))} di ${ps} aspetta ancora la prima vittoria dopo ${gg} giornate. Chi l'ha vista, chiami il numero verde della Lega`,
        `${ps} (${breve(sq)}) ha chiesto alla Lega di introdurre il pareggio come vittoria morale. Domanda respinta`,
        `Ultim'ora: avvistata una vittoria ${del(sq)}. Era un miraggio. Il presidente ${ps} ci aveva creduto`,
        `${ps} ha comprato un quadrifoglio, un cornetto rosso e un ferro di cavallo. ${cap(il(sq))} ha perso lo stesso`,
        `La Lega valuta di intitolare a ${ps} il premio "Ci ho provato". Unico candidato, unico vincitore (finalmente)`,
        `Avviso ai naviganti: ${il(sq)} non vince da ${gg} giornate. Per scaramanzia, non nominatelo nel gruppo`,
        `${ps} ha chiesto alla Lega di contare i gol fatti e non quelli subiti. Domanda accolta con riserva: si comincia dal 2031`,
        `Il Museo del Fantacalcio chiede ${al(sq)} la maglia della stagione: "Reperto unico, zero vittorie in ${gg} giornate"`,
        `Sondaggio del lunedì: vince prima ${il(sq)} o finisce prima il campionato? Gli scommettitori non accettano più puntate`,
        `${ps} medita: "Se perdo apposta, magari vinco". Ha perso`,
        `Le agenzie di viaggio propongono il tour "Sulle tracce della vittoria ${del(sq)}". Nessuno è mai tornato`,
        `${cap(il(sq))} è a ${gg} giornate senza vittorie: superato il record del frigorifero vuoto del fuorisede`
      ]);
    }
    if (flopG) mazziP.push([
      `${breve(flopG.squadra)}, ${flopG.nome} prende ${num(flopG.fv)}${flopG.nota ? ` (${flopG.nota})` : ""}. Il presidente ${pres(flopG.squadra)}: «Lo avevo schierato per scaramanzia»`,
      `${flopG.nome} chiude a ${num(flopG.fv)}: ${il(flopG.squadra)} valuta di schierare il magazziniere`,
      `${flopG.nome} (${num(flopG.fv)}) è stato visto in campo. Pare.`,
      `${flopG.nome}, ${num(flopG.fv)}: ${il(flopG.squadra)} chiede il rimborso del cartellino`,
      `Segnalato ${flopG.nome} (${num(flopG.fv)}) in giro per il campo con la cartina: cercava la porta`,
      `${flopG.nome} ha preso ${num(flopG.fv)}. Il fantavoto ha chiesto di restare anonimo`,
      `Per ${flopG.nome} un ${num(flopG.fv)} che sa di vacanza anticipata`,
      `${pres(flopG.squadra)} su ${flopG.nome}: «Era un acquisto per il futuro». Quale futuro, non è chiaro`
    ]);
    if (topG) mazziP.push([
      `${topG.nome} fa ${num(topG.fv)}: in casa ${del(topG.squadra)} si discute già il rinnovo. A vita`,
      `Chi ha ${topG.nome} al fantacalcio oggi offre da bere. ${cap(il(topG.squadra))}, tocca a te`,
      `${topG.nome} (${num(topG.fv)}) chiede un aumento: ${pres(topG.squadra)} offre una pizza`,
      `L'antidoping del fantacalcio controlla ${topG.nome}: positivo al bonus`
    ]);
    if (A.leader) mazziP.push([
      `${cap(il(A.leader))} in vetta: gli altri presidenti chiedono la prova del DNA della formazione`,
      `Il presidente ${pres(A.leader)} ha già prenotato il ristorante per la festa scudetto. Mancano solo ${Math.max(1, 38 - (d.giornata || 0))} giornate`,
      `In testa c'è ${il(A.leader)}. Le altre nove squadre hanno aperto una chat segreta per fermarla`
    ]);
    const pungiglione = mazziP.length ? pick(pick(mazziP)) : "Classifica cortissima: tutti contro tutti, nessuno contro nessuno";

    // La sveglia: editoriale del direttore, generato frase per frase.
    const frasi = [];
    frasi.push(fill(pick([
      "C'è una giornata che non dimenticheremo, ed è questa. Non per la qualità del gioco, ma per quello che ci racconta di noi.",
      "Il fantacalcio è lo sport più crudele del mondo: ti illude il sabato e ti presenta il conto la domenica sera.",
      "Lunedì mattina, caffè, cornetto e classifica. Qualcuno sorride, qualcuno ha già silenziato il gruppo.",
      "Dicono che il fantacalcio sia un gioco. Lo dicono quelli che stanno in testa alla classifica.",
      "Un'altra giornata in archivio, un'altra settimana di sfottò garantiti. Ecco com'è andata, senza sconti per nessuno.",
      "Mettetevi comodi, spegnete le notifiche del gruppo e leggete con calma: qualcuno ne esce bene, qualcun altro no.",
      "Si è giocato, si è sofferto, si è imprecato contro il bonus mancato. In una parola: fantacalcio.",
      "Cari lettori, prima di cominciare: chi ha perso può girare pagina. Gli altri, accomodatevi.",
      "Ci sono giornate che si raccontano da sole. Questa no: ci vuole coraggio, e un caffè doppio.",
      "La redazione ha passato la notte sui numeri. Alcuni fanno ridere, altri fanno piangere, tutti fanno notizia.",
      "Se il fantacalcio fosse una materia scolastica, oggi qualcuno porterebbe a casa una nota.",
      "Premessa doverosa: nessun presidente è stato maltrattato durante la stesura di questo articolo. Forse.",
      "Domenica bestiale, direbbe qualcuno. Lunedì peggio, direbbe qualcun altro.",
      "Gli esperti dicono che conta la costanza. Gli esperti non hanno mai schierato un portiere squalificato.",
      "Ecco il bollettino della giornata: temperatura in salita per alcuni, gelate improvvise per altri."
    ]), v));
    const giaDette = new Set();
    const unica = (fns) => { const lib = fns.filter((f) => !giaDette.has(f)); const f = pick(lib.length ? lib : fns); giaDette.add(f); return f; };
    const MAZZO = {
      pari: [
        (x, a, b) => `Tra ${a} e ${b} finisce ${x.gol[0]}-${x.gol[1]}: un pareggio che non fa felice nessuno e accontenta solo il notaio.`,
        (x, a, b) => `${a} e ${b} si dividono la posta, ${num(x.pt[0])} a ${num(x.pt[1])}: tanto rumore, un punto a testa.`,
        (x, a, b) => `${x.gol[0]}-${x.gol[1]} tra ${a} e ${b}: la partita che nessuno ricorderà, tranne chi l'ha giocata.`,
        (x, a, b) => `${a} e ${b} non si fanno male: ${x.gol[0]}-${x.gol[1]}, stretta di mano e via al bar.`,
        (x, a, b) => `${a}-${b} ${x.gol[0]}-${x.gol[1]}: due presidenti, un punto ciascuno e la stessa faccia perplessa.`,
        (x, a, b) => `Pareggio tra ${a} e ${b}, ${num(x.pt[0])} a ${num(x.pt[1])}: il calcio è democrazia, purtroppo.`,
        (x, a, b) => `${a} e ${b} firmano la pace: ${x.gol[0]}-${x.gol[1]}. I tifosi avrebbero preferito la guerra.`
      ],
      corto: [
        (x) => `${cap(il(x.W))} supera ${il(x.L)} per ${num(x.diffPt)}: in certi uffici lo chiamerebbero errore di arrotondamento, qui si chiama vittoria.`,
        (x) => `${cap(il(x.W))} vince di un soffio, ${num(x.ptW)} a ${num(x.ptL)}: ${il(x.L)} rivede il replay e non dorme.`,
        (x) => `Tra ${il(x.W)} e ${il(x.L)} ballano ${num(x.diffPt)} punti: basta un mezzo voto e cambia la settimana di due persone.`,
        (x) => `${cap(il(x.L))} perde per ${num(x.diffPt)} punti: è la distanza tra un'ammonizione e la felicità.`,
        (x) => `${cap(il(x.W))} la vince col cronometro in mano: ${num(x.ptW)} a ${num(x.ptL)}. Cardiologi in allerta.`
      ],
      largo: [
        (x) => `${cap(il(x.W))} rifila ${x.gw} gol ${al(x.L)}: ${num(x.ptW)} a ${num(x.ptL)}, senza storia e senza pietà.`,
        (x) => `${x.gw}-${x.gl} ${del(x.W)} ${al(x.L)}: più che una partita, una lezione privata.`,
        (x) => `${cap(il(x.L))} esce dal campo con ${x.gw} gol sul groppone: ${il(x.W)} non ha avuto pietà, e nemmeno educazione.`,
        (x) => `${cap(il(x.W))} passeggia sulle macerie ${del(x.L)}: ${x.gw}-${x.gl}, e potevano essere di più.`,
        (x) => `Per ${il(x.L)} una domenica da dimenticare: ${x.gw} gol presi, ${num(x.ptL)} punti fatti e tanta voglia di cambiare hobby.`
      ],
      normale: [
        (x) => `${cap(il(x.W))} porta a casa il ${x.gw}-${x.gl} contro ${il(x.L)}: nessun miracolo, solo buon senso.`,
        (x) => `${cap(il(x.L))} cede ${x.gl}-${x.gw} ${al(x.W)} e scopre che sperare non è una tattica.`,
        (x) => `${cap(il(x.W))} batte ${il(x.L)} ${x.gw}-${x.gl}, con la serenità di chi aveva letto le probabili formazioni.`,
        (x) => `${cap(il(x.W))} passa ${x.gw}-${x.gl} contro ${il(x.L)}: niente di spettacolare, tre punti e a casa.`,
        (x) => `${cap(il(x.W))} la spunta ${x.gw}-${x.gl} contro ${il(x.L)}, ${num(x.ptW)} a ${num(x.ptL)}: vittoria da ragionieri, ma vittoria.`,
        (x) => `${x.gw}-${x.gl} ${del(x.W)} contro ${il(x.L)}: chi ha fatto la formazione merita un caffè pagato.`,
        (x) => `${cap(il(x.L))} ci prova, ${il(x.W)} ci riesce: ${x.gw}-${x.gl} e arrivederci.`,
        (x) => `${cap(il(x.W))} vince ${x.gw}-${x.gl} e manda un messaggio al gruppo: "Ci siamo anche noi".`,
        (x) => `Tre punti ${al(x.W)}, tre domande ${al(x.L)}: perché, come e soprattutto chi ha schierato quel portiere.`
      ]
    };
    const giro = A.partite.slice();
    for (let i = giro.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [giro[i], giro[j]] = [giro[j], giro[i]]; }
    giro.forEach((x) => {
      const a = breve(x.casa), b = breve(x.ospite);
      const tipo = x.pari ? "pari" : x.diffPt <= 1 ? "corto" : x.scarto >= 3 ? "largo" : "normale";
      frasi.push(unica(MAZZO[tipo])(x, a, b));
    });
    if (topG) frasi.push(pick([
      `Il migliore in campo è ${topG.nome}, ${num(topG.fv)} di fantavoto: ${il(topG.squadra)} ringrazia e prenota la cena.`,
      `Menzione d'onore per ${topG.nome}: ${num(topG.fv)}, e in casa ${del(topG.squadra)} gli dedicano già una via.`,
      `${topG.nome} chiude a ${num(topG.fv)}: chi non l'ha comprato all'asta oggi si morde le mani.`
    ]));
    if (flopG && r() < 0.6) frasi.push(pick([
      `Dall'altra parte del fantavoto c'è ${flopG.nome}: ${num(flopG.fv)}. ${cap(il(flopG.squadra))} preferisce non commentare.`,
      `Capitolo bidoni: ${flopG.nome} con ${num(flopG.fv)} vince il premio "Meglio la panchina".`
    ]));
    A.senzaVittorie.forEach((s) => frasi.push(pick([
      `Una parola per ${il(s.id)} di ${pres(s.id)}: zero vittorie in ${s.v + s.n + s.p} giornate. Gli scienziati della Lega studiano il caso; i tifosi hanno smesso di guardare.`,
      `E poi c'è ${il(s.id)}: ${s.v + s.n + s.p} giornate senza vittorie. ${pres(s.id)} giura che è tutto sotto controllo. Di chi, non si sa.`,
      `${cap(il(s.id))} continua la sua stagione sperimentale: zero vittorie, tanta dignità, qualche dubbio sul modulo.`
    ])));
    if (A.ultimo && !A.maiVinto(A.ultimo)) frasi.push(pick([
      `In fondo alla classifica resta ${il(A.ultimo)}. Ma il campionato è lungo, dicono. Lo dicono sempre quelli in fondo.`,
      `Ultimo posto per ${il(A.ultimo)}: da lì si vede benissimo tutto il resto della classifica.`
    ]));
    frasi.push(pick([
      "Appuntamento alla prossima giornata. Portate le formazioni, lasciate a casa le scuse.",
      "Alla prossima: e ricordate, la formazione si inserisce prima, non dopo.",
      "Ci rivediamo tra sette giorni. Chi ha perso, nel frattempo, rifletta. Chi ha vinto, non si monti la testa.",
      "La redazione vi saluta e torna a guardare la classifica. Con un certo divertimento.",
      ""
    ]));

    const titoloSveglia = pick(["Il lunedì dei verdetti", "La legge del più forte", "Caffè amaro per qualcuno", "Una giornata da ricordare",
      "Chi ride e chi rosica", "Il bello e il brutto", "Lezioni di vita (e di formazione)", "Verdetti senza appello", "Il giorno dopo",
      "Il primato e il bicchiere vuoto", "Cronache dal divano", "Tutto quello che non volevate sapere", "Il punto della situazione",
      "Lacrime e bonus", "Il lunedì nero", "Bollettino di guerra", "Sorrisi e lividi", "Diario di bordo", "La giornata in pillole"]);

    // Promo: il migliore della giornata, con occhielli diversi
    const promo = topG
      ? { occhiello: pick(["IL TOP DELLA GIORNATA", "L'UOMO DEL GIORNO", "IL FENOMENO", "STELLA DELLA GIORNATA", "IL MIGLIORE"]), titolo: `${topG.nome.toUpperCase()} ${num(topG.fv)}`,
          sotto: pick([`Il fantavoto più alto: lo ha schierato ${il(topG.squadra)}`, `${cap(il(topG.squadra))} ringrazia e offre da bere`, `Gli altri presidenti chiedono l'antidoping`, `${topG.nota ? cap(topG.nota) + " e" : "Fantavoto da"} copertina per ${il(topG.squadra)}`]) }
      : { occhiello: "IL TOP DELLA GIORNATA", titolo: `${breve(A.top.id).toUpperCase()} ${num(A.top.pt)}`, sotto: "Il punteggio più alto della giornata" };

    // Le pagelle dei presidenti: voto dai fantapunti, giudizio dai fatti.
    const GIUDIZI = {
      top: ["Spietato. Nemmeno il CT avrebbe fatto meglio.", "Formazione perfetta: ha indovinato pure il portiere.", "Da incorniciare e appendere al bar.", "Mago. Qualcuno controlli se ha la sfera di cristallo.", "Lezione di fantacalcio: prendete appunti.", "Genio incompreso. Anzi, compresissimo.", "Ha fatto la formazione con il righello: perfetta.", "Applausi. In piedi. Anche dal divano."],
      buono: ["Concreto come un ombrello a novembre.", "Pratico, cinico, antipatico. Bravo.", "Sa quello che fa. Sembra.", "Niente fuochi d'artificio, ma la luce l'ha accesa.", "Solido. Noioso. Efficace.", "Bene, ma non montarti la testa.", "Ordinato come un cassetto dei calzini.", "Promosso con riserva (in panchina)."],
      medio: ["Il minimo sindacale, ma sindacale vero.", "Né carne né pesce: contorno.", "Compitino svolto, niente lode.", "Sei politico. Molto politico.", "Presente. Giustificato.", "Tiepido come il caffè del distributore.", "Senza infamia e senza lode. Soprattutto senza lode.", "Ha fatto il suo. Il suo era poco."],
      scarso: ["Rimandato a settembre.", "Distratto: guardava il fantamercato.", "Ha schierato col cuore. Il cuore ha sbagliato.", "La formazione l'ha fatta in fila alla posta.", "Ci ha provato. Si è visto poco.", "Da rivedere, possibilmente con gli occhiali.", "Formazione scritta col gesso: si è cancellata.", "Deve fare di più. Anche di meno andrebbe bene, ma diverso."],
      disastro: ["Formazione fatta dal gatto.", "Chiamate qualcuno. Chiunque.", "Da rivedere. Tutto. Anche il nome della squadra.", "Ha confuso il fantacalcio con la tombola.", "Non giudicabile: serve un perito.", "Si consiglia un hobby alternativo: uncinetto.", "Più che una formazione, un'opera d'arte astratta.", "Voto di stima. Molta stima. Troppa."]
    };
    const usati = new Set();
    const prendi = (arr) => { const lib = arr.filter((x) => !usati.has(x)); const x = pick(lib.length ? lib : arr); usati.add(x); return x; };
    const pagelle = A.partite.flatMap((x) => [x.casa, x.ospite].map((id, k) => {
      const pt = x.pt[k], dd = x.det[id] || {};
      const voto = Math.max(3, Math.min(9, Math.round((4 + (pt - 56) / 6) * 2) / 2));
      let g = null;
      const mvp = A.maiVinto(id);
      const speciali = [];
      if (mvp && x.L === id && x.gl >= 3) speciali.push(`Segna ${x.gl} gol e perde. Ne servivano ${x.gw + 1}. Prossima volta ne fa 9.`);
      if (mvp && x.L === id) speciali.push(`Zero vittorie in ${mvp.v + mvp.n + mvp.p} giornate: almeno è coerente.`, `${mvp.v + mvp.n + mvp.p} giornate e ancora zero: fedele alla linea.`);
      if ((dd.sv || 0) >= 2) speciali.push(`${dd.sv} giocatori in tribuna: serviva un pullman.`, `${dd.sv} senza voto: formazione a sorpresa (anche per lui).`);
      if (x.W === id && x.diffPt <= 1) speciali.push(`Vince di ${num(x.diffPt)}: santo subito chi ha fatto il bonus.`);
      if (x.L === id && x.diffPt <= 1) speciali.push(`Perde di ${num(x.diffPt)}. Ci penserà fino a Pasqua.`);
      if (dd.migliore && dd.migliore.fv >= 11) speciali.push(`Tutto merito di ${dd.migliore.nome} (${num(dd.migliore.fv)}). Lui ha solo cliccato.`);
      if (dd.peggiore && dd.peggiore.fv <= 4.5) speciali.push(`${dd.peggiore.nome} da ${num(dd.peggiore.fv)}: la giornata in un numero.`);
      if (speciali.length && r() < 0.7) g = pick(speciali);
      if (!g) g = prendi(voto >= 8 ? GIUDIZI.top : voto >= 7 ? GIUDIZI.buono : voto >= 6 ? GIUDIZI.medio : voto >= 5 ? GIUDIZI.scarso : GIUDIZI.disastro);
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
        etichetta: pick([`IL PRESIDENTE ${del(L).toUpperCase()}`, `PARLA IL PRESIDENTE ${del(L).toUpperCase()}`, `${breve(L).toUpperCase()}: LA DIFESA DEL PRESIDENTE`, "L'INTERVISTA DEL GIORNO", "IL PRESIDENTE SCONFITTO"]),
        nome: v.presL, frase: scusa
      },
      didascalia: pick([
        `La gioia ${del(W)}, la delusione ${del(L)}. Nel riquadro: il presidente ${v.presL}`,
        `Festa grande ${del(W)}, musi lunghi ${del(L)}. Nel riquadro: ${v.presL} cerca spiegazioni`,
        `${cap(il(W))} esulta, ${il(L)} si consola al bar. Nel riquadro: il presidente ${v.presL}, irraggiungibile al telefono`,
        `Lo spogliatoio ${del(W)} canta, quello ${del(L)} tace. Nel riquadro: ${v.presL} ripassa le scuse`,
        `${cap(il(W))} in festa fino a tardi. Nel riquadro: ${v.presL}, che ha spento il telefono alle 18`,
        `Abbracci ${del(W)}, silenzio ${del(L)}. Nel riquadro: ${v.presL} prepara il comunicato`,
        `Caroselli ${del(W)}, processi ${del(L)}. Nel riquadro: il presidente ${v.presL} al banco degli imputati`
      ]),
      firmaInviati: pick(["di INVIATI SPECIALI AL BAR", "dal NOSTRO INVIATO IN CURVA", "di CORRISPONDENTI DAL DIVANO", "dalla REDAZIONE SPORTIVA (E SPORTIVISSIMA)",
        "dal NOSTRO UOMO IN PANCHINA", "di INVIATI SOTTO COPERTURA", "dalla TRIBUNA STAMPA (DEL BAR)", "dal NOSTRO CORRISPONDENTE IN FASCIA", "di REPORTER CON IL TELECOMANDO"]),
      spalla: spallaTesto,
      pungiglione,
      sveglia: { titolo: titoloSveglia, testo: frasi.filter(Boolean) },
      promo,
      flop: flopG ? { nome: flopG.nome, fv: num(flopG.fv), squadra: breve(flopG.squadra) } : null,
      analisi: A
    };
    // Le scelte della redazione vincono sempre
    return Object.assign(out, d.redazione || {});
  }

  window.LaRosaBattute = { scrivi, num };
})();
