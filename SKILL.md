---
name: tasty
description: "Design skill for making pages that look like a studio made them. v8 works from a real site: it captures a live reference with numbers (palette, type scale, section boxes, 400px bands), rebuilds that frame with new words and original drawn art, scores the rebuild band by band against the reference, and holds the result to a gate. Use when the user asks for a new site, page or microsite; when they point at a site they like; when they name a studio; or when they give a loose direction such as 3D, editorial or luxury. A fresh build with no reference still uses the deck, but the reference loop is the default."
argument-hint: "<what to build> | <url to study and rebuild> | study <url> | guide <slug> | score <slug> <page.html> | --studio <id> | --direction \"<words>\" | check <page.html>"
version: 8.0.0
metadata:
  license: MIT
  built_on:
    - "Impeccable — pbakaus/impeccable (Apache-2.0): craft floor, design vocabulary, slop tells, critique"
    - "Hallmark — Nutlope/hallmark (MIT): the Floor, the rotation log, slop lint"
    - "Anthropic frontend-design skill: subject-first direction, the hero test, one memorable element"
    - "Vercel web-design-guidelines (vercel-labs/agent-skills): labels, focus order, image sizing, tab order"
    - "Taste Skill — Leonxlnx/taste-skill: the reference board, multi-width inspection, the copy lint"
    - "UI UX Pro Max — nextlevelbuilder/ui-ux-pro-max-skill: the industry catalog and anti-patterns"
    - "Refactoring UI and Practical Typography: feature before shell, three heading levels, measure"
    - "Awwwards Sites of the Day (archive in references/awwwards.json): the target list this skill measures against"
---

# Tasty

Tasty makes a page look like a studio made it. Since 8.0.0 it does that the way a
designer does: **find a real page, measure it, rebuild it, score the result.** The
deck still exists for work with no reference, but it is no longer the front door.

Four ways AI sites go wrong:

1. **Slop.** Purple gradient, eyebrow label, three feature cards, invented stats.
2. **Bland.** Every rule followed, nothing remembered.
3. **Samey.** Passes every rule and looks like the last ten builds.
4. **Loose.** "Like that site" arrives as a hazy average of that site's category.

The loop in the next section fixes 3 and 4 directly, because it starts from a real
page and ends with a number. The Floor and the gate fix 1 and 2.

## The loop

Every build runs these six steps in order. Do not skip step 1 and do not end before
step 5.

### 1. Pick the target

A real page, measured. Three ways to get one:

```
node scripts/awwwards.mjs list --pages 3          # the Sites of the Day archive
node scripts/parity.mjs capture --winner <slug>   # measure the winner's live site
node scripts/parity.mjs capture <url> --id <slug> # measure any page the user points at
```

`capture` writes `references/winners/<slug>/`: `spec.json` (ground, palette, type
scale, families, sections, every visible block with x/y/w/h, artwork boxes, 400px
bands) plus a fold shot and the page as a visitor scrolls it — one screenshot per
screenful, stitched in order. A single `fullPage` shot is not that page: on a pinned
site it draws the one screen and leaves the rest blank, and the bands then described an
empty page. Both `capture` and `score` scroll and stitch, so the two sides are read the
same way. Studying a real page is a measurement job, not a mood board.

Rules for the target:

- Prefer a page whose *structure* is worth stealing, not just its skin. A page that
  is one photograph and a word wins awards; it teaches nothing you can rebuild.
- If the user names a site, that site is the target. Do not substitute.
- If the user says "like Awwwards", pick one specific winner and say which. "An
  award-winning feel" is not a target.
- Never republish a captured site, its files, its photographs, its type or its film.
  `references/winners/` is study material. `parity mirror` may be used locally for
  comparison only.

### 2. Read the numbers

```
node scripts/parity.mjs guide <slug>
```

The guide prints what the page *is*: height, ground, display size, body size, the
type ramp, the section stack with offsets, the exact boxes at 1440 wide, and the
artwork boxes. Write the five numbers you will build to into `BRIEF.md` before any
code:

1. **Ground and ink** (hex, from pixels, not from CSS).
2. **Display and body size** at 1440, and the family.
3. **Page height** and the offset of each section.
4. **The grid**: where the columns and hairlines actually sit.
5. **The artwork boxes**: what size, where, and what the visitor sees in them.

