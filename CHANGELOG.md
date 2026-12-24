## 9.0.0 — the corpus: 6,295 winners, counted

- **The skill got bigger, on purpose.** v8 could study one page. v9 knows the field. A new
  corpus holds **6,295 Awwwards Sites of the Day** from 2009-06-01 to 2026-10-28, with date, jury
  score, the four sub-scores, award flags, categories, tags, technology, country, palette and the
  studio's own description — plus a **deep sample of 732** entries with live URLs, palettes, per-site
  font families and the element shots studios submit, and a font census of 525 sites and an asset
  probe of 51. `node scripts/harvest-winners.mjs` rebuilds all of it from two public projects;
  `node scripts/atlas.mjs` computes `data/atlas.json`. The full JSONL is not committed (about 5 MB);
  the atlas is, so the numbers survive with no network.
- **Ten chapters of rules, each with its source.** `references/atlas/`: how the corpus was made,
  the award ladder, type, colour, layout, motion, the 24 blocks, copy, build, craft. Every number
  in them comes from `data/atlas.json`, and the chapters say where the data is thin.
- **What the numbers killed.** The jury score band is narrow (p10 7.07, p50 7.39, p90 7.72), so a
  score is not a to-do list. Tag choice does not predict a score (best lift +0.13, worst drag
  −0.06). WebGL buys +0.05 to +0.15 of a point, not a win. Usability is the lowest sub-score in
  every slice (7.13 in the field, 7.54 at the top), and creativity separates the top most (+0.61).
  Colour tags lean black (2,601 tag black, 2,564 white) but the 31 measured recent captures are 49%
  dark, 51% light, so the "always black" default is wrong.
- **A protocol for weak models.** `references/protocol.md` is nine numbered steps with a check
  after each one, built on `references/protocol/starter/`: a finished page (hero, about, index list
  with hover preview, live canvas with a still fallback, contact, footer, progress rule, focus
  rings, reduced motion, the gate stamp) that a model edits instead of inventing. Plus
  `references/protocol/pass.md`, twenty yes/no questions. A small model never starts from an empty
  file again.
- **`scripts/slop-lint.mjs`.** 25 checks in one second, no browser: banned copy, placeholder text,
  one h1, alt text, display size, named fonts, template purple, gradients, reduced motion, focus
  rings, hover states, remote scripts, utility frameworks, card rows, dead links, full first screen,
  body word count, and **contrast read from `--ground` / `--ink`**. Exit 1 on any FAIL.
- **Tested on two builds, then fixed.** Two agents built a ferry timetable and a type foundry from
  the protocol alone. Both reached 0 lint FAIL. Between them they found thirteen defects in the
  starter and the protocol, all fixed here: the hero grid created two implicit columns and pushed
  the display off-centre; the contact action stretched to 1,300px; the reveal animation hid whole
  sections from a stitched capture and from print (now gated on `.js`, with a 3s fallback and print
  rules); the plate overflowed sideways under 720px; `S23` flagged every in-page anchor as a dead
  link; `S02` flagged an honest "placeholder" label; the protocol never mentioned the gate stamp or
  `data-tasty="signature"` — both floor rules; step 1 asked for "seven lines" and listed five;
  there was no way to measure contrast or height without a browser; the rAF budget was already spent
  by the starter; and the block list disagreed with itself on six versus eight.
- **Verified.** Starter page: slop-lint 24 pass, 0 warn, 0 fail; gate 0 FAIL, 27 PASS, 1 WARN,
  3 NOTE. The type foundry build: 25 pass, 0 fail; gate 0 FAIL. The ferry build still carries the
  4 FAILs it earned before the stamp rule was written into the protocol — that gap is the reason
  step 0 now lists the stamp.

## 8.0.0 — study a real page, rebuild it, score it

- **The loop is the skill.** v8 opens with six steps and makes them the method: pick a real page
  (`awwwards.mjs list`, `parity.mjs capture`), read its numbers (`guide`), board three mechanisms,
  rebuild that frame with new words and drawn art, score band by band (`score`), then gate. The deck
  is still there for work with no reference, but it is no longer the front door.
- **The five numbers.** Before any code you write ground and ink, display and body size, page height
  and section offsets, the grid, and the artwork boxes into `BRIEF.md`. The guide prints all five.
- **The fifteen demo pages are gone.** `thread-complete`, `thread-start`, `room-complete`,
  `press-complete`, `tock-complete`, `mend-complete`, `specimen-complete`, `orbit-complete`,
  `reel-complete`, `kiln-complete`, `static-complete`, `dusk-complete`, `tide-complete`,
  `windrose-complete` and `ferry-complete` are removed. `thread.md`, `stage-guide.md` and
  `active-theory.md` keep their measured systems and recipes and now say what was removed.
- **One new example: `references/baseline-rebuild/`.** A measured rebuild of Baseline Studio
  (Awwwards Site of the Day, 20 Dec 2026): grey ground `#cbcbcb`, one hairline splitting the page at
  799px, a 47px Inter Tight headline against a low-left action pair, a fixed claim bar, a label that
  prints itself on canvas (`data-tasty="signature"`), a grain layer with a real on/off control, a
  three-pass spine the visitor scrubs with a range control (`data-tasty="structure"`,
  `data-manip="scrub"`), three drawn pass plates, three before/after shelf stills, a drawn closing
  panel and a cut-off footer lettermark. Demo copy throughout; `BRIEF.md` records the five numbers,
  the waivers and the critique.
- **The capture stopped lying about pinned pages.** `capture` and `score` took one `fullPage`
  screenshot. On a pinned site that shot draws the pinned screen once and leaves every band below it
  blank, so the reference was scored as an empty page and a rebuild was measured against it. Both
  sides now use `scrollStitch` (`scripts/lib.mjs`): one screenshot per screenful as the page is
  scrolled, stitched in order at 720px wide. Re-captured, Baseline Studio is 17,185px in 23 bands,
  not the blank 12,721px picture it was.
- **Parity score: 39** (pixels 13, palette 77, type 85, rhythm 87; 14,994px against 17,185px). Type
  credit is earned because Inter and Inter Tight load from Google Fonts. Pixels are low and the
  reason is plain: the rebuild covers the first screen, the three-pass spine and the client board,
  not the reference's forty sections of case cards.
- **The capture walks the page one screen at a time**, and both sides are read the same way, so a
  pinned or animated site is scored as a visitor sees it.

## Earlier entries

6.17.0 and before are in the git history of this file. Each release is archived at the
commit that shipped it; `git log --follow CHANGELOG.md` lists them.
