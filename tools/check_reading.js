// Checks the Catholic chronological reading cycle and the full-color rule for Job 1–7.
// Usage: node tools/check_reading.js
const fs = require("fs"), path = require("path");
const R = path.join(__dirname, "..");
const L = require(path.join(R, "js/logic.js"));
const site = require(path.join(R, "data/site.json"));
const C = require(path.join(R, "data/content.json"));
const color = require("./color_guard.js");
let ok = true;
const t = (c, msg) => { ok = ok && !!c; console.log(c ? "PASS" : "FAIL", msg); };

// The schedule that was live through 2026-12-12: canonical book order, one chapter a day from Genesis 46.
function canonical(date) {
  const idx = L.diffDays(site.reading.startDate, date);
  let before = 0;
  for (const b of C.books) {
    if (b.id === site.reading.startBook) { before += site.reading.startChapter - 1; break; }
    before += b.chapters;
  }
  let left = before + idx;
  for (const b of C.books) {
    if (left < b.chapters) return { book: b.id, name: b.name, chapter: left + 1 };
    left -= b.chapters;
  }
  return null;
}

const plan = L.readingPlan(C.books);
const seen = new Map();
const dups = [], missing = [];
for (const p of plan) {
  const k = p.book + ":" + p.chapter;
  if (seen.has(k)) dups.push(k);
  seen.set(k, (seen.get(k) || 0) + 1);
}
for (const b of C.books) for (let c = 1; c <= b.chapters; c++) if (!seen.has(b.id + ":" + c)) missing.push(b.id + ":" + c);
const files = fs.readdirSync(path.join(R, "bible/cpdv")).filter(f => f.endsWith(".json"));
t(files.length === 73 && C.books.length === 73, "73 Catholic books in content.json and bible/cpdv");
t(plan.length === 1334 && dups.length === 0 && missing.length === 0, "full cycle has each of the 1334 chapters once" + (missing.length ? " missing " + missing.slice(0, 8).join(", ") : "") + (dups.length ? " dups " + dups.slice(0, 8).join(", ") : ""));

let frozen = true;
for (let d = "2026-10-21"; d <= "2026-12-12"; d = L.addDays(d, 1)) {
  const got = L.compute(d, site, C.books).reading, old = canonical(d);
  if (!got || got.book !== old.book || got.chapter !== old.chapter) { frozen = false; console.log("  shift", d, got && got.book, got && got.chapter, "was", old.book, old.chapter); }
}
t(frozen, "2026-10-21 through 2026-12-12 match the previous canonical chapters (Genesis 46 through Leviticus 8)");

const at = d => { const r = L.compute(d, site, C.books).reading; return r.book + " " + r.chapter; };
t(at("2026-12-12") === "lev 8" && at("2026-12-13") === "job 1" && at("2026-12-14") === "job 1" && at("2026-12-16") === "job 1" && at("2026-12-17") === "job 2" && at("2026-12-22") === "job 7", "Dec 12 is Leviticus 8; Dec 13 is Job 1; vacation pause Dec 14-16 holds Job 1; Job 2 resumes Thu Dec 17 and Job 7 lands Dec 22 (Nathan, Dec 15 2026)");
let jobRun = true;
if (at("2026-12-14") !== "job 1" || at("2026-12-15") !== "job 1" || at("2026-12-16") !== "job 1") jobRun = false;
for (let i = 0; i < 42; i++) if (at(L.addDays(i === 0 ? "2026-12-13" : "2026-12-16", i)) !== "job " + (i + 1)) jobRun = false;
t(jobRun && at("2027-01-26") === "job 42" && at("2027-01-27") === "lev 9", "Job 1–42 run through 2027-01-26 (3-day vacation pause Dec 14-16), and 2027-01-27 resumes at Leviticus 9");

const end = L.addDays("2026-10-21", plan.length - 1);
t(at(L.addDays(end, 3)) === "gen 45" && at(L.addDays(end, 4)) === "gen 46", "the cycle ends at Genesis 45 and wraps to Genesis 46 (3 days later after the Dec 14-16 vacation pause)");