If `guide` prints `MOSTLY BAKED IMAGES`, say so before you build and read the
ceiling section below. A page of film cannot be rebuilt with type.

### 3. Board three mechanisms

One line each, in `BRIEF.md` under `## References`. A mechanism is how the page
works: a split that pins, a spine that scrubs, a number that counts, a grid that
breaks. Not a colour, not a font.

1. From the target: the mechanism you are rebuilding, named in a sentence.
2. From the target's category: what the visitor compares it against, and the cliché
   you refuse.
3. From somewhere else: the nearest good example of the same mechanism, so you can
   see the range.

Mechanism notes are in `references/moves.md` and `references/awwwards.md`.

### 4. Rebuild the frame, not the skin

Build the page in the target's order, at the target's measurements, with **your own
words and your own artwork**.

- **Same:** ground, ink, grid, column widths, section order and offsets, type sizes,
  line lengths, the density of each band, the place of the artwork boxes, the verb
  the page asks of the visitor.
- **Yours:** every sentence, every name, every number (or none), the mark, the
  artwork, the accent colour if the reference's is its brand.
- **Never:** the reference's photographs, film, 3D scenes, private fonts, logo or
  copy. Drawn ink at the same box counts in the score; pasted pictures do not ship.

Subject first. Write the five subject lines before the code (`references/craft.md`):
the one real thing, three true facts, two physical details, the visitor's job, the
category clichés to refuse. Facts are never invented. If the user gave none, use
clear placeholders and say so in the page and in the answer.

Then build. One page, tokens in `:root`, no build step, no library unless the user
already uses one. The hero is a poster: headline, one sentence, one action, visible
at 1440×900. The signature element (the thing a visitor remembers) is chosen before
layout and marked `data-tasty="signature"`.

### 5. Score, fix the worst band, score again

```
node scripts/parity.mjs score references/winners/<slug>/spec.json <page.html> --target 92
```

The scorer compares the whole page in 400px bands at 720px wide and returns four
axes:

| axis | what it reads | how to move it |
|---|---|---|
| **pixels** (62%) | ink overlap, band by band | put ink where the reference has ink; nothing more |
| **palette** (16%) | ground, ink, accents by area | match the ground exactly; let pictures carry colour |
| **type** (12%) | display size and named families | same display size, same public family, credit earned only when the face actually loads from a public host |
| **rhythm** (10%) | page height and section offsets | build to the measured offsets, not to taste |

Run at least three rounds. Each round: read the worst three bands, change one thing,
score again. Report the last number in the answer with the axes. "It feels close" is
not a score.

A rebuild tops out where the artwork tops out. Say the ceiling before the build:
structure alone lands near 70–80; a page whose words are baked into images loses the
pixel credit and the score says so. A copy (`parity mirror`, the site's own files kept
locally) scores 90–98 and is for study only, never for shipping.

### 6. Gate, then finish

```
node scripts/tasty.mjs check <page.html> --render --log tasty-log.json
node scripts/lint-stage.mjs <folder>      # any page with a canvas
```

Fix every FAIL, waive every WARN in one line in `BRIEF.md`, read the NOTE list and
take what makes the page better. Then look at the screenshots with fresh eyes and
answer four questions:

- Would this sit next to the target in a studio's index, or next to a template?
- What is the one thing I remember, and is it the signature?
- Where is the safest screen? Make that one braver or cut it.
- Does any sentence sound like a machine wrote it? Rewrite it.

Then the five scores, 1–5, in `BRIEF.md` under `## Critique`: **first screen**,
**memory**, **fit**, **craft**, **truth**. Fix the lowest one only. Under 4 is not
finished; 5 on all five is rare and you do not claim it.

## When there is no reference

Some jobs have no page to measure: a new product, a private brief, a client who says
"just make it good". Tasty still works, with the deck:

```
node scripts/tasty.mjs deal --subject "<what>" [--brief "<traits>"] --log tasty-log.json
node scripts/tasty.mjs deal --studio <id>          # a studio's system, new subject
node scripts/tasty.mjs deal --direction "<words>"  # loose words into a rule
node scripts/tasty.mjs direction "<words>"
```

