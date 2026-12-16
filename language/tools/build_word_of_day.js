#!/usr/bin/env node
// Build the "Word of the Day" deck for The Lost Sheep Language School from the Gazette's daily language cards.
//
//   node language/tools/build_word_of_day.js [--src /path/to/language_lessons.json] [--out language/decks/word-of-the-day.json]
//
// Input: /workspace/feed_merge/language_lessons.json, a list of {date, language, word, ...}.
// The Gazette may add more fields; these names are all accepted (first one found wins):
//   word / phrase / term            -> front of the card
//   meaning / translation / english / definition -> meaning
//   pronunciation / pron / say      -> pronunciation in plain English letters
//   example / example_sentence / sentence -> example
//   example_meaning / example_translation -> example translation (optional)
//   joke                            -> Joan's joke (optional)
//   language, date                  -> shown as a tag
// If the input file is missing, the deck is written with zero cards and the page shows a friendly
// "coming soon" note. Safe to re-run any time; it rewrites only the output deck file.
"use strict";
const fs = require("fs"), path = require("path");
const args = process.argv.slice(2);
const opt = (k, d) => { const i = args.indexOf(k); return i >= 0 && args[i + 1] ? args[i + 1] : d; };
const SRC = opt("--src", "/workspace/feed_merge/language_lessons.json");
const OUT = path.resolve(opt("--out", path.join(__dirname, "..", "decks", "word-of-the-day.json")));

const pick = (o, keys) => { for (const k of keys) { if (o && o[k] != null && String(o[k]).trim() !== "") return String(o[k]).trim(); } return ""; };
const slug = s => s.normalize("NFC").toLowerCase().replace(/[^a-z0-9\u3040-\u30ff\u4e00-\u9fff]+/g, "-").replace(/^-|-$/g, "") || "x";

let lessons = [], note = "";
if (fs.existsSync(SRC)) {
  try {
    const raw = JSON.parse(fs.readFileSync(SRC, "utf8"));
    lessons = Array.isArray(raw) ? raw : (Array.isArray(raw.lessons) ? raw.lessons : (Array.isArray(raw.items) ? raw.items : []));
    if (!lessons.length) note = "The Gazette lesson file exists but has no lessons yet.";
  } catch (e) { note = "The Gazette lesson file could not be read (" + e.message + ")."; }
} else {
  note = "No Gazette Word of the Day lessons yet.";
}

const seen = new Set(), cards = [];
for (const l of lessons) {
  if (!l || typeof l !== "object") continue;
  const word = pick(l, ["word", "phrase", "term"]);
  if (!word) continue;
  const language = pick(l, ["language", "lang"]) || "";
  const key = (language + "|" + word).toLowerCase();
  if (seen.has(key)) continue; // a word never repeats
  seen.add(key);
  const ex = pick(l, ["example", "example_sentence", "sentence"]);
  const exm = pick(l, ["example_meaning", "example_translation", "example_english"]);
  cards.push({
    id: "wotd-" + slug(language) + "-" + slug(word),
    group: language || "Word of the Day",
    front: word,
    meaning: pick(l, ["meaning", "translation", "english", "definition"]),
    pronunciation: pick(l, ["pronunciation", "pron", "say", "how_to_say"]),
    example: exm ? ex + " (" + exm + ")" : ex,
    joke: pick(l, ["joke"]),
    date: pick(l, ["date"]),
    language
  });
}
cards.sort((a, b) => (a.date || "").localeCompare(b.date || ""));

const deck = {
  id: "word-of-the-day",
  title: "Gazette Word of the Day",
  language: "French · Latin · Spanish · Japanese",
  description: "Every word from Joan's daily Word of the Day cards in the Gazette, gathered into one deck.",
  generated: new Date().toISOString(),
  source: SRC,
  note,
  cards
};
fs.mkdirSync(path.dirname(OUT), { recursive: true });
fs.writeFileSync(OUT, JSON.stringify(deck, null, 2) + "\n");
console.log("word-of-the-day:", cards.length, "cards ->", OUT, note ? "(" + note + ")" : "");
