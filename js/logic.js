/* Pure date logic. Works in browser (window.NovenaLogic) and Node (module.exports). */
(function (root) {
  // The site's day rolls over at 6 AM New York wall-clock time (late-night streams stay on the right day): subtract 6 h from NY local time, then take the date.
  var ROLLOVER_HOURS = 6;
  function todayNY(now) {
    var p = new Intl.DateTimeFormat("en-CA", { timeZone: "America/New_York", hourCycle: "h23", year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit" }).formatToParts(now || new Date());
    var o = {}; p.forEach(function (x) { o[x.type] = x.value; });
    return new Date(Date.UTC(+o.year, +o.month - 1, +o.day, +o.hour - ROLLOVER_HOURS)).toISOString().slice(0, 10);
  }
  function utc(d) { var a = d.split("-").map(Number); return Date.UTC(a[0], a[1] - 1, a[2]); }
  function diffDays(a, b) { return Math.round((utc(b) - utc(a)) / 864e5); }
  function addDays(d, n) { var x = new Date(utc(d) + n * 864e5); return x.toISOString().slice(0, 10); }
  function weekday(d) { return new Date(utc(d)).getUTCDay(); }
  // Standard weekday Rosary: Sun Glorious, Mon Joyful, Tue Sorrowful, Wed Glorious, Thu Luminous, Fri Sorrowful, Sat Joyful
  var WEEK = ["glorious", "joyful", "sorrowful", "glorious", "luminous", "sorrowful", "joyful"];
  // Source site's rotation (luminous cycle by prayer day)
  var CYCLE = ["joyful", "sorrowful", "glorious", "luminous"];
  // Vacation pause for novena day numbers (Nathan, Dec 16 2026 ~1:11 AM ET: "move our novenas numbers so they continue as if monday-wed never happened"):
  // Mon Dec 14 - Wed Dec 16 2026 hold Sunday Dec 13's novena day for every novena (54 Day Rosary Novena, Surrender, Undoer of Knots, saints, St. Dwynwen).
  // Thu Dec 17 = Sunday + 1, and every later novena day shifts forward by the same 3 days. Same window as the reading pause above.
  // Rosary mysteries stay tied to each date's real weekday. novenaDate(d) = the date whose original novena day d shows.
  var NOVENA_PAUSE_FROM = "2026-12-14", NOVENA_PAUSE_DAYS = 3, NOVENA_PAUSE_UNTIL = addDays(NOVENA_PAUSE_FROM, NOVENA_PAUSE_DAYS);
  function novenaDate(date) {
    if (date >= NOVENA_PAUSE_UNTIL) return addDays(date, -NOVENA_PAUSE_DAYS);
    if (date >= NOVENA_PAUSE_FROM) return addDays(NOVENA_PAUSE_FROM, -1);
    return date;
  }
  // Inverse: the calendar date on which an original (unpaused) novena date's day number is shown; original dates from Dec 14 on land 3 days later.
  function novenaShownOn(orig) { return orig >= NOVENA_PAUSE_FROM ? addDays(orig, NOVENA_PAUSE_DAYS) : orig; }
  // Calendar date of day number d in the 54-day round that begins on startDate (the Dec 14-16 pause repeats Sunday's day, so later days sit 3 dates further on).
  function roundDayDate(startDate, d) { var raw = addDays(startDate, d - 1); return (startDate < NOVENA_PAUSE_FROM && raw >= NOVENA_PAUSE_FROM) ? addDays(raw, NOVENA_PAUSE_DAYS) : raw; }
  function compute(date, site, books) {
    var n = site.novena, r = site.reading, tot = n.totalDays;
    var diff = diffDays(n.anchorDate, novenaDate(date)), day, cycle, status;
    if (n.loop) {                                                    // loops forever: Day 54 is followed by Day 1 (computed, no daily build)
      var k = n.anchorDay - 1 + diff;
      day = ((k % tot) + tot) % tot + 1; cycle = Math.floor(k / tot) + 1; status = "active";
    } else {
      day = n.anchorDay + diff; cycle = 1; status = day < 1 ? "waiting" : day > tot ? "done" : "active";
    }
    var phase = day <= n.petitionDays ? "petition" : "thanksgiving";
    var pd = Math.min(tot, Math.max(1, day));
    var mystery = site.mysteryMode === "novenaDay" ? CYCLE[(pd - 1) % 4] : WEEK[weekday(date)];
    // Scripture: one chapter a day through the Catholic chronological cycle (readingPlan).
    // Independent of the 54-day loop. With reading.loop the day after the last chapter returns to the first (Genesis 46).
    var plan = readingPlan(books), idx = Math.max(0, diffDays(r.startDate, date)), total = plan.length;
    // Vacation pause (Nathan, Dec 15 2026: "push site stuff back from last night a few days forward to thursday" / "so we skip mon-wed"):
    // Mon Dec 14 - Wed Dec 16 2026 get no new reading (those pages hold Sunday Dec 13's chapter, Job 1).
    // Monday's chapter (Job 2) moves to Thu Dec 17, and every later chapter shifts forward by the same 3 days.
    var PAUSE_FROM = "2026-12-14", PAUSE_DAYS = 3, PAUSE_UNTIL = addDays(PAUSE_FROM, PAUSE_DAYS);
    if (date >= PAUSE_UNTIL) idx = Math.max(0, idx - PAUSE_DAYS);
    else if (date >= PAUSE_FROM) idx = Math.max(0, diffDays(r.startDate, PAUSE_FROM) - 1);
    var pos = idx; if (r.loop && total) pos = ((pos % total) + total) % total;
    var slot = plan[pos] || null;
    var reading = slot ? { book: slot.book, name: slot.name, chapter: slot.chapter, usccb: slot.usccb } : null;
    var start = novenaShownOn(addDays(novenaDate(date), -(day - 1)));
    return { date: date, day: day, cycle: cycle, prayerDay: pd, status: status, phase: phase, mystery: mystery,
      surrenderDay: (pd - 1) % 9 + 1, knotsDay: knotsDay(date), saintsNovenaDay: saintsNovenaDay(date), dwynwenDay: dwynwenDay(date), readingIndex: idx, reading: reading, startDate: start, endDate: novenaShownOn(addDays(novenaDate(date), tot - day)) };
  }
  // Mary, Undoer of Knots: continual 9-day novena. Day 1 = 2026-11-29, loops forever; null before the start date.
  var KNOTS_START = "2026-11-29";
  function knotsDay(date) { var k = diffDays(KNOTS_START, novenaDate(date)); return k < 0 ? null : k % 9 + 1; }
  // St. Jude, St. Pio, St. Joan of Arc, and St. Thomas: continual 9-day novena. Day 1 = 2026-12-06, loops forever; null before the start date.
  var SAINTS_NOVENA_START = "2026-12-06";
  function saintsNovenaDay(date) { var k = diffDays(SAINTS_NOVENA_START, novenaDate(date)); return k < 0 ? null : k % 9 + 1; }
  // St. Dwynwen: continual 9-day novena. Day 1 = 2026-12-08 (data/dwynwen_novena.json startDate), loops forever; null before the start date. Same vacation pause.
  var DWYNWEN_START = "2026-12-08";
  function dwynwenDay(date) { var k = diffDays(DWYNWEN_START, novenaDate(date)); return k < 0 ? null : k % 9 + 1; }
  function psalmNabre(e) { return e <= 8 ? e : e === 9 ? 9 : e >= 10 && e <= 112 ? e + 1 : e === 113 ? 114 : e === 114 || e === 115 ? 116 : e >= 116 && e <= 145 ? e + 1 : e === 146 || e === 147 ? 147 : e; }
  function nabreLink(bk, ch) {
    var intro = "https://bible.usccb.org/bible/" + bk.usccb + "/0";
    if (bk.id === "est" && ch > 10) return { url: intro, note: "Esther 11–16 here are the Greek additions; the NABRE prints them as lettered sections, so this opens the USCCB introduction." };
    if (bk.id === "psa") { var p = psalmNabre(ch); return { url: "https://bible.usccb.org/bible/psalms/" + p, note: p === ch ? "Traditional Catholic psalm numbering; matches the NABRE." : "Traditional Catholic psalm numbering; this is NABRE Psalm " + p + "." }; }
    return { url: "https://bible.usccb.org/bible/" + bk.usccb + "/" + ch, note: "" };
  }
  // Streams are explicit UTC instants (DST-safe). A stream stays "next" until 4 h after it starts.
  function nextStream(streams, now) {
    var t = (now ? now.getTime() : Date.now());
    var l = (streams || []).filter(function (x) { return Date.parse(x.startUtc) + 4 * 36e5 > t; }).sort(function (a, b) { return Date.parse(a.startUtc) - Date.parse(b.startUtc); });
    return l[0] || null;
  }
  // Home page: the stream scheduled on today's site-day (6 AM New York rollover) stays up after the 4-hour window, until the day rolls.
  function streamForToday(streams, now) {
    var n = nextStream(streams, now);
    if (n) return n;
    var day = todayNY(now);
    var t = (streams || []).filter(function (x) { return x && x.startUtc && todayNY(new Date(x.startUtc)) === day; });
    t.sort(function (a, b) { return Date.parse(b.startUtc) - Date.parse(a.startUtc); });
    return t[0] || null;
  }
  function countdown(startUtc, now) {
    var ms = Date.parse(startUtc) - (now ? now.getTime() : Date.now());
    if (ms <= 0) return "Live now / starting";
    var m = Math.floor(ms / 6e4), d = Math.floor(m / 1440), h = Math.floor(m % 1440 / 60);
    return "in " + (d ? d + "d " : "") + h + "h " + (m % 60) + "m";
  }
  // Catholic chronological (salvation-history) cycle. One flat list of [bookId, chapter].
  // Days on and after reading.startDate walk this list. The first entry is Genesis 46, so
  // 2026-10-21 through 2026-12-12 stay Genesis 46–50, Exodus 1–40, Leviticus 1–8.
  // 2026-12-13 through 2027-01-23 are Job 1–42 (the patriarchal book, read now, between Leviticus 8 and 9).
  // 2027-01-24 resumes at Leviticus 9. The cycle ends with Genesis 1–45, so the wrap joins Genesis 45 to Genesis 46.
  // Psalms are interleaved at the historical seams (Moses, David, Solomon, exile, return), not left in a block at the end.
  var PS_MOSES = [90];
  var PS_YOUTH = [8, 19, 23, 29, 144];
  var PS_FLIGHT = [3, 4, 5, 7, 11, 12, 13, 17, 22, 25, 26, 27, 31, 34, 35, 36, 52, 54, 56, 57, 59, 63, 64, 70, 86, 140, 141, 142];
  var PS_ROYAL = [2, 18, 20, 21, 24, 30, 68, 89, 101, 110, 132];
  var PS_PEN = [6, 32, 38, 51];
  var PS_DAVID = [9, 14, 15, 16, 28, 37, 39, 40, 41, 53, 55, 58, 60, 61, 62, 65, 69, 103, 108, 109, 122, 124, 131, 133, 138, 139, 143, 145];
  var PS_SOL = [72, 127];
  var PS_EXILE = [44, 74, 79, 80, 85, 102, 137];
  var PS_RETURN = [107, 120, 126, 129, 130];
  function chronology() {
    var out = [], used = {};
    function span(id, a, b) { for (var c = a; c <= b; c++) out.push([id, c]); }
    function mark(list) { for (var i = 0; i < list.length; i++) used[list[i]] = 1; }
    function pss(list) { mark(list); for (var i = 0; i < list.length; i++) out.push(["psa", list[i]]); }
    span("gen", 46, 50);
    span("exo", 1, 40);
    span("lev", 1, 8);
    span("job", 1, 42);
    span("lev", 9, 27);
    span("num", 1, 36);
    span("deu", 1, 34);
    pss(PS_MOSES);
    span("jos", 1, 24);
    span("jdg", 1, 21);
    span("rut", 1, 4);
    span("1sa", 1, 17);
    pss(PS_YOUTH);
    span("1sa", 18, 24);
    pss(PS_FLIGHT);
    span("1sa", 25, 31);
    span("2sa", 1, 7);
    pss(PS_ROYAL);
    span("2sa", 8, 12);
    pss(PS_PEN);
    span("2sa", 13, 24);
    pss(PS_DAVID);
    span("1ch", 1, 29);
    span("1ki", 1, 10);
    span("pro", 1, 31);
    span("ecc", 1, 12);
    span("sng", 1, 8);
    pss(PS_SOL);
    span("1ki", 11, 11);
    span("2ch", 1, 9);
    // Exile and return psalms are reserved for their own centuries; everything else is the temple hymnbook.
    mark(PS_EXILE);
    mark(PS_RETURN);
    var temple = [];
    for (var i = 1; i <= 150; i++) if (!used[i]) temple.push(i);
    pss(temple);
    span("1ki", 12, 16);
    span("2ch", 10, 16);
    span("1ki", 17, 22);
    span("2ch", 17, 20);
    span("2ki", 1, 13);
    span("2ch", 21, 24);
    span("jon", 1, 4);
    span("2ki", 14, 14);
    span("2ch", 25, 25);
    span("amo", 1, 9);
    span("hos", 1, 14);
    span("2ch", 26, 28);
    span("2ki", 15, 17);
    span("tob", 1, 14);
    span("2ki", 18, 20);
    span("2ch", 29, 32);
    span("isa", 1, 39);
    span("mic", 1, 7);
    span("nah", 1, 3);
    span("zep", 1, 3);
    span("hab", 1, 3);
    span("2ki", 21, 23);
    span("2ch", 33, 35);
    span("jer", 1, 52);
    span("2ki", 24, 25);
    span("2ch", 36, 36);
    span("oba", 1, 1);
    span("lam", 1, 5);
    span("bar", 1, 6);
    pss(PS_EXILE);
    span("jdt", 1, 16);
    span("ezk", 1, 48);
    span("dan", 1, 14);
    span("isa", 40, 66);
    span("ezr", 1, 6);
    span("hag", 1, 2);
    span("zec", 1, 8);
    span("est", 1, 16);
    span("ezr", 7, 10);
    span("neh", 1, 13);
    pss(PS_RETURN);
    span("zec", 9, 14);
    span("mal", 1, 4);
    span("jol", 1, 3);
    span("sir", 1, 51);
    span("1ma", 1, 16);
    span("2ma", 1, 15);
    span("wis", 1, 19);
    span("mat", 1, 28);
    span("mrk", 1, 16);
    span("luk", 1, 24);
    span("jhn", 1, 21);
    span("act", 1, 14);
    span("gal", 1, 6);
    span("act", 15, 18);
    span("1th", 1, 5);
    span("2th", 1, 3);
    span("act", 19, 20);
    span("1co", 1, 16);
    span("2co", 1, 13);
    span("rom", 1, 16);
    span("act", 21, 28);
    span("eph", 1, 6);
    span("php", 1, 4);
    span("col", 1, 4);
    span("phm", 1, 1);
    span("heb", 1, 13);
    span("1ti", 1, 6);
    span("tit", 1, 3);
    span("2ti", 1, 4);
    span("jas", 1, 5);
    span("1pe", 1, 5);
    span("2pe", 1, 3);
    span("1jn", 1, 5);
    span("2jn", 1, 1);
    span("3jn", 1, 1);
    span("jud", 1, 1);
    span("rev", 1, 22);
    span("gen", 1, 45);
    return out;
  }
  function readingPlan(books) {
    var by = {}, seq = chronology();
    (books || []).forEach(function (b) { by[b.id] = b; });
    return seq.map(function (p) {
      var b = by[p[0]];
      return { book: p[0], name: b ? b.name : p[0], chapter: p[1], usccb: b ? b.usccb : "" };
    });
  }
  // Where a chapter illustration is anchored. Every 10th verse, and for a chapter
  // shorter than 10 verses, once, after the midpoint (so an 8-verse chapter still has a picture).
  function sceneAnchors(n) {
    var a = [], k;
    n = n | 0;
    for (k = 10; k <= n; k += 10) a.push(k);
    if (n > 0 && n < 10) a.push(Math.ceil(n / 2));
    return a;
  }
  var api = { nextStream: nextStream, streamForToday: streamForToday, countdown: countdown, ROLLOVER_HOURS: ROLLOVER_HOURS, todayNY: todayNY, compute: compute, addDays: addDays, diffDays: diffDays, nabreLink: nabreLink, knotsDay: knotsDay, KNOTS_START: KNOTS_START, saintsNovenaDay: saintsNovenaDay, SAINTS_NOVENA_START: SAINTS_NOVENA_START, dwynwenDay: dwynwenDay, DWYNWEN_START: DWYNWEN_START, novenaDate: novenaDate, novenaShownOn: novenaShownOn, roundDayDate: roundDayDate, readingPlan: readingPlan, sceneAnchors: sceneAnchors, chronology: chronology };
  if (typeof module !== "undefined") module.exports = api; else root.NovenaLogic = api;
})(this);