function first(id) {
  const i = plan.findIndex(p => p.book === id);
  return { i, date: L.addDays("2026-10-21", i), ch: plan[i].chapter, name: plan[i].name };
}
const marks = ["num", "deu", "jos", "jdg", "rut", "pro", "ecc", "sng", "tob", "jdt", "bar", "ezk", "dan", "ezr", "neh", "est", "hag", "mal", "wis", "sir", "1ma", "2ma", "mat", "mrk", "luk", "jhn", "act", "gal", "rom", "jas", "rev"];
console.log("-- milestones (first chapter of each book on this cycle) --");
for (const id of marks) { const m = first(id); console.log("  " + m.date + "  " + m.name + " " + m.ch); }
const psa90 = plan.findIndex(p => p.book === "psa" && p.chapter === 90);
const afterDeu = plan.findIndex(p => p.book === "deu" && p.chapter === 34);
t(psa90 === afterDeu + 1, "Psalm 90 (the prayer of Moses) follows Deuteronomy 34");
const i1sa17 = plan.findIndex(p => p.book === "1sa" && p.chapter === 17);
const i1sa18 = plan.findIndex(p => p.book === "1sa" && p.chapter === 18);
t(plan.slice(i1sa17 + 1, i1sa18).some(p => p.book === "psa"), "Davidic psalms are interleaved inside 1 Samuel (after chapter 17)");
const i2sa7 = plan.findIndex(p => p.book === "2sa" && p.chapter === 7);
const i2sa8 = plan.findIndex(p => p.book === "2sa" && p.chapter === 8);
t(plan.slice(i2sa7 + 1, i2sa8).some(p => p.book === "psa"), "royal psalms follow 2 Samuel 7, before 2 Samuel 8");
const i1ki10 = plan.findIndex(p => p.book === "1ki" && p.chapter === 10);
const i1ki11 = plan.findIndex(p => p.book === "1ki" && p.chapter === 11);
const mid = plan.slice(i1ki10 + 1, i1ki11).map(p => p.book);
t(mid.includes("pro") && mid.includes("ecc") && mid.includes("sng"), "Proverbs, Ecclesiastes, and the Song of Songs sit with Solomon, between 1 Kings 10 and 11");
const gal = first("gal").i, act15 = plan.findIndex(p => p.book === "act" && p.chapter === 15);
t(gal < act15 && plan.slice(plan.findIndex(p => p.book === "act" && p.chapter === 14) + 1, act15).some(p => p.book === "gal"), "Galatians is read inside Acts, after chapter 14 and before chapter 15");

const build = fs.readFileSync(path.join(R, "build_pages.js"), "utf8");
const nightly = fs.readFileSync(path.join(R, "tools/nightly_fill.js"), "utf8");
t(build.includes('require("./js/logic.js")') && build.includes("L.compute(") && build.includes("L.sceneAnchors("), "build_pages.js uses logic.js for the schedule and the short-chapter image anchor");
t(nightly.includes('require(R+"/js/logic.js")') && nightly.includes("L.compute(") && nightly.includes("L.sceneAnchors(") && nightly.includes("color_guard"), "nightly_fill.js uses the same schedule, the same anchors, and the color guard");
t(JSON.stringify(L.sceneAnchors(8)) === "[4]" && JSON.stringify(L.sceneAnchors(22)) === "[10,20]" && JSON.stringify(L.sceneAnchors(1)) === "[1]", "a chapter under 10 verses is anchored at its midpoint (Leviticus 12 would be after verse 4)");

const scenes = require(path.join(R, "data/scenes.json")).scenes;
console.log("-- color check, Job 1–7 scene images --");
let colorOk = true;
for (let ch = 1; ch <= 7; ch++) {
  const ref = "job:" + ch;
  const n = require(path.join(R, "bible/cpdv/job.json")).chapters[ch - 1].length;
  const anchors = L.sceneAnchors(n);
  for (const k of anchors) {
    const s = scenes.find(x => x.ref === ref && x.after === k);
    if (!s || !s.image) { colorOk = false; console.log("FAIL", ref, "missing scene after", k); continue; }
    const file = path.join(R, s.image);
    if (!fs.existsSync(file)) { colorOk = false; console.log("FAIL", s.image, "missing file"); continue; }
    const r = color.classify(file);
    console.log("  " + (r.ok ? "FULL_COLOR" : r.kind.toUpperCase()) + "  " + ref + " after v" + k + "  " + s.image + "  mean=" + r.mean + " variety=" + r.variety);
    if (!r.ok) colorOk = false;
  }
}
t(colorOk, "every Job 1–7 chapter image is full color (not grayscale, not sepia)");

// Leviticus 9–15 notes stay in moreinfo for when Leviticus resumes.
const MI = require(path.join(R, "data/moreinfo.json"));
t([9, 10, 11, 12, 13, 14, 15].every(n => MI.chapters["lev:" + n]) && [1, 2, 3, 4, 5, 6, 7].every(n => MI.chapters["job:" + n]), "Job 1–7 More Info is present, and Leviticus 9–15 entries are kept");

console.log(ok ? "ALL PASS" : "FAILED");
process.exit(ok ? 0 : 1);
