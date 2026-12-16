# The Lost Sheep Language School

Free, client-side flashcards at `/language/` on the Pio's Lost Sheep prayer/reading site
(live: https://nathanpburson.github.io/novena/language/). No account; progress and the daily
streak are saved in the browser's localStorage under `lostSheepLangSchool.v1`.

## Files
- `index.html`, `language.css`, `language.js`: the page and the SM-2 scheduler.
- `decks/manifest.json`: the list of decks shown on the page. Add a deck by dropping a JSON file in `decks/` and adding one entry here.
- `decks/latin-mass.json`: Latin Mass prayers and responses (43 cards). Latin follows the Missale Romanum, editio typica tertia (2002), Ordo Missae; Gloria Patri and Ave Maria from preces-latinae.org. Pronunciation is ecclesiastical, CAPITALS = stressed syllable.
- `decks/word-of-the-day.json`: generated from the Gazette's `/workspace/feed_merge/language_lessons.json`.
- `img/`: Joan with Wilson (from Joan_Files/lore/joan_look/windwaker_poses, ww_joan_07 and ww_joan_02).
- `tools/build_word_of_day.js`: builds the Word of the Day deck.

## Deck JSON format
```json
{ "id": "my-deck", "title": "My Deck", "language": "Latin", "description": "...",
  "cards": [ { "id": "unique-id", "front": "...", "meaning": "...", "pronunciation": "...", "example": "...", "group": "optional", "joke": "optional" } ] }
```
Card ids must stay stable: progress is keyed by `deckId:cardId`.

## Refresh the Word of the Day deck
1. `node language/tools/build_word_of_day.js` (from the repo root). Optional: `--src <file>`, `--out <file>`.
   If the lessons file does not exist yet, the deck is written with 0 cards and the page shows "coming soon".
2. Commit `language/decks/word-of-the-day.json` and push to `main`; GitHub Pages redeploys.

Input format: a list of `{date, language, word, ...}` (or `{"lessons": [...]}`). Recognised optional fields:
meaning / translation / english / definition; pronunciation / pron / say; example / example_sentence / sentence;
example_meaning / example_translation; joke. Duplicate language+word pairs are skipped.

## Scheduling (SM-2)
Again = quality 2: the card repeats in about a minute and comes back later in the session.
Good = 4, Easy = 5. First Good interval 1 day, second 4 days, then interval x ease factor (Easy: 3, 6, then x1.3).
New cards: 10 per deck per day. Streak: +1 for the first review on a new day if yesterday was studied, else restarts at 1.
