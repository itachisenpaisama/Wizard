/* Wizard v2, Phase 2, digitales Spielen. Engine plus UI, sauber getrennt vom Scorekeeper.
   Alles lokal, keine Cloud, keine Accounts. Peer Modus wie beim Scorekeeper, Host ist Autoritaet. */
(function () {
  "use strict";

  /* ---------- Hilfen ---------- */
  function mulberry32(seed) {
    var a = seed >>> 0;
    return function () {
      a |= 0; a = (a + 0x6D2B79F5) | 0;
      var t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  function esc(s) { return String(s === undefined || s === null ? "" : s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;"); }
  function $(id) { return document.getElementById(id); }
  function clone(o) { return JSON.parse(JSON.stringify(o)); }
  function roundsFor(n) { var m = { 2: 30, 3: 20, 4: 15, 5: 12, 6: 10 }; return m[n] || 10; }
  function pointsFor(pred, tricks) { return pred === tricks ? 20 + 10 * tricks : -10 * Math.abs(pred - tricks); }

  var CHOOSE_TRUMP = { gestaltenwandler: 1, drache: 1, jongleur: 1, wolke: 1, vampir: 1, werwolf: 1, zauberer: 1 };
  var NO_TRUMP = { narr: 1, fee: 1, bombe: 1, hexe: 1 };

  /* ---------- Deck ---------- */
  function buildDeck(edition) {
    var deck = [];
    (window.WIZARD_CARDS || []).forEach(function (c) {
      deck.push({ uid: c.id, id: c.id, kind: c.kind, color: c.color, value: c.value, de: c.de, en: c.en, folkDe: c.folkDe, folkEn: c.folkEn, specialId: null });
    });
    if (edition === "jubilaeum") {
      (window.WIZARD_SPECIAL || []).forEach(function (s) {
        deck.push({ uid: s.id, id: s.id, kind: "sonder", color: null, value: s.value || null, de: s.de, en: s.en, folkDe: "", folkEn: "", specialId: s.id });
      });
    }
    return deck;
  }
  function cardName(c, lang) { return lang === "de" ? c.de : c.en; }

  /* ---------- Stich Logik, rein, testbar ---------- */
  function playColor(play) {
    var c = play.card;
    if (c.kind === "zahl") return c.color;
    if (c.specialId === "jongleur" || c.specialId === "wolke") return play.color || null;
    if (c.specialId === "vampir" && play.copy) {
      if (play.copy.kind === "zahl") return play.copy.color;
      if (play.copy.specialId === "jongleur" || play.copy.specialId === "wolke") return play.color || null;
      return null;
    }
    return null;
  }
  function ledColorOf(trick) {
    for (var i = 0; i < trick.length; i++) { var col = playColor(trick[i]); if (col) return col; }
    return null;
  }
  function playRank(play, trump, led, hasDragon) {
    var c = play.card;
    if (c.specialId === "bombe") return -90;
    if (c.specialId === "fee") return hasDragon ? 101 : -2;
    if (c.specialId === "hexe") return -3;
    if (c.specialId === "drache") return 100;
    if (c.kind === "zauberer") return 90;
    if (c.specialId === "gestaltenwandler") return play.as === "zauberer" ? 90 : -1;
    if (c.kind === "narr") return -1;
    if (c.specialId === "vampir" && play.copy) {
      var cp = play.copy;
      if (cp.specialId === "drache") return 100;
      if (cp.specialId === "fee") return hasDragon ? 101 : -2;
      if (cp.specialId === "hexe") return -3;
      if (cp.specialId === "bombe") return -90;
      if (cp.kind === "zauberer") return 90;
      if (cp.kind === "narr") return -1;
      if (cp.kind === "zahl") {
        if (cp.color === trump) return 50 + cp.value;
        if (cp.color === led) return 20 + cp.value;
        return -10 + cp.value;
      }
      if (cp.specialId === "jongleur") { var vj = 7.5; if (play.color === trump) return 50 + vj; if (play.color === led) return 20 + vj; return -10 + vj; }
      if (cp.specialId === "wolke") { var vw = 9.75; if (play.color === trump) return 50 + vw; if (play.color === led) return 20 + vw; return -10 + vw; }
      return 0;
    }
    if (c.kind === "zahl") {
      if (c.color === trump) return 50 + c.value;
      if (c.color === led) return 20 + c.value;
      return -10 + c.value;
    }
    if (c.specialId === "jongleur") { if (play.color === trump) return 57.5; if (play.color === led) return 27.5; return -2.5; }
    if (c.specialId === "wolke") { if (play.color === trump) return 59.75; if (play.color === led) return 29.75; return -0.25; }
    return 0;
  }
  function computeTrickWinner(trick, trump) {
    if (!trick || !trick.length) return { winner: null, wouldBe: null, bomb: false };
    var hasBomb = trick.some(function (p) { return p.card.specialId === "bombe"; });
    var hasDragon = trick.some(function (p) { return p.card.specialId === "drache" || (p.card.specialId === "vampir" && p.copy && p.copy.specialId === "drache"); });
    var led = ledColorOf(trick);
    var best = null, bestRank = -Infinity;
    trick.forEach(function (p) {
      var r = playRank(p, trump, led, hasDragon);
      if (r > bestRank) { bestRank = r; best = p; }
    });
    var winner = hasBomb ? null : (best ? best.playerIdx : null);
    return { winner: winner, wouldBe: best ? best.playerIdx : null, bomb: hasBomb, led: led };
  }
  function vampireCanFollow(play, led) {
    if (!play || !play.copy) return false;
    var cp = play.copy;
    if (cp.kind === "zahl") return cp.color === led;
    if (cp.specialId === "jongleur" || cp.specialId === "wolke") return true;
    return false;
  }
  function legalPlays(hand, trick, trump, trumpCard) {
    var led = ledColorOf(trick);
    if (!led) return hand.map(function (c) { return { card: c, legal: true, reason: "" }; });
    var hasFollower = hand.some(function (c) {
      if (c.kind === "zahl" && c.color === led) return true;
      if (c.specialId === "jongleur" || c.specialId === "wolke") return true;
      if (c.specialId === "vampir" && trumpCard) {
        if (trumpCard.kind === "zahl" && trumpCard.color === led) return true;
        if (trumpCard.specialId === "jongleur" || trumpCard.specialId === "wolke") return true;
      }
      return false;
    });
    return hand.map(function (c) {
      if (c.kind === "zahl" && c.color !== led && hasFollower) return { card: c, legal: false, reason: "follow" };
      return { card: c, legal: true, reason: "" };
    });
  }

  /* ---------- Engine ---------- */
  function createEngine(opts) {
    opts = opts || {};
    var rng = opts.seed !== undefined && opts.seed !== null ? mulberry32(opts.seed) : Math.random;
    var players = (opts.players || []).map(function (p, i) { return { name: p.name || ("Spieler " + (i + 1)), color: p.color || 0 }; });
    var n = players.length;
    var edition = opts.edition || "klassik";
    var plusMinus = !!opts.plusMinus;
    var totalRounds = roundsFor(n);
    var st = {
      players: players, edition: edition, plusMinus: plusMinus, totalRounds: totalRounds,
      round: 1, dealer: 0, phase: "setup", trump: null, trumpCard: null, deckRemaining: [],
      hands: players.map(function () { return []; }), bids: players.map(function () { return null; }),
      bidAdj: players.map(function () { return 0; }), tricks: players.map(function () { return 0; }),
      totals: players.map(function () { return 0; }), trick: [], trickLeader: 0, turn: 0, bidTurn: 0,
      trickNo: 0, log: [], history: [], winner: [], chooser: null, werewolfPlayer: null,
      pendingPass: null, pendingCloud: null, pendingWitch: null, pendingVampire: null, effectQueue: []
    };
    function log(msg) { st.log.push(msg); if (st.log.length > 80) st.log.shift(); }
    function shuffle(a) { for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(rng() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; } return a; }

    function trumpNeedsChoice(card) {
      if (!card) return false;
      if (card.kind === "zauberer") return true;
      if (card.kind === "sonder" && CHOOSE_TRUMP[card.specialId]) return true;
      return false;
    }
    function trumpFromCard(card) {
      if (!card) return null;
      if (card.kind === "zahl") return card.color;
      return null;
    }
    function afterTrumpSet() {
      var holder = -1;
      if (st.trumpCard && st.trumpCard.specialId !== "werwolf") {
        st.hands.forEach(function (h, i) { if (h.some(function (c) { return c.specialId === "werwolf"; })) holder = i; });
      }
      if (holder >= 0) {
        st.phase = "werewolf"; st.werewolfPlayer = holder;
        log("Werwolf auf der Hand bei " + st.players[holder].name + ", Tausch vor den Vorhersagen.");
      } else {
        st.phase = "bid"; st.bidTurn = (st.dealer + 1) % n;
        log("Vorhersagen, zuerst " + st.players[st.bidTurn].name + ".");
      }
    }
    function dealRound() {
      var deck = shuffle(buildDeck(edition));
      st.hands = players.map(function () { return []; });
      for (var k = 0; k < st.round; k++) {
        for (var i = 0; i < n; i++) st.hands[i].push(deck.shift());
      }
      st.deckRemaining = deck;
      st.bids = players.map(function () { return null; });
      st.bidAdj = players.map(function () { return 0; });
      st.tricks = players.map(function () { return 0; });
      st.trick = []; st.trickNo = 0; st.pendingPass = null; st.pendingCloud = null; st.pendingWitch = null; st.pendingVampire = null; st.effectQueue = [];
      if (st.round === totalRounds && edition === "klassik") {
        st.trumpCard = null; st.trump = null; st.phase = "bid"; st.bidTurn = (st.dealer + 1) % n;
        log("Letzte Runde, kein Trumpf.");
        return;
      }
      st.trumpCard = st.deckRemaining.shift() || null;
      if (!st.trumpCard) { st.trump = null; st.phase = "bid"; st.bidTurn = (st.dealer + 1) % n; return; }
      var tc = st.trumpCard;
      if (tc.kind === "zahl") { st.trump = tc.color; log("Trumpfkarte: " + cardName(tc, "de") + ", Trumpf ist " + tc.color + "."); afterTrumpSet(); }
      else if (trumpNeedsChoice(tc)) { st.phase = "chooseTrump"; st.chooser = st.dealer; log("Trumpfkarte: " + cardName(tc, "de") + ", " + st.players[st.dealer].name + " bestimmt den Trumpf."); }
      else { st.trump = null; log("Trumpfkarte: " + cardName(tc, "de") + ", kein Trumpf in dieser Runde."); afterTrumpSet(); }
    }
    function start() {
      st.round = 1; st.dealer = 0; st.totals = players.map(function () { return 0; }); st.history = []; st.winner = []; st.log = [];
      log("Partie gestartet, " + n + " Spieler, " + totalRounds + " Runden.");
      dealRound();
      return { ok: true };
    }
    function chooseTrump(playerIdx, color) {
      if (st.phase !== "chooseTrump") return { ok: false, reason: "phase" };
      if (playerIdx !== st.chooser) return { ok: false, reason: "not your turn" };
      if (color !== null && ["gelb", "rot", "gruen", "blau"].indexOf(color) < 0) return { ok: false, reason: "color" };
      st.trump = color;
      log(st.players[playerIdx].name + " bestimmt Trumpf: " + (color || "kein Trumpf") + ".");
      afterTrumpSet();
      return { ok: true };
    }
    function werewolfSwap(playerIdx, color) {
      if (st.phase !== "werewolf") return { ok: false, reason: "phase" };
      if (playerIdx !== st.werewolfPlayer) return { ok: false, reason: "not your turn" };
      if (color !== null && ["gelb", "rot", "gruen", "blau"].indexOf(color) < 0) return { ok: false, reason: "color" };
      var hand = st.hands[playerIdx];
      var idx = -1;
      hand.forEach(function (c, i) { if (c.specialId === "werwolf") idx = i; });
      if (idx < 0) return { ok: false, reason: "no werewolf" };
      var wolf = hand.splice(idx, 1)[0];
      hand.push(st.trumpCard);
      st.trumpCard = wolf;
      st.trump = color;
      log(st.players[playerIdx].name + " tauscht den Werwolf gegen die Trumpfkarte und bestimmt Trumpf: " + (color || "kein Trumpf") + ".");
      st.phase = "bid"; st.bidTurn = (st.dealer + 1) % n;
      return { ok: true };
    }
    function placeBid(playerIdx, bid) {
      if (st.phase !== "bid") return { ok: false, reason: "phase" };
      if (playerIdx !== st.bidTurn) return { ok: false, reason: "not your turn" };
      bid = parseInt(bid, 10);
      if (isNaN(bid) || bid < 0 || bid > st.round) return { ok: false, reason: "range" };
      if (plusMinus && playerIdx === st.dealer) {
        var sum = bid; st.bids.forEach(function (b) { if (b !== null) sum += b; });
        if (sum === st.round) return { ok: false, reason: "plusminus" };
      }
      st.bids[playerIdx] = bid;
      log(st.players[playerIdx].name + " sagt " + bid + " Stich" + (bid === 1 ? "" : "e") + " vorher.");
      var next = (st.bidTurn + 1) % n;
      if (st.bids.every(function (b) { return b !== null; })) {
        st.phase = "play"; st.trickLeader = (st.dealer + 1) % n; st.turn = st.trickLeader; st.trick = []; st.trickNo = 1;
        log("Stiche beginnen, " + st.players[st.trickLeader].name + " spielt aus.");
      } else st.bidTurn = next;
      return { ok: true };
    }
    function revealNewTrumpForVampire(vampirePlayerIdx) {
      var fresh = st.deckRemaining.shift() || null;
      if (!fresh) return { ok: true, needsChoice: false };
      st.trumpCard = fresh;
      log("Vampir kopiert den Werwolf, neue Trumpfkarte wird aufgedeckt: " + cardName(fresh, "de") + ".");
      if (fresh.kind === "zahl") { st.trump = fresh.color; log("Trumpf ist jetzt " + fresh.color + "."); return { ok: true, needsChoice: false }; }
      if (trumpNeedsChoice(fresh)) { st.pendingVampire = { player: vampirePlayerIdx }; return { ok: true, needsChoice: true }; }
      st.trump = null; log("Kein Trumpf in dieser Runde."); return { ok: true, needsChoice: false };
    }
    function vampireTrumpChoice(playerIdx, color) {
      if (!st.pendingVampire) return { ok: false, reason: "phase" };
      if (playerIdx !== st.pendingVampire.player) return { ok: false, reason: "not your turn" };
      if (color !== null && ["gelb", "rot", "gruen", "blau"].indexOf(color) < 0) return { ok: false, reason: "color" };
      st.trump = color;
      log(st.players[playerIdx].name + " bestimmt nach dem Vampir den Trumpf: " + (color || "kein Trumpf") + ".");
      st.pendingVampire = null;
      st.phase = "play";
      return { ok: true };
    }
    function playCard(playerIdx, uid, opts) {
      opts = opts || {};
      if (st.phase !== "play") return { ok: false, reason: "phase" };
      if (playerIdx !== st.turn) return { ok: false, reason: "not your turn" };
      var hand = st.hands[playerIdx];
      var idx = -1; hand.forEach(function (c, i) { if (c.uid === uid) idx = i; });
      if (idx < 0) return { ok: false, reason: "no card" };
      var card = hand[idx];
      var legal = legalPlays(hand, st.trick, st.trump, st.trumpCard);
      var entry = legal.filter(function (l) { return l.card.uid === uid; })[0];
      if (entry && !entry.legal) return { ok: false, reason: "follow", message: "Farbe muss bedient werden." };
      if ((card.specialId === "jongleur" || card.specialId === "wolke") && !opts.color) return { ok: false, reason: "need color", need: "color" };
      if (card.specialId === "gestaltenwandler" && !opts.as) return { ok: false, reason: "need as", need: "as" };
      var copy = null;
      if (card.specialId === "vampir") {
        copy = st.trumpCard ? clone(st.trumpCard) : null;
        if (copy && (copy.specialId === "jongleur" || copy.specialId === "wolke") && !opts.color) return { ok: false, reason: "need color", need: "color" };
      }
      hand.splice(idx, 1);
      var play = { playerIdx: playerIdx, card: clone(card), color: opts.color || null, as: opts.as || null, copy: copy };
      st.trick.push(play);
      log(st.players[playerIdx].name + " spielt " + cardName(card, "de") + (play.color ? " als " + play.color : "") + (play.as ? " als " + play.as : "") + ".");
      if (card.specialId === "vampir" && st.trumpCard && st.trumpCard.specialId === "werwolf") {
        var res = revealNewTrumpForVampire(playerIdx);
        if (res.needsChoice) { st.phase = "vampireTrump"; return { ok: true, needsChoice: true }; }
      }
      if (st.trick.length >= n) { resolveTrick(); }
      else { st.turn = (st.turn + 1) % n; }
      return { ok: true };
    }
    function resolveTrick() {
      var res = computeTrickWinner(st.trick, st.trump);
      var winner = res.winner, wouldBe = res.wouldBe;
      if (winner !== null) st.tricks[winner]++;
      if (res.bomb) log("Bombe im Stich, niemand gewinnt den Stich.");
      else log(st.players[winner].name + " gewinnt den Stich.");
      var queue = [];
      var hasJongleur = st.trick.some(function (p) { return p.card.specialId === "jongleur"; });
      if (hasJongleur && st.trickNo < st.round) queue.push("pass");
      var hasWolke = st.trick.some(function (p) { return p.card.specialId === "wolke"; });
      if (hasWolke && !res.bomb && winner !== null) queue.push("cloud");
      var hexePlay = null;
      st.trick.forEach(function (p) { if (p.card.specialId === "hexe") hexePlay = p; });
      if (hexePlay && st.hands[hexePlay.playerIdx].length > 0) queue.push("witch");
      st.effectQueue = queue;
      st._trickWinner = winner; st._trickWouldBe = wouldBe; st._trickBomb = res.bomb;
      advanceEffects();
    }
    function advanceEffects() {
      var next = st.effectQueue.shift();
      if (!next) { nextTrick(); return; }
      if (next === "pass") {
        st.phase = "pass"; st.pendingPass = { choices: {}, order: st.players.map(function (p, i) { return i; }), current: 0 };
        log("Jongleur: jede Person gibt eine Handkarte verdeckt im Uhrzeigersinn weiter.");
        return;
      }
      if (next === "cloud") {
        st.phase = "cloud"; st.pendingCloud = { player: st._trickWinner };
        log("Wolke: " + st.players[st._trickWinner].name + " ändert die Vorhersage um plus 1 oder minus 1.");
        return;
      }
      if (next === "witch") {
        var hp = null; st.trick.forEach(function (p) { if (p.card.specialId === "hexe") hp = p.playerIdx; });
        st.phase = "witch"; st.pendingWitch = { player: hp };
        log("Hexe: " + st.players[hp].name + " tauscht eine Handkarte gegen eine Karte aus dem Stich.");
        return;
      }
    }
    function passCard(playerIdx, uid) {
      if (st.phase !== "pass" || !st.pendingPass) return { ok: false, reason: "phase" };
      if (playerIdx !== st.pendingPass.order[st.pendingPass.current]) return { ok: false, reason: "not your turn" };
      var hand = st.hands[playerIdx];
      var idx = -1; hand.forEach(function (c, i) { if (c.uid === uid) idx = i; });
      if (idx < 0) return { ok: false, reason: "no card" };
      st.pendingPass.choices[playerIdx] = hand[idx];
      st.pendingPass.current++;
      if (st.pendingPass.current >= n) {
        var moved = {};
        st.players.forEach(function (p, i) {
          var c = st.pendingPass.choices[i];
          if (!c) return;
          var h = st.hands[i]; var j = -1; h.forEach(function (x, k) { if (x.uid === c.uid) j = k; });
          if (j >= 0) h.splice(j, 1);
          moved[(i + 1) % n] = c;
        });
        Object.keys(moved).forEach(function (k) { st.hands[Number(k)].push(moved[k]); });
        log("Alle geben eine Karte weiter.");
        st.pendingPass = null;
        advanceEffects();
      }
      return { ok: true };
    }
    function cloudChoice(playerIdx, delta) {
      if (st.phase !== "cloud" || !st.pendingCloud) return { ok: false, reason: "phase" };
      if (playerIdx !== st.pendingCloud.player) return { ok: false, reason: "not your turn" };
      delta = delta === 1 ? 1 : -1;
      var eff = st.bids[playerIdx] + st.bidAdj[playerIdx] + delta;
      if (eff < 0 || eff > st.round) return { ok: false, reason: "range" };
      st.bidAdj[playerIdx] += delta;
      log(st.players[playerIdx].name + " ändert die Vorhersage um " + (delta > 0 ? "plus 1" : "minus 1") + ", jetzt " + (st.bids[playerIdx] + st.bidAdj[playerIdx]) + ".");
      st.pendingCloud = null;
      advanceEffects();
      return { ok: true };
    }
    function witchSwap(playerIdx, handUid, trickUid) {
      if (st.phase !== "witch" || !st.pendingWitch) return { ok: false, reason: "phase" };
      if (playerIdx !== st.pendingWitch.player) return { ok: false, reason: "not your turn" };
      var hand = st.hands[playerIdx];
      var hi = -1; hand.forEach(function (c, i) { if (c.uid === handUid) hi = i; });
      if (hi < 0) return { ok: false, reason: "no card" };
      var ti = -1; st.trick.forEach(function (p, i) { if (p.card.uid === trickUid) ti = i; });
      if (ti < 0) return { ok: false, reason: "no trick card" };
      var trickCard = st.trick[ti].card;
      if (trickCard.specialId === "hexe") return { ok: false, reason: "hexe" };
      var out = hand.splice(hi, 1)[0];
      hand.push(clone(trickCard));
      log(st.players[playerIdx].name + " tauscht mit der Hexe eine Handkarte gegen " + cardName(trickCard, "de") + " aus dem Stich.");
      st.pendingWitch = null;
      advanceEffects();
      return { ok: true };
    }
    function nextTrick() {
      st.trick = [];
      if (st.trickNo >= st.round) { endRound(); return; }
      var leader = st._trickBomb ? st._trickWouldBe : st._trickWinner;
      if (leader === null || leader === undefined) leader = st.trickLeader;
      st.trickLeader = leader; st.turn = leader; st.trickNo++;
      st.phase = "play";
    }
    function endRound() {
      var hist = { round: st.round, trump: st.trump, entries: [] };
      st.players.forEach(function (p, i) {
        var eff = Math.max(0, Math.min(st.round, st.bids[i] + st.bidAdj[i]));
        var pts = pointsFor(eff, st.tricks[i]);
        st.totals[i] += pts;
        hist.entries.push({ pred: eff, tricks: st.tricks[i], points: pts });
      });
      st.history.push(hist);
      log("Runde " + st.round + " beendet, Stand: " + st.players.map(function (p, i) { return p.name + " " + st.totals[i]; }).join(", ") + ".");
      if (st.round >= totalRounds) {
        st.phase = "done";
        var best = Math.max.apply(null, st.totals);
        st.winner = st.players.filter(function (p, i) { return st.totals[i] === best; }).map(function (p) { return p.name; });
        log("Partie beendet, Gewinner: " + st.winner.join(", ") + ".");
        return;
      }
      st.round++; st.dealer = (st.dealer + 1) % n;
      dealRound();
    }
    function publicState(viewerIdx) {
      var s = clone({ players: st.players, edition: st.edition, plusMinus: st.plusMinus, totalRounds: st.totalRounds,
        round: st.round, dealer: st.dealer, phase: st.phase, trump: st.trump,
        trumpCard: st.trumpCard, bids: st.bids, bidAdj: st.bidAdj, tricks: st.tricks, totals: st.totals,
        trick: st.trick, trickLeader: st.trickLeader, turn: st.turn, bidTurn: st.bidTurn, trickNo: st.trickNo,
        log: st.log.slice(-20), history: st.history, winner: st.winner, chooser: st.chooser,
        werewolfPlayer: st.werewolfPlayer, pendingPass: st.pendingPass ? { current: st.pendingPass.current, order: st.pendingPass.order } : null,
        pendingCloud: st.pendingCloud, pendingWitch: st.pendingWitch, pendingVampire: st.pendingVampire,
        handCounts: st.hands.map(function (h) { return h.length; }) });
      if (viewerIdx !== null && viewerIdx !== undefined) s.hand = clone(st.hands[viewerIdx] || []);
      return s;
    }
    return {
      state: st, start: start, dealRound: dealRound, chooseTrump: chooseTrump, werewolfSwap: werewolfSwap,
      placeBid: placeBid, playCard: playCard, vampireTrumpChoice: vampireTrumpChoice, passCard: passCard,
      cloudChoice: cloudChoice, witchSwap: witchSwap, publicState: publicState, legalPlays: function (pi) { return legalPlays(st.hands[pi], st.trick, st.trump, st.trumpCard); },
      trickWinner: function () { return computeTrickWinner(st.trick, st.trump); }
    };
  }

  window.WIZARD_GAME = {
    createEngine: createEngine, buildDeck: buildDeck, computeTrickWinner: computeTrickWinner,
    legalPlays: legalPlays, playColor: playColor, ledColorOf: ledColorOf, pointsFor: pointsFor, roundsFor: roundsFor
  };
})();

/* ---------- Digitales Spielen, UI ---------- */
(function () {
  "use strict";
  function esc(s) { return String(s === undefined || s === null ? "" : s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;"); }
  function $(id) { return document.getElementById(id); }
  var DG = {
    engine: null, mode: "pass", role: null, myIndex: -1, code: "", lobby: [],
    peer: null, conns: {}, hostConn: null, remoteState: null, myHand: [],
    players: [{ name: "Spieler 1", color: 0 }, { name: "Spieler 2", color: 1 }, { name: "Spieler 3", color: 2 }, { name: "Spieler 4", color: 3 }],
    edition: "klassik", plusMinus: false, handRevealed: false, lastActor: null, witchHand: null, lang: "de"
  };
  var COLORS = ["#8a6d1f", "#9a3d3d", "#2f6b4a", "#33507a", "#5b6470", "#7a5a6b"];
  var TRUMP_DE = { kein: "Kein Trumpf", gelb: "Gelb", rot: "Rot", gruen: "Grün", blau: "Blau" };
  function lang() { try { return document.documentElement.lang || "de"; } catch (e) { return "de"; } }
  function toast(msg) { var el = $("toast"); if (!el) return; el.textContent = msg; el.style.display = "block"; setTimeout(function () { el.style.display = "none"; }, 2200); }
  function cardLabel(c) { return lang() === "de" ? c.de : c.en; }
  function artFor(c) { try { return window.WIZARD_ART ? window.WIZARD_ART.cardArt(c, lang()) : ""; } catch (e) { return ""; } }
  function artSpecial(c) { try { return window.WIZARD_ART ? window.WIZARD_ART.specialArt(c, lang()) : ""; } catch (e) { return ""; } }
  function cardArt(c) {
    if (c.kind === "sonder") return artSpecial(c);
    return artFor(c);
  }
  function cardTopColor(c) {
    if (c.kind === "zahl") { var m = {}; (window.WIZARD_COLORS || []).forEach(function (x) { m[x.id] = x.css; }); return m[c.color] || "#6b7280"; }
    if (c.kind === "zauberer") return "#33507a";
    return "#6b7280";
  }
  function actorOf(S) {
    if (!S) return null;
    if (S.phase === "chooseTrump") return S.chooser;
    if (S.phase === "werewolf") return S.werewolfPlayer;
    if (S.phase === "bid") return S.bidTurn;
    if (S.phase === "play" || S.phase === "vampireTrump") return S.pendingVampire ? S.pendingVampire.player : S.turn;
    if (S.phase === "pass" && S.pendingPass) return S.pendingPass.order[S.pendingPass.current];
    if (S.phase === "cloud" && S.pendingCloud) return S.pendingCloud.player;
    if (S.phase === "witch" && S.pendingWitch) return S.pendingWitch.player;
    return null;
  }
  function stateNow() {
    if (DG.mode === "peer" && DG.role === "joiner") return DG.remoteState;
    if (DG.engine) return DG.engine.publicState(actorOf(DG.engine.publicState(null)));
    return null;
  }
  function handNow(S) {
    if (DG.mode === "peer" && DG.role === "joiner") return DG.myHand || [];
    if (!DG.engine || !S) return [];
    var a = actorOf(S);
    if (a === null || a === undefined) return [];
    return DG.engine.publicState(a).hand || [];
  }
  function modal(html) {
    var m = $("dgModal");
    if (!m) { m = document.createElement("div"); m.id = "dgModal"; m.className = "modal"; document.body.appendChild(m); }
    m.innerHTML = '<div class="mbox">' + html + '</div>';
    m.style.display = "flex";
    return m;
  }
  function closeModal() { var m = $("dgModal"); if (m) m.style.display = "none"; }
  function askColor(title, cb) {
    var m = modal("<h3>" + esc(title) + "</h3><div class=\"row\">" +
      ["gelb", "rot", "gruen", "blau"].map(function (c) { return '<button class="btn ghost" type="button" data-c="' + c + '">' + TRUMP_DE[c] + "</button>"; }).join("") +
      '<button class="btn ghost" type="button" data-c="">Kein Trumpf</button></div>');
    m.querySelectorAll("[data-c]").forEach(function (b) { b.addEventListener("click", function () { closeModal(); cb(b.getAttribute("data-c") || null); }); });
  }
  function askAs(title, cb) {
    var m = modal("<h3>" + esc(title) + "</h3><div class=\"row\"><button class=\"btn\" type=\"button\" data-a=\"zauberer\">Zauberer</button><button class=\"btn ghost\" type=\"button\" data-a=\"narr\">Narr</button></div>");
    m.querySelectorAll("[data-a]").forEach(function (b) { b.addEventListener("click", function () { closeModal(); cb(b.getAttribute("data-a")); }); });
  }

  /* ---------- Aktionen, lokal oder an Host ---------- */
  function applyLocal(action) {
    if (!DG.engine) return { ok: false, reason: "no game" };
    var E = DG.engine, S = E.publicState(null);
    var r = { ok: false, reason: "unknown" };
    if (action.type === "chooseTrump") r = E.chooseTrump(action.player, action.color);
    else if (action.type === "werewolf") r = E.werewolfSwap(action.player, action.color);
    else if (action.type === "bid") r = E.placeBid(action.player, action.bid);
    else if (action.type === "play") r = E.playCard(action.player, action.uid, { color: action.color, as: action.as });
    else if (action.type === "vampireTrump") r = E.vampireTrumpChoice(action.player, action.color);
    else if (action.type === "pass") r = E.passCard(action.player, action.uid);
    else if (action.type === "cloud") r = E.cloudChoice(action.player, action.delta);
    else if (action.type === "witch") r = E.witchSwap(action.player, action.handUid, action.trickUid);
    if (!r.ok && r.reason === "need color") { askColor("Welche Farbe nimmt die Karte an?", function (c) { DG.doAction({ type: "play", player: action.player, uid: action.uid, color: c, as: action.as }); }); return r; }
    if (!r.ok && r.reason === "need as") { askAs("Gilt der Gestaltenwandler als Zauberer oder als Narr?", function (a) { DG.doAction({ type: "play", player: action.player, uid: action.uid, color: action.color, as: a }); }); return r; }
    if (!r.ok) toast(action.type + ": " + (r.message || r.reason));
    return r;
  }
  DG.doAction = function (action) {
    if (DG.mode === "peer" && DG.role === "joiner") {
      if (DG.hostConn) { try { DG.hostConn.send({ type: "dg-action", action: action }); } catch (e) {} }
      return;
    }
    applyLocal(action);
    DG.handRevealed = false; DG.witchHand = null;
    if (DG.mode === "peer" && DG.role === "host") dgBroadcast();
    renderDG();
  };
  DG.startLocal = function (players, edition, plusMinus) {
    DG.engine = window.WIZARD_GAME.createEngine({ players: players, edition: edition, plusMinus: plusMinus });
    DG.engine.start();
    DG.mode = DG.mode || "pass";
    DG.handRevealed = false; DG.lastActor = null; DG.remoteState = null;
    renderDG();
  };

  /* ---------- Peer, digital ---------- */
  function dgPeerId(code) { return "wizard-dg-" + String(code).toLowerCase(); }
  function dgGenCode() { var chars = "ABCDEFGHJKMNPQRSTVWXYZ23456789", out = ""; for (var i = 0; i < 5; i++) out += chars.charAt(Math.floor(Math.random() * chars.length)); return out; }
  function dgBroadcast() {
    if (!DG.engine) return;
    var S = DG.engine.publicState(null);
    Object.keys(DG.conns).forEach(function (k) {
      var conn = DG.conns[k];
      try { conn.send({ type: "dg-state", state: S }); } catch (e) {}
      var idx = conn._dgIndex;
      if (idx !== undefined && idx !== null) { try { conn.send({ type: "dg-hand", hand: DG.engine.publicState(idx).hand }); } catch (e) {} }
    });
  }
  function dgCreate() {
    if (typeof Peer === "undefined") { toast("Peer Verbindung ist in dieser Ansicht nicht geladen. Bitte die Seite über einen Server öffnen, nicht als einzelne Datei."); return; }
    var name = ($("dgName").value || "").trim() || "Host";
    DG.code = dgGenCode(); DG.role = "host"; DG.mode = "peer"; DG.myIndex = 0;
    DG.lobby = [{ name: name, color: 0 }];
    try { DG.peer = new Peer(dgPeerId(DG.code)); } catch (e) { toast("Peer konnte nicht gestartet werden."); return; }
    DG.peer.on("open", function () { $("dgStatus").innerHTML = '<div class="ok">Session Code: ' + esc(DG.code) + '</div>'; renderDGSetup(); });
    DG.peer.on("connection", function (conn) {
      DG.conns[conn.peer] = conn;
      conn.on("data", function (msg) {
        if (msg.type === "dg-join") {
          var idx = DG.lobby.length;
          DG.lobby.push({ name: msg.name, color: idx % 6 });
          conn._dgIndex = idx;
          try { conn.send({ type: "dg-lobby", players: DG.lobby, code: DG.code, yourIndex: idx }); } catch (e) {}
          Object.keys(DG.conns).forEach(function (k) { try { DG.conns[k].send({ type: "dg-lobby", players: DG.lobby, code: DG.code }); } catch (e) {} });
          renderDGSetup();
        } else if (msg.type === "dg-action") {
          var a = msg.action || {};
          if (a.player !== conn._dgIndex && conn._dgIndex !== 0) { return; }
          a.player = conn._dgIndex;
          var r = applyLocal(a);
          if (r.ok) dgBroadcast();
          renderDG();
        }
      });
      conn.on("close", function () { delete DG.conns[conn.peer]; renderDGSetup(); });
    });
    DG.peer.on("error", function (err) { toast("Peer Fehler: " + (err && err.type ? err.type : "Verbindung fehlgeschlagen")); });
    renderDGSetup();
  }
  function dgJoin() {
    if (typeof Peer === "undefined") { toast("Peer Verbindung ist in dieser Ansicht nicht geladen."); return; }
    var code = ($("dgCode").value || "").trim().toUpperCase();
    var name = ($("dgName").value || "").trim() || "Spieler";
    if (!code) { toast("Bitte zuerst den Session Code eingeben."); return; }
    DG.code = code; DG.role = "joiner"; DG.mode = "peer";
    try { DG.peer = new Peer("wizard-dg-join-" + Date.now().toString(36) + Math.floor(Math.random() * 999).toString(36)); } catch (e) { toast("Peer konnte nicht gestartet werden."); return; }
    DG.peer.on("open", function () {
      var conn = DG.peer.connect(dgPeerId(code), { reliable: true });
      DG.hostConn = conn;
      conn.on("open", function () { try { conn.send({ type: "dg-join", name: name }); } catch (e) {} });
      conn.on("data", function (msg) {
        if (msg.type === "dg-lobby") { DG.lobby = msg.players || []; if (msg.yourIndex !== undefined) DG.myIndex = msg.yourIndex; renderDGSetup(); }
        else if (msg.type === "dg-state") { DG.remoteState = msg.state; DG.handRevealed = false; renderDG(); }
        else if (msg.type === "dg-hand") { DG.myHand = msg.hand || []; renderDG(); }
      });
      conn.on("close", function () { toast("Host ist offline, Session pausiert."); });
    });
    DG.peer.on("error", function (err) { toast("Peer Fehler: " + (err && err.type ? err.type : "Verbindung fehlgeschlagen")); });
    renderDGSetup();
  }
  function dgStartFromLobby() {
    var players = DG.lobby.map(function (p, i) { return { name: p.name, color: p.color || 0 }; });
    if (players.length < 2) { toast("Mindestens 2 Spieler nötig."); return; }
    DG.engine = window.WIZARD_GAME.createEngine({ players: players, edition: DG.edition, plusMinus: DG.plusMinus });
    DG.engine.start();
    DG.myIndex = 0; DG.handRevealed = false;
    dgBroadcast();
    renderDG();
  }

  /* ---------- Rendering ---------- */
  function renderDGSetup() {
    var wrap = $("dgPlayerSetup"); if (!wrap) return;
    wrap.innerHTML = DG.players.map(function (p, i) {
      return '<div class="playerrow"><span class="dot" style="background:' + COLORS[p.color] + '"></span>' +
        '<input type="text" data-dg-player="' + i + '" value="' + esc(p.name) + '" placeholder="Name">' +
        (DG.players.length > 2 ? '<button class="btn ghost small" type="button" data-dg-remove="' + i + '">Entfernen</button>' : '') + '</div>';
    }).join("");
    wrap.querySelectorAll("[data-dg-player]").forEach(function (inp) { inp.addEventListener("input", function () { DG.players[Number(inp.getAttribute("data-dg-player"))].name = inp.value; }); });
    wrap.querySelectorAll("[data-dg-remove]").forEach(function (b) { b.addEventListener("click", function () { DG.players.splice(Number(b.getAttribute("data-dg-remove")), 1); renderDGSetup(); }); });
    var lobby = $("dgLobby");
    if (lobby) {
      lobby.innerHTML = DG.role ? '<p class="small">Rolle: ' + (DG.role === "host" ? "Host" : "Mitspieler") + ' • Code: ' + esc(DG.code) + '</p>' +
        DG.lobby.map(function (p) { return '<span class="chip">' + esc(p.name) + '</span>'; }).join("") +
        (DG.role === "host" && DG.lobby.length >= 2 ? '<div class="row" style="margin-top:10px"><button class="btn" type="button" id="btnDgStartLobby">Digitales Spiel mit diesen Spielern starten</button></div>' : "") : "";
      var b = $("btnDgStartLobby");
      if (b) b.addEventListener("click", dgStartFromLobby);
    }
  }
  function handCardHtml(c, legal, reason) {
    var top = cardTopColor(c);
    return '<button class="hcard' + (legal ? ' playable' : '') + '" type="button" data-uid="' + esc(c.uid) + '"' + (legal ? '' : ' disabled') + ' style="border-top-color:' + top + '">' +
      '<span class="num" style="color:' + top + '">' + (c.kind === "zahl" ? c.value : (c.kind === "zauberer" ? "Z" : (c.kind === "narr" ? "N" : "★"))) + '</span>' +
      '<span class="art">' + cardArt(c) + '</span>' +
      '<span><span class="cname">' + esc(cardLabel(c)) + '</span><br><span class="folk">' + esc(c.folkDe || "") + '</span></span>' +
      (legal ? '' : '<span class="why">' + (reason === "follow" ? "Farbe muss bedient werden." : "") + '</span>') + '</button>';
  }
  function trumpCardHtml(S) {
    var c = S.trumpCard;
    if (!c) return '<div class="num">–</div><div class="cname">Kein Trumpf</div><div class="art" style="border:1px dashed var(--line);border-radius:6px;height:78px;display:flex;align-items:center;justify-content:center;color:var(--muted);font-size:12px">Leere Karte</div>';
    var top = cardTopColor(c);
    var val = c.kind === "zahl" ? c.value : (c.kind === "zauberer" ? "Z" : (c.kind === "narr" ? "N" : "★"));
    var art = c.kind === "sonder" ? artSpecial(c) : artFor(c);
    return '<div class="num" style="color:' + top + '">' + val + '</div><div class="art">' + art + '</div><div class="cname">' + esc(cardLabel(c)) + '</div><div class="folk" style="font-size:11px;color:var(--muted)">' + esc(c.folkDe || "") + '</div>';
  }
  function renderDG() {
    var board = $("dgBoard"); if (!board) return;
    var S = stateNow();
    if (!S) { board.innerHTML = '<p class="muted">Noch kein digitales Spiel gestartet. Lege oben die Spieler an und starte.</p>'; return; }
    var actor = actorOf(S);
    var actorKey = S.phase + ":" + actor;
    if (actorKey !== DG.lastActor) { DG.handRevealed = false; DG.witchHand = null; DG.lastActor = actorKey; }
    var isMyTurn = true;
    if (DG.mode === "peer" && DG.role === "joiner") isMyTurn = actor === DG.myIndex;
    if (DG.mode === "peer" && DG.role === "host") isMyTurn = actor === 0;
    var html = '<div class="dg-board">';
    html += '<div class="row" style="justify-content:space-between"><h2 style="margin:0">Runde ' + S.round + ' von ' + S.totalRounds + '</h2><span class="chip">' + (S.edition === "jubilaeum" ? "30 Jahre Edition" : "Klassik") + '</span></div>';
    html += '<div class="dg-trump-wrap"><div class="dg-trump-card' + (S.trumpCard ? '' : ' empty') + '">' + trumpCardHtml(S) + '</div><div class="dg-trump-info"><p class="muted" style="margin:0">Geber: ' + esc(S.players[S.dealer].name) + ' • Stich ' + Math.max(1, S.trickNo) + ' von ' + S.round + '</p><p style="margin:6px 0 0"><strong>Trumpf: ' + (S.trump ? TRUMP_DE[S.trump] : "Kein Trumpf") + '</strong></p><p class="muted" style="margin:4px 0 0">' + (S.trumpCard ? 'Trumpfkarte liegt offen in der Tischmitte.' : 'Keine Trumpfkarte in dieser Runde.') + '</p></div></div>';
    html += '<div class="dg-players">' + S.players.map(function (p, i) {
      var eff = S.bids[i] === null ? null : S.bids[i] + (S.bidAdj[i] || 0);
      return '<div class="dg-player' + (actor === i && S.phase !== "done" ? ' active' : '') + '"><div class="pname"><span class="dot" style="background:' + COLORS[p.color] + ';display:inline-block;vertical-align:middle;margin-right:6px"></span>' + esc(p.name) + '</div>' +
        '<div class="pmeta">Ansage: ' + (eff === null ? "offen" : eff) + ' • Stiche: ' + S.tricks[i] + ' • Karten: ' + S.handCounts[i] + ' • Punkte: ' + S.totals[i] + '</div></div>';
    }).join("") + '</div>';
    html += '<div><h3>Aktueller Stich</h3><div class="dg-trick">' + S.players.map(function (p, i) {
      var play = S.trick.filter(function (t) { return t.playerIdx === i; })[0];
      if (!play) return '<div class="slot">' + esc(p.name) + '<br>wartet</div>';
      var col = play.color ? " als " + TRUMP_DE[play.color] : "";
      var as = play.as ? " als " + play.as : "";
      return '<div class="slot filled"><strong>' + esc(p.name) + '</strong><br>' + esc(cardLabel(play.card)) + col + as + '</div>';
    }).join("") + '</div></div>';
    if (window.WIZARD_STANDINGS) {
      var histRounds = (S.history || []).map(function (h) { return { round: h.round, done: true, entries: h.entries }; });
      html += '<div><h3>Gesamtstand</h3><div id="dgStandings">' + window.WIZARD_STANDINGS(S.players, S.totals, histRounds, lang()) + '</div></div>';
    }
    if (S.phase === "done") {
      html += '<div class="banner">Gewinner: ' + esc(S.winner.join(", ")) + ' • ' + Math.max.apply(null, S.totals) + ' Punkte</div>';
      html += '<div class="row"><button class="btn" type="button" id="btnDgNew">Neues digitales Spiel</button></div>';
    } else {
      html += '<div id="dgAction" class="dg-action-fixed"></div><div id="dgHandWrap"></div>';
    }
    html += '<div><h3>Verlauf</h3><div class="dg-log">' + S.log.map(function (l) { return esc(l); }).join("<br>") + '</div></div>';
    html += '</div>';
    board.innerHTML = html;
    var nb = $("btnDgNew");
    if (nb) nb.addEventListener("click", function () { DG.engine = null; DG.remoteState = null; DG.myHand = []; renderDG(); });
    renderDGAction(S, actor, isMyTurn);
  }
  function renderDGAction(S, actor, isMyTurn) {
    var wrap = $("dgAction"); var handWrap = $("dgHandWrap");
    if (!wrap || !handWrap) return;
    if (S.phase === "done") return;
    var actorName = actor !== null && actor !== undefined ? S.players[actor].name : "";
    if (DG.mode === "peer" && DG.role === "joiner" && !isMyTurn) {
      wrap.innerHTML = '<p class="muted">' + esc(actorName) + ' ist dran. Bitte warten.</p>';
      handWrap.innerHTML = handHtml(S, actor, false);
      return;
    }
    if (S.phase === "chooseTrump") {
      wrap.innerHTML = '<p><strong>' + esc(actorName) + '</strong>, bestimme den Trumpf. Trumpfkarte: ' + esc(cardLabel(S.trumpCard)) + '.</p><div class="row">' +
        ["gelb", "rot", "gruen", "blau"].map(function (c) { return '<button class="btn ghost" type="button" data-trump="' + c + '">' + TRUMP_DE[c] + '</button>'; }).join("") +
        '<button class="btn ghost" type="button" data-trump="">Kein Trumpf</button></div>';
      wrap.querySelectorAll("[data-trump]").forEach(function (b) { b.addEventListener("click", function () { DG.doAction({ type: "chooseTrump", player: actor, color: b.getAttribute("data-trump") || null }); }); });
      handWrap.innerHTML = "";
      return;
    }
    if (S.phase === "werewolf") {
      wrap.innerHTML = '<p><strong>' + esc(actorName) + '</strong> hat den Werwolf. Tausch ihn gegen die Trumpfkarte ' + esc(cardLabel(S.trumpCard)) + ' und bestimme danach den Trumpf.</p><div class="row">' +
        ["gelb", "rot", "gruen", "blau"].map(function (c) { return '<button class="btn ghost" type="button" data-trump="' + c + '">' + TRUMP_DE[c] + '</button>'; }).join("") +
        '<button class="btn ghost" type="button" data-trump="">Kein Trumpf</button></div>';
      wrap.querySelectorAll("[data-trump]").forEach(function (b) { b.addEventListener("click", function () { DG.doAction({ type: "werewolf", player: actor, color: b.getAttribute("data-trump") || null }); }); });
      handWrap.innerHTML = handHtml(S, actor, false);
      return;
    }
    if (S.phase === "vampireTrump") {
      wrap.innerHTML = '<p><strong>' + esc(actorName) + '</strong>, der Vampir hat eine neue Trumpfkarte aufgedeckt: ' + esc(cardLabel(S.trumpCard)) + '. Bestimme den Trumpf.</p><div class="row">' +
        ["gelb", "rot", "gruen", "blau"].map(function (c) { return '<button class="btn ghost" type="button" data-trump="' + c + '">' + TRUMP_DE[c] + '</button>'; }).join("") +
        '<button class="btn ghost" type="button" data-trump="">Kein Trumpf</button></div>';
      wrap.querySelectorAll("[data-trump]").forEach(function (b) { b.addEventListener("click", function () { DG.doAction({ type: "vampireTrump", player: actor, color: b.getAttribute("data-trump") || null }); }); });
      handWrap.innerHTML = "";
      return;
    }
    if (S.phase === "bid") {
      wrap.innerHTML = '<p><strong>' + esc(actorName) + '</strong>, wie viele Stiche machst du in dieser Runde? 0 bis ' + S.round + '.' + (S.plusMinus && actor === S.dealer ? ' Achtung, Plus minus Eins: die Summe darf nicht ' + S.round + ' sein.' : '') + '</p><div class="row">' +
        Array.from({ length: S.round + 1 }, function (_, v) { return '<button class="btn ghost" type="button" data-bid="' + v + '">' + v + '</button>'; }).join("") + '</div>';
      wrap.querySelectorAll("[data-bid]").forEach(function (b) { b.addEventListener("click", function () { DG.doAction({ type: "bid", player: actor, bid: Number(b.getAttribute("data-bid")) }); }); });
      handWrap.innerHTML = handHtml(S, actor, false);
      return;
    }
    if (S.phase === "pass") {
      wrap.innerHTML = '<p><strong>' + esc(actorName) + '</strong>, Jongleur: wähle eine Handkarte, die du verdeckt im Uhrzeigersinn weitergibst.</p>';
      handWrap.innerHTML = handHtml(S, actor, true, "pass");
      return;
    }
    if (S.phase === "cloud") {
      var eff = S.bids[actor] + (S.bidAdj[actor] || 0);
      wrap.innerHTML = '<p><strong>' + esc(actorName) + '</strong>, Wolke: du hast den Stich gewonnen. Ändere deine Vorhersage, aktuell ' + eff + ', um plus 1 oder minus 1.</p><div class="row">' +
        (eff > 0 ? '<button class="btn" type="button" data-cloud="-1">Minus 1</button>' : '') +
        (eff < S.round ? '<button class="btn" type="button" data-cloud="1">Plus 1</button>' : '') + '</div>';
      wrap.querySelectorAll("[data-cloud]").forEach(function (b) { b.addEventListener("click", function () { DG.doAction({ type: "cloud", player: actor, delta: Number(b.getAttribute("data-cloud")) }); }); });
      handWrap.innerHTML = "";
      return;
    }
    if (S.phase === "witch") {
      if (!DG.witchHand) {
        wrap.innerHTML = '<p><strong>' + esc(actorName) + '</strong>, Hexe: wähle zuerst eine Handkarte, die du in den Stich legst.</p>';
        handWrap.innerHTML = handHtml(S, actor, true, "witchHand");
      } else {
        wrap.innerHTML = '<p><strong>' + esc(actorName) + '</strong>, Hexe: wähle jetzt eine Karte aus dem Stich, die du auf die Hand nimmst. Nicht die Hexe selbst.</p><div class="row">' +
          S.trick.filter(function (t) { return t.card.specialId !== "hexe"; }).map(function (t) { return '<button class="btn ghost" type="button" data-trick="' + esc(t.card.uid) + '">' + esc(cardLabel(t.card)) + ' von ' + esc(S.players[t.playerIdx].name) + '</button>'; }).join("") + '</div>';
        wrap.querySelectorAll("[data-trick]").forEach(function (b) { b.addEventListener("click", function () { DG.doAction({ type: "witch", player: actor, handUid: DG.witchHand, trickUid: b.getAttribute("data-trick") }); }); });
        handWrap.innerHTML = "";
      }
      return;
    }
    if (S.phase === "play") {
      wrap.innerHTML = '<p><strong>' + esc(actorName) + '</strong> spielt aus. Spielbare Karten sind hervorgehoben, Karten, die die Farbe nicht bedienen, sind abgedunkelt.</p>';
      handWrap.innerHTML = handHtml(S, actor, true, "play");
      return;
    }
    wrap.innerHTML = '<p class="muted">Phase: ' + esc(S.phase) + '</p>';
    handWrap.innerHTML = "";
  }
  function handHtml(S, actor, interactive, mode) {
    var hand = handNow(S);
    if (DG.mode === "pass" && !DG.handRevealed) {
      return '<div class="dg-cover"><p><strong>' + esc(S.players[actor].name) + '</strong>, du bist dran.</p><p class="muted">Gib das Gerät erst weiter, wenn du bereit bist. Deine Hand ist verdeckt.</p><button class="btn" type="button" id="btnDgReveal">Hand von ' + esc(S.players[actor].name) + ' anzeigen</button></div>';
    }
    if (!hand.length) return '<p class="muted">Keine Karten auf der Hand.</p>';
    var legal = [];
    if (mode === "play" && DG.engine && DG.mode !== "peer") legal = DG.engine.legalPlays(actor);
    else if (mode === "play" && DG.mode === "peer" && DG.role === "host") legal = DG.engine.legalPlays(actor);
    else legal = hand.map(function (c) { return { card: c, legal: true, reason: "" }; });
    if (DG.mode === "peer" && DG.role === "joiner" && mode === "play") {
      legal = hand.map(function (c) { return { card: c, legal: true, reason: "" }; });
    }
    var html = '<h3>Hand von ' + esc(S.players[actor].name) + '</h3><div class="dg-hand">' +
      legal.map(function (l) { return handCardHtml(l.card, interactive ? l.legal : true, l.reason); }).join("") + '</div>';
    if (DG.mode === "pass") html += '<div class="row" style="margin-top:10px"><button class="btn ghost small" type="button" id="btnDgHide">Hand wieder verdecken</button></div>';
    return html;
  }
  function bindHandClicks() {
    var wrap = $("dgHandWrap"); if (!wrap) return;
    var rev = $("btnDgReveal");
    if (rev) rev.addEventListener("click", function () { DG.handRevealed = true; renderDG(); });
    var hid = $("btnDgHide");
    if (hid) hid.addEventListener("click", function () { DG.handRevealed = false; renderDG(); });
    wrap.querySelectorAll(".hcard").forEach(function (b) {
      b.addEventListener("click", function () {
        var S = stateNow(); if (!S) return;
        var actor = actorOf(S);
        var uid = b.getAttribute("data-uid");
        if (S.phase === "pass") { DG.doAction({ type: "pass", player: actor, uid: uid }); return; }
        if (S.phase === "witch" && !DG.witchHand) { DG.witchHand = uid; renderDG(); return; }
        if (S.phase === "play") {
          var hand = handNow(S);
          var card = hand.filter(function (c) { return c.uid === uid; })[0];
          if (!card) return;
          if (card.specialId === "gestaltenwandler") { askAs("Gilt der Gestaltenwandler als Zauberer oder als Narr?", function (a) { DG.doAction({ type: "play", player: actor, uid: uid, as: a }); }); return; }
          if (card.specialId === "jongleur" || card.specialId === "wolke") { askColor("Welche Farbe nimmt die Karte an?", function (c) { DG.doAction({ type: "play", player: actor, uid: uid, color: c }); }); return; }
          if (card.specialId === "vampir" && S.trumpCard && (S.trumpCard.specialId === "jongleur" || S.trumpCard.specialId === "wolke")) { askColor("Welche Farbe nimmt der Vampir an?", function (c) { DG.doAction({ type: "play", player: actor, uid: uid, color: c }); }); return; }
          DG.doAction({ type: "play", player: actor, uid: uid });
        }
      });
    });
  }
  var _renderDG = renderDG;
  renderDG = function () { _renderDG(); bindHandClicks(); };

  function dgBind() {
    var add = $("btnDgAddPlayer");
    if (add) add.addEventListener("click", function () { if (DG.players.length < 6) { DG.players.push({ name: "Spieler " + (DG.players.length + 1), color: DG.players.length % COLORS.length }); renderDGSetup(); } });
    var demo = $("btnDgDemo");
    if (demo) demo.addEventListener("click", function () { DG.players = [{ name: "Spieler 1", color: 0 }, { name: "Spieler 2", color: 1 }, { name: "Spieler 3", color: 2 }, { name: "Spieler 4", color: 3 }]; renderDGSetup(); });
    document.querySelectorAll("#dgEditionRow .btn").forEach(function (b) { b.addEventListener("click", function () { DG.edition = b.getAttribute("data-edition"); document.querySelectorAll("#dgEditionRow .btn").forEach(function (x) { x.classList.toggle("on", x === b); }); }); });
    document.querySelectorAll("[data-dg-mode]").forEach(function (b) { b.addEventListener("click", function () { DG.mode = b.getAttribute("data-dg-mode"); document.querySelectorAll("[data-dg-mode]").forEach(function (x) { x.classList.toggle("on", x === b); }); $("dgPeerBox").style.display = DG.mode === "peer" ? "" : "none"; }); });
    var pm = $("dgPlusMinus");
    if (pm) pm.addEventListener("change", function () { DG.plusMinus = pm.checked; });
    var start = $("btnDgStart");
    if (start) start.addEventListener("click", function () {
      var players = DG.players.map(function (p) { return { name: (p.name || "").trim() || "Spieler", color: p.color }; });
      if (players.length < 2) { toast("Mindestens 2 Spieler nötig."); return; }
      if (DG.mode === "peer" && DG.role !== "host") { toast("Im Mehrgeräte Modus startet der Host das Spiel aus der Lobby."); return; }
      DG.startLocal(players, DG.edition, DG.plusMinus);
      toast("Digitales Spiel gestartet.");
    });
    var c = $("btnDgCreate"); if (c) c.addEventListener("click", dgCreate);
    var j = $("btnDgJoin"); if (j) j.addEventListener("click", dgJoin);
  }
  window.WIZARD_DG = DG;
  dgBind();
  renderDGSetup();
})();
