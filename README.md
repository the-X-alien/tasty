# Tasty — quick start

Tasty helps an AI assistant make a web page that looks made by a studio, not by a template.

## How to ask for a page

Give the assistant the Tasty folder. Then send one short message with three things:

1. **What the page is for.** Say who it is for and the one thing a visitor should do: call, book, buy or read.
2. **The facts.** Give real names, prices, hours, photos and the address. If you do not have them yet, say "use clear placeholders". Tasty never makes facts up.
3. **The look.** Say what you have in mind ("dark and quiet", "like a newspaper", "bold and loud"), or say "you pick".

For example:

> Use Tasty. Make a one-page site for my bike shop. I want people to call to book a repair. Here are our hours and prices. Dark and calm, lots of space.

You can also paste a link to a site you like. Tasty will study it and tell you in a number how close it got.

## What you get

- **One finished page**, not a sketch or a list of ideas. It fits a phone and a computer.
- **A different look each time.** Tasty picks a new mix of layout, colours, type and one special idea for your page.
- **One thing people remember.** A moving drawing, a big word, a clock, a map, or a thing they drag.
- **A short note** that says what was built and why, and a plain list of what passed and what needs a look.
- **The words on paper too.** Every word still shows if scripts are off or the page is printed.

## What Tasty will refuse

- **Made-up facts.** No invented prices, reviews, counts or awards. A missing fact stays a clear placeholder.
- **Template looks.** Purple gradients, three identical cards, small safe headings and stock phrases are refused.
- **Copying someone else's site.** It can study a site and rebuild the layout with new words and new art, but not its photos, text, fonts or 3D art. It will not call a rebuild a 1-to-1 copy.
- **Fake behaviour.** No made-up loading bars, no sound that starts by itself, no control that does nothing, no words hidden from a screen reader or a search engine.
- **Pages that trap you.** No forced scrolling, no stolen arrow keys, no "scroll down" hint on a page that cannot scroll.
- **Filler.** No buzzwords, no icons or pictures used to fill space.

## What Tasty cannot do

Tasty cannot reach the top score without the real site's photos, film, typefaces and motion: a rebuild drawn in code tops out around 80, not 100. If the real site is mostly baked images (a headline that is a picture, photographs or film), the rebuild loses pixel points, and the score says so in plain words. Drawing the same thing in code at the same place can match tone, placement and ink, but it will not match real footage or a real photograph.

Everything after this part is the guide for the assistant.

---

# Tasty — the guide for the assistant

A design skill for AI agents. It makes new sites look like studio work — and it can rebuild
a site you point at, measured against the real thing.

AI sites go wrong in four ways: **slop** (purple gradient, three cards, made-up stats),
**bland** (every rule followed, nothing remembered), **samey** (looks like the last one),
and **loose** (you said "3D animated" and got the average of every 3D demo).

Tasty fights all four, and from 5.0.0 it measures the result against the real award winners:

- **Parity mode.** `scripts/awwwards.mjs list` reads the Awwwards Sites of the Day archive as a target
  list. `scripts/parity.mjs capture --winner <slug>` records the winner's shots, palette, type scale,
  sections, exact boxes and 400px bands. `guide` prints that blueprint, `score` compares a build to it
  band by band and prints a fix list. Pixels are 62% of the score, so the ceiling is stated before the
  build: structure parity ~70–80, asset parity 92+.
- **The measured start.** A deck build made for a `place` brief scored 19/100 against baseline.agency.
  A layout rebuilt from the measured blueprint scored 69/100 against quynh.moe, with palette 99 and
  rhythm 100 — every box right, the illustration a stand-in. That gap is the artwork, and no rule can
  close it. Parity mode says so instead of pretending.

### Parity results so far

| rebuild | score | what capped it |
|---|---|---|
| `parity/quynh-folio` (layout only, earlier scorer) | **69** | the illustration is a stand-in; pixels 54, palette 99, rhythm 100 |
| `parity/signal-a-studio` | **79** | stand-in faces earn no type credit (type 0); headline drawn as SVG type; height 6201 vs 6288; pixels 77, palette 99, rhythm 99 |
| `parity/casa-momo` | **82** | headline is an image and the fonts are private (type 0); 8 of 25 bands blank and left out; drawn stills, not the real photographs and film; pixels 82, palette 100, rhythm 100 |
| `parity/sweet-tape` | **67** | mostly baked images: 0 live characters, 77 images, private Futura PT (type 55 from the 293px display size only, family 0); drawn stills match 4 of 6 artwork boxes; 6 of 16 bands blank; pixels 52, palette 98, rhythm 100 |