A card deals archetype, world, type pair, colour logic, motion engine, material,
grid, signature, constraint and structure — a full design decision, so two builds do
not collide. A combo already in the log cannot be drawn again. Then run the same
steps 4–6. The deck is a starting point, not a result: if the first two deals fight
the subject, deal again and say why.

## The Floor (never waivable)

1. Every colour and every font goes through a token in `:root`. No literal colour or
   `font-family` after the token block.
2. Never `transition: all`. Never animate `width`, `height`, `top`, `left`. Transform
   and opacity only.
3. Never one italic word inside a roman heading.
4. `overflow-x: clip` on `html` and `body`. Never `hidden`, never `100vw` widths.
5. Image-bearing grid tracks use `minmax(0, 1fr)`; display heads carry
   `overflow-wrap: break-word; min-width: 0`.
6. Every interactive element has `:focus-visible`, appearing instantly.
7. Every animation has a `prefers-reduced-motion: reduce` fallback, and the content is
   visible with scripting off.
8. Never invent a metric, testimonial, logo wall, review or case count. A demo figure
   is labelled as a demo figure.
9. Never an eyebrow label; never tracked-uppercase small labels. Labels are the body
   face, smaller, sentence case, untracked.
10. Never a purple-to-blue gradient, a card inside a card, an emoji as an icon, or a
    hand-drawn browser window.
11. The hero's headline, one sentence and primary action are visible at 1440×900.
12. Roughly 80 words on one screen; the hero is the headline, one sentence and its
    actions.
13. The container is capped and centred: at 1920 the gutters grow, the content does not.
14. The HTML starts with the `<!-- tasty: … -->` stamp. The signature carries
    `data-tasty="signature"`; a structure carries `data-tasty="structure"`.
15. Display type is at least 3× body on desktop.
16. Ground, ink and at most two accents; at most 8 colour tokens. Colour comes from
    pictures, not decoration.
17. No template smell: at most one shadow on the page, cards are not the default
    composition, the category's cliché look is refused by name.

## The Bold Floor

Generic safety is the second failure. These are checked or judged in step 6.

- **B1 Scale.** One display gesture at least 3× body, ideally 5–15×, without apology.
- **B2 Big visual.** One large visual carries the page: a real picture at 45% of the
  viewport width or more, a full-bleed drawn panel, or a headline at 100px or more.
- **B3 Signature.** One marked element a visitor would remember, in the first screen.
- **B4 Composition.** At least one asymmetric or off-grid move; at most one centred
  heading group unless the world is a poster world.
- **B5 Restraint.** The chosen constraint is visible. A constraint you cannot see is
  not a constraint.
- **B6 Variation.** Face, ground and structure differ from your last three builds.
- **B7 Structure.** One idea changes how the page works, not how it looks. A rival
  could not copy it by swapping the words.
- **B8 Control.** The element that carries the structure is manipulated — scrubbed,
  dragged, turned, typed, held or stepped — and the state is written beside it. A
  disclosure is not a control.
- **B9 Parity.** When a reference is named, the build is scored against it and the
  number is in the answer, with what capped it.
- **B10 Place.** A page about a place carries a layer that moves by itself — light,
  weather, sound — with a mood per station.

## Three tiers

| tier | result | what you do |
|---|---|---|
| **Floor** | `FAIL` | Fix it. Never argue, never ship past it. |
| **Reflex** | `WARN` | Fix it, or give one line in `BRIEF.md` for why it stays. |
| **Finish** | `NOTE` | Advice. Take what makes the page better. |

## Commands

```
node scripts/parity.mjs capture --winner <slug>     measure a winner (or capture <url>)
node scripts/parity.mjs guide <slug>                the measured blueprint
node scripts/parity.mjs score <spec> <page.html>    band-by-band score and fix list
node scripts/parity.mjs mirror <slug>               the real page kept locally (study only)
node scripts/parity.mjs list                        captured references
node scripts/awwwards.mjs list --pages 3            the archive as a target list
node scripts/tasty.mjs check <page.html> --render   the gate (static + rendered)
node scripts/tasty.mjs shot <page.html>             screenshots at several widths
node scripts/tasty.mjs copy <page.html>             prose lint
node scripts/tasty.mjs deal --subject "<what>"      a card, when there is no reference
node scripts/tasty.mjs log --entry '<json>'         the rotation log
node scripts/lint-stage.mjs <folder>                canvas-page lint
```

