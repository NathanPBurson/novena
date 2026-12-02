# More Info panel (restored Dec 2 2026)

Every day page ends with a **More Info · Book N** panel, built from `data/moreinfo.json` by `moreInfo()` in `build_pages.js`.
It is the Oct 24 "Bible in a Year" panel (commit `bfbea6b`) with the podcast material removed: Where we are, Reflection,
Commentary & notes (Catechism paragraph, a Church Father only where Haydock cites one, 1 to 3 Haydock notes), Joan's note,
For prayer, Discussion Questions, sources. No Fr. Mike, Ascension Press, Cavins, "Day N", or episode links.

To add a chapter, add `"book:N": {title, reflection, ccc{n,text}, father?{who,work,url,text}, haydock[{ref,url,text}], question, questions[2-3], joan?}`
to `data/moreinfo.json` (completeness is defined in `tools/moreinfo_format.js`), check the Catechism paragraph against
https://www.vatican.va/archive/ENG0015/_INDEX.HTM and the Haydock note at https://haydockcommentary.com/<book>-<n>,
and add one real collage after every tenth verse to `data/scenes.json` (`tools/fetch_art.py`, then `tools/build_collages.py`).
`tools/nightly_fill.js` will not plan a day whose chapter lacks a complete entry or its own art, and it never clones another chapter's collage.
