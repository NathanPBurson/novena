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
  function compute(date, site, books) {
    var n = site.novena, r = site.reading, tot = n.totalDays;
    var diff = diffDays(n.anchorDate, date), day, cycle, status;
    if (n.loop) {                                                    // loops forever: Day 54 is followed by Day 1 (computed, no daily build)
      var k = n.anchorDay - 1 + diff;
      day = ((k % tot) + tot) % tot + 1; cycle = Math.floor(k / tot) + 1; status = "active";
    } else {
      day = n.anchorDay + diff; cycle = 1; status = day < 1 ? "waiting" : day > tot ? "done" : "active";
    }
    var phase = day <= n.petitionDays ? "petition" : "thanksgiving";
    var pd = Math.min(tot, Math.max(1, day));
    var mystery = site.mysteryMode === "novenaDay" ? CYCLE[(pd - 1) % 4] : WEEK[weekday(date)];
    // Scripture: one chapter a day, in order through the whole canon. Independent of the 54-day loop; with reading.loop it wraps from the last chapter back to Genesis 1.
    var idx = Math.max(0, diffDays(r.startDate, date)), total = 0, before = 0, seen = false;
    books.forEach(function (bk) { if (bk.id === r.startBook) { seen = true; before = total + r.startChapter - 1; } total += bk.chapters; });
    var pos = before + idx; if (r.loop) pos = pos % total;
    var reading = null;
    for (var b = 0, left = pos; b < books.length && !reading; b++) {
      if (left < books[b].chapters) reading = { book: books[b].id, name: books[b].name, chapter: left + 1, usccb: books[b].usccb };
      else left -= books[b].chapters;
    }
    var start = addDays(date, -(day - 1));
    return { date: date, day: day, cycle: cycle, prayerDay: pd, status: status, phase: phase, mystery: mystery,
      surrenderDay: (pd - 1) % 9 + 1, knotsDay: knotsDay(date), saintsNovenaDay: saintsNovenaDay(date), readingIndex: idx, reading: reading, startDate: start, endDate: addDays(start, tot - 1) };
  }
  // Mary, Undoer of Knots: continual 9-day novena. Day 1 = 2026-11-29, loops forever; null before the start date.
  var KNOTS_START = "2026-11-29";
  function knotsDay(date) { var k = diffDays(KNOTS_START, date); return k < 0 ? null : k % 9 + 1; }
  // St. Jude, St. Pio, St. Joan of Arc, and St. Thomas: nine nights only. Day 1 = 2026-12-06, Day 9 = 2026-12-14; null outside that window (does not loop).
  var SAINTS_NOVENA_START = "2026-12-06";
  var SAINTS_NOVENA_END = "2026-12-14";
  function saintsNovenaDay(date) { var k = diffDays(SAINTS_NOVENA_START, date); return (k < 0 || k > 8) ? null : k + 1; }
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
  var api = { nextStream: nextStream, streamForToday: streamForToday, countdown: countdown, ROLLOVER_HOURS: ROLLOVER_HOURS, todayNY: todayNY, compute: compute, addDays: addDays, diffDays: diffDays, nabreLink: nabreLink, knotsDay: knotsDay, KNOTS_START: KNOTS_START, saintsNovenaDay: saintsNovenaDay, SAINTS_NOVENA_START: SAINTS_NOVENA_START, SAINTS_NOVENA_END: SAINTS_NOVENA_END };
  if (typeof module !== "undefined") module.exports = api; else root.NovenaLogic = api;
})(this);
