# Tasty — quick start

Tasty helps an AI assistant make a web page that looks made by a studio, not by a template.
From 8.0.0 it works the way a designer does: find a real page, measure it, rebuild it, and
score how close it got.

From 9.0.0 it also knows what the field looks like, in numbers: **6,295 Awwwards Sites of
the Day** from 2009 to 2026, with their scores, categories, tags, technology, palettes and
fonts. The numbers live in `references/atlas/`, and one command rebuilds the corpus.

## Two ways to build

**The measured loop** — for a strong model, or when you name a site to rebuild. It
captures the real page, reads its numbers, rebuilds the frame and scores the result.

**The protocol** — for a small or cheap model, or any model that must not produce slop.
It copies a finished starter page, then follows nine numbered steps with a check after
each one. A linter fails the template look before anyone has to argue about taste.

```
cp -r references/protocol/starter/. build/
node scripts/slop-lint.mjs build/index.html
```

Read [references/protocol.md](references/protocol.md) for the nine steps.

## How to ask for a page

Give the assistant the Tasty folder. Then send one short message with three things:

1. **What the page is for.** Who it is for, and the one thing a visitor should do: call, book, buy or read.
2. **The facts.** Real names, prices, hours, photos and the address. If you do not have them, say "use clear placeholders". Tasty never makes facts up.
3. **The look.** A link to a site you like, or a few words ("dark and quiet", "like a newspaper", "you pick").

For example:

> Use Tasty. Make a one-page site for my bike shop. I want people to call to book a repair. Here are our hours and prices. Here is a site I like: <link>.

Or, with no link:

> Use Tasty. A page for my cider maker. You pick the look.

## What you get

- **One finished page**, not a sketch. It fits a phone and a computer.
- **A rebuild, when you gave a link.** Tasty measures the real page first — its ground, type sizes, sections and where the pictures sit — then builds to those numbers with new words and its own drawn art.
- **A score.** When a link was given, the result is measured against that page band by band, with four numbers: pixels, palette, type, rhythm. You also get what capped it.
- **One thing people remember.** A label that prints itself, a word that turns, a clock, a map.
- **A short note**: what was built, why, what passed, and what still needs a look.
- **The words on paper too.** Every word still shows if scripts are off or the page is printed.

## What Tasty will refuse

- **Made-up facts.** No invented prices, reviews, counts or awards. A demo figure is labelled a demo figure.
- **Template looks.** Purple gradients, three identical cards and safe small headings are refused.
- **Copying someone's site.** It studies a site and rebuilds the layout with new words and new art — never its photos, text, fonts or 3D. It does not call a rebuild a 1-to-1 copy.
- **Fake behaviour.** No made-up loading bars, no sound that starts by itself, no control that does nothing, no words hidden from a screen reader or a search engine.
- **Pages that trap you.** No forced scrolling, no stolen arrow keys, no "scroll down" hint on a page that cannot scroll.

## What Tasty cannot do

A rebuild is not a copy. The real page's photographs, film, private typefaces and 3D models cannot be reused, so the rebuild draws its own art in code. That art can match tone, placement and ink, but it will not match real footage.

The score says so in plain words. The structure and rhythm axes can reach the high 90s; the pixels axis stops where the artwork stops. The capture walks the page a screen at a time and stitches it, so a pinned or animated page is measured as a visitor sees it, not as one blank screenshot. Read the pixels axis with the page in front of you.

Everything after this part is the guide for the assistant.

---

# Tasty — the guide for the assistant

A design skill for AI agents. v9 rests on a corpus: **6,295 winners counted, then turned
into rules.** Two build paths sit on top of it — the measured rebuild loop for strong
models, and the numbered protocol with a finished starter for small ones.

The four failures it fights: **slop** (purple gradient, three cards, made-up stats),
**bland** (every rule followed, nothing remembered), **samey** (looks like the last one),
and **loose** (you said "like that site" and got the average of its category).

## The loop

