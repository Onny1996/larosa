/* La Rosa — estrattore dei dati della giornata da leghe.fantacalcio.it.
   Va eseguito su una pagina della tua lega, con l'accesso già fatto:
   usa la sessione del sito, quindi nessuna password passa da qui.
   Restituisce (e, come segnalibro, scarica) data/giornata-N.json nel formato di La Rosa. */
async function laRosaEstrai(opzioni) {
  opzioni = opzioni || {};
  const API = "https://apileague.fantacalcio.it";
  const APP_KEY = "ICiELOObd5DF5uJEATi77CRvHiiRuMU0"; // chiave pubblica del sito
  const stato = JSON.parse(localStorage.getItem("LEAGUES2024_LOCAL") || "null");
  if (!stato) throw new Error("Non risulti connesso: accedi a leghe.fantacalcio.it e riprova.");
  const utente = stato["current-user-" + stato["current-user"]];
  const alias = location.pathname.split("/")[1];
  const lega = utente.leagues.find((l) => l.alias === alias) || utente.currentLeague;
  const H = { app_key: APP_KEY, authorization: "Bearer " + lega.token };
  const get = (p) => fetch(API + p, { headers: H }).then((r) => {
    if (!r.ok) throw new Error("Errore " + r.status + " su " + p);
    return r.json();
  });

  const competizioni = await get("/onboarding/v1/league/competitions");
  const daUrl = (location.pathname.match(/competition\/(\d+)/) || [])[1];
  const comp = competizioni.find((c) => String(c.id) === String(opzioni.competizione || daUrl)) ||
    competizioni.find((c) => c.type === 1) || competizioni[0];
  const calendario = await get("/onboarding/v1/league/competition/calendar/" + comp.id);
  const squadreRaw = (await get("/onboarding/v1/league/teams")).data.filter((t) => comp.tmids.includes(t.id));
  const giocate = calendario.filter((g) => g.calculated);
  if (!giocate.length) throw new Error("Nessuna giornata ancora calcolata.");
  const scelta = opzioni.giornata || (location.pathname.match(/round\/(\d+)/) || [])[1];
  const g = scelta ? calendario.find((x) => x.matchDay === Number(scelta)) : giocate[giocate.length - 1];
  if (!g || !g.calculated) throw new Error("La giornata " + opzioni.giornata + " non è ancora calcolata.");

  const formazioni = await get(`/gaming/v1/teamLineup/${comp.id}/${g.matchDay}/${g.championshipMatchDay}`);
  const giocatori = {};
  (await get("/onboarding/v1/league/players")).players.forEach((p) => { giocatori[p.id] = p; });

  // Nome breve: via sigle, anni e maiuscole urlate ("FC POLPO CRUDO" -> "Polpo Crudo")
  const breve = (n) => {
    let s = n.replace(/\b(f\.?c\.?|a\.?c\.?|a\.?s\.?d?\.?|s\.?s\.?c?\.?|u\.?s\.?|football club|calcio)\b/gi, " ")
      .replace(/\b(19|20)\d{2}\b/g, " ").replace(/\s+/g, " ").trim();
    if (!s) s = n;
    if (s === s.toUpperCase()) s = s.toLowerCase().replace(/(^|\s)\S/g, (c) => c.toUpperCase());
    return s;
  };
  // Logo e colori della maglia, come li mostra il sito (le squadre senza logo usano no_logoNN.png)
  const LOGHI = "https://d2lhpso9w1g8dk.cloudfront.net/web/risorse/squadra_2026/";
  const maglia = (t) => { try { return (typeof t.mm === "string" ? JSON.parse(t.mm) : t.mm || {}).colori || []; } catch (e) { return []; } };
  const squadre = squadreRaw.map((t) => ({
    id: String(t.id), nome: t.n, breve: breve(t.n), presidente: t.nu,
    logo: t.l && !/^no_logo/.test(t.l) ? LOGHI + t.l : null,
    colori: maglia(t)
  }));

  // Dettagli per squadra dalla formazione: voto (scr, 56 = senza voto) e fantavoto (cscr, 100 = s.v.)
  const dettagli = {};
  formazioni.forEach((f) => {
    const titolari = f.starts.map((s) => {
      const b = String(s.b || "").split(";").map(Number);
      const p = giocatori[s.pid] || {};
      return { id: String(s.pid), nome: p.name || "Sconosciuto", squadraA: p.tname || "",
        campioncino: p.img ? `https://content.fantacalcio.it/web/campioncini/${p.lid || 21}/large/${p.img}.png?${p.vers || ""}` : undefined, voto: s.scr, fv: s.cscr, gol: b[2] || 0, sv: s.scr === 56 || s.cscr === 100 };
    });
    const conVoto = titolari.filter((x) => !x.sv).sort((a, b) => b.fv - a.fv);
    const nota = (x) => (x.gol >= 3 ? "tripletta" : x.gol === 2 ? "doppietta" : x.gol === 1 ? "in gol" : undefined);
    const top = conVoto[0], flop = conVoto[conVoto.length - 1];
    dettagli[String(f.tid)] = {
      migliore: top && { id: top.id, nome: top.nome, squadraA: top.squadraA, campioncino: top.campioncino, fv: top.fv, nota: nota(top) },
      peggiore: flop && { id: flop.id, nome: flop.nome, squadraA: flop.squadraA, campioncino: flop.campioncino, fv: flop.fv },
      sv: titolari.filter((x) => x.sv).length,
      gol: titolari.reduce((n, x) => n + x.gol, 0),
      modulo: f.mdl ? f.mdl.split("").join("-") : undefined,
      totale: f.tot
    };
  });

  const partite = g.matches.map((m) => {
    const [gc, go] = String(m.result).split("-").map(Number);
    const casa = String(m.tIdH), ospite = String(m.tIdA);
    const d = {}; if (dettagli[casa]) d[casa] = dettagli[casa]; if (dettagli[ospite]) d[ospite] = dettagli[ospite];
    return { casa, ospite, pt: [Number(m.ptH), Number(m.ptA)], gol: [gc, go], dettagli: d };
  });

  // Classifica calcolata dal calendario: punti, poi fantapunti totali
  const classificaFino = (n) => {
    const t = {};
    squadre.forEach((s) => { t[s.id] = { id: s.id, pt: 0, v: 0, n: 0, p: 0, gf: 0, gs: 0, fp: 0 }; });
    calendario.filter((x) => x.calculated && x.matchDay <= n).forEach((x) => x.matches.forEach((m) => {
      const [gc, go] = String(m.result).split("-").map(Number);
      [[m.tIdH, gc, go, m.ptH, m.standingPtH], [m.tIdA, go, gc, m.ptA, m.standingPtA]].forEach(([id, f, s, fp, pt]) => {
        const r = t[String(id)]; if (!r) return;
        r.pt += Number(pt) || 0; r.gf += f; r.gs += s; r.fp = Math.round((r.fp + Number(fp)) * 10) / 10;
        if (f > s) r.v++; else if (f === s) r.n++; else r.p++;
      });
    }));
    return Object.values(t).sort((a, b) => b.pt - a.pt || b.fp - a.fp);
  };

  const oggi = new Date();
  const dati = {
    demo: false,
    fonte: { lega: lega.name.replace(/\s+/g, " ").trim(), alias, competizione: comp.id, nomeCompetizione: comp.name, estratto: oggi.toISOString() },
    lega: { nome: lega.name.replace(/\s+/g, " ").trim() },
    giornata: g.matchDay,
    giornataSerieA: g.championshipMatchDay,
    data: oggi.toISOString().slice(0, 10),
    squadre,
    partite,
    classifica: classificaFino(g.matchDay),
    classificaPrecedente: g.matchDay > 1 ? classificaFino(g.matchDay - 1).map((r) => r.id) : [],
    redazione: {}
  };
  if (opzioni.scarica) {
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([JSON.stringify(dati, null, 2)], { type: "application/json" }));
    a.download = "giornata-" + g.matchDay + ".json";
    document.body.appendChild(a); a.click(); a.remove();
  }
  return dati;
}
