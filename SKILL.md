---
name: tasty
description: "Design skill for building award-level websites, for any model. v9 carries a corpus of 6,295 Awwwards Sites of the Day with their scores, categories, tags, technology, palettes and fonts, turns it into measured rules (type, colour, layout, motion, copy, craft), and gives two ways to build: the measured rebuild loop for strong models, and the numbered small-model protocol with a finished starter, a slop linter and a 20-item pass list. Use for any request to build a site, page or microsite; when a reference site is named; for a studio or a direction such as 3D, editorial, luxury; and when a weak model must still produce work that does not look generated."
argument-hint: "<what to build> | <url to study and rebuild> | protocol <what to build> | study <url> | score <slug> <page.html> | lint <page.html> | check <page.html> | atlas"
version: 9.0.0
metadata:
  license: MIT
  built_on:
    - "Awwwards winners corpus (6,295 Sites of the Day, 732 deep entries, font census, asset probe) — studied, measured, never republished"
    - "Impeccable — pbakaus/impeccable (Apache-2.0): craft floor, design vocabulary, slop tells"
    - "Hallmark — Nutlope/hallmark (MIT): the Floor, the rotation log, slop lint"
    - "Anthropic frontend-design skill: subject-first direction, the hero test, one memorable element"
    - "Vercel web-design-guidelines (vercel-labs/agent-skills): labels, focus order, image sizing"
    - "Taste Skill — Leonxlnx/taste-skill: the reference board, multi-width inspection, the copy lint"
    - "UI UX Pro Max — nextlevelbuilder/ui-ux-pro-max-skill: the industry catalog and anti-patterns"
    - "Refactoring UI and Practical Typography: feature before shell, heading levels, measure"
---

# Tasty

Tasty makes a page look like a studio made it. It knows how because it counted:
**6,295 Awwwards Sites of the Day** from 2009 to 2026, plus 732 deep entries, a font
census of 525 sites and an asset probe of 51. The numbers are in `references/atlas/`,
the raw corpus rebuilds with one command, and every rule below follows from them.

Two ways to build. Pick one before you start — the wrong one is the most common failure.

| You are | Mode | Start at |
| --- | --- | --- |
| A strong model, or a page that must match a specific reference | **The measured loop** | `## The measured loop` |
| A small or cheap model, or any model that must not produce slop | **The protocol** | `references/protocol.md` |
| Fixing an existing page | **The pass list** | `references/protocol/pass.md` |
| Only judging work | **The atlas** | `references/atlas/09-craft.md` |

The protocol is not a beginner version. It is the version that survives a model with a
small attention budget: a finished starter instead of a blank page, nine numbered steps
with a check after each, a linter that fails the template look, and twenty yes/no
questions. A strong model using the protocol will beat a strong model improvising.

## What the corpus says (and three beliefs it kills)

| Belief | What 6,295 winners say |
| --- | --- |
| Copy the look | Winners share a parts list — hero, index, statement, footer, hover, transition — not a style. |
| Chase the jury score | The whole field sits between 7.07 (p10) and 7.72 (p90). Score cannot tell you what to fix. |
| You need 3D | WebGL is on 32% of recent sites that list a technology and buys +0.05 to +0.15 of a point. Half of probed winners load a 3D asset; the other half win without one. |

What actually separates the top: **creativity** (top decile +0.61) and **design**
(+0.49), while **usability** stays the lowest sub-score in the field (7.13) and at the
top (7.54). The lesson is blunt: build the idea, then make the flow unremarkable.

Measured shape of a winning page: **12,510px tall, 5 sections, 13 bands of 400px, 2 font
families, 6 sticky elements, display at 6.2× body, 16px body, 42% with a canvas, 49% of
bands on a dark ground, 51% light.** Red and warm accents are two thirds of all accents.
82% of the census self-hosts its fonts.

## The measured loop

Seven steps for a strong model, or when the user names a reference.

### 1. Pick the target

```
node scripts/awwwards.mjs list --pages 3          # the archive as a target list
node scripts/parity.mjs capture --winner <slug>   # measure a winner's live site
node scripts/parity.mjs capture <url> --id <slug> # measure any page
```

`capture` writes `references/winners/<slug>/`: `spec.json` (ground, palette, type scale,
families, sections, every visible box with x/y/w/h, artwork boxes, 400px bands), a fold
shot, and the page as a visitor scrolls it — one screenshot per screenful, stitched in
order. A single `fullPage` shot is not that page: on a pinned site it draws one screen
and leaves the rest blank.

Rules for the target:

- Prefer a page whose *structure* is worth stealing. One photograph and a word wins
  awards and teaches nothing you can rebuild.
- If the user names a site, that site is the target. Do not substitute.
- Never republish a captured site, its files, photographs, type or film.
  `references/winners/` is study material.

