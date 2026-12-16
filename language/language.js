/* The Lost Sheep Language School: client-side flashcards with SM-2 spaced repetition.
   Progress and streak live in localStorage under "lostSheepLangSchool.v1". No account, no network writes. */
(function () {
  "use strict";
  var KEY = "lostSheepLangSchool.v1";
  var NEW_PER_DAY = 10;       // new cards introduced per deck per day
  var MAX_REVIEWS = 60;       // due reviews per session
  var AGAIN_DELAY_MS = 60 * 1000; // "Again" brings the card back in about a minute (and again later in the session)
  var DAY = 86400000;

  var $ = function (id) { return document.getElementById(id); };
  var decks = [];        // [{meta, data}]
  var tracks = [];       // language tracks from the manifest
  var BASE = document.body.getAttribute("data-base") || "";   // "" on /language/, "../" on /language/<track>/
  var TRACK = document.body.getAttribute("data-track") || ""; // "" = hub
  var session = null;    // active study session

  // ---------- storage ----------
  function blank() { return { v: 1, cards: {}, streak: { count: 0, best: 0, last: "" }, days: {}, newToday: {} }; }
  function load() {
    try { var s = JSON.parse(localStorage.getItem(KEY) || "null"); if (s && s.v === 1) { var b = blank(); for (var k in b) if (s[k] == null) s[k] = b[k]; return s; } } catch (e) {}
    return blank();
  }
  function save(s) { try { localStorage.setItem(KEY, JSON.stringify(s)); } catch (e) {} }
  var store = load();

  // ---------- dates (local device day) ----------
  function ymd(d) { d = d || new Date(); return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0"); }
  function dayDiff(a, b) { var pa = a.split("-").map(Number), pb = b.split("-").map(Number); return Math.round((Date.UTC(pb[0], pb[1] - 1, pb[2]) - Date.UTC(pa[0], pa[1] - 1, pa[2])) / DAY); }
  function liveStreak() {
    var st = store.streak; if (!st.last) return 0;
    var gap = dayDiff(st.last, ymd());
    return gap <= 1 ? st.count : 0; // missed a whole day -> streak is broken (shows 0 until the next review)
  }
  function touchStreak() {
    var today = ymd(), st = store.streak;
    if (st.last === today) return;
    st.count = (st.last && dayDiff(st.last, today) === 1) ? st.count + 1 : 1;
    st.last = today; st.best = Math.max(st.best || 0, st.count);
  }

  // ---------- SM-2 ----------
  // Grades: again = 2 (fail), good = 4, easy = 5.
  function schedule(prev, grade, now) {
    var c = prev ? Object.assign({}, prev) : { ef: 2.5, reps: 0, ivl: 0, lapses: 0, seen: 0 };
    var q = grade === "again" ? 2 : grade === "good" ? 4 : 5;
    c.seen = (c.seen || 0) + 1;
    if (q < 3) {
      c.reps = 0; c.lapses = (c.lapses || 0) + 1; c.ivl = 0;
      c.due = now + AGAIN_DELAY_MS;
    } else {
      if (c.reps === 0) c.ivl = grade === "easy" ? 3 : 1;
      else if (c.reps === 1) c.ivl = grade === "easy" ? 6 : 4;
      else c.ivl = Math.round(c.ivl * c.ef * (grade === "easy" ? 1.3 : 1));
      c.ivl = Math.max(1, Math.min(c.ivl, 365));
      c.reps += 1;
      c.due = now + c.ivl * DAY;
    }
    c.ef = Math.max(1.3, c.ef + (0.1 - (5 - q) * (0.08 + (5 - q) * 0.02)));
    c.last = grade; c.reviewed = now;
    return c;
  }
  function fmtInterval(c) {
    if (!c || c.ivl < 1) return "< 10 min";
    if (c.ivl === 1) return "1 day";
    if (c.ivl < 30) return c.ivl + " days";
    if (c.ivl < 365) return Math.round(c.ivl / 30) + " mo";
    return "1 yr";
  }
  function preview(cardKey, grade) { return fmtInterval(schedule(store.cards[cardKey], grade, Date.now())); }

  // ---------- deck helpers ----------
  function ckey(deckId, cardId) { return deckId + ":" + cardId; }
  function deckStats(d) {
    var now = Date.now(), today = ymd(), due = 0, fresh = 0, learned = 0, total = d.data.cards.length;
    d.data.cards.forEach(function (c) {
      var s = store.cards[ckey(d.meta.id, c.id)];
      if (!s) fresh++;
      else { if (s.due <= now) due++; if (s.reps >= 2) learned++; }
    });
    var introduced = (store.newToday[today] || {})[d.meta.id] || 0;
    var newAllowed = Math.max(0, Math.min(fresh, NEW_PER_DAY - introduced));
    return { due: due, fresh: fresh, newAllowed: newAllowed, learned: learned, total: total };
  }

  // ---------- language tracks ----------
  function trackHref(id) { return TRACK ? (id === TRACK ? "./" : "../" + id + "/") : id + "/"; }
  function renderTracks() {
    var box = $("ls-tracks"); if (!box) return;
    box.innerHTML = "";
    tracks.forEach(function (tr) {
      var a = document.createElement("a");
      a.className = "ls-track" + (tr.id === TRACK ? " on" : ""); a.href = trackHref(tr.id); a.id = "track-" + tr.id;
      if (tr.id === TRACK) a.setAttribute("aria-current", "page");
      var n = 0; decks.forEach(function (d) { if ((d.meta.track || "latin") === tr.id) n += d.data.cards.length; });
      a.innerHTML = "<b>" + esc(tr.icon || "") + " " + esc(tr.name) + "</b><span class='ls-native'>" + esc(tr.native || "") + "</span>" +
        "<span class='ls-track-blurb'>" + esc(tr.blurb || "") + "</span>" + (TRACK ? "<span class='ls-pill'>" + n + " cards</span>" : "");
      box.appendChild(a);
    });
    if (TRACK) {
      var all = document.createElement("a"); all.className = "ls-track ls-track-all"; all.href = "../";
      all.innerHTML = "<b>&#127979; All languages</b><span class='ls-track-blurb'>Back to the Language School hub.</span>";
      box.appendChild(all);
    }
  }
  function openFromHash() {
    var h = decodeURIComponent(location.hash || "").replace(/^#/, "");
    if (!h) return;
    var id = h.replace(/^deck-/, "");
    var d = decks.filter(function (x) { return x.meta.id === id; })[0];
    if (d && d.data.cards.length) startDeck(d, false);
  }

  // ---------- rendering ----------
  function renderStats() {
    var today = ymd(), learned = 0;
    Object.keys(store.cards).forEach(function (k) { if (store.cards[k].reps >= 2) learned++; });
    $("ls-streak").textContent = liveStreak();
    $("ls-today").textContent = store.days[today] || 0;
    $("ls-learned").textContent = learned;
  }
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (ch) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[ch]; }); }

  function renderDecks() {
    var box = $("ls-decks"); box.innerHTML = "";
    decks.forEach(function (d) {
      var st = deckStats(d), b = document.createElement("button");
      b.type = "button"; b.className = "ls-deck"; b.dataset.deck = d.meta.id; b.id = "deck-" + d.meta.id;
      var empty = st.total === 0;
      if (empty) b.disabled = true;
      var studied = st.total - st.fresh;
      b.innerHTML = "<h3>" + esc(d.meta.icon || "") + " " + esc(d.data.title || d.meta.title) + "</h3>" +
        "<p>" + esc(empty ? (d.data.note || "Coming soon.") + " Joan's daily Gazette words will show up here." : (d.data.description || "")) + "</p>" +
        "<div class='ls-deck-meta'>" +
        (empty ? "<span class='ls-pill'>0 cards &middot; coming soon</span>" :
          "<span class='ls-pill'>" + st.total + " cards</span>" +
          "<span class='ls-pill due'>" + st.due + " due</span>" +
          "<span class='ls-pill new'>" + st.newAllowed + " new today</span>" +
          "<span class='ls-pill'>" + studied + "/" + st.total + " seen</span>") +
        "</div>" +
        (empty ? "" : "<div class='ls-deck-bar'><i style='width:" + Math.round(100 * st.learned / st.total) + "%'></i></div>");
      if (!empty) b.addEventListener("click", function () { startDeck(d, false); });
      box.appendChild(b);
    });
    var srcs = [];
    decks.forEach(function (d) { (d.data.sources || []).forEach(function (s) { if (srcs.indexOf(s) < 0) srcs.push(s); }); });
    if (srcs.length) $("ls-sources").innerHTML = "Prayer texts checked against: " + srcs.map(esc).join(" &middot; ");
    renderTracks();
  }
  function show(which) {
    ["ls-hero", "ls-decks-panel", "ls-study", "ls-done"].forEach(function (id) { $(id).hidden = id !== which && !(id === "ls-hero" && which === "ls-decks-panel"); });
    renderStats();
  }

  // ---------- session ----------
  function startDeck(d, practice) {
    var now = Date.now(), today = ymd();
    var due = [], fresh = [];
    d.data.cards.forEach(function (c) {
      var s = store.cards[ckey(d.meta.id, c.id)];
      if (!s) fresh.push(c); else if (s.due <= now) due.push(c);
    });
    due.sort(function (a, b) { return store.cards[ckey(d.meta.id, a.id)].due - store.cards[ckey(d.meta.id, b.id)].due; });
    due = due.slice(0, MAX_REVIEWS);
    var introduced = (store.newToday[today] || {})[d.meta.id] || 0;
    var newAllowed = practice ? Math.min(fresh.length, NEW_PER_DAY) : Math.max(0, Math.min(fresh.length, NEW_PER_DAY - introduced));
    var queue = due.concat(fresh.slice(0, newAllowed));
    if (practice && !queue.length) {
      // nothing due: practice the cards seen least recently
      queue = d.data.cards.slice().sort(function (a, b) {
        var sa = store.cards[ckey(d.meta.id, a.id)], sb = store.cards[ckey(d.meta.id, b.id)];
        return ((sa && sa.reviewed) || 0) - ((sb && sb.reviewed) || 0);
      }).slice(0, 10);
    }
    session = { deck: d, queue: queue, done: 0, total: queue.length, reviewed: 0, again: 0, practice: !!practice, current: null, revealed: false };
    $("ls-deck-title").textContent = d.data.title || d.meta.title;
    if (!queue.length) { finishDeck(); return; }
    show("ls-study");
    nextCard();
  }

  function nextCard() {
    var now = Date.now();
    if (!session.queue.length) { finishDeck(); return; }
    // prefer a card that is ready; "Again" cards wait ~1 minute unless nothing else is left
    var idx = session.queue.findIndex(function (c) { return !c._notBefore || c._notBefore <= now; });
    if (idx < 0) idx = 0;
    session.current = session.queue.splice(idx, 1)[0];
    session.revealed = false;
    var c = session.current, s = store.cards[ckey(session.deck.meta.id, c.id)];
    $("ls-card-group").textContent = (c.group || "") + (s ? "" : "  ·  new");
    $("ls-front").textContent = c.front;
    var rj = $("ls-front-romaji");
    if (rj) { rj.textContent = c.romaji ? c.romaji : ""; rj.hidden = !c.romaji; }
    $("ls-front").setAttribute("lang", langCode(c.language || session.deck.data.language));
    $("ls-answer").hidden = true; $("ls-tap").hidden = false;
    $("ls-actions").hidden = false; $("ls-grades").hidden = true;
    $("ls-meaning").textContent = c.meaning || "";
    $("ls-pron").innerHTML = c.pronunciation ? "<b>Say it:</b> " + esc(c.pronunciation).replace(/-/g, "&#8209;") : "";
    $("ls-pron").hidden = !c.pronunciation;
    $("ls-example").textContent = c.example || "";
    $("ls-example").hidden = !c.example;
    $("ls-joke").textContent = c.joke ? "Joan: " + c.joke : "";
    $("ls-joke").hidden = !c.joke;
    var k = ckey(session.deck.meta.id, c.id);
    $("ls-good-int").textContent = preview(k, "good");
    $("ls-easy-int").textContent = preview(k, "easy");
    updateProgress();
    $("ls-card").focus({ preventScroll: true });
  }
  function langCode(l) { l = String(l || "").toLowerCase(); return l.indexOf("latin") === 0 ? "la" : l.indexOf("french") === 0 ? "fr" : l.indexOf("spanish") === 0 ? "es" : l.indexOf("japanese") === 0 ? "ja" : ""; }

  function updateProgress() {
    var left = session.queue.length + 1;
    $("ls-left").textContent = left + " to go";
    $("ls-bar").style.width = Math.round(100 * session.done / Math.max(1, session.done + left)) + "%";
    $("ls-counts").textContent = session.reviewed + " answered this session" + (session.again ? " · " + session.again + " marked Again" : "");
  }

  function reveal() {
    if (!session || !session.current || session.revealed) return;
    session.revealed = true;
    $("ls-answer").hidden = false; $("ls-tap").hidden = true;
    $("ls-actions").hidden = true; $("ls-grades").hidden = false;
  }

  function grade(g) {
    if (!session || !session.current || !session.revealed) return;
    var d = session.deck, c = session.current, k = ckey(d.meta.id, c.id), now = Date.now(), today = ymd();
    var isNew = !store.cards[k];
    store.cards[k] = schedule(store.cards[k], g, now);
    if (isNew) { store.newToday[today] = store.newToday[today] || {}; store.newToday[today][d.meta.id] = (store.newToday[today][d.meta.id] || 0) + 1; }
    store.days[today] = (store.days[today] || 0) + 1;
    touchStreak();
    save(store);
    session.reviewed++;
    if (g === "again") { session.again++; var again = Object.assign({}, c, { _notBefore: now + AGAIN_DELAY_MS }); session.queue.push(again); }
    else session.done++;
    renderStats();
    nextCard();
  }

  function finishDeck() {
    var d = session.deck, st = deckStats(d);
    show("ls-done");
    $("ls-decks-panel").hidden = true;
    var lines = ["You answered " + session.reviewed + " card" + (session.reviewed === 1 ? "" : "s") + " in " + (d.data.title || d.meta.title) + "."];
    $("ls-done-text").textContent = (session.reviewed ? "Bien joué! " : "") + lines[0] + " Streak: " + liveStreak() + " day" + (liveStreak() === 1 ? "" : "s") + ".";
    var future = d.data.cards.map(function (c) { return store.cards[ckey(d.meta.id, c.id)]; }).filter(function (s) { return s && s.due > Date.now(); }).map(function (s) { return s.due; });
    var msg = "";
    if (st.fresh > 0 && st.newAllowed === 0) msg = st.fresh + " new card" + (st.fresh === 1 ? "" : "s") + " waiting for tomorrow (10 new a day keeps it gentle). ";
    if (future.length) { var n = new Date(Math.min.apply(null, future)); msg += "Next review: " + (n - Date.now() < DAY ? "later today or tomorrow" : n.toLocaleDateString("en-US", { weekday: "long", month: "short", day: "numeric" })) + "."; }
    if (!session.reviewed && !msg) msg = "Nothing due right now. Come back later, or practice anyway.";
    $("ls-done-next").textContent = msg;
  }

  // ---------- events ----------
  $("ls-card").addEventListener("click", reveal);
  $("ls-reveal").addEventListener("click", reveal);
  Array.prototype.forEach.call(document.querySelectorAll(".ls-grade"), function (b) { b.addEventListener("click", function () { grade(b.dataset.grade); }); });
  $("ls-back-decks").addEventListener("click", function () { session = null; renderDecks(); show("ls-decks-panel"); if (/^#deck-/.test(location.hash)) history.replaceState(null, "", location.pathname + location.search); });
  $("ls-done-decks").addEventListener("click", function () { session = null; renderDecks(); show("ls-decks-panel"); if (/^#deck-/.test(location.hash)) history.replaceState(null, "", location.pathname + location.search); });
  $("ls-practice").addEventListener("click", function () { if (session) startDeck(session.deck, true); });
  $("ls-reset").addEventListener("click", function () {
    if (confirm("Reset all Language School progress and your streak on this device?")) { store = blank(); save(store); renderDecks(); renderStats(); }
  });
  document.addEventListener("keydown", function (e) {
    if (!session || $("ls-study").hidden) return;
    if (e.key === " " || e.key === "Enter") { if (!session.revealed && e.target.tagName !== "BUTTON") { e.preventDefault(); reveal(); } }
    else if (session.revealed && (e.key === "1" || e.key === "2" || e.key === "3")) grade({ "1": "again", "2": "good", "3": "easy" }[e.key]);
  });
  window.addEventListener("storage", function (e) { if (e.key === KEY) { store = load(); renderStats(); if (!$("ls-decks-panel").hidden) renderDecks(); } });

  // ---------- load decks ----------
  function getJSON(url) { return fetch(url, { cache: "no-cache" }).then(function (r) { if (!r.ok) throw new Error(url + " " + r.status); return r.json(); }); }
  getJSON(BASE + "decks/manifest.json").then(function (m) {
    tracks = Array.isArray(m.tracks) ? m.tracks : [];
    var list = m.decks.filter(function (meta) { return !TRACK || (meta.track || "latin") === TRACK; });
    return Promise.all(list.map(function (meta) {
      return getJSON(BASE + meta.file).then(function (data) { data.cards = Array.isArray(data.cards) ? data.cards : []; return { meta: meta, data: data }; })
        .catch(function () { return { meta: meta, data: { title: meta.title, cards: [], note: "This deck could not be loaded." } }; });
    }));
  }).then(function (list) { decks = list; renderDecks(); renderStats(); openFromHash(); })
    .catch(function (e) { $("ls-decks").innerHTML = "<p class='lu-muted'>Could not load the decks. Try reloading the page.</p>"; });

  // exposed for tests
  window.LostSheepSchool = { schedule: schedule, load: load, key: KEY };
})();
