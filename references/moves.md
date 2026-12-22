# Moves

Six steering moves, three reviews. Each takes one target: a section, a component, or the whole page.
Name the target out loud before you touch it. "Make it better" is not a target.

---

## reference <world or subject>

For the moment before you build, when the page still has no idea in it.

1. Find three sites: one in the world, one in the category, one from far away with the move you want. See `library.md`.
2. For each, write one line: the mechanism you take, the thing you refuse.
3. Pick the single move that is new to you. Build that before anything else.
4. If the board changes no decision in the brief, look again.

Do not: collect twenty links, or copy a whole page. Three is the limit.

Stop when one mechanism has a place in the brief.

---

## copyfix <page or section>

For copy that passes the gate and still sounds written by a machine.

1. Run `node scripts/tasty.mjs copy index.html`.
2. Every stock phrase gets replaced by the real thing: the object, the number, the street, the hour, the name.
3. Kill any sentence that could sell another business. If it survives a swap of the subject, it is not yours.
4. Read the headings alone, top to bottom. They should tell the story without the body text.
5. Three sentences in a row with the same shape? Break one.

Do not: add a joke to hide a vague line. Replace the line.

Stop when every sentence could only be about this subject.

---

## bolder <target>

For a page that passes every rule and makes nobody stop.

1. Find the largest thing already on the screen. Make it 1.5× bigger, or give it the whole width.
2. If the target is a section, remove one of its two ideas. A bolder section is usually a smaller one.
3. Break the grid once: let one element cross the margin, overlap a picture, or sit off-centre.
4. Change the copy last. One short line beats a longer explanation of the same thing.

Do not: add an accent colour, add a shadow, add an animation. Those read as effort, not confidence.

Stop when the target is the first thing the eye finds on the page.

---

## quieter <target>

For a page where two or three things shout at once.

1. List what is loud: big type, an accent colour, a moving element, a heavy picture.
2. Keep the single loudest idea. Pull everything else down one step: smaller, greyer, stiller.
3. Delete the second accent colour if there is one.
4. Re-check contrast. Quiet is not faint: body text stays at 4.5:1.

Stop when the page has one voice and the quiet parts still read.

---

## typeset <target>

For headings that are big because a rule said so.

1. Write the size ladder: display, section head, lead, body, label. Five steps, no more.
2. Every step must be at least 1.3× the one below it, or it is not a step.
3. Set tracking by size: tighter as it grows (−0.02em to −0.04em), open at small sizes.
4. Set line-height by size: 0.95–1.05 for display, 1.15 for heads, 1.5–1.65 for body.
5. Check the measure on body text: 35–95 characters.
6. One weight jump is enough. Bold plus italic plus caps is three ideas.

Stop when you can cover the page, point at any text, and name its step.

---

## polish <target>

For a design that is right and edges that are loose.

Go in this order, and stop when the list is clean:

1. **Gaps.** One spacing scale. Every vertical gap is a multiple of the base (usually 8px).
2. **Edges.** Every hairline the same colour and width. Every picture the same crop logic.
3. **Alignment.** Every left edge lines up with one of two columns, no third.
4. **Optical fixes.** Arrows, quotes and punctuation hang outside the text box. Round letters overshoot.
5. **States.** Link hover, focus, active. Focus is instant and visible.
6. **Phone.** Re-read every heading at 390. Nothing overflows, nothing orphans one word.

Do not redesign in a polish pass. If a layout change is needed, say so and stop.

---

## critique

A scored review, not a list of opinions. Score 1–5, write one sentence of evidence per score.

| Axis | 1 | 3 | 5 |
|---|---|---|---|
| First screen | No idea lands | An idea lands, weakly | One idea, unmistakable, in under 2 seconds |
| Memory | Nothing to name | A nice picture | A signature element you can describe tomorrow |
| Fit | Any business could use it | Fits the category | Could only be this subject |
| Craft | Loose edges, broken phone | Clean but plain | Precise at 1440 and 390 |
| Truth | Invented facts | Real but unsourced | Every claim real and sourced, every gap marked |

Fix the lowest axis only. Then rescore. Do not fix three at once: you will lose what was working.

Where a visitor gets lost, bored or suspicious, write the line of the page it happens on. A critique with no location is a mood.

---

## audit

Technical, not visual. Run `check --render`, then read the report by tier.

- **Floor failures:** fix before anything else. They are safety, honesty or the fold.
- **Reflex warnings:** fix, or write the reason in `BRIEF.md`.
- **Finish notes:** take the cheap ones. Line length and tap size are cheap.
- **Then measure what the script cannot:** keyboard-only path through the page, one screen reader pass over the hero, images off (does the layout survive?), slow connection (is the first screen readable before the pictures?).

Report findings as P0 (blocks use), P1 (breaks on a common device), P2 (degrades quality), P3 (polish). Say which you fixed and which you left.

---

## harden

For a page about to meet real people.

1. Longest and shortest real content in every slot: a 60-character name, a missing price, a two-line address.
2. Empty states: no picture, no items, no result.
3. Error and success text, if the page has a form.
4. Zoom to 200%. Nothing clips, nothing overlaps.
5. Keyboard only: reach every control, see every focus ring, no trap.
6. Pictures off (block images in the browser): does the layout still hold, and does every picture leave its space?
7. Slow connection: is the first screen readable before the pictures arrive?
8. Dark mode only if the site claims it. Otherwise do not add one.
