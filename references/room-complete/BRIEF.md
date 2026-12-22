# BRIEF — Nadir, four rooms on one axis

**Concept:** a demo studio kept in one dark room; a ring is the index and the camera walks.

**Mode:** rebuild of a room stage, in the grammar measured from activetheory.net
(`references/active-theory.md`). Art, geometry, words and font are ours. No asset, name or logo of
theirs is used, and this is not a pixel copy of their engine.

**Palette:** ground `#04080a` · ink `#eef4f4` · quiet `#9fb2b6` · faint `#56686d` · accent `#7dc2f0`.
Colour inside the room comes from the drawn panels, not from CSS.

**Type:** Geist for statements, Geist Mono for the index and meta. The biggest word in the room is a
0.28-unit cap height seen from eight units, which reads as a title, not a poster.

**Composition:** stations on one depth axis at z 0 / −40 / −80 / −120. Nothing is centred as a stack;
the index sits bottom-left, the room's own words hang at the centre of each station.

**Signature:** a glass ring at station one. It is also the control: drag it, roll the wheel, or step
it with the arrow keys. `data-tasty="structure"` and `data-manip="turn"` sit on the dial.

**Structure:** `one-path` — the visitor reaches every station by moving one value, and the camera
does the walking. Remove the dial and the rooms become slides.

**Address:** the station is kept in the hash (`#1`–`#4`), written when it changes and read back on
load and on `hashchange`. A hash outside 1–4 falls back to the station on screen, and the address is
rewritten to it. `?station=N` still works when there is no hash.

**Motion:** camera eased at 0.075 per frame, pointer lean 0.30–0.55 units, idle wobble 0.05–0.11.
Reduced motion keeps the rooms but stops the lean and the breathe.

**Banned for this site:** a scrollbar behind a fixed canvas, a canvas with no DOM text, a nav that
needs a mouse, a fake "scroll down" hint, a purple gradient, cards on top of the stage.

**Truth:** Nadir, its four studies and its address are demo content. Replace them before publishing.

**Gate:** 0 FAIL, 0 WARN, 1 NOTE, 30 PASS. The NOTE is F31 — the page is a studio, not a place, so
the brochure test does not apply.
