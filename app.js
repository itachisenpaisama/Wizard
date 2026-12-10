/* Wizard v1, Scorekeeper, alles lokal, keine Cloud, keine Accounts */
(function () {
  "use strict";
  var LS = { game: "wizard_v1_game", saved: "wizard_v1_saved", lang: "wizard_v1_lang", edition: "wizard_v1_edition" };
  var COLORS = ["#8a6d1f", "#9a3d3d", "#2f6b4a", "#33507a", "#5b6470", "#7a5a6b"];
  var COLOR_NAMES = { de: ["Gelb", "Rot", "Grün", "Blau", "Violett", "Rosa"], en: ["Yellow", "Red", "Green", "Blue", "Violet", "Pink"] };
  var TRUMP_DE = { kein: "Kein Trumpf", gelb: "Gelb", rot: "Rot", gruen: "Grün", blau: "Blau" };
  var TRUMP_EN = { kein: "No trump", gelb: "Yellow", rot: "Red", gruen: "Green", blau: "Blue" };

  var STR = {
    de: { navPlay: "Spielen", navCards: "Karten", rules: "Regeln", navMp: "Mehrgeräte", navHistory: "Verlauf",
      setupTitle: "Neue Partie", setupText: "Lege die Spieler an, wähle die Edition und starte. Die Runden und der Geber wechseln automatisch. Diese App ersetzt den Papierblock, das Spielen selbst läuft weiter mit echten Karten am Tisch.",
      playersLabel: "Spieler, 2 bis 6", editionLabel: "Edition", trumpLabel: "Trumpf diese Runde",
      predictTitle: "Vorhersagen und Stiche", standTitle: "Gesamtstand", historyTitle: "Verlauf der Runden",
      historyTitle2: "Gespeicherte Partien", cardsTitle: "Karten Galerie",
      cardsText: "Alle Karten als eigene Zeichnung, inspiriert von den echten Karten. Keine Fotos, keine kopierten Bilder. Farben und Werte sind klar lesbar, damit du am Tisch schnell nachsehen kannst.",
      rulesTitle: "Regelbuch", rulesText: "Eigene Zusammenfassung in eigenen Worten, kein kopierter Regeltext. Die offizielle Anleitung findest du bei AMIGO.",
      mpTitle: "Mehrgeräte Modus", mpText: "Einer startet eine Session als Host, die anderen joinen mit einem kurzen Code und geben ihre eigene Vorhersage und ihre eigenen Stiche auf ihrem eigenen Gerät ein. Alle sehen denselben Live Stand. Die Verbindung läuft direkt von Gerät zu Gerät, ohne Server und ohne Konto. Die öffentliche Peer Signalisierung hilft nur beim Finden der Geräte, sie speichert keine Namen und keine Punkte." },
    en: { navPlay: "Play", navCards: "Cards", rules: "Rules", navMp: "Multi device", navHistory: "History",
      setupTitle: "New game", setupText: "Add the players, choose the edition and start. Rounds and dealer change automatically. This app replaces the paper score sheet, the game itself is still played with real cards at the table.",
      playersLabel: "Players, 2 to 6", editionLabel: "Edition", trumpLabel: "Trump this round",
      predictTitle: "Predictions and tricks", standTitle: "Total score", historyTitle: "Round history",
      historyTitle2: "Saved games", cardsTitle: "Card gallery",
      cardsText: "All cards as own drawings, inspired by the real cards. No photos, no copied images. Colours and values are easy to read, so you can check quickly at the table.",
      rulesTitle: "Rule book", rulesText: "Own summary in own words, no copied rule text. The official instructions are available from AMIGO.",
      mpTitle: "Multi device mode", mpText: "One player starts a session as host, the others join with a short code and enter their own prediction and their own tricks on their own device. Everyone sees the same live state. The connection runs directly from device to device, with no server and no account. The public peer signalling only helps devices find each other, it stores no names and no points." }
  };

  function load(key, fallback) { try { var v = JSON.parse(localStorage.getItem(key)); return v === null || v === undefined ? fallback : v; } catch (e) { return fallback; } }
  function save(key, value) { try { localStorage.setItem(key, JSON.stringify(value)); } catch (e) {} }
  function esc(s) { return String(s === undefined || s === null ? "" : s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;"); }
  function $(id) { return document.getElementById(id); }
  function toast(msg) { var el = $("toast"); if (!el) return; el.textContent = msg; el.style.display = "block"; setTimeout(function () { el.style.display = "none"; }, 2200); }

  var lang = load(LS.lang, "de");
  var edition = load(LS.edition, "klassik");
  var setupPlayers = [{ name: "Spieler 1", color: 0 }, { name: "Spieler 2", color: 1 }, { name: "Spieler 3", color: 2 }];
  var game = load(LS.game, null);
  var saved = load(LS.saved, []);
  var cardFilter = "alle";

  function t(key) { return (STR[lang] && STR[lang][key]) || STR.de[key] || key; }
  function roundsFor(n) { var m = { 2: 30, 3: 20, 4: 15, 5: 12, 6: 10 }; return m[n] || 10; }
  function pointsFor(pred, tricks) {
    if (pred === null || pred === undefined || tricks === null || tricks === undefined) return null;
    if (pred === tricks) return 20 + 10 * tricks;
    return -10 * Math.abs(pred - tricks);
  }
  function effPred(entry) { return (entry.pred || 0) + (entry.wolke || 0); }
  function newGame(players, ed, plusMinus) {
    var total = roundsFor(players.length);
    var rounds = [];
    for (var r = 1; r <= total; r++) {
      rounds.push({ round: r, dealer: (r - 1) % players.length, trump: r === total ? "kein" : "kein", done: false,
        entries: players.map(function () { return { pred: null, tricks: null, wolke: 0, points: null }; }) });
    }
    return { id: "w" + Date.now().toString(36), date: new Date().toLocaleDateString("de-DE"), players: players, edition: ed, plusMinus: !!plusMinus, totalRounds: total, round: 1, phase: "play", rounds: rounds, correcting: null, finished: false, winner: [] };
  }
  function computeTotals(g) {
    var totals = g.players.map(function () { return 0; });
    g.rounds.forEach(function (rd) {
      if (!rd.done) return;
      rd.entries.forEach(function (e, i) {
        if (e.points !== null && e.points !== undefined) totals[i] += e.points;
      });
    });
    return totals;
  }
  function applyEntry(g, roundIdx, playerIdx, field, value) {
    var rd = g.rounds[roundIdx];
    if (!rd || !rd.entries[playerIdx]) return false;
    if (field === "pred" || field === "tricks") {
      var v = value === "" || value === null ? null : parseInt(value, 10);
      if (v !== null && (isNaN(v) || v < 0 || v > rd.round)) return false;
      rd.entries[playerIdx][field] = v;
    } else if (field === "wolke") {
      var w = parseInt(value, 10); if (isNaN(w) || w < -1 || w > 1) w = 0;
      rd.entries[playerIdx].wolke = w;
    } else if (field === "trump") {
      rd.trump = value;
    }
    return true;
  }
  function finishRound(g, roundIdx) {
    var rd = g.rounds[roundIdx];
    if (!rd) return { ok: false, reason: "no round" };
    for (var i = 0; i < rd.entries.length; i++) {
      if (rd.entries[i].pred === null || rd.entries[i].tricks === null) return { ok: false, reason: "missing" };
    }
    var sum = 0; rd.entries.forEach(function (e) { sum += e.tricks; });
    if (sum !== rd.round) return { ok: false, reason: "sum", sum: sum, need: rd.round };
    if (g.plusMinus) {
      var sumPred = 0; rd.entries.forEach(function (e) { sumPred += effPred(e); });
      if (sumPred === rd.round) return { ok: false, reason: "plusminus", sum: sumPred, need: rd.round };
    }
    rd.entries.forEach(function (e) {
      var p = effPred(e); if (p < 0) p = 0;
      e.points = pointsFor(p, e.tricks);
    });
    rd.done = true;
    if (roundIdx + 1 < g.rounds.length) { g.round = roundIdx + 2; }
    else {
      g.phase = "done"; g.finished = true;
      var totals = computeTotals(g); var best = Math.max.apply(null, totals);
      g.winner = g.players.filter(function (p, idx) { return totals[idx] === best; }).map(function (p) { return p.name; });
    }
    return { ok: true };
  }

  /* ---------- Rendering ---------- */
  function show(view) {
    document.querySelectorAll(".view").forEach(function (v) { v.classList.remove("active"); });
    var el = $("view_" + view); if (el) el.classList.add("active");
    document.querySelectorAll("#tabs .tabbtn").forEach(function (b) { b.classList.toggle("active", b.getAttribute("data-nav") === view); });
    if (view === "cards") renderGallery();
    if (view === "rules") renderRules();
    if (view === "history") renderSaved();
    if (view === "mp") renderMp();
  }
  function applyLang() {
    document.querySelectorAll("[data-i18n]").forEach(function (el) { el.textContent = t(el.getAttribute("data-i18n")); });
    $("btnLang").textContent = lang === "de" ? "English" : "Deutsch";
    $("btnEdition").textContent = edition === "klassik" ? (lang === "de" ? "30 Jahre Edition" : "30 years edition") : (lang === "de" ? "Klassik" : "Classic");
    document.documentElement.lang = lang;
  }
  function renderSetup() {
    var wrap = $("playerSetup"); if (!wrap) return;
    wrap.innerHTML = setupPlayers.map(function (p, i) {
      return '<div class="playerrow"><span class="dot" style="background:' + COLORS[p.color] + '"></span>' +
        '<input type="text" data-setup-player="' + i + '" value="' + esc(p.name) + '" placeholder="Name">' +
        '<select data-setup-color="' + i + '" style="max-width:130px">' +
        COLOR_NAMES[lang].map(function (n, ci) { return '<option value="' + ci + '"' + (p.color === ci ? " selected" : "") + '>' + n + '</option>'; }).join("") +
        '</select>' +
        (setupPlayers.length > 2 ? '<button class="btn ghost small" type="button" data-remove-setup="' + i + '">Entfernen</button>' : '') + '</div>';
    }).join("");
    wrap.querySelectorAll("[data-setup-player]").forEach(function (inp) { inp.addEventListener("input", function () { setupPlayers[Number(inp.getAttribute("data-setup-player"))].name = inp.value; }); });
    wrap.querySelectorAll("[data-setup-color]").forEach(function (sel) { sel.addEventListener("change", function () { setupPlayers[Number(sel.getAttribute("data-setup-color"))].color = Number(sel.value); renderSetup(); }); });
    wrap.querySelectorAll("[data-remove-setup]").forEach(function (b) { b.addEventListener("click", function () { setupPlayers.splice(Number(b.getAttribute("data-remove-setup")), 1); renderSetup(); }); });
    $("roundsInfo").textContent = lang === "de"
      ? setupPlayers.length + " Spieler, " + roundsFor(setupPlayers.length) + " Runden, Geber wechselt jede Runde."
      : setupPlayers.length + " players, " + roundsFor(setupPlayers.length) + " rounds, dealer changes every round.";
    document.querySelectorAll("#editionRow .btn").forEach(function (b) {
      b.classList.toggle("on", false);
      if (b.getAttribute("data-edition") === edition) { b.style.background = "#33507a"; b.style.color = "#fff"; b.style.fontWeight = "700"; }
      else { b.style.background = ""; b.style.color = ""; b.style.fontWeight = ""; }
    });
    $("btnResume").style.display = game && game.phase !== "done" ? "" : "none";
  }
  function myIndex() {
    if (!mp.role) return -1;
    if (mp.role === "host") return 0;
    return mp.myIndex;
  }
  function canEdit(playerIdx) {
    if (!mp.role) return true;
    if (mp.role === "host") return true;
    return playerIdx === mp.myIndex;
  }
  function standingsHtml(players, totals, rounds, lang) {
    var hist = '<table class="sheet"><tr><th>' + (lang === "de" ? "Runde" : "Round") + '</th>' + players.map(function (p) { return '<th>' + esc(p.name) + '</th>'; }).join("") + '</tr>';
    (rounds || []).forEach(function (r) {
      if (!r.done && r.entries === undefined) return;
      if (r.done === false) return;
      hist += '<tr><td>' + r.round + '</td>' + r.entries.map(function (e) { return '<td>' + (e.pred === null || e.pred === undefined ? "" : e.pred + " / " + e.tricks) + '<br><span class="' + (e.points >= 0 ? "pos" : "neg") + '">' + (e.points > 0 ? "+" : "") + e.points + '</span></td>'; }).join("") + '</tr>';
    });
    hist += '</table>';
    return '<table class="sheet"><tr><th>' + (lang === "de" ? "Spieler" : "Player") + '</th><th>' + (lang === "de" ? "Punkte" : "Points") + '</th></tr>' +
      players.map(function (p, i) { return '<tr><td><span class="dot" style="background:' + COLORS[p.color] + ';display:inline-block;vertical-align:middle;margin-right:6px"></span>' + esc(p.name) + '</td><td class="total">' + totals[i] + '</td></tr>'; }).join("") + '</table>' + hist;
  }
  window.WIZARD_STANDINGS = standingsHtml;
  function renderGame() {
    var gc = $("gameCard"); if (!gc) return;
    if (!game) { gc.classList.add("hidden"); $("setupCard").classList.remove("hidden"); return; }
    gc.classList.remove("hidden"); $("setupCard").classList.add("hidden");
    var totals = computeTotals(game);
    var rdIdx = game.correcting !== null && game.correcting !== undefined ? game.correcting : game.round - 1;
    var rd = game.rounds[rdIdx];
    $("gameTitle").textContent = (lang === "de" ? "Partie, Runde " : "Game, round ") + rd.round + " von " + game.totalRounds;
    $("gameEditionChip").textContent = game.edition === "jubilaeum" ? (lang === "de" ? "30 Jahre Edition" : "30 years edition") : "Klassik";
    $("roundInfo").textContent = (lang === "de" ? "Geber: " : "Dealer: ") + game.players[rd.dealer].name + "  •  " + (lang === "de" ? "Karten je Person: " : "Cards each: ") + rd.round;
    $("trumpSelect").value = rd.trump || "kein";
    $("dealerChip").textContent = (lang === "de" ? "Geber " : "Dealer ") + game.players[rd.dealer].name;
    $("cloudHint").hidden = game.edition !== "jubilaeum";
    var grid = $("entryGrid");
    grid.innerHTML = game.players.map(function (p, i) {
      var e = rd.entries[i];
      var dis = canEdit(i) ? "" : " disabled";
      var pts = (e.pred !== null && e.tricks !== null) ? pointsFor(Math.max(0, effPred(e)), e.tricks) : null;
      var wolkeSel = game.edition === "jubilaeum"
        ? '<div><label>Wolke</label><select data-wolke="' + i + '"' + dis + ' style="width:80px"><option value="-1"' + (e.wolke === -1 ? " selected" : "") + '>minus 1</option><option value="0"' + (e.wolke === 0 ? " selected" : "") + '>0</option><option value="1"' + (e.wolke === 1 ? " selected" : "") + '>plus 1</option></select></div>' : "";
      return '<div class="entry"><div class="name"><span class="dot" style="background:' + COLORS[p.color] + '"></span>' + esc(p.name) + '</div>' +
        '<div class="fields">' +
        '<div><label>' + (lang === "de" ? "Vorhersage" : "Prediction") + '</label><input type="number" min="0" max="' + rd.round + '" data-pred="' + i + '" value="' + (e.pred === null ? "" : e.pred) + '"' + dis + '></div>' +
        '<div><label>' + (lang === "de" ? "Stiche" : "Tricks") + '</label><input type="number" min="0" max="' + rd.round + '" data-tricks="' + i + '" value="' + (e.tricks === null ? "" : e.tricks) + '"' + dis + '></div>' +
        wolkeSel + '</div>' +
        '<div class="pts">' + (pts === null ? "&nbsp;" : (lang === "de" ? "Punkte diese Runde: " : "Points this round: ") + (pts > 0 ? "+" : "") + pts) + '</div></div>';
    }).join("");
    grid.querySelectorAll("[data-pred]").forEach(function (inp) { inp.addEventListener("change", function () { onEntryChange(Number(inp.getAttribute("data-pred")), "pred", inp.value); }); });
    grid.querySelectorAll("[data-tricks]").forEach(function (inp) { inp.addEventListener("change", function () { onEntryChange(Number(inp.getAttribute("data-tricks")), "tricks", inp.value); }); });
    grid.querySelectorAll("[data-wolke]").forEach(function (sel) { sel.addEventListener("change", function () { onEntryChange(Number(sel.getAttribute("data-wolke")), "wolke", sel.value); }); });
    var sumPred = 0, sumTricks = 0, filled = true;
    rd.entries.forEach(function (e) { if (e.pred !== null) sumPred += effPred(e); if (e.tricks !== null) sumTricks += e.tricks; else filled = false; if (e.pred === null) filled = false; });
    $("sumWarn").innerHTML = '<div class="' + (filled ? (sumTricks === rd.round ? "ok" : "warn") : "ok") + '">' + (filled
      ? (lang === "de" ? "Summe Vorhersagen: " + sumPred + ", Summe Stiche: " + sumTricks + " von " + rd.round + " Stichen." : "Sum of predictions: " + sumPred + ", sum of tricks: " + sumTricks + " of " + rd.round + " tricks.")
      : (lang === "de" ? "Trage Vorhersage und Stiche ein, die Summe der Stiche muss " + rd.round + " sein." : "Enter prediction and tricks, the sum of tricks must be " + rd.round + ".")) + '</div>';
    $("btnFinishRound").textContent = game.correcting !== null && game.correcting !== undefined
      ? (lang === "de" ? "Korrektur speichern" : "Save correction")
      : (lang === "de" ? "Runde abschließen" : "Finish round");
    $("btnFinishRound").disabled = !!game.finished && game.correcting === null;
    var wb = $("winnerBox");
    if (game.finished) {
      wb.innerHTML = '<div class="banner">' + (lang === "de" ? "Gewinner: " : "Winner: ") + esc(game.winner.join(", ")) + '  •  ' + Math.max.apply(null, totals) + ' ' + (lang === "de" ? "Punkte" : "points") + '</div>';
    } else wb.innerHTML = "";
    var doneRounds = game.rounds.filter(function (r) { return r.done; }).map(function (r) {
      return { round: r.round, done: true, entries: r.entries.map(function (e) { return { pred: effPred(e), tricks: e.tricks, points: e.points }; }) };
    });
    $("totalsBox").innerHTML = standingsHtml(game.players, totals, doneRounds, lang);
    $("historyTable").innerHTML = "";
    var cr = $("correctRound");
    cr.innerHTML = game.rounds.filter(function (r) { return r.done; }).map(function (r) { return '<option value="' + (r.round - 1) + '">' + (lang === "de" ? "Runde " : "Round ") + r.round + '</option>'; }).join("");
    $("correctBox").classList.toggle("hidden", game.rounds.filter(function (r) { return r.done; }).length === 0);
    persistGame();
    if (mp.role === "host") mpBroadcastState();
  }
  function onEntryChange(playerIdx, field, value) {
    if (!game) return;
    var rdIdx = game.correcting !== null && game.correcting !== undefined ? game.correcting : game.round - 1;
    if (mp.role === "joiner") { mpSendToHost({ type: "entry", round: rdIdx, player: playerIdx, field: field, value: value }); return; }
    applyEntry(game, rdIdx, playerIdx, field, value);
    renderGame();
  }
  function persistGame() { if (game) save(LS.game, game); }
  function renderGallery() {
    var all = window.WIZARD_CARDS || [];
    var special = window.WIZARD_SPECIAL || [];
    var filters = [["alle", lang === "de" ? "Alle" : "All"], ["gelb", "Gelb"], ["rot", "Rot"], ["gruen", "Grün"], ["blau", "Blau"], ["zauberer", lang === "de" ? "Zauberer" : "Wizard"], ["narr", lang === "de" ? "Narren" : "Jesters"], ["sonder", lang === "de" ? "Sonderkarten" : "Special cards"]];
    $("cardFilters").innerHTML = filters.map(function (f) { return '<button class="chip' + (cardFilter === f[0] ? " on" : "") + '" type="button" data-filter="' + f[0] + '">' + f[1] + '</button>'; }).join("");
    document.querySelectorAll("#cardFilters [data-filter]").forEach(function (b) { b.addEventListener("click", function () { cardFilter = b.getAttribute("data-filter"); renderGallery(); }); });
    var showSpecial = edition === "jubilaeum";
    var list = all.filter(function (c) {
      if (cardFilter === "alle") return true;
      if (cardFilter === "sonder") return false;
      if (cardFilter === "zauberer") return c.kind === "zauberer";
      if (cardFilter === "narr") return c.kind === "narr";
      return c.color === cardFilter;
    });
    var html = list.map(function (c) { return cardHtml(c); }).join("");
    if (cardFilter === "alle" || cardFilter === "sonder") {
      if (showSpecial) html += special.map(function (s) { return specialHtml(s); }).join("");
      else if (cardFilter === "sonder") html += '<p class="muted">Sonderkarten sind nur in der 30 Jahre Edition sichtbar. Schalte oben auf 30 Jahre Edition um.</p>';
    }
    $("gallery").innerHTML = html;
    document.querySelectorAll("#gallery [data-card]").forEach(function (b) { b.addEventListener("click", function () { var c = (window.WIZARD_CARDS || []).filter(function (x) { return x.id === b.getAttribute("data-card"); })[0]; if (c) openCardPopup(c, null); }); });
    document.querySelectorAll("#gallery [data-special]").forEach(function (b) { b.addEventListener("click", function () { var sp = (window.WIZARD_SPECIAL || []).filter(function (x) { return x.id === b.getAttribute("data-special"); })[0]; if (sp) openCardPopup(null, sp); }); });
    var count = list.length + ((cardFilter === "alle" || cardFilter === "sonder") && showSpecial ? special.length : 0);
    $("cardCount").textContent = lang === "de" ? count + " Karten in dieser Ansicht, insgesamt 60 Karten plus 9 Sonderkarten in der 30 Jahre Edition." : count + " cards in this view, 60 cards plus 9 special cards in the 30 years edition in total.";
    $("specialBox").innerHTML = showSpecial
      ? '<h3 style="margin-top:18px">' + (lang === "de" ? "Sonderkarten, 30 Jahre Edition" : "Special cards, 30 years edition") + '</h3><p class="muted">' + (lang === "de" ? "Alle 9 Sonderkarten mit Effekt in eigenen Worten. Die genaue Wirkung im Zweifel im offiziellen Heft der Box nachlesen." : "All 9 special cards with effect in own words. If in doubt, check the exact effect in the official booklet in the box.") + '</p>'
      : "";
  }
  function colorOf(c) { var m = {}; (window.WIZARD_COLORS || []).forEach(function (x) { m[x.id] = x; }); return m[c.color] || { css: "#888", dark: "#444", de: "", en: "" }; }
  function artFor(c) { try { return window.WIZARD_ART ? window.WIZARD_ART.cardArt(c, lang) : ""; } catch (e) { return ""; } }
  function artForSpecial(s) { try { return window.WIZARD_ART ? window.WIZARD_ART.specialArt(s, lang) : ""; } catch (e) { return ""; } }
  function roleName(c) { try { return window.WIZARD_ART ? window.WIZARD_ART.roleOf(c.value, lang) : ""; } catch (e) { return ""; } }
  function cardHtml(c) {
    var col = colorOf(c);
    if (c.kind === "zauberer") return '<button class="wcard wizard" type="button" data-card="' + esc(c.id) + '" style="border-top-color:' + col.css + '"><span class="num" style="color:' + col.css + '">Z</span><span class="art">' + artFor(c) + '</span><span><span class="cname">' + esc(lang === "de" ? c.de : c.en) + '</span><span class="stats">' + esc(lang === "de" ? c.folkDe : c.folkEn) + ' • ' + esc(colorOf(c).de || "") + '</span></span></button>';
    if (c.kind === "narr") return '<button class="wcard jester" type="button" data-card="' + esc(c.id) + '" style="border-top-color:' + col.css + '"><span class="num" style="color:' + col.css + '">N</span><span class="art">' + artFor(c) + '</span><span><span class="cname">' + esc(lang === "de" ? c.de : c.en) + '</span><span class="stats">' + esc(lang === "de" ? c.folkDe : c.folkEn) + ' • ' + esc(colorOf(c).de || "") + '</span></span></button>';
    return '<button class="wcard" type="button" data-card="' + esc(c.id) + '" style="border-top-color:' + col.css + '"><span class="num" style="color:' + col.css + '">' + c.value + '</span><span class="art">' + artFor(c) + '</span><span><span class="cname">' + esc(lang === "de" ? c.de : c.en) + ' • ' + esc(roleName(c)) + '</span><span class="stats">' + esc(lang === "de" ? c.folkDe : c.folkEn) + '</span></span></button>';
  }
  function specialHtml(s) {
    return '<button class="wcard special" type="button" data-special="' + esc(s.id) + '"><span class="num">' + (s.value ? s.value : "★") + '</span><span class="art">' + artForSpecial(s) + '</span><span><span class="cname">' + esc(lang === "de" ? s.de : s.en) + '</span><span class="stats">' + (lang === "de" ? "Sonderkarte" : "Special card") + (s.value ? " • Wert " + s.value : "") + '</span></span></button>';
  }
  function openCardPopup(card, special) {
    var modal = $("cardModal"); var box = $("cardModalBox"); if (!modal || !box) return;
    var title, art, stats, effect, insp, trump;
    if (special) {
      title = lang === "de" ? special.de : special.en;
      art = artForSpecial(special);
      stats = (lang === "de" ? "Sonderkarte" : "Special card") + (special.value ? " • Wert " + special.value : " • kein Zahlenwert");
      effect = lang === "de" ? special.effectDe : special.effectEn;
      insp = lang === "de" ? (special.inspDe || "") : (special.inspEn || "");
      trump = lang === "de" ? "Trumpf Aufdeckung: siehe Regelbuch, Abschnitt Interaktionen und Sonderfälle." : "Trump reveal: see the rule book, section Interactions and special cases.";
      if (special.id === "vampir" || special.id === "werwolf") trump = lang === "de" ? "Sonderfall: Werwolf als Trumpfkarte und Vampir wird gespielt. Neue Karte wird sofort aufgedeckt, sie bestimmt den Trumpf, der Vampir kopiert sie. Details stehen im Regelbuch unter Interaktionen und Sonderfälle." : "Special case: Werewolf as trump card and Vampire is played. A new card is revealed at once, it sets trump, the Vampire copies it. Details are in the rule book under Interactions and special cases.";
    } else {
      title = lang === "de" ? card.de : card.en;
      art = artFor(card);
      if (card.kind === "zauberer") { stats = (lang === "de" ? card.folkDe : card.folkEn) + " • " + (lang === "de" ? "Gewinnt jeden Stich" : "Wins every trick"); effect = lang === "de" ? "Zauberer gewinnen jeden Stich, außer der Drache liegt auch im Stich. Sie dürfen immer gespielt werden, auch wenn du bedienen könntest." : "Wizards win every trick, unless the Dragon is also in the trick. They may always be played, even if you could follow suit."; }
      else if (card.kind === "narr") { stats = (lang === "de" ? card.folkDe : card.folkEn) + " • " + (lang === "de" ? "Verliert jeden Stich" : "Loses every trick"); effect = lang === "de" ? "Narren verlieren jeden Stich, nur wenn ausschließlich Narren im Stich liegen, gewinnt der erste Narr. Sie dürfen immer gespielt werden." : "Jesters lose every trick, only if the trick holds Jesters alone does the first Jester win. They may always be played."; }
      else { stats = (lang === "de" ? card.folkDe : card.folkEn) + " • " + roleName(card) + " • Wert " + card.value; effect = lang === "de" ? "Zahlenkarte, Wert " + card.value + ". Höhere Zahlen schlagen niedrigere Zahlen derselben Farbe, Trumpf schlägt alle anderen Farben." : "Number card, value " + card.value + ". Higher numbers beat lower numbers of the same colour, trump beats all other colours."; }
      insp = lang === "de" ? (card.inspDe || "") : (card.inspEn || "");
      trump = lang === "de" ? "Trumpf Aufdeckung: Zahlenkarte bestimmt die Farbe, Zauberer bestimmt den Trumpf, Narr bedeutet kein Trumpf." : "Trump reveal: a number card sets the colour, a Wizard chooses trump, a Jester means no trump.";
    }
    box.innerHTML = '<div class="card-popup-art">' + art + '</div><h3 style="margin-top:0">' + esc(title) + '</h3>' +
      '<p class="card-popup-stats">' + esc(stats) + '</p>' +
      '<p>' + esc(effect) + '</p>' +
      (insp ? '<p class="small">' + esc(insp) + '</p>' : '') +
      '<p class="small">' + esc(trump) + '</p>' +
      '<div class="row"><button class="btn" type="button" id="btnCardClose">Schließen</button></div>';
    modal.classList.add("open"); modal.style.display = "flex";
    var close = $("btnCardClose"); if (close) close.addEventListener("click", closeCardPopup);
  }
  function closeCardPopup() { var m = $("cardModal"); if (m) { m.classList.remove("open"); m.style.display = "none"; } }
  window.WIZARD_POPUP = { open: openCardPopup, close: closeCardPopup };
  function renderRules() {
    var data = window.WIZARD_RULES || {};
    var secs = data[lang] || data.de || [];
    $("rulesBody").innerHTML = secs.map(function (s) {
      var html = '<div class="rulesec' + (s.highlight ? ' highlight' : '') + '"><h3>' + esc(s.title) + '</h3>';
      if (s.tableHead && s.tableRows) {
        html += '<table class="sheet"><tr>' + s.tableHead.map(function (h) { return '<th>' + esc(h) + '</th>'; }).join("") + '</tr>' +
          s.tableRows.map(function (r) { return '<tr>' + r.map(function (c) { return '<td>' + esc(c) + '</td>'; }).join("") + '</tr>'; }).join("") + '</table>';
      }
      html += s.body.map(function (p) { return '<p>' + esc(p) + '</p>'; }).join("") + '</div>';
      return html;
    }).join("");
    $("rulesSource").textContent = lang === "de" ? data.sourceDe : data.sourceEn;
  }
  function renderSaved() {
    var list = saved || [];
    $("savedList").innerHTML = list.length === 0
      ? '<p class="muted">' + (lang === "de" ? "Noch keine beendete Partie gespeichert." : "No finished game saved yet.") + '</p>'
      : list.map(function (g, i) {
          var totals = computeTotals(g);
          return '<div class="entry"><div class="name">' + esc(g.date || "") + ' • ' + esc(g.players.map(function (p) { return p.name; }).join(", ")) + '</div><div class="small">' + (lang === "de" ? "Gewinner: " : "Winner: ") + esc((g.winner || []).join(", ")) + ' • ' + totals.join(" : ") + '</div><div class="row" style="margin-top:8px"><button class="btn ghost small" type="button" data-load-saved="' + i + '">Laden</button><button class="btn ghost small" type="button" data-del-saved="' + i + '">Löschen</button></div></div>';
        }).join("");
    document.querySelectorAll("[data-load-saved]").forEach(function (b) { b.addEventListener("click", function () { game = JSON.parse(JSON.stringify(saved[Number(b.getAttribute("data-load-saved"))])); persistGame(); renderGame(); show("play"); }); });
    document.querySelectorAll("[data-del-saved]").forEach(function (b) { b.addEventListener("click", function () { saved.splice(Number(b.getAttribute("data-del-saved")), 1); save(LS.saved, saved); renderSaved(); }); });
  }
  function exportText(g) {
    var totals = computeTotals(g);
    var lines = [];
    lines.push("Wizard, " + (g.date || ""));
    lines.push((lang === "de" ? "Edition: " : "Edition: ") + (g.edition === "jubilaeum" ? "30 Jahre Edition" : "Klassik"));
    lines.push((lang === "de" ? "Spieler: " : "Players: ") + g.players.map(function (p) { return p.name; }).join(", "));
    lines.push("");
    g.rounds.forEach(function (r) {
      if (!r.done) return;
      lines.push((lang === "de" ? "Runde " : "Round ") + r.round + ", Trumpf: " + (TRUMP_DE[r.trump] || r.trump));
      r.entries.forEach(function (e, i) { lines.push("  " + g.players[i].name + ": " + effPred(e) + " / " + e.tricks + " = " + (e.points > 0 ? "+" : "") + e.points); });
    });
    lines.push("");
    lines.push((lang === "de" ? "Gesamtstand: " : "Total: ") + g.players.map(function (p, i) { return p.name + " " + totals[i]; }).join(", "));
    if (g.winner && g.winner.length) lines.push((lang === "de" ? "Gewinner: " : "Winner: ") + g.winner.join(", "));
    return lines.join("\n");
  }
  function download(name, text, type) {
    var blob = new Blob([text], { type: type || "text/plain;charset=utf-8" });
    var a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = name; document.body.appendChild(a); a.click();
    setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 500);
  }

  /* ---------- Multiplayer, Peer Verbindung, ohne eigenen Server ---------- */
  var mp = { peer: null, conns: {}, code: "", role: null, myIndex: -1, myName: "", hostOnline: true, lobby: [] };
  function mpPeerId(code) { return "wizard-" + String(code).toLowerCase(); }
  function mpSetStatus(msg, ok) {
    var el = $("mpStatus"); if (!el) return;
    el.innerHTML = msg ? '<div class="' + (ok ? "ok" : "warn") + '">' + esc(msg) + '</div>' : "";
  }
  function mpGenCode() {
    var chars = "ABCDEFGHJKMNPQRSTVWXYZ23456789", out = "";
    for (var i = 0; i < 5; i++) out += chars.charAt(Math.floor(Math.random() * chars.length));
    return out;
  }
  function mpStatePayload() {
    if (!game) return null;
    return { type: "state", game: game, hostOnline: true };
  }
  function mpBroadcast(msg) {
    Object.keys(mp.conns).forEach(function (k) { try { mp.conns[k].send(msg); } catch (e) {} });
  }
  function mpBroadcastState() { var p = mpStatePayload(); if (p) mpBroadcast(p); }
  function mpSendToHost(msg) { if (mp.hostConn) { try { mp.hostConn.send(msg); } catch (e) {} } }
  function mpApplyEntry(msg) {
    if (!game) return;
    applyEntry(game, msg.round, msg.player, msg.field, msg.value);
    persistGame(); renderGame(); mpBroadcastState();
  }
  function mpHandleHost(msg, conn) {
    if (msg.type === "join") {
      var idx = mp.lobby.length;
      mp.lobby.push({ name: msg.name, color: msg.color || 0, peerId: conn.peer });
      try { conn.send({ type: "lobby", players: mp.lobby, code: mp.code }); } catch (e) {}
      mpBroadcast({ type: "lobby", players: mp.lobby, code: mp.code });
      renderMp();
    } else if (msg.type === "entry") {
      mpApplyEntry(msg);
    } else if (msg.type === "requestState") {
      var p = mpStatePayload(); if (p) { try { conn.send(p); } catch (e) {} }
    }
  }
  function mpHandleJoiner(msg) {
    if (msg.type === "state" && msg.game) {
      game = msg.game; persistGame(); renderGame(); renderMp();
    } else if (msg.type === "lobby") {
      mp.lobby = msg.players || []; renderMp();
    } else if (msg.type === "paused") {
      mp.hostOnline = false; renderMp();
    } else if (msg.type === "finished") {
      if (msg.game) { game = msg.game; persistGame(); renderGame(); }
      renderMp();
    }
  }
  function mpCreate() {
    if (typeof Peer === "undefined") { mpSetStatus(lang === "de" ? "Peer Verbindung ist in dieser Ansicht nicht geladen. Bitte die Seite über einen Server öffnen, nicht als einzelne Datei." : "Peer connection is not loaded in this view. Please open the page via a server, not as a single file."); return; }
    var name = ($("mpName").value || "").trim() || "Host";
    mp.code = mpGenCode(); mp.role = "host"; mp.myName = name; mp.myIndex = 0;
    mp.lobby = [{ name: name, color: 0, peerId: "host" }];
    try { mp.peer = new Peer(mpPeerId(mp.code)); } catch (e) { mpSetStatus("Peer konnte nicht gestartet werden. Bitte Internet prüfen und neu laden."); return; }
    mp.peer.on("open", function () {
      var link = location.origin && location.origin.indexOf("http") === 0 ? location.origin + location.pathname + "?join=" + mp.code : "https://itachisenpaisama.github.io/Wizard/?join=" + mp.code;
      mpSetStatus((lang === "de" ? "Session Code: " : "Session code: ") + mp.code + "  •  Link: " + link, true);
      renderMp();
    });
    mp.peer.on("connection", function (conn) {
      mp.conns[conn.peer] = conn;
      conn.on("data", function (msg) { mpHandleHost(msg, conn); });
      conn.on("close", function () { delete mp.conns[conn.peer]; mp.lobby = mp.lobby.filter(function (p) { return p.peerId !== conn.peer; }); mpBroadcast({ type: "lobby", players: mp.lobby, code: mp.code }); renderMp(); });
      conn.on("open", function () { try { conn.send({ type: "lobby", players: mp.lobby, code: mp.code }); } catch (e) {} });
    });
    mp.peer.on("error", function (err) { mpSetStatus("Peer Fehler: " + (err && err.type ? err.type : "Verbindung fehlgeschlagen") + ". Bitte neuen Code erstellen."); });
    renderMp();
  }
  function mpJoin() {
    if (typeof Peer === "undefined") { mpSetStatus(lang === "de" ? "Peer Verbindung ist in dieser Ansicht nicht geladen. Bitte die Seite über einen Server öffnen, nicht als einzelne Datei." : "Peer connection is not loaded in this view. Please open the page via a server, not as a single file."); return; }
    var code = ($("mpCode").value || "").trim().toUpperCase();
    var name = ($("mpName").value || "").trim() || "Spieler";
    if (!code) { mpSetStatus(lang === "de" ? "Bitte zuerst den Session Code eingeben." : "Please enter the session code first."); return; }
    mp.code = code; mp.role = "joiner"; mp.myName = name;
    try { mp.peer = new Peer("wizard-join-" + Date.now().toString(36) + Math.floor(Math.random() * 999).toString(36)); } catch (e) { mpSetStatus("Peer konnte nicht gestartet werden."); return; }
    mp.peer.on("open", function () {
      var conn = mp.peer.connect(mpPeerId(code), { reliable: true });
      mp.hostConn = conn;
      var okTimer = setTimeout(function () { if (!mp.joined) mpSetStatus(lang === "de" ? "Kein Host mit diesem Code gefunden. Bitte Code prüfen und fragen, ob die Session noch offen ist." : "No host found with this code. Please check the code and ask whether the session is still open."); }, 6000);
      conn.on("open", function () {
        try { conn.send({ type: "join", name: name, color: 1 }); conn.send({ type: "requestState" }); } catch (e) {}
      });
      conn.on("data", function (msg) {
        if (msg.type === "lobby") {
          mp.joined = true; clearTimeout(okTimer);
          mp.lobby = msg.players || [];
          var me = mp.lobby.filter(function (p) { return p.name === name; });
          mp.myIndex = me.length ? mp.lobby.indexOf(me[0]) : -1;
          mpSetStatus((lang === "de" ? "Verbunden mit Session " : "Connected to session ") + code, true);
        }
        mpHandleJoiner(msg);
      });
      conn.on("close", function () { mp.hostOnline = false; mpSetStatus(lang === "de" ? "Host ist offline, Session pausiert. Bitte warten, bis der Host zurück ist, oder neu beitreten." : "Host is offline, session paused. Please wait for the host to return, or rejoin."); renderMp(); });
    });
    mp.peer.on("error", function (err) {
      if (err && err.type === "peer-unavailable") mpSetStatus(lang === "de" ? "Kein Host mit diesem Code gefunden. Bitte Code prüfen und fragen, ob die Session noch offen ist." : "No host found with this code. Please check the code and ask whether the session is still open.");
      else mpSetStatus("Peer Fehler: " + (err && err.type ? err.type : "Verbindung fehlgeschlagen"));
    });
    renderMp();
  }
  function mpLeave() {
    try { if (mp.peer) mp.peer.destroy(); } catch (e) {}
    mp.peer = null; mp.conns = {}; mp.role = null; mp.code = ""; mp.myIndex = -1; mp.lobby = []; mp.hostOnline = true; mp.joined = false;
    mpSetStatus(""); renderMp(); renderGame();
  }
  function renderMp() {
    var lobby = $("mpLobby"); if (!lobby) return;
    var html = "";
    if (mp.role) {
      html += '<p class="small">' + (lang === "de" ? "Rolle: " : "Role: ") + (mp.role === "host" ? (lang === "de" ? "Host" : "Host") : (lang === "de" ? "Mitspieler" : "Player")) + ' • Code: ' + esc(mp.code) + '</p>';
      if (!mp.hostOnline) html += '<div class="warn">' + (lang === "de" ? "Host ist offline, Session pausiert." : "Host is offline, session paused.") + '</div>';
      html += '<h3>' + (lang === "de" ? "Spieler in der Session" : "Players in the session") + '</h3>' +
        (mp.lobby.length ? mp.lobby.map(function (p) { return '<span class="chip">' + esc(p.name) + '</span>'; }).join("") : '<p class="muted">' + (lang === "de" ? "Noch niemand beigetreten." : "Nobody joined yet.") + '</p>');
      if (mp.role === "host" && mp.lobby.length >= 2) {
        html += '<div class="row" style="margin-top:10px"><button class="btn" type="button" id="btnMpStartGame">Partie mit diesen Spielern starten</button></div>';
        var b = null;
        setTimeout(function () { b = $("btnMpStartGame"); if (b) b.addEventListener("click", mpStartGameFromLobby); }, 0);
      }
    }
    lobby.innerHTML = html;
    var st = $("mpState");
    if (st) st.innerHTML = game ? '<p class="small">' + (lang === "de" ? "Aktuelle Partie: Runde " : "Current game: round ") + game.round + " von " + game.totalRounds + ', ' + game.players.map(function (p) { return esc(p.name); }).join(", ") + '</p>' : "";
  }
  function mpStartGameFromLobby() {
    var players = mp.lobby.map(function (p, i) { return { name: p.name, color: p.color || (i % COLORS.length) }; });
    if (players.length < 2) { toast(lang === "de" ? "Mindestens 2 Spieler nötig." : "At least 2 players needed."); return; }
    var pm2 = $("pmScore"); game = newGame(players, edition, pm2 ? pm2.checked : false);
    persistGame(); renderGame(); mpBroadcastState(); show("play");
    toast(lang === "de" ? "Partie gestartet." : "Game started.");
  }

  /* ---------- Events ---------- */
  function bind() {
    var cm = $("cardModal");
    if (cm) cm.addEventListener("click", function (e) { if (e.target === cm) closeCardPopup(); });
    document.addEventListener("keydown", function (e) { if (e.key === "Escape") closeCardPopup(); });
    document.querySelectorAll("#tabs .tabbtn").forEach(function (b) { b.addEventListener("click", function () { show(b.getAttribute("data-nav")); }); });
    $("btnLang").addEventListener("click", function () { lang = lang === "de" ? "en" : "de"; save(LS.lang, lang); applyLang(); renderSetup(); renderGame(); renderGallery(); renderRules(); renderSaved(); renderMp(); });
    $("btnEdition").addEventListener("click", function () { edition = edition === "klassik" ? "jubilaeum" : "klassik"; save(LS.edition, edition); applyLang(); renderSetup(); renderGallery(); renderGame(); });
    document.querySelectorAll("#editionRow .btn").forEach(function (b) { b.addEventListener("click", function () { edition = b.getAttribute("data-edition"); save(LS.edition, edition); applyLang(); renderSetup(); renderGallery(); renderGame(); }); });
    $("btnAddPlayer").addEventListener("click", function () { if (setupPlayers.length < 6) { setupPlayers.push({ name: "Spieler " + (setupPlayers.length + 1), color: setupPlayers.length % COLORS.length }); renderSetup(); } });
    $("btnDemo").addEventListener("click", function () { setupPlayers = [{ name: "Spieler 1", color: 0 }, { name: "Spieler 2", color: 1 }, { name: "Spieler 3", color: 2 }, { name: "Spieler 4", color: 3 }]; renderSetup(); toast(lang === "de" ? "Beispiel mit 4 Spielern geladen." : "Example with 4 players loaded."); });
    $("btnStart").addEventListener("click", function () {
      var players = setupPlayers.map(function (p) { return { name: (p.name || "").trim() || "Spieler", color: p.color }; });
      if (players.length < 2) { toast(lang === "de" ? "Mindestens 2 Spieler nötig." : "At least 2 players needed."); return; }
      var pm = $("pmScore"); game = newGame(players, edition, pm ? pm.checked : false); persistGame(); renderGame(); show("play");
    });
    $("btnResume").addEventListener("click", function () { renderGame(); show("play"); });
    $("btnNewGame").addEventListener("click", function () { game = null; try { localStorage.removeItem(LS.game); } catch (e) {} renderSetup(); renderGame(); show("play"); });
    $("trumpSelect").addEventListener("change", function () {
      if (!game) return;
      var rdIdx = game.correcting !== null && game.correcting !== undefined ? game.correcting : game.round - 1;
      if (mp.role === "joiner") { mpSendToHost({ type: "entry", round: rdIdx, player: 0, field: "trump", value: $("trumpSelect").value }); return; }
      applyEntry(game, rdIdx, 0, "trump", $("trumpSelect").value);
      game.rounds[rdIdx].trump = $("trumpSelect").value;
      persistGame(); if (mp.role === "host") mpBroadcastState();
    });
    $("btnFinishRound").addEventListener("click", function () {
      if (!game) return;
      if (mp.role === "joiner") { toast(lang === "de" ? "Nur der Host schließt die Runde ab." : "Only the host finishes the round."); return; }
      var rdIdx = game.correcting !== null && game.correcting !== undefined ? game.correcting : game.round - 1;
      var res = finishRound(game, rdIdx);
      if (!res.ok) {
        if (res.reason === "missing") toast(lang === "de" ? "Bitte erst alle Vorhersagen und Stiche eintragen." : "Please enter all predictions and tricks first.");
        else if (res.reason === "sum") toast((lang === "de" ? "Summe der Stiche muss " : "Sum of tricks must be ") + res.need + (lang === "de" ? " sein, aktuell " : ", now ") + res.sum + ".");
        else if (res.reason === "plusminus") toast(lang === "de" ? "Plus minus Eins: die Summe der Ansagen darf nicht " + res.need + " sein, aktuell " + res.sum + "." : "Plus minus One: the sum of predictions must not be " + res.need + ", now " + res.sum + ".");
        return;
      }
      if (game.correcting !== null && game.correcting !== undefined) {
        game.correcting = null;
        var totals = computeTotals(game);
        game.rounds.forEach(function (r, i) { if (!r.done && i === game.round - 1) return; });
        persistGame(); renderGame();
        toast(lang === "de" ? "Korrektur gespeichert." : "Correction saved.");
        return;
      }
      if (game.finished) {
        saved.unshift(JSON.parse(JSON.stringify(game))); save(LS.saved, saved);
        mpBroadcast({ type: "finished", game: game });
        toast(lang === "de" ? "Partie beendet. Gewinner: " + game.winner.join(", ") : "Game finished. Winner: " + game.winner.join(", "));
      }
      persistGame(); renderGame();
    });
    $("btnCorrect").addEventListener("click", function () { $("correctBox").classList.toggle("hidden"); });
    $("btnLoadCorrect").addEventListener("click", function () {
      if (!game) return;
      game.correcting = parseInt($("correctRound").value, 10);
      renderGame();
    });
    $("btnExportText").addEventListener("click", function () { if (game) download("wizard-block.txt", exportText(game)); });
    $("btnExportJson").addEventListener("click", function () { if (game) download("wizard-partie.json", JSON.stringify(game, null, 2), "application/json"); });
    $("btnEndGame").addEventListener("click", function () {
      if (!game) return;
      game.finished = true; game.phase = "done";
      var totals = computeTotals(game); var best = Math.max.apply(null, totals);
      game.winner = game.players.filter(function (p, i) { return totals[i] === best; }).map(function (p) { return p.name; });
      saved.unshift(JSON.parse(JSON.stringify(game))); save(LS.saved, saved);
      persistGame(); renderGame(); toast(lang === "de" ? "Partie gespeichert." : "Game saved.");
    });
    $("btnClearHistory").addEventListener("click", function () { saved = []; save(LS.saved, saved); renderSaved(); });
    $("btnMpCreate").addEventListener("click", mpCreate);
    $("btnMpJoin").addEventListener("click", mpJoin);
    $("btnMpLeave").addEventListener("click", mpLeave);
    var q = null;
    try { q = new URLSearchParams(location.search).get("join"); } catch (e) {}
    if (q) { $("mpCode").value = String(q).toUpperCase(); show("mp"); }
  }

  window.WIZARD = { pointsFor: pointsFor, roundsFor: roundsFor, newGame: newGame, computeTotals: computeTotals, applyEntry: applyEntry, finishRound: finishRound, effPred: effPred, standingsHtml: standingsHtml };
  bind();
  applyLang();
  renderSetup();
  renderGame();
  renderGallery();
  renderRules();
  renderSaved();
  renderMp();
})();