```
node scripts/awwwards.mjs list --pages 3            # the target list
node scripts/parity.mjs capture --winner <slug>     # measure the real page
node scripts/parity.mjs guide <slug>                # read its numbers
#   → write the five numbers into BRIEF.md, board three mechanisms, build
node scripts/slop-lint.mjs index.html               # the fast 25 checks
node scripts/parity.mjs score references/winners/<slug>/spec.json index.html --target 92
node scripts/tasty.mjs check index.html --render    # the gate
```

Steps 1, 2 and 5 are not optional. A rebuild that was never measured is a guess with a
confident voice; a rebuild that was never scored is an opinion.

The five numbers to write down before any code: ground and ink, display and body size,
page height and section offsets, the grid (where the columns and hairlines sit), and the
artwork boxes.

**Same as the reference:** ground, ink, grid, column widths, section order and offsets,
type sizes, line lengths, the density of each band, the place of the pictures, the verb
the page asks of the visitor.

**Yours:** every sentence, every name, every number (or none), the mark, the artwork.
Never the reference's photographs, film, 3D scenes, private fonts, logo or copy.

## Example in this repo

`references/baseline-rebuild/` is a measured rebuild of **Baseline Studio** (Awwwards Site
of the Day, 20 Dec 2026): a grey ground split by one hairline, a 47px headline against a low
action pair, a label that prints itself on canvas, a three-pass spine the visitor scrubs,
drawn shelf stills, and a closing panel. Demo copy throughout. Open
`references/index.html` for a one-page index.

### The measured record

Every number comes from `parity.mjs score` on a page whose artwork was drawn in code.

| rebuild | score | what capped it |
|---|---|---|
| `references/baseline-rebuild` | **39** | 14,994px against 17,185px: it rebuilds the first screen, the three-pass spine and the client board, not the reference's forty sections of case cards; drawn line art carries less ink than the reference's photographs, so pixels 13, palette 77, type 85, rhythm 87 |
| `casa-momo` | 82 | headline is an image and the fonts are private (type 0); drawn stills, not photographs |
| `signal-a-studio` | 79 | stand-in faces earn no type credit (type 0); headline drawn as SVG type |
| `quynh-folio` (layout only) | 69 | the illustration is a stand-in; pixels 54, palette 99, rhythm 100 |
| `sweet-tape` | 67 | mostly baked images, private Futura PT; six of sixteen bands blank |

## What else is in the skill

- **The atlas.** Ten chapters of measured rules: awards, type, colour, layout, motion, the
  24 blocks, copy, build, craft, and how the corpus was made. Quote a number only from
  `data/atlas.json`.
- **The protocol.** Nine steps, a finished starter, and a 20-item pass list for weak models.
- **The Floor.** Seventeen never-waivable rules: tokens only, transform and opacity only,
  focus rings, reduced motion, honest numbers, the hero in the fold, at most one shadow.
- **The Bold Floor.** Ten judged moves, from scale and signature to control and parity.
- **Three tiers.** `FAIL` is fixed, `WARN` is fixed or waived in one line, `NOTE` is advice.
- **The critique.** Five scores out of five — first screen, memory, fit, craft, truth — and
  you fix the lowest one only.
- **The deck.** For work with no reference: a card of archetype, world, type pair, colour
  logic, motion, material, grid, signature, constraint and structure, so two builds never
  collide. `node scripts/tasty.mjs deal --subject "…"`.
- **Directions and studios.** Loose words turned into rules; fourteen studio systems.
- **The gate.** 31 static rules and 17 rendered ones, including the structure, control and
  place tests.

## Install

```bash
git clone https://github.com/the-X-alien/tasty.git ~/.claude/skills/tasty
cd ~/.claude/skills/tasty && npm install   # puppeteer, for the measured checks
```

## Use