`--render` needs `npm install` once. Without it the static rules still run.

Two captured winners are enough to start; capture more only when the target needs a
different mechanism.

## The measured record

Every number below came from `parity.mjs score` on a rebuild drawn in code, with the
reference's own art replaced by drawn art.

| rebuild | score | what capped it |
|---|---|---|
| `references/baseline-rebuild` (Baseline Studio, SOTD 20 Dec 2026) | **39** | 14,994px against 17,185px; it rebuilds the first screen, the three-pass spine and the client board, not the reference's forty sections of case cards. Its drawn plates carry far less ink at y 3,342–9,400 than the reference's photographs, so pixels 13; palette 77, type 85, rhythm 87 |
| `parity/casa-momo` | 82 | headline is an image, fonts private (type 0), drawn stills |
| `parity/signal-a-studio` | 79 | stand-in faces earn no type credit (type 0), headline drawn as SVG |
| `parity/quynh-folio` (layout only) | 69 | the illustration is a stand-in |
| `parity/sweet-tape` | 67 | mostly baked images, private Futura PT, 6 of 16 bands blank |

Read the pixels axis with the page in front of you. It scores ink where the reference
has ink, so a rebuild that covers part of a page, or draws line art where the reference
has photographs, scores low and is right to. Say that in the answer, and never inflate
the number.

## Files

- `SKILL.md` — this file: the loop, the floor, the gate.
- `scripts/parity.mjs` — capture, guide, score, mirror, sync.
- `scripts/parity-score.mjs`, `scripts/parity-bands.mjs` — the scorer and band maths.
- `scripts/ref.mjs` — a lighter capture and the four-axis fidelity score (`study`, `match`).
- `scripts/gate.mjs` — the static rules `F1`–`F31` and the rendered rules `R1`–`R17`.
- `scripts/tasty.mjs` — deal, check, shot, copy, log, worlds.
- `scripts/deck.mjs` — the deck: archetypes, type pairs, colour logics, motions,
  materials, grids, directions, studios, structures.
- `scripts/awwwards.mjs` — the archive reader.
- `scripts/lint-stage.mjs` — canvas-page lint.
- `scripts/lib.mjs` — local server, browser launch, scroll pass, GPU string.
- `references/baseline-rebuild/` — the v8 example: a measured rebuild of a real Site
  of the Day. Split hairline grid, grey ground, 47px display, a label printing itself
  on canvas, a grain layer with a real toggle, a scrubbed three-pass spine, drawn
  shelf stills, a drawn closing panel. Demo copy throughout.
- `references/baseline-rebuild/BRIEF.md` — the five numbers, the waivers, the critique.
- `references/winners/` — captured references (spec, shots). Study only, never shipped.
- `references/awwwards.md`, `awwwards.json` — the archive and the twelve mechanisms.
- `references/parity.md` — parity in full: copy vs rebuild, the loop, the ceiling.
- `references/clone.md` — the older clone loop (`study` → `CLONE.md` → `match`).
- `references/craft.md` — type, colour, composition, motion, copy, imagery.
- `references/worlds.md` — the deck's 12 worlds, 12 constraints, 14 signatures.
- `references/moves.md` — reference, copyfix, bolder, quieter, typeset, polish, critique.
- `references/directions.md` — loose words into rules; the 3D playbook.
- `references/industries.md` — site type, the cliché to refuse, the material that is yours.
- `references/library.md` — how to board three references and steal a mechanism.
- `references/studios.md` — fourteen studio systems.
- `references/checks.md` — the gate lists and troubleshooting `check --render`.

## Attribution

The anti-slop rules are adapted from Hallmark (Nutlope/hallmark, MIT) and Impeccable
(pbakaus/impeccable, Apache-2.0). Taste Skill (Leonxlnx/taste-skill) gives the
reference board and copy lint; Vercel web-design-guidelines the accessibility
checklist; UI UX Pro Max the industry catalog; Anthropic's frontend-design skill,
Refactoring UI and Practical Typography the craft rules. The target list and the
measurement loop come from Awwwards Sites of the Day, which are studied, measured and
rebuilt with new words and new art — never copied.