### 2. Read the numbers

```
node scripts/parity.mjs guide <slug>
```

Write the five numbers into `BRIEF.md` before any code: ground and ink (hex from
pixels), display and body size at 1440, page height and section offsets, the grid,
the artwork boxes. If it prints `MOSTLY BAKED IMAGES`, say so before you build: a page
of film cannot be rebuilt with type.

### 3. Choose the blocks

Open `references/atlas/06-blocks.md`. Pick 5 to 8 of the 24, and at most two of the
heavy ones (horizontal scrub, canvas stage, mask reveal). Write the list in `BRIEF.md`.

A mechanism is how the page works: a split that pins, a spine that scrubs, a number that
counts, a grid that breaks. Not a colour, not a font. Name the one mechanism before
layout, mark it `data-tasty="signature"`, and choose it before you style anything.

### 4. Build the frame, not the skin

Same ground, ink, grid, column widths, section order, type sizes, line lengths and
artwork boxes as the target. Your own words, names, numbers and drawn art. Subject
first: one real thing, three true facts, two physical details, the visitor's job, the
clichés to refuse. No library unless the user already uses one.

### 5. Score, fix the worst band, score again

```
node scripts/parity.mjs score references/winners/<slug>/spec.json <page.html> --target 92
```

| axis | weight | reads |
| --- | --- | --- |
| pixels | 62% | ink overlap, band by band |
| palette | 16% | ground, ink, accents by area |
| type | 12% | display size, named families that actually load |
| rhythm | 10% | page height and section offsets |

Three rounds minimum. Each round: read the worst three bands, change one thing, score
again. Report the number with its axes. A rebuild tops out where the artwork tops out:
structure alone lands near 70 to 80; a page whose words are baked into images loses the
pixel credit and the score says so.

### 6. Gate

```
node scripts/slop-lint.mjs <page.html>
node scripts/tasty.mjs check <page.html> --render --log tasty-log.json
node scripts/lint-stage.mjs <folder>      # any page with a canvas
```

Fix every FAIL, waive every WARN in one line in `BRIEF.md`, read the NOTEs. Then look at
the screenshots and answer four questions: would this sit next to the target in a
studio's index or next to a template; what do I remember and is it the signature; where
is the safest screen; does any sentence sound machine-written.

### 7. Critique

Five scores, 1 to 5, in `BRIEF.md`: first screen, memory, fit, craft, truth. Fix the
lowest only. Under 4 is not finished. 5 on all five is rare; do not claim it.

## The protocol (small models)

```
cat references/protocol.md          # nine steps, in order, with a check each
cp -r references/protocol/starter/. build/
node scripts/slop-lint.mjs build/index.html
```

The starter is a finished page — hero, about, index list with hover preview, live canvas
with a still fallback, contact, footer, progress rule, focus rings, reduced motion —
that the model *edits* rather than invents. Nine steps: bones, one sentence, six blocks,
tokens, words, the one mechanism, the small states, length, pass list, gate. Each step
ends in a command or a yes/no answer.

Never start a small model from an empty file. That is the single biggest cause of slop,
and the starter exists to remove it.

## The Floor (never waivable)

1. Every colour and font goes through a token in `:root`. No literal colour or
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
8. Never invent a metric, testimonial, logo wall, review or case count.
9. A label is a mono line at 10 to 12px: a coordinate, a date, an index, a fact. Never a
   marketing eyebrow ("INTRODUCING", "OUR PROCESS") above a headline.
10. Never a purple-to-blue gradient, a card inside a card, an emoji as an icon, or a
    hand-drawn browser window.
11. The hero headline, one sentence and primary action are visible at 1440×900.
12. The hero is 3 to 5 elements. Nothing else.
13. The container is capped: at 1920 the gutters grow, the content does not.
14. Display type is at least 6× body on desktop, and at least 56px.
15. Ground, ink, one accent, one surface. At most 8 colour tokens. The accent covers 5%
    of the page or less.
16. No template smell: at most one shadow, cards are not the default composition, the
    category's cliché look is refused by name.
17. Fonts are named and ideally self-hosted. `system-ui` alone is a FAIL.

## The Bold Floor

Generic safety is the second failure. Judged in step 7.

- **B1 Scale.** One display gesture at 6× body or more, without apology.
- **B2 Big visual.** One large visual carries the page: a real picture at 45% of the
  viewport width or more, a full-bleed drawn panel, or a headline at 100px or more.
- **B3 Signature.** One marked element a visitor would remember, in the first screen.
- **B4 Composition.** At least one asymmetric or off-grid move; at most one centred
  heading group.
