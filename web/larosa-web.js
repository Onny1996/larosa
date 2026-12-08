/* La Rosa — versione per telefono e browser.
   Il segnalibro lo carica su una pagina di leghe.fantacalcio.it (con l'accesso già fatto):
   legge la giornata con la sessione del sito, impagina la prima pagina in un iframe nascosto,
   la trasforma in PNG dentro il browser e offre "Condividi su WhatsApp".
   Nessuna password passa da qui e nulla viene inviato altrove: il PNG nasce sul telefono. */
(function () {
  "use strict";
  var io = document.currentScript;
  var HOST = window.LA_ROSA_HOST || (io && io.src ? io.src.replace(/web\/larosa-web\.js.*$/, "") : "");
  var W = 1080;
  var cache = { css: null, dati: null, config: null };

  /* ---------- utilità ---------- */
  function testo(url) {
    return fetch(url + (url.indexOf("?") < 0 ? "?" : "&") + "v=" + Date.now(), { cache: "no-store" }).then(function (r) {
      if (!r.ok) throw new Error("Non riesco a leggere " + url + " (" + r.status + ")");
      return r.text();
    });
  }
  function comeDataUrl(url) {
    return fetch(url).then(function (r) {
      if (!r.ok) throw new Error(r.status);
      return r.blob();
    }).then(function (b) {
      return new Promise(function (ok, ko) {
        var fr = new FileReader();
        fr.onload = function () { ok(fr.result); };
        fr.onerror = ko;
        fr.readAsDataURL(b);
      });
    });
  }
  function attendi(cond, ms) {
    var t0 = Date.now();
    return new Promise(function (ok, ko) {
      (function giro() {
        var v; try { v = cond(); } catch (e) { v = null; }
        if (v) return ok(v);
        if (Date.now() - t0 > ms) return ko(new Error("La pagina non si è impaginata in tempo."));
        setTimeout(giro, 120);
      })();
    });
  }
  function pesca(arr) { return arr[Math.floor(Math.random() * arr.length)]; }
  function pausa(ms) { return new Promise(function (ok) { setTimeout(ok, ms); }); }
  function json(o) { return JSON.stringify(o).replace(/</g, "\\u003c"); }
  function carica(src) {
    return new Promise(function (ok, ko) {
      var s = document.createElement("script");
      s.src = src;
      s.onload = ok;
      s.onerror = function () { ko(new Error("Non riesco a caricare " + src)); };
      document.head.appendChild(s);
    });
  }

  /* ---------- CSS autosufficiente: font in linea, regole di body portate sul contenitore ---------- */
  function preparaCss() {
    if (cache.css) return cache.css;
    var base = HOST + "edizione/";
    cache.css = Promise.all([testo(base + "fonts.css"), testo(base + "stile.css")]).then(function (t) {
      var fonts = t[0], stile = t[1];
      var urls = [];
      fonts.replace(/url\(([^)]+)\)/g, function (_, u) { urls.push(u.replace(/["']/g, "")); });
      return Promise.all(urls.map(function (u) {
        return comeDataUrl(new URL(u, base).href).then(function (d) { return [u, d]; }, function () { return [u, null]; });
      })).then(function (coppie) {
        coppie.forEach(function (c) { if (c[1]) fonts = fonts.split(c[0]).join(c[1]); });
        stile = stile
          .replace(/(^|\})\s*html\s*\{[^}]*\}/g, "$1")
          .replace(/(^|\})\s*body\s*\{/g, "$1\n.lr-body {");
        return fonts + "\n" + stile;
      });
    });
    return cache.css;
  }

  /* ---------- impaginazione nell'iframe nascosto ---------- */
  function impagina(dati, config, tema, seme) {
    return testo(HOST + "edizione/index.html").then(function (html) {
      var datiJs = "window.LA_ROSA_SEME=" + Number(seme) + ";window.LA_ROSA_TEMA=" + json(tema) + ";window.LA_ROSA_CONFIG=" + json(config) +
        ";window.LA_ROSA_DATI=" + json(dati) + ";";
      var doc = html
        .replace("<head>", '<head><base href="' + HOST + 'edizione/">')
        .replace('<script src="dati.js"></script>', "<script>" + datiJs + "</script>")
        // sempre l'ultima versione dei file, anche se il telefono o GitHub ne hanno una copia vecchia
        .replace(/(src|href)="([\w-]+\.(?:js|css))"/g, '$1="$2?v=' + Date.now() + '"');
      var fr = document.createElement("iframe");
      fr.setAttribute("aria-hidden", "true");
      fr.style.cssText = "position:fixed;left:-20000px;top:0;width:" + W + "px;height:120px;border:0;opacity:0;pointer-events:none;";
      fr.srcdoc = doc;
      document.body.appendChild(fr);
      return attendi(function () { return fr.contentDocument.body.dataset.pronto; }, 30000).then(function () { return fr; });
    });
  }

  /* ---------- da HTML a PNG: SVG foreignObject -> canvas ---------- */
  function stampa(fr) {
    var d = fr.contentDocument;
    // altezza del contenuto vero (l'iframe è basso apposta, così non aggiunge spazio vuoto)
    var H = Math.ceil(Math.max(d.documentElement.scrollHeight, d.body.scrollHeight)) || Number(d.body.dataset.altezza);
    var pagina = d.getElementById("pagina").cloneNode(true);
    var classi = "lr-body " + d.body.className;
    var carta = getComputedStyle(d.body).backgroundColor || "#f4d6d4";
    var immagini = Array.prototype.slice.call(pagina.querySelectorAll("img"));
    return Promise.all([preparaCss()].concat(immagini.map(function (img) {
      return comeDataUrl(img.src).then(function (u) { img.setAttribute("src", u); }, function () { img.remove(); });
    }))).then(function (r) {
      var css = r[0];
      var xhtml = new XMLSerializer().serializeToString(pagina);
      var svg = '<svg xmlns="http://www.w3.org/2000/svg" width="' + W + '" height="' + H + '" viewBox="0 0 ' + W + " " + H + '">' +
        "<style><![CDATA[" + css + "]]></style>" +
        '<foreignObject x="0" y="0" width="' + W + '" height="' + H + '">' +
        '<div xmlns="http://www.w3.org/1999/xhtml" class="' + classi + '" style="width:' + W + "px;height:" + H + 'px;margin:0;overflow:hidden">' +
        xhtml + "</div></foreignObject></svg>";
      var img = new Image();
      img.decoding = "sync";
      return new Promise(function (ok, ko) {
        img.onload = ok;
        img.onerror = function () { ko(new Error("Il browser non riesce a disegnare la pagina.")); };
        img.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg);
      }).then(function () {
        var cv = document.createElement("canvas");
        cv.width = W; cv.height = H;
        var ctx = cv.getContext("2d");
        // Safari a volte disegna i font in linea solo al secondo passaggio
        function disegna() { ctx.fillStyle = carta; ctx.fillRect(0, 0, W, H); ctx.drawImage(img, 0, 0, W, H); }
        disegna();
        return pausa(300).then(function () {
          disegna();
          return new Promise(function (ok, ko) {
            cv.toBlob(function (b) { b ? ok(b) : ko(new Error("PNG vuoto")); }, "image/png");
          });
        });
      });
    });
  }

  function testata() { var c = window.LA_ROSA_CONFIG || cache.config || {}; return (c.lega && c.lega.testata) || "Fanta Gazzetta dello Sport"; }

  /* ---------- schermo sul telefono ---------- */
  var ov, corpo, nomeFile, blobCorrente, urlCorrente;
  function stile() {
    if (document.getElementById("larosa-stile")) return;
    var l = document.createElement("link");
    l.rel = "stylesheet"; l.href = HOST + "edizione/fonts.css";
    document.head.appendChild(l);
    var s = document.createElement("style");
    s.id = "larosa-stile";
    s.textContent = [
      "#larosa-ov{all:initial;position:fixed;inset:0;z-index:2147483647;background:#f4d6d4;color:#16110f;font:700 17px/1.4 'Comic Neue','Comic Sans MS',system-ui,sans-serif;display:flex;flex-direction:column;-webkit-text-size-adjust:100%;}",
      "#larosa-ov *{box-sizing:border-box;}",
      "#larosa-ov .lr-testa{display:flex;align-items:center;gap:12px;padding:calc(10px + env(safe-area-inset-top)) 14px 10px;background:#b40f50;color:#fff;border-bottom:4px solid #16110f;}",
      "#larosa-ov .lr-testata{font:400 34px/1 Bangers,'Impact',sans-serif;letter-spacing:.04em;margin:0;flex:1;text-shadow:3px 3px 0 #16110f;}",
      "#larosa-ov .lr-chiudi{all:unset;cursor:pointer;width:44px;height:44px;display:grid;place-items:center;font:400 26px/1 Bangers,sans-serif;background:#e9d63a;color:#16110f;border:3px solid #16110f;border-radius:50%;box-shadow:3px 3px 0 #16110f;}",
      "#larosa-ov .lr-corpo{flex:1;overflow:auto;-webkit-overflow-scrolling:touch;padding:16px 14px 24px;}",
      "#larosa-ov .lr-attesa{min-height:100%;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;gap:18px;}",
      "#larosa-ov .lr-palla{width:64px;height:64px;border-radius:50%;background:#fff;border:4px solid #16110f;box-shadow:4px 4px 0 #16110f;background-image:radial-gradient(circle at 50% 50%,#16110f 0 9px,transparent 10px);animation:lr-rimbalzo .7s cubic-bezier(.3,.1,.3,1) infinite alternate;}",
      "@keyframes lr-rimbalzo{from{transform:translateY(-34px) rotate(0)}to{transform:translateY(0) rotate(160deg)}}",
      "@media (prefers-reduced-motion:reduce){#larosa-ov .lr-palla{animation:none}}",
      "#larosa-ov .lr-fumetto{background:#fff;border:3px solid #16110f;border-radius:18px;padding:12px 16px;box-shadow:4px 4px 0 #16110f;max-width:30ch;}",
      "#larosa-ov .lr-anteprima{display:block;width:100%;height:auto;border:3px solid #16110f;box-shadow:6px 6px 0 #16110f;background:#fff;}",
      "#larosa-ov .lr-temi{display:flex;gap:8px;justify-content:center;margin:0 0 14px;}",
      "#larosa-ov .lr-chip{all:unset;cursor:pointer;padding:8px 14px;border:3px solid #16110f;border-radius:999px;background:#fff;font:700 15px/1 'Comic Neue',sans-serif;}",
      "#larosa-ov .lr-chip[aria-pressed=true]{background:#16110f;color:#e9d63a;}",
      "#larosa-ov .lr-dado{background:#e9d63a;box-shadow:3px 3px 0 #16110f;}",
      "#larosa-ov .lr-piede{display:flex;flex-direction:column;gap:10px;padding:12px 14px calc(12px + env(safe-area-inset-bottom));background:#f4d6d4;border-top:4px solid #16110f;}",
      "#larosa-ov .lr-btn{all:unset;cursor:pointer;text-align:center;padding:14px 16px;border:3px solid #16110f;border-radius:14px;box-shadow:4px 4px 0 #16110f;font:400 24px/1 Bangers,'Impact',sans-serif;letter-spacing:.05em;}",
      "#larosa-ov .lr-btn:active{transform:translate(3px,3px);box-shadow:1px 1px 0 #16110f;}",
      "#larosa-ov .lr-btn:focus-visible,#larosa-ov .lr-chip:focus-visible,#larosa-ov .lr-chiudi:focus-visible{outline:3px solid #2f6fd6;outline-offset:3px;}",
      "#larosa-ov .lr-wa{background:#25d366;color:#16110f;}",
      "#larosa-ov .lr-giu{background:#fff;color:#16110f;font-size:20px;}",
      "#larosa-ov .lr-nota{margin:12px 0 0;text-align:center;font-size:14px;opacity:.8;}",
      "#larosa-ov .lr-errore{background:#fff;border:3px solid #16110f;border-left:10px solid #b40f50;padding:14px 16px;box-shadow:4px 4px 0 #16110f;}"
    ].join("\n");
    document.head.appendChild(s);
  }
  function apri() {
    stile();
    if (ov) ov.remove();
    ov = document.createElement("div");
    ov.id = "larosa-ov";
    ov.setAttribute("role", "dialog");
    ov.setAttribute("aria-label", testata() + ", prima pagina");
    ov.innerHTML = '<div class="lr-testa"><p class="lr-testata">' + testata().replace(/\s+del(?:lo|la|l'|le|)\s+.*$/i, "").toUpperCase() + '</p>' +
      '<button class="lr-chiudi" type="button" aria-label="Chiudi">×</button></div>' +
      '<div class="lr-corpo"></div>';
    ov.querySelector(".lr-chiudi").onclick = chiudi;
    corpo = ov.querySelector(".lr-corpo");
    document.body.appendChild(ov);
  }
  function chiudi() {
    if (ov) ov.remove();
    ov = null;
    if (urlCorrente) URL.revokeObjectURL(urlCorrente);
  }
  function attesa(msg) {
    var p = ov.querySelector(".lr-piede"); if (p) p.remove();
    corpo.innerHTML = '<div class="lr-attesa"><div class="lr-palla" aria-hidden="true"></div><p class="lr-fumetto" role="status"></p></div>';
    corpo.querySelector(".lr-fumetto").textContent = msg;
  }
  function errore(e) {
    var p = ov.querySelector(".lr-piede"); if (p) p.remove();
    corpo.innerHTML = '<div class="lr-attesa"><div class="lr-errore"><b>Fischio dell\'arbitro.</b><br><span></span></div></div>';
    corpo.querySelector("span").textContent = (e && e.message) || String(e);
  }
  function mostra(blob, dati, tema, seme) {
    blobCorrente = blob;
    nomeFile = "FantaGazzetta-giornata-" + dati.giornata + ".png";
    if (urlCorrente) URL.revokeObjectURL(urlCorrente);
    urlCorrente = URL.createObjectURL(blob);
    var file = new File([blob], nomeFile, { type: "image/png" });
    var puoCondividere = !!(navigator.canShare && navigator.canShare({ files: [file] }));
    corpo.innerHTML = '<div class="lr-temi" role="group" aria-label="Stile">' +
      '<button class="lr-chip" type="button" data-tema="cartoon">Cartoon</button>' +
      '<button class="lr-chip" type="button" data-tema="classico">Classico</button>' +
      '<button class="lr-chip lr-dado" type="button">🎲 Rifai</button></div>' +
      '<img class="lr-anteprima" alt="">' +
      '<p class="lr-nota">Giornata ' + Number(dati.giornata) + " · " + W + " px, pronta per il gruppo</p>";
    var im = corpo.querySelector("img");
    im.src = urlCorrente;
    im.alt = "Prima pagina della " + testata() + ", giornata " + dati.giornata;
    corpo.querySelector(".lr-dado").onclick = function () { genera(dati, cache.config, tema); };
    corpo.querySelector(".lr-dado").setAttribute("aria-label", "Rifai con altre battute e un'altra grafica");
    Array.prototype.forEach.call(corpo.querySelectorAll(".lr-chip[data-tema]"), function (b) {
      b.setAttribute("aria-pressed", String(b.dataset.tema === tema));
      b.onclick = function () { if (b.dataset.tema !== tema) genera(dati, cache.config, b.dataset.tema, seme); };
    });
    var piede = document.createElement("div");
    piede.className = "lr-piede";
    if (puoCondividere) {
      var wa = document.createElement("button");
      wa.type = "button"; wa.className = "lr-btn lr-wa"; wa.textContent = "Condividi su WhatsApp";
      wa.onclick = function () {
        navigator.share({ files: [file], title: testata() }).catch(function (e) {
          if (e && e.name !== "AbortError") scarica();
        });
      };
      piede.appendChild(wa);
    }
    var giu = document.createElement("button");
    giu.type = "button"; giu.className = "lr-btn lr-giu"; giu.textContent = "Salva l'immagine";
    giu.onclick = scarica;
    piede.appendChild(giu);
    ov.appendChild(piede);
    corpo.scrollTop = 0;
  }
  function scarica() {
    var a = document.createElement("a");
    a.href = urlCorrente; a.download = nomeFile;
    document.body.appendChild(a); a.click(); a.remove();
  }

  /* ---------- flusso ---------- */
  // seme: stesso numero = stessa pagina. Se manca, se ne pesca uno nuovo (battute e grafica cambiano)
  function genera(dati, config, tema, seme) {
    seme = seme || 1 + Math.floor(Math.random() * 4294967294);
    attesa(pesca(["Sto impaginando la prima pagina…", "Il direttore sta scegliendo il titolo…", "Gli inviati tornano dal bar…", "Sto disegnando i pupazzi…"]));
    var fr;
    return impagina(dati, config, tema, seme).then(function (f) {
      fr = f;
      attesa("Si stampa! Ancora un attimo…");
      return stampa(fr);
    }).then(function (blob) {
      fr.remove();
      mostra(blob, dati, tema, seme);
    }).catch(function (e) {
      if (fr) fr.remove();
      errore(e);
    });
  }

  function avvia(opz) {
    opz = opz || {};
    apri();
    attesa("Entro in redazione e leggo la lega…");
    var serveEstrai = !opz.dati && typeof window.laRosaEstrai !== "function";
    return Promise.all([
      serveEstrai ? carica(HOST + "scripts/estrai.js") : null,
      window.LA_ROSA_CONFIG ? window.LA_ROSA_CONFIG
        : testo(HOST + "config.json").then(JSON.parse).catch(function () { return {}; }),
      preparaCss()
    ]).then(function (r) {
      cache.config = r[1] || {};
      return opz.dati || window.laRosaEstrai(opz.estrai || {});
    }).then(function (dati) {
      dati.redazione = dati.redazione || {};
      cache.dati = dati;
      return genera(dati, cache.config, opz.tema || cache.config.tema || "cartoon");
    }).catch(errore);
  }

  window.LaRosaWeb = { avvia: avvia, host: HOST };
  if (!window.LA_ROSA_SOLO_LIBRERIA) avvia();
})();