Tasty fights all four:

- **The one-thread page, finished.** 5.2.0 recorded the pattern behind the best page in the archive —
  Yogi Suria's *One Thread*, Site of the Day: black ground, one glowing filament drawn live in
  WebGL, six chapters driven by a single scroll value, 12px meta type, no cards. 6.0.0 ships it
  complete: `references/thread-complete/` is a working site with a **3D stage built in Blender**
  (`tools/build-stage.py` → `assets/stage.glb`: a carved slab, a glowing filament tied around it, an
  orbit; `tools/build-figure.py` → `assets/figure.glb`: a body on a twenty-bone rig, skinned in the
  shader; both read in-page by a small GLB loader), a **generated sound bed** with a real control, a
  **work modal** with drawn media, and a **load screen** that counts real events. No library, no
  build step, 0 FAIL at the gate. `references/thread-start/` is the small version.
- **A mixed deck.** Every build draws a full card: archetype, world, type pair, colour
  logic, motion engine, material, grid, signature, constraint, and **structure** — how the
  page works, not how it looks. ~680 million combinations.
  A combo already in the log cannot be drawn again, so two builds never look the same.
- **An uncommon structure, every time.** 4.2.0 adds a tenth axis: each card deals one
  structural move (`time-spine`, `one-path`, `manipulable-index`, `live-status`,
  `elimination`, `parallel-record`, `constant-scale`, `fold-out`), each citing a real
  Awwwards Site of the Day as the bar. Gate rule **F29** fails a page that names a
  structure but builds none.
- **The control is the idea.** 4.3.0 gives every structure a verb — scrub, drag,
  turn, type, hold or step — and gate rule **F30** fails a structure element that is
  a `details`/`summary` disclosure instead of something the visitor works by hand.
  Each card prints its `CONTROL` line. The bar: Bruno's Portfolio (you drive) and
  Cosmos (you drag the field).
- **The place test.** 4.4.0 adds gate rule **F31** and the brochure test: a page about a
  place carries a layer that moves by itself — canvas weather, generated sound, a live
  clock — marked `data-tasty="place"` with a mood per station, and fails if it holds only
  stills. The bar: Kultiveret (SOTD 27 Apr 2025) and Agrumea Farm (SOTD 5 Nov 2026).
- **Four modes.** Random draw, clone a reference, work in a studio's system, or turn a loose
  direction into a rule. Pick one; the skill says which.
- **A studied library.** `references/awwwards.md` records the twelve mechanisms behind
  award-winning sites, the jury's own 40/30/20/10 weighting, and what makes a winner look
  dated. No re-research, no guessing.
- **Clone mode with a score.** `study` captures a reference (palette, fonts, type scale,
  sections, media, fold pixels). `match` renders your build and scores it on pixels, palette,
  type and layout, with a reference / ours / difference strip. Iterate to 92+.
- **A gate.** 27 static rules and 17 measured ones, including the nine-axis combo check and
  the fidelity score. Clone mode relaxes the poster rules the reference never followed.
- **A direction guard.** "3D animated" becomes: one scene, one material, one light, a floor,
  a 2D fallback — plus the exact slop list to refuse.

## Install

```bash
git clone https://github.com/the-X-alien/tasty.git ~/.claude/skills/tasty
cd ~/.claude/skills/tasty && npm install   # puppeteer, for the rendered check
```

## Use

```bash
# a new site, random draw
node scripts/tasty.mjs deal --subject "a cider maker in Somerset"

# recreate a reference, measured
node scripts/tasty.mjs study https://example.com --wait 12000
node scripts/tasty.mjs match references/specs/example-com/spec.json index.html

# in a studio's system
node scripts/tasty.mjs deal --studio ndstudio
node scripts/tasty.mjs deal --studio activetheory

# a loose direction
node scripts/tasty.mjs direction "3d animated"
node scripts/tasty.mjs deal --direction "3d animated"

# parity: measure against a real winner
node scripts/awwwards.mjs list --pages 3
node scripts/parity.mjs sync --limit 10            # every winner: capture, copy, score
node scripts/parity.mjs mirror quynh-folio         # the real page, kept locally with its files
node scripts/parity.mjs capture --winner quynh-folio
node scripts/parity.mjs guide quynh-folio
node scripts/parity.mjs score quynh-folio index.html --target 92

# the gate and the rest
node scripts/tasty.mjs check index.html --render --log tasty-log.json
node scripts/tasty.mjs copy  index.html
node scripts/tasty.mjs shot  index.html --out shots
node scripts/tasty.mjs worlds
```