- **B5 Restraint.** The chosen constraint is visible.
- **B6 Variation.** Face, ground and structure differ from your last three builds.
- **B7 Structure.** One idea changes how the page works, not how it looks.
- **B8 Control.** The element carrying the structure is manipulated — scrubbed,
  dragged, turned, typed, held — and its state is written beside it.
- **B9 Parity.** When a reference is named, the build is scored and the number is in the
  answer, with what capped it.
- **B10 Length.** Five sections, six thousand pixels minimum. A two-screen page is a
  demo.

## Three tiers

| tier | result | what you do |
| --- | --- | --- |
| **Floor** | `FAIL` | Fix it. Never argue, never ship past it. |
| **Reflex** | `WARN` | Fix it, or give one line in `BRIEF.md` for why it stays. |
| **Finish** | `NOTE` | Advice. Take what makes the page better. |

## Commands

```
node scripts/harvest-winners.mjs            rebuild the winner corpus (data/*.jsonl)
node scripts/atlas.mjs                      recompute data/atlas.json
node scripts/slop-lint.mjs <page.html>      the 25 fast slop checks, exit 1 on FAIL
node scripts/parity.mjs capture --winner <slug>   measure a winner
node scripts/parity.mjs guide <slug>        the measured blueprint
node scripts/parity.mjs score <spec> <page.html>  band-by-band score
node scripts/tasty.mjs check <page.html> --render  the deep gate
node scripts/tasty.mjs shot <page.html>     screenshots at several widths
node scripts/tasty.mjs copy <page.html>     prose lint
node scripts/tasty.mjs deal --subject "<what>"     a card, when there is no reference
node scripts/lint-stage.mjs <folder>        canvas-page lint
```

`--render` and the parity scripts need `npm install` once.

## When there is no reference

```
node scripts/tasty.mjs deal --subject "<what>" [--brief "<traits>"]
node scripts/tasty.mjs deal --studio <id>
node scripts/tasty.mjs deal --direction "<words>"
```

A card deals archetype, world, type pair, colour logic, motion engine, material, grid,
signature, constraint and structure, so two builds do not collide. Then run steps 4 to 7.

## The measured record

Every number came from `parity.mjs score` on a rebuild drawn in code.

| rebuild | score | what capped it |
| --- | --- | --- |
| `references/baseline-rebuild` (Baseline Studio, SOTD 20 Dec 2026) | **39** | 14,994px against 17,185px; covers the first screen, the spine and the client board, not forty case sections. Drawn plates carry far less ink, so pixels 13; palette 77, type 85, rhythm 87 |

Read the pixels axis with the page in front of you. It scores ink where the reference has
ink, so a partial rebuild, or line art where the reference has photographs, scores low
and is right to. Never inflate the number.

## Files

- `SKILL.md` — this file: the router, the loop, the floor.
- `references/atlas/` — the corpus turned into rules, ten chapters with sources.
- `references/protocol.md`, `references/protocol/` — the small-model protocol, the
  starter page, the pass list.
- `scripts/harvest-winners.mjs`, `scripts/atlas.mjs` — corpus build and statistics.
- `scripts/slop-lint.mjs` — the 24 fast checks for generated-page tells.
- `scripts/parity.mjs` — capture, guide, score, mirror, sync.
- `scripts/parity-score.mjs`, `scripts/parity-bands.mjs` — the scorer and band maths.
- `scripts/gate.mjs` — the static rules `F1`–`F31` and the rendered rules `R1`–`R17`.
- `scripts/tasty.mjs`, `scripts/deck.mjs` — deal, check, shot, copy, log, worlds.
- `scripts/lib.mjs` — local server, browser launch, scroll pass, GPU string.
- `references/baseline-rebuild/` — the v8 example: a measured rebuild of a real winner.
- `references/winners/` — 31 captures (spec plus shots). Study only.
- `references/awwwards.md` — the archive and its twelve mechanisms.
- `references/craft.md`, `thread.md`, `stage-guide.md`, `parity.md`, `clone.md` — the
  older deep notes; the atlas supersedes their numbers, not their judgment.
- `references/worlds.md`, `studios.md`, `directions.md`, `industries.md`, `moves.md`,
  `library.md` — the deck behind the loop.
- `references/checks.md` — the gate rules and troubleshooting.

## Attribution

The corpus is scraped from Awwwards by two public projects (`awwwards-sotd-index` and
`awwwards-web-design`); Awwwards owns that data and the shots, and this skill only
counts it. The anti-slop rules are adapted from Hallmark (MIT) and Impeccable
(Apache-2.0); Taste Skill gives the reference board and copy lint; Vercel
web-design-guidelines the accessibility checklist; UI UX Pro Max the industry catalog;
Anthropic's frontend-design skill, Refactoring UI and Practical Typography the craft
rules. Winners are studied, measured and rebuilt with new words and new art — never
copied.