```bash
# the protocol, for a weak model
cp -r references/protocol/starter/. build/
node scripts/slop-lint.mjs build/index.html

# the loop
node scripts/awwwards.mjs list --pages 3
node scripts/parity.mjs capture --winner baseline-studio
node scripts/parity.mjs guide baseline-studio
node scripts/parity.mjs score references/winners/baseline-studio/spec.json index.html --target 92

# any page the user points at
node scripts/parity.mjs capture https://example.com --id example

# the gate and the rest
node scripts/tasty.mjs check index.html --render --log tasty-log.json
node scripts/tasty.mjs copy  index.html
node scripts/tasty.mjs shot  index.html --out shots
node scripts/lint-stage.mjs <page-folder>

# no reference: a card
node scripts/tasty.mjs deal --subject "a cider maker in Somerset"
node scripts/tasty.mjs deal --studio ndstudio
node scripts/tasty.mjs direction "3d animated"
```

Then read [SKILL.md](SKILL.md): the loop, the floor, the bold floor, the gate, the
critique, and the file list.

## The corpus

```bash
node scripts/harvest-winners.mjs    # rebuild data/winners.jsonl (6,295) and data/deep.jsonl (732)
node scripts/atlas.mjs              # data/atlas.json plus a printed report
node scripts/slop-lint.mjs index.html
```

The full corpus is not committed: it is about 5 MB, and one command rebuilds it from two
public projects. `data/atlas.json` is committed, so the rules still have their numbers
with no network.

## Files

- `SKILL.md` — the skill: the router, the loop, the floor, the gate, the critique.
- `references/atlas/` — ten chapters of measured rules: awards, type, colour, layout,
  motion, blocks, copy, build, craft, plus how the corpus was made.
- `references/protocol.md`, `references/protocol/` — the small-model protocol, the
  finished starter page (`index.html`, `style.css`, `page.js`, `plate.svg`) and the
  20-item pass list.
- `scripts/harvest-winners.mjs`, `scripts/atlas.mjs` — corpus build and statistics.
- `scripts/slop-lint.mjs` — 25 fast checks for generated-page tells, exit 1 on FAIL.
- `scripts/parity.mjs` — capture, guide, score, mirror, sync.
- `scripts/parity-score.mjs`, `scripts/parity-bands.mjs` — the band-by-band scorer.
- `scripts/ref.mjs` — a lighter capture and four-axis fidelity score (`study`, `match`).
- `scripts/gate.mjs` — the static and rendered rules.
- `scripts/tasty.mjs` — deal, check, shot, copy, log, worlds.
- `scripts/deck.mjs` — the deck data.
- `scripts/awwwards.mjs` — the Sites of the Day archive reader.
- `scripts/lint-stage.mjs` — canvas-page lint.
- `scripts/lib.mjs` — local server, browser launch, scroll pass, screen-by-screen capture.
- `references/baseline-rebuild/` — the v8 example and its `BRIEF.md`.
- `references/winners/` — captured references (spec and shots). Study only, never shipped.
- `references/awwwards.md`, `awwwards.json` — the archive and the twelve mechanisms.
- `references/parity.md`, `clone.md` — parity in full; the older clone loop.
- `references/craft.md`, `worlds.md`, `moves.md`, `directions.md`, `industries.md`, `library.md`, `studios.md`, `checks.md`, `thread.md`, `stage-guide.md`, `active-theory.md` — the craft notes, deck catalog, steering moves, direction rules, industry anti-patterns, reference board, studio systems, gate lists and the one-thread and room-stage patterns.

## Credit

The anti-slop floor and three tiers come from [Hallmark](https://github.com/Nutlope/hallmark)
(MIT) and [Impeccable](https://github.com/pbakaus/impeccable) (Apache-2.0). The reference
board and copy lint follow [Taste Skill](https://github.com/Leonxlnx/taste-skill). The
accessibility rules follow [Vercel's web-design-guidelines](https://github.com/vercel-labs/agent-skills).
The industry catalog follows [UI UX Pro Max](https://github.com/nextlevelbuilder/ui-ux-pro-max-skill).
Craft rules follow Anthropic's frontend-design skill, [Refactoring UI](https://www.refactoringui.com/)
and [Practical Typography](https://practicaltypography.com/). The corpus is scraped from
Awwwards by two public projects (`awwwards-sotd-index`, `awwwards-web-design`); Awwwards owns
that data. Winners are studied and measured, never published. Ideas are paraphrased, not
copied.

MIT.