Then read [SKILL.md](SKILL.md): pre-flight, board, deal, brief, signature first, hero as a
poster, build, gate. Clone and studio work add `references/clone.md`, `references/studios.md`
and `references/directions.md`.

## What the deck holds

- 16 archetypes (composition engines) — split poster, edge bleed, monolith, sticky index,
  horizontal act, vertical film, catalogue, chapter book, map room, stacked words, framed
  window, folded sheet, floating object, full-bleed tunnel, ticker stage, gallery wall.
- 12 worlds — National Design Studio, riso, folio, datasheet, night reel, folk, loud pop,
  cut & tape, rational grid, atelier, chrome foyer, colossal type.
- 14 type pairs — open fonts only, with behaviour notes.
- 12 colour logics, 14 motion engines, 8 materials, 6 grids, 22 signatures, 16 constraints.
- 14 studio systems, 12 direction rules.

## What the gate checks

Static: token-only colour, no `transition: all`, transform/opacity only, overflow-x clip,
focus rings, reduced motion, no purple gradient, no emoji, capped container, the stamp, the
signature marker, word count, no lone italic word, no tracked uppercase labels, colour-token
count, alt text, heading outline, `lang`/viewport, link labels, control names, dead links,
form labels, image sizes, heading depth, the template cluster, and the nine-axis combo.

Measured: display ratio, overflow at 320/390/768/1024/1440/1920, headline and action in the
fold, signature in the fold, a big visual, shadow count, page title, fonts loaded, headline
painted, reading measure, phone tap size, type ladder, text contrast, tab order, the on-screen
cluster, variety against the log, and — when `CLONE.json` exists — fidelity to the reference.

## Files

- `SKILL.md` — the skill: four modes, flow, floor, bold floor, gate, clone loop, notes, troubleshooting.
- `scripts/tasty.mjs` — deal, study, match, direction, check, copy, shot, log, worlds.
- `scripts/awwwards.mjs` — the award archive as a target list.
- `scripts/parity.mjs` — capture, guide, score, mirror, sync: the measurement and copy loop.
- `CHANGELOG.md` — what changed and why.
- `scripts/deck.mjs` — the deck: archetypes, type pairs, colour logics, motions, materials, grids, directions, studios.
- `scripts/ref.mjs` — reference capture and the fidelity scorer.
- `references/awwwards.md` — the study of award winners.
- `references/studios.md` — fourteen studio systems.
- `references/clone.md` — the clone procedure and score reading.
- `references/directions.md` — loose words to rules; the 3D playbook.
- `references/craft.md`, `worlds.md`, `moves.md`, `industries.md`, `library.md` — craft, catalog, steering moves, industry anti-patterns, reference board.
- `references/thread.md` — the measured one-thread system and the build recipe.
- `references/thread-complete/` — a finished one-thread site: Blender-built 3D stage, sound, work modal, loader.
- `tools/build-stage.py`, `tools/build-figure.py` — the Blender recipes for the stones and the rigged
  body; `scripts/glb-info.mjs` reads a GLB.
- `references/thread-start/` — the small one-thread page (no stage, no sound, no modal).
- `references/specs/` — saved reference captures, so no agent researches twice.

## Credit

The anti-slop floor and three tiers come from [Hallmark](https://github.com/Nutlope/hallmark)
(MIT) and [Impeccable](https://github.com/pbakaus/impeccable) (Apache-2.0). The reference
board and copy lint follow [Taste Skill](https://github.com/Leonxlnx/taste-skill). The
accessibility rules follow [Vercel's web-design-guidelines](https://github.com/vercel-labs/agent-skills).
The industry catalog follows [UI UX Pro Max](https://github.com/nextlevelbuilder/ui-ux-pro-max-skill).
Craft rules follow Anthropic's frontend-design skill, [Refactoring UI](https://www.refactoringui.com/)
and [Practical Typography](https://practicaltypography.com/). The aesthetic ambition comes
from studio work, including the US National Design Studio ([ndstudio.gov](https://ndstudio.gov))
and the Awwwards-winning studios recorded in `references/awwwards.md` and
`references/studios.md`. Ideas are paraphrased, not copied; check each project's licence
before redistributing its text.

MIT.
