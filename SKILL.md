---
name: tasty
description: "Design skill for building award-level websites that look made by a studio with a point of view, not generated — and for recreating a reference site or a named studio's look. Use when the user asks for a new site, landing page, microsite, portfolio or brand page; when they point at an inspiration site; when they name a studio such as National Design Studio or Active Theory; or when they give a loose direction like 3D, animated, luxury or editorial. Tasty deals a complete card from a 85-million-combination deck so no two builds look alike, locks a brief, makes the hero a poster, gates the result, measures clones against the reference, and ships finished pages — a 3D stage, generated sound, a work modal and a real load screen are built, not promised."
argument-hint: "<what to build> | --inspo <url> | --studio <id> | --direction \"<words>\" | study <url> | match <spec> <page> | check <page.html> | worlds"
version: 6.16.0
metadata:
  license: MIT
  built_on:
    - "Impeccable — pbakaus/impeccable (Apache-2.0): craft floor, design vocabulary, slop tells, critique and audit"
    - "Hallmark — Nutlope/hallmark (MIT): the Floor, dealt themes, rotation log, sloplint"
    - "Anthropic frontend-design skill: subject-first direction, the hero test, one memorable element, restraint"
    - "Vercel web-design-guidelines (vercel-labs/agent-skills): labels, focus order, image sizing, interaction honesty, tab order"
    - "Taste Skill — Leonxlnx/taste-skill: the reference board, multi-width inspection, the copy lint, the finish gate"
    - "UI UX Pro Max — nextlevelbuilder/ui-ux-pro-max-skill: the industry catalog and its anti-patterns"
    - "Refactoring UI (Wathan & Schoger) and Practical Typography (Butterick): feature before shell, limited choices, three heading levels, measure"
    - "Brutalist Web Design: content first, honest interaction, no decoration that does not help"
    - "US National Design Studio (ndstudio.gov, the team behind America.gov): paper-grey or black monochrome, one neo-grotesk at extreme scale jumps, 1px hairlines, giant sourced facts, grainy full-bleed photography, bare arrow text links, giant footer lettermark"
    - "Awwwards winners and nominees 2010–2025: the twelve winning mechanisms, the 40/30/20/10 rubric, what the jury rewards and what makes a site look dated (references/awwwards.md)"
---

# Tasty

Most design skills stop the bad. Tasty also starts the good, and stops the safe-samey middle.

Four ways AI sites go wrong:

1. **Slop.** Purple gradient, eyebrow label, three feature cards, invented stats, centred generic hero.
2. **Bland.** Every rule followed, nothing remembered. Small safe headings, safe palette, conventional layout.
3. **Samey.** Passes every rule and looks like the last site you shipped.
4. **Loose.** The brief says "3D animated" or "like that site", and the result is a hazy average of everything with that word in it.

The deck (step 2) fights samey: every build draws a full card — archetype, world, type pair, colour logic, motion engine, material, grid, signature, constraint — from ~85 million combinations, and a combo already in the log cannot be drawn again. Directions turn loose words into a rule and a slop list. Clone mode captures the reference, scores the build against it, and iterates until the numbers say it landed.

## Five modes — pick one before you do anything else

| Mode | Trigger | What you do | Where it goes deeper |
|---|---|---|---|
| **A. Random draw** (default) | "make me a site for X" | `deal` → pick a card → brief → build → gate | this file |
| **B. Inspo / clone** | user points at a site | `study <url>` → `CLONE.md` → build → `match` loop to 92+ → gate | `references/clone.md` |
| **C. Studio style** | "like National Design Studio / Active Theory" | `deal --studio <id>` → keep the system, change the subject and one axis → gate | `references/studios.md` |
| **D. Direction** | "3D animated", "luxury", "editorial", "no slop" | `direction "<words>"` → `deal --direction "<words>"` → obey the rule, check the slop list | `references/directions.md` |
| **E. Parity** | "rebuild this", "look like Awwwards", "1:1" | `parity sync` (capture + copy + score) or `parity capture` → `guide` → build to the numbers → `score` | `references/parity.md` |

If two modes are named ("3D animated like Active Theory"), the studio or inspo wins for the look, the direction rule still applies to the motion, and you say so in `BRIEF.md`.

**Commands** (run from the skill folder, or prefix the path):

```
node scripts/tasty.mjs deal  [--subject "<what>"] [--brief "<traits>"] [--log tasty-log.json] [--seed <s>]
node scripts/tasty.mjs deal  --inspo <url>              clone a reference site
node scripts/tasty.mjs deal  --studio <id>              build in a studio's system
node scripts/tasty.mjs deal  --direction "<words>"      constrain a loose brief
node scripts/tasty.mjs direction "<words>"              turn a vague brief into a rule
node scripts/tasty.mjs study <url> | --list | --id <s>  capture or read a reference spec
node scripts/tasty.mjs match <spec.json> <page.html>    score a build against the reference
node scripts/tasty.mjs check <page.html> [--render] [--log tasty-log.json]
node scripts/tasty.mjs copy  <page.html>
node scripts/tasty.mjs shot  <page.html> [--out shots]
node scripts/tasty.mjs log   --entry '<json>' [--log tasty-log.json]
node scripts/tasty.mjs worlds                           print the whole deck
node scripts/lint-stage.mjs <page-folder>              static check of a stage page folder (black-stage bugs)
node scripts/awwwards.mjs list --pages 3               read the Sites of the Day archive as a target list
node scripts/parity.mjs sync                          every archive winner: capture, copy, score
node scripts/parity.mjs mirror <slug>                 a working local copy of the real page
node scripts/parity.mjs capture --winner <slug>        capture a winner: shots, palette, boxes, bands
node scripts/parity.mjs guide <slug>                   the measured blueprint to build from
node scripts/parity.mjs score <slug> <page.html>       band-by-band pixel score against the winner
```

`--render` needs `npm install` once in the skill folder (installs puppeteer). Without it, `check` still runs the static rules.

**Setup, once:** copy this folder into your agent's skills directory (e.g. `~/.claude/skills/tasty/` or `.agents/skills/tasty/`) and run `npm install` inside it. On a bare Linux box where Chrome will not start or cannot load fonts, see Troubleshooting.

---

## Flow

### 0. Pre-flight

Read the project first. If there is a `BRIEF.md` or existing design system, it wins.

Ask once, in one short message, only for what you cannot infer:
1. **Material:** real photos, menu, prices, address, hours, names, numbers? Facts are never invented. No photo given → make a custom picture that fits the world and say it is generated.
2. **Audience:** who comes and what do they care about?
3. **Use:** the one action (book, order, visit, call, buy).
4. **Tone:** optional; if silent, decide in step 2.

If the user says "go ahead", infer everything and say what you picked in one line. No follow-up questions.

### 1. Mine the subject (write 5 lines, no code yet)

- **One real thing:** the single most concrete, ownable fact or object (the 48-hour dough, the wood oven, the corner shop since 1974, the one flavor).
- **Three true facts:** from the user. Never invent.
- **Two physical details:** sounds, smells, materials, the room, the hands.
- **The visitor's job:** what they came to do.
- **Category clichés to refuse:** what every site in this business looks like (for a pizzeria: dark red/green Italian flag, chalkboard menu, stock margherita on wood, "authentic" everywhere).

Read the row for your subject in `references/industries.md`. It gives the cliché, the material that is really yours, and the structure the visitor expects.

### 1.5 Board three references

Five minutes, before any dealing. Three real sites, no more:

1. one in the world you are about to use (look at studio *client* work, not the studio's own site),
2. one in your subject's category, so you know what the visitor compares against,
3. one far away that has the mechanism you want — a timetable, a spec table, a map, a giant wordmark.

For each, write one line: the **mechanism** you steal, the thing you refuse. Steal the way it is organised, never the skin. Put the three lines in `BRIEF.md` under `## References`. If the board changes no decision in the brief, you did not look. Details in `references/library.md`.

The study of award winners is already done for you: `references/awwwards.md` names the
twelve winning mechanisms, the sites that prove them and what makes a winner look dated.
Use it instead of re-researching. Studio systems are in `references/studios.md`; direction
rules are in `references/directions.md`.

### 2. Deal a card (or run the mode's step)

```
node scripts/tasty.mjs deal --subject "<subject>" --brief "<traits>" --log <project>/tasty-log.json
```

Pass `--brief` with the properties of the job, so the deck can refuse a card that
fights them: `long-read`, `quiet`, `night`, `menu`, `quick`, `no-3d` (words like
"long editorial", "quiet room", "1am", "menu", "no 3D" also count). The deal prints
`BRIEF — read as: …`, then `REJECTED BY THE DECK` with a reason for every card it
dropped, then three cards that fit. The refusals are part of the draw: put the pick,
the refused cards and their reasons in `BRIEF.md`. Do not overrule the deck with your
own taste; if you think a refusal is wrong, the brief is what needs a sharper word.

It deals **three complete cards** from the mixed deck. Each card fixes nine things that
multiply: **archetype** (what carries the page), **world** (the look), **type pair** (open
fonts), **colour logic**, **motion engine**, **material**, **grid**, **signature** and
**constraint**. The deck holds ~85 million combinations, the cards are seeded (`--seed` to
reproduce), and a combo that already appears in the log cannot be drawn again.

- Mode B: `study <url>` first, then follow `references/clone.md`. The clone has its own gate (`R17`).
- Mode C: `deal --studio <id>` — the studio's full system plus one varied constraint.
- Mode D: `deal --direction "<words>"` — the deck stays inside the direction's pools and prints its rule and slop list.

**Building a series** (a showcase, a campaign, several demos): keep one shared `tasty-log.json` outside the site folders and pass `--log <path>` to every `deal`, `check` and `log` call, in build order. Each site then clears the ones before it. Each site's own log copy holds only the builds before it, so its gate never compares it with itself.

- Expand each world in one line of your own words.
- Pick by **fit with the real material**, not by taste alone. Name the pick and one reason.
- The three worlds must feel like three different sites, not three skins of one.
- If the user names a world they want ("make it like National Design Studio"), that pick wins over the deal. Still clear the constraint, signature, display face and palette against the log, and say why it fits.
- If none fits the material, ask for a redeal (`deal` again) — never silently build a fourth safe thing.

**Two sketches before you commit.** Write two hero directions in ten lines each — first screen, size, where the picture sits, the signature. They must disagree about one thing (centred vs off-centre, one big object vs one big word, dark vs light). Pick one and say in one line why the other lost; it catches the template before you build it.

Decide the signature element early (from the deal, or better, from the subject):

> A **signature** is the one thing a visitor remembers tomorrow. It is custom-made for this site: a viewport-clipping wordmark, a canvas of rising steam, a lookbook list that follows the cursor, a giant live clock to closing time, a hand-drawn oven in SVG. A row of cards, an emoji and an icon grid are never signatures.

### 2.4 The uncommon structure (the tenth axis)

Rounds of this skill once scored **75–80% on creativity** and **78–80% on design**: competent, safe, forgettable. The cause was not copy or palette — every card produced the same *kind* of page, a stack of sections in a nicer skin. So the deck deals a tenth axis you may not skip.

> **The rule:** every build carries one **structure** — a decision about *how the page works* that a rival site for the same business could not copy by changing the words. It is dealt with the card (`STRUCTURE [id]`), it goes in the stamp as `structure=<id>`, and the element that does the work carries `data-tasty="structure"`. **F29** fails the build when that is missing. **F30** fails it when that element is a row that opens — see 2.5.

The eight dealt structures are `time-spine`, `one-path`, `manipulable-index`, `live-status`, `elimination`, `parallel-record`, `constant-scale`, `fold-out`. Each one comes with what to build and what would be fake; print them with `node scripts/tasty.mjs worlds` or read them in `scripts/deck.mjs`.

**The tests, in order. All three must pass:**

1. **Remove it and see what breaks.** If deleting the structure only changes the picture, it was decoration. It must change *what the visitor does* to reach the content — what they move, answer, open, follow or watch stay still while the rest changes.
2. **The rival test.** Could the nearest competitor ship the same page tomorrow with new words and a new logo? If yes, the structure is still safe. Change it before you build, and write the rival test answer in `BRIEF.md`.
3. **The first-screen test.** The structure is visible, or available in the first interaction, without scrolling past the hero. A structure found at the bottom of the page is a feature, not a structure.

**The evidence — three real winners, and what each proves.** These are Awwwards Sites of the Day, checked on awwwards.com. They are the bar for "uncommon", and every dealt structure cites one:

| Winner | Award | Studio | The structural idea worth reaching for |
|---|---|---|---|
| **AI Milestones** — [ai.google/ai-milestones](https://www.awwwards.com/sites/ai-milestones) | Site of the Day, 15 Dec 2024 | Hook | Twenty years of work is **navigated as a timeline**, not as sections. Time is the spine; the visitor moves by date. |
| **Into The Amazon** — [nationalgeographic.com/into-the-amazon](https://www.awwwards.com/sites/into-the-amazon) | Site of the Day, 21 Apr 2025 | Gladeye | One drop of water travels summit to sea, and **that journey is the page order**. The subject is the route. |
| **De Maldè — Canvas Chronicles** — [giannantoniodemalde.com](https://www.awwwards.com/sites/de-malde-canvas-chronicles) | Site of the Day, 13 Apr 2025 | empi / studio zerotredici | The index itself is a **physical thing you manipulate** — a wheel, a draggable slider — so the collection is explored, not listed. |

What those three share is the point: the idea is in the *mechanism*, none of it is a skin, and none of them would work as a stack of sections. Copy that level of ambition, never the skin.

### 2.5 The control is the idea (4.3.0)

Round 6 scored 8.0 and proved the point: the page had a real structure — a spine of dates — and every date on it was still a plain row that opened. A jury reads that as an accordion with better typography. "A disclosure" is the safest, cheapest kind of interaction, and it is now banned where the structure lives.

> **The rule:** the element that carries the dealt structure is something the visitor **manipulates directly** — **scrub, drag, turn, type, hold or step** — never a row, a chevron or a `summary` that discloses. It declares its verb: `data-manip="scrub|drag|turn|type|hold|step"` on the marked element. **F30** fails a missing verb, an unknown verb, and any `<details>`/`<summary>` inside the structure element; it warns when no real slider, draggable or input sits with the declared verb.

Each dealt structure now names its own control (`node scripts/tasty.mjs worlds`): `time-spine` scrub, `one-path` scrub, `manipulable-index` drag, `live-status` type, `elimination` step, `parallel-record` drag, `constant-scale` scrub, `fold-out` drag. Keep the keyboard and the words: a `role="slider"` with `aria-valuetext` in plain language, arrow keys that step, day ticks or detents that jump, and the current state written out in real words beside the control. A control nobody can operate from the keyboard, or that never says where it is, fails usability instead of winning creativity.

**Two real winners where the control is the whole idea.** Both are Awwwards Sites of the Day, checked on awwwards.com:

| Winner | Award | Studio | The control that is the idea |
|---|---|---|---|
| **Bruno's Portfolio** — [bruno-simon.com](https://www.awwwards.com/sites/brunos-portfolio) | Site of the Day, 21 Jan 2026 (the first version won Site of the Month, Nov 2019) | Bruno Simon | You reach thirteen areas of content by **driving a toy jeep**. Steering is the index. Nothing on that site is a row that opens. |
| **Cosmos** — [cosmos.so](https://www.awwwards.com/sites/cosmos) | Site of the Day, 19 Jul 2023 | Unseen Studio | The home page is a **draggable field** of saved images; you push the collection around with your hand instead of scrolling a list. |

**The one-line test.** Read the verb of the structure element aloud. If the verb is *open*, it is a disclosure: change the control before you build, not the words. If the verb is *drag*, *turn*, *set*, *pull* or *step*, it is a structure.

The bar is a page where the visitor's hand does the work and the content answers.

### 2.6 The place test (4.4.0)

Round 7 scored 8.1 and left one line on the table: *a jury will see print, not a place.* The card was right, the craft was right, and the page was still a sheet of paper with better type. Type, rules and stills do not make a place. Light, weather and sound do.

> **The brochure test:** change the words and swap the logo. Would the page read the same as the printed leaflet in the lobby? If yes, the page is a brochure and the build has failed, however clean it looks.

> **The rule:** a build that is about a *place* — an island, a coast, a valley, a room with a view, a street, a season — carries one **place layer**: a thing that moves by itself and is not type or a still. Canvas weather, generated sound, a live clock driving the light. It is marked `data-tasty="place"` and it declares its mood (`data-mood` or `data-light`) per station. **F31** fails a page with no place layer, and fails one that holds only pictures.

How to build it so it is a place and not a toy:

- **One layer, many moods.** One canvas module with moods (`rain`, `swell`, `mist`, `fire`, `still`) beats five separate effects. Each station of the page sets the mood, so the light and the weather change as the reader moves — the page answers the place.
- **Real clock, honest sample.** If the layer uses live data (the hour on the island, the weather now), compute it for real and label the parts that are sample data. A fake "live" badge is worse than no badge.
- **Sound is opt-in, always.** No autoplay. A visible level, a hard mute, and the browser's own audio policy respected. Generated sound (filtered noise for sea and wind, crackle for fire) needs no asset and no licence.
- **Text stays readable.** Put the moving layer behind a solid ground, never behind body text at 14px. A beautiful canvas that costs contrast is a failed canvas.
- **Reduced motion:** the layer freezes on one composed frame, and the sound stays off.

**Two real winners where the place is felt, not described.** Both Awwwards Sites of the Day:

| Winner | Award | Studio | What the page does that a brochure cannot |
|---|---|---|---|
| **Kultiveret** — [kultiveret.com](https://www.awwwards.com/sites/kultiveret) | Site of the Day, 27 Apr 2025 | 3200 Kelvin | A cultural travel atelier's site built as **total immersion in the atmosphere of Denmark** — motion, sound and pacing carry the country before a single price appears. |
| **Agrumea Farm** — [agrumeafarm.it](https://www.awwwards.com/sites/agrumea-farm) | Site of the Day, 5 Nov 2026 | Studio K95 | An **immersive journey through a real farm** — the place is the page order, with generated scenery and weather, not a gallery of stills. |

The bar: a visitor who closes the tab should remember the light, not the layout.

### 2.7 The one-thread page (5.2.0)

For a build that is one maker, one idea, one continuous thing (a portfolio, a launch story, a single
route), use the dealt `thread-scrub` structure with the `thread-gl` signature and start from
`references/thread-complete/` — a finished page: a 3D stage, a generated sound bed, a work modal, a
truthful load screen, chapters driven by one progress value, a rail, an index, a DOM copy of every
chapter, a no-WebGL fallback and a reduced-motion frame. Raw WebGL, no library. The bar is **Yogi
Suria — One Thread** ([ysuriadesign.co](https://ysuriadesign.co/), Site of the Day, 14 Dec 2026).
`references/stage-guide.md` holds the five things that make the pattern work and what to refuse;
`references/thread.md` holds the measured system.

### 2.8 Ship it finished (6.0.0)

The complaint this answers: "I do not want a starting point, I want the finished thing." It was
right. A page that stops at the hero, or at "the stage is next", is not a delivery.

> **The rule:** a build that is asked for "3D", "animated like that site", "a portfolio like this",
> or "one of those WebGL pages" ships the **complete** page. A starter, a plan, a section with a
> note that the canvas comes later, are not deliverables. If the brief has a stage in it, the stage
> is drawn, the sound is real, the work opens, and the loader tells the truth before you answer.

What "complete" means for this pattern, and what each part must do:

| Part | Done means |
|---|---|
| **3D stage** | Real geometry in a real camera, keyed to the chapters. Modelled (Blender in `tools/build-stage.py` and `tools/build-figure.py`, or the same geometry generated), exported as a GLB, read by the page. A body, when the concept has a person in it, is a real skinned mesh on a real rig — four bones per vertex in the shader — not a static prop. The light (a thread, a beam, dust, grain) is drawn around it in WebGL. Not a looping video, not a flat CSS wash, not three random shapes. |
| **Sound** | Generated or licensed, off until pressed, a visible control, a hard mute, and the bars move only while it plays. |
| **Work modal** | Opens from a real button, holds real media, closes on Escape, returns focus, and steps with the keyboard. |
| **Loader** | Counts real events — fonts, shader compile, first frame, window load. Never a timer pretending to be work. |
| **Fallbacks** | `.no-gl` still field, one reduced-motion frame, and every word present in the DOM. |

`references/thread-complete/` is the proof: copy it, replace the words, retune the object, ship. Its
BRIEF says which content is demo. Do not claim the demo identity is a client.

The same rule holds outside this pattern: if the brief names a mechanism (a drag index, a live
clock, a map), the delivered page works that mechanism. A note promising it is a fail, not a start.

**If the dealt structure fights the brief**, say so in one line and take the nearest one that serves the visitor — but then name it in the stamp and `BRIEF.md`. Never ship a page with no structure at all.

### 2.9 The stage page (6.5.0)

The second finished pattern, measured from **activetheory.net**: a site that is **one room you stand
in**, not a page you scroll. A room-stage build has a fixed canvas, **no page scroll**, stations on
**one depth axis**, a camera key per station, the type **drawn inside the scene**, the same words
**mirrored in the DOM**, and one control the visitor **turns**. `references/room-complete/` is the
working page; `references/active-theory.md` holds the numbers; `references/stage-guide.md` holds the
fourteen rules — 1–8 make it a room, 9–14 keep any stage page honest (fallback, hold, scripting off,
reduced motion, addressable state, print) — and what to refuse. Read them before you build a stage.

### 2.10 Flat and type-only pages (6.14.0)

When the brief rules out 3D or pictures, the page still needs **depth** and a **doorway**.

> **The rule:** flat is a discipline, not an absence. Depth comes from the dealt structure the visitor
> works (a finder that removes rows), type at poster scale and copy with real facts —
> never from shadows, tilt, glass or fake 3D. The doorway is a real action: one in the first screen, and
> one at every station that asks the visitor to write, book or buy.

- `--brief "flat, pure type"` reads `no-3d` and `type-only`; `direction "flat"` prints its rule.
- The deck refuses colour logics and rules that lean on pictures (`warm-archive`, `blackout-neon`, `two-inks`) and cards that fight themselves (`kinetic-marquee` with `ticker`, `drag-gallery` with `side-gallery`).

- Every row that still stands is a door (`mailto:` or form); a removed row loses its link and says why.
- `R5` counts a headline ≥ 100px as the big visual; `F30` takes radios, checkboxes and selects as a real `step` control.
- **Refuse:** a canvas snuck back in, a picture the brief ruled out, `<details>` as the finder, tilt cards, glass, a dead list.

### 2b. Clone mode (only when the user points at a reference)

The full procedure is in `references/clone.md`. The short loop:

```
node scripts/tasty.mjs study <url> --wait 12000     # spec + fold/full screenshots, saved
# write CLONE.md from the spec: measured numbers, section order, signature, what is rebuilt
# build the page in the reference's order, using its measurements
node scripts/tasty.mjs match references/specs/<slug>/spec.json index.html
# fix the lowest axis and repeat until the score is 92+ with no axis under 80
node scripts/tasty.mjs check index.html --render   # reads CLONE.json, reports R17
```

Rules that keep a clone honest:

- **Measure, do not remember.** Positions come from the screenshots in pixels, converted to fractions of the viewport height.
- **Rebuild, never copy assets.** No hotlinked images, video, audio, fonts or copy. The score measures structure and colour, not theft.
- **Substitute proprietary fonts** with the closest open face and record it. The type axis will cap around 85–90; say why in `CLONE.md`.
- **A bespoke WebGL scene is rebuilt, not decompiled.** Match composition, palette, motion behaviour and feel; never claim a pixel-perfect copy of someone's 3D artwork.
- **Clone mode relaxes the poster rules** the reference never followed (R1, R3, R4, R9 become notes). R17 is the test.

### 3. Lock `BRIEF.md`

Write this file in the project root before any HTML. Keep it under 40 lines. The HTML must carry the matching stamp comment:

```html
<!-- tasty: world=monument family=monumental archetype=folded-sheet type=instrument-plex colour=civic-grey motion=quiet-none signature=wordmark-clip constraint=one-rule combo=1j1dx99 display="Archivo Black" ground="#f2f1ec" ink="#0b0b0b" -->
```

Brief fields:

- **Concept sentence** (15 words max): the whole site in one breath.
- **Card**: the nine dealt axes and the combo id.
- **Constraint**: the dealt constraint, kept literally.
- **Mode** (clone only): the reference URL, what is rebuilt and what is approximated.
- **Palette**: ground, ink, one surface, one signal — or "monochrome, colour only from pictures". Limit: 4 colour values + neutral greys.
- **Type**: display family + body family, exact names. Display behavior: size on desktop, tracking, case, line-height. **Display must be ≥ 3× body on desktop** (hard floor, script checks it).
- **Composition rule**: one sentence (e.g. "text hangs right of centre, picture bleeds off the right edge, never centred").
- **Signature**: what it is, how it moves, what real thing it shows.
- **Structure and control**: the dealt structure id, the element that carries it, and the verb the visitor performs (`data-manip`).
- **Motion**: one idea, easing, reduced-motion behaviour.
- **Banned for this site**: 4–6 category clichés plus the global bans you might trip on.
- **Demo line** (when the business, prices or hours are invented): say so at the top and in the footer.
- **Mirror test**: would a rival in the same city get the same world? If yes, change one axis before building.

### 4. Signature first

Build the signature element alone before anything else. Decide how it is made:

| Signature kind | Make it with |
|---|---|
| Picture-led | Generate one excellent image (mood, light, framing from the world). One picture that is the place, better than five average ones. |
| Drawn | Hand-code one large SVG (the oven, the shopfront, the ingredient) — draw shapes, not clip-art icons. |
| Live | Canvas 2D for steam, embers, flour dust, rain. Small, 60fps, pauses when off-screen, off for reduced motion. |
| Type | Display type at 15–40vw, clipped by the viewport, with a scroll or hover behaviour. |

Never start with "navbar + centered headline + two buttons". That is the template you are here to avoid.

### 5. Hero as a poster

Write the nav and the hero only. Nothing below them yet.

Pass rules — all must be true before the rest is built:

1. Printed at A2, would it read as a poster? One idea, one dominant mass, empty space.
2. Headline ≥ 3× body size on desktop, fully visible at 1440×900, with the primary action.
3. The signature is visible in the first screen at 1440×900.
4. Something big carries the fold: full-bleed picture, giant type, or the live canvas. Never a decorative gradient wash.
5. Hero text is the headline, one sentence (12 words max), one or two actions. Word count in the `<h1>` is ideally 1–5 words.
6. Nothing is centred by default. Centre only if the world demands it (poster, seal, ticket).

Then:

```
node scripts/tasty.mjs shot index.html --out shots
```

Look at the screenshots. Fix within 2–3 rounds. Do not proceed while the hero is "fine". It must be **the** reason someone screenshots the site.

### 6. Build the page

- **Sections from the visitor's job**, 4–7 including footer: e.g. hero → the menu (real items, real prices) → the place/oven (picture + story) → hours/visit (address, map link, book/call) → footer. No "features", no "steps", no newsletter band unless the business truly uses one.
- **One idea per screen.** Each section has a composition with mass, not a heading over a row of cards.
- **Every row is a door.** Under the `catalogue` archetype and the `table` constraint, each data row carries a link or a button — a specimen, a licence, a mailto. A row with a name and a price and no way in is a dead end, and buyers judge a foundry, a shop or a price list by what they can do on it. Script checks `F28`.
- **Real copy.** Names, prices, hours, street, phone. Inventions are not allowed. Where a fact is missing, leave an obvious short placeholder like `[phone]` — never fake a number, quote, count or logo wall.
- **Copy voice:** from the world. Short, concrete, specific. No "Elevate your", "Where taste meets", "Experience the art of". If a sentence could sell anything, rewrite it.
- **Pictures:** one hero picture at most in the hero; pictures bleed or sit in an asymmetric column — never framed in cards or rounded boxes unless the world says so. One great picture beats three average ones.
- **Motion:** one idea, from the world. Reveal via transform/opacity, `IntersectionObserver`, and a full `prefers-reduced-motion` fallback. Content is visible with JavaScript off (put the "hide until revealed" class on from JS only, or default visible).
- **Type details:** fluid clamp() sizes, `overflow-wrap: break-word`, negative tracking on display, real measure (55–70ch) on body, links and buttons keyboard-visible (`:focus-visible`).
- **Container:** capped max-width; at 1920 the gutters grow, the content does not.
- **Footer:** a real footer for the business: address, phone, hours, "site by". No invented social icons.
- **Words in the DOM.** A page with a canvas or a fixed stage keeps every word in a `.script` block that shows with scripting off (2.9; `references/stage-guide.md` rules 9–14).

### 7. The gate

```
node scripts/tasty.mjs check index.html --render --log tasty-log.json
```

- Fix every **FAIL**. A FAIL is not a suggestion.
- Fix or waive every **WARN** with a one-line reason in the brief.
- For a page with a canvas, run `node scripts/lint-stage.mjs <page-folder>` too; it must print PASS.
- Look at the screenshots, `shots/<name>-fold.png` first and then the full pages, with fresh eyes and answer:
  - Would this look at home next to the world reference, or next to a template?
  - What is the one thing I remember? Is it the signature?
  - Where is the safest, most generic screen? Make that one braver or cut it.
  - Is there any text that reads like an AI wrote it? Rewrite.
- If the fresh-eyes answer is "fine", go back to the worst screen and push it one step further (bigger type, stronger crop, more air, one bolder move). Bland is a FAIL even when the script passes.

Then log the build and update the brief:

```
node scripts/tasty.mjs log --log tasty-log.json --entry '{"subject":"…","world":"monument","family":"monumental","constraintId":"caps-only","signatureId":"wordmark-clip","signatureType":"type","display":"Archivo Black","body":"Archivo","ground":"#f2f1ec","ink":"#0b0b0b","palette":["#f2f1ec","#0b0b0b","#c8452c"],"notes":"…"}'
```

---

## The Floor (never waivable)

Adapted from Hallmark's Floor (MIT) and Impeccable's craft floor, plus Tasty's additions marked **V**.

1. Every colour and every font goes through a token in `:root`. No literal colour or `font-family` past the token block.
2. Never `transition: all`. Never animate `width`, `height`, `top`, `left`. Use `transform` and `opacity`.
3. Never one italic word inside a roman heading.
4. `overflow-x: clip` on `html` and `body`. Never `hidden`, never `100vw` for widths.
5. Image-bearing grid tracks use `minmax(0, 1fr)`; display heads carry `overflow-wrap: break-word; min-width: 0`.
6. Every interactive element has `:focus-visible`, appearing instantly.
7. Every animation has a `prefers-reduced-motion: reduce` fallback, and content is visible with scripting off.
8. Never invent a metric, testimonial, logo wall, review or case-study count.
9. Never an eyebrow label; never tracked-uppercase small labels. Labels are the body face, smaller, sentence case, untracked — unless the world's type role says otherwise, and then only one role.
10. Never a purple-to-blue gradient, a card inside a card, an emoji as an icon, or a hand-drawn browser window.
11. The hero's headline, one sentence and primary action are visible at 1440×900 without scrolling.
12. Roughly 80 words on any one screen; hero text is the headline, one sentence and its actions.
13. The container is capped and centred: at 1920 the gutters grow, the content does not.
14. **V** — The HTML starts with the `<!-- tasty: … -->` stamp. The signature element carries `data-tasty="signature"`.
15. **V** — Display type is ≥ 3× body size on desktop. Small safe headings are bland, and bland is a FAIL.
16. **V** — The palette is ground + ink + at most two accents, and the page has at most 8 colour tokens. Colour comes from pictures, not decoration.
17. **V** — No template smell: at most one element carries a shadow; cards are not the default composition; the category's cliché look is on the banned list.

## The Bold Floor

Generic safety is the second failure mode. These are checked (or judged) in step 7:

- **B1 Scale:** one display gesture ≥ 3× body (ideally 5–15×), presented without apology. The script checks R1.
- **B2 Big visual:** one large visual carries the page: a real picture ≥ 45% viewport width (or full-bleed) or a headline set at ≥ 100px — never a decorative gradient. Script checks R5.
- **B3 Signature:** one marked custom element a visitor would remember. Script checks F11/R4.
- **B4 Composition:** at least one asymmetric or off-grid move; at most one centred heading group if the world is not a poster world.
- **B5 Restraint:** the constraint from the deal is visibly honoured. A constraint you cannot see is not a constraint.
- **B6 Variation:** family, display face and ground+ink differ from the last logged builds. Script checks V1–V3.
- **B7 Uncommon structure:** one dealt structure changes how the page works, not how it looks, and a rival could not copy it with new words. Script checks F29; the rival test is judged.
- **B8 Control, not disclosure:** the element that carries the structure is manipulated — scrubbed, dragged, turned, typed, held or stepped — and the current state is written beside it. Script checks F30; the "read the verb aloud" test is judged.
- **B10 Parity, not opinion:** when a reference is named, the build is scored against it band by band, and the number is in the answer. "It feels close" is not a score. Script: `parity.mjs score`; the target and the ceiling are decided before the build starts.
- **B9 Place, not print:** a page about a place carries a layer that moves by itself — light, weather or sound — with a mood per station, and passes the brochure test. Script checks F31; the brochure test is judged.

## Three tiers

Every result in `check` belongs to one tier. The tier decides how you answer it.

| Tier | The result | What you do |
|---|---|---|
| **Floor** | `FAIL` | Fix it. Never argue, never ship past it. |
| **Reflex** | `WARN` | Fix it, or write one line in `BRIEF.md` that says why it stays. A waiver with no reason is not a waiver. |
| **Finish** | `NOTE` | Advice. Take what makes the page better, leave the rest. |

Floor covers safety, honesty and the hero; Reflex covers the model's default habits; Finish covers craft detail (line length, tap size, long pages).

## After the gate: steer, review, finish

A gate stops bad pages. It does not make a good one. These seven moves do. Each names a target and one direction, never "make it better". Playbooks: `references/moves.md`.

| Move | Use when | The one question it answers |
|---|---|---|
| `reference <world>` | The page has no idea in it yet | What mechanism can I take from a real site, and what do I refuse? |
| `copyfix <target>` | The copy sounds written by a machine | Could this sentence be about any other business? |
| `bolder <target>` | The page passes and feels safe | What is the one move a rival would be scared to make? |
| `quieter <target>` | Two sections fight for the eye | What can lose without the page getting worse? |
| `typeset <target>` | Sizes feel arbitrary | Does each size jump mean something? |
| `polish <target>` | The design is right, the details are loose | Are the gaps, rules and edges on one system? |
| `critique` | Before you hand it over | Where does a first-time visitor get lost, bored or suspicious? |

**Critique is a score, not a feeling.** Rate 1–5 on five axes, then fix the lowest one only:

1. **First screen** — does one idea land before any scroll?
2. **Memory** — can you name the signature element a day later?
3. **Fit** — does the look come from this subject, or from a template?
4. **Craft** — type, spacing, edges, picture crops, at 1440 and at 390.
5. **Truth** — is every fact real and sourced, and every placeholder obvious?

A page under 4 on any axis is not finished. A page at 5 on all five is rare; do not claim it. Write the five scores in `BRIEF.md` under `## Critique`.

**Cold review.** Before the hand-off, review the page as a stranger would: only the screenshots, not the code, and the four questions in step 7. If you built it, use a subagent or a second pass after a break.

**Cluster, not single tell.** A centred hero, a purple accent, an eyebrow label or a rounded card is not proof of slop — real designers use all four, and 2026 studies found these tells as often on human sites as on AI ones. A template is **several of them together, unchosen**, so `F26` and `R15` count the cluster, not the parts. A single tell is a decision you may defend in one line; a page can break every tell and still be boring.

## Gate reference, notes, troubleshooting

The full lists live in `references/checks.md`:

- **Static rules** `F1`–`F31` — tokens, transitions, focus, reduced motion, stamp, structure, doors,
  place layer. `check` runs them without a browser.
- **Rendered rules** `R1`–`R17`, `C1`, `V1`–`V3` — need `--render`.
- **Hard-won notes** from testing (fonts, reveals, black stages, scroll behaviour) and the
  **troubleshooting** table for `check --render` (`TASTY_CHROME`, fontconfig, headless GL).

```
node scripts/tasty.mjs check index.html --render --log tasty-log.json
```

Prose (`copy`, separate command): `copy` finds stock phrases, repeated sentence openings, leftover
`Lorem ipsum`, exclamation marks and long business words. Screenshots written by `check --render` and
`shot`: `<name>-fold.png`, `<name>-desktop.png`, `<name>-mobile-fold.png`, `<name>-mobile.png`.

## Parity mode (5.5.0)

Deeper guide: `references/parity.md` — the copy/rebuild difference, the loop, the ceiling decided
before the build, and the ten rules. In short: a **copy** (`parity mirror`) keeps the winner's own
files and scores 90–98; a **rebuild** (`capture` → `guide` → build) matches the measured frame with
new words and original art and scores 65–85; the number goes into the answer. `score` compares the
whole page in 720px-wide, 400px bands — fix the worst band, score again. `capture` keeps blocks from
the whole page and up to 40 artwork boxes; the blueprint reaches the foot of a long page.

**Earned type, no padding.** Family credit needs the reference's named family loaded as the build's
computed primary face (`document.fonts` status `loaded`) from a public font host — Google Fonts,
Bunny, cdnfonts, Fontshare, jsDelivr Fontsource. Generic keywords, other fallback members, renamed
local stand-ins and a reference that names no families earn nothing. Bands blank on both sides
(under 1% ink) are marked empty and left out of the pixel average and worst list. When the reference
is mostly baked images (`capture` records live text chars, image share and `mostlyBaked`), `guide`
and `score` print that plainly: live text 0 chars, image share, and that the pixel number is the real
gap while palette and rhythm only score the ground and height.

**Artwork in the blueprint.** When `guide` prints `ARTWORK TO DRAW` or `display is an image`, the
reference puts a picture or film where a rebuild has no photo. Do not leave a grey box or a typed
line: draw an original graphic in code at the measured box — SVG/canvas type and shapes, or a
generated still — and place it there. `score` reads rendered pixels, so drawn ink counts the same as
a photo, and its `artwork` row shows the ink share in each box, measured against the band's ground.
Never paste the reference image. Rebuilt this way on 22 Dec 2026, scored under the earned-type and
empty-band rules: signal-a-studio 79/100 (pixels 77, palette 99, type 0, rhythm 99), casa-momo
82/100 (19,327px, fifteen code-drawn stills; pixels 82, palette 100, type 0, rhythm 100; 8 of 25
bands blank and excluded), and sweet-tape 67/100 — the mostly-baked third winner (12,510px, 77
images, 0 live text chars; pixels 52, palette 98, type 55 from the 293px display size alone,
rhythm 100, 6 of 16 bands empty and excluded).

## Files

- `scripts/tasty.mjs` — deal, check, copy, shot, log, worlds (Node 18+, ESM; `npm install` once for rendered checks)
- `scripts/awwwards.mjs` — read the Sites of the Day archive into `references/awwwards.json` + `.md`
- `scripts/parity.mjs` — capture a winner, print its blueprint, copy the real page (`mirror`), score a
  build band by band (`score`), and run the whole archive (`sync`)
- `scripts/parity-score.mjs` — the band-by-band scorer and fix-list printer behind `parity.mjs score`,
  split out so both scripts stay small enough to ship whole
- `references/thread.md` — the one-thread page: the measured system of Yogi Suria's Site of the Day, the
  mechanics (fixed stage, one scroll value, watertight ribbon, fallbacks) and the recipe to build one
- `references/thread-complete/` — a finished one-thread site in the reference's own furniture: top bar
  with counter, index list, rail, telemetry, pills, four work labels and one glass card, an
  enter-with-sound loader, a 31-key camera flying through a generated world (`world.js`: seven
  places, stones, a valley, portals, four work panels, a fibre tunnel), a depth-blur and bloom lens
  in `stage.js`, and a skinned body from Blender; generated sound bed, reduced-motion frame and a
  no-WebGL field (`model.js`, `sound.js`, `thread.js`)
- `tools/build-stage.py` — the old Blender recipe for a stone ring (kept for other builds); `tools/build-figure.py` builds the body
  (`assets/figure.glb`: 9,002 vertices, 18,000 triangles, twenty bones, one matte material, skinned in
  `stage.js` four bones at a time and posed by three sines); `scripts/glb-info.mjs` reads a GLB
- `references/thread-start/` — the small one-thread page: no stage, no sound, no modal; same engine
- `references/awwwards.json`, `references/awwwards.md` — the target list: date, title, live URL, tags
- `references/winners/` — captured winners (spec, fold, full page); study material, never shipped
- `references/craft.md` — craft notes: type, colour, composition, motion, copy, imagery, patterns per world
- `references/worlds.md` — the 12 worlds, 12 constraints, 14 signatures (generated from the script)
- `references/moves.md` — reference, copyfix, bolder, quieter, typeset, polish, critique, audit, harden
- `references/stage-guide.md` — the one-thread page and the stage page in full: five things that make the pattern work, the fourteen rules, what to refuse
- `references/checks.md` — the gate lists (`F1`–`F31`, `R1`–`R17`), hard-won notes from testing, troubleshooting `check --render`
- `references/parity.md` — parity mode in full: copy vs rebuild, the loop, the ceiling, the ten rules
- `references/industries.md` — site type → cliché to refuse, material that is yours, structure
- `references/library.md` — how to board three references and steal a mechanism, not a skin
- `references/awwwards.md` — the study of award winners: twelve mechanisms, landmark sites, what wins and what dates
- `references/studios.md` — fourteen studio systems and how to use one without copying it
- `references/clone.md` — capture a reference (`study`), write `CLONE.md`, score with `match`, iterate to 92+
- `references/windrose-complete/`, `tide-complete/`, `static-complete/`, `reel-complete/`, `kiln-complete/`, `specimen-complete/`, `orbit-complete/`, `room-complete/`, `dusk-complete/`, `ferry-complete/`, `tock-complete/`, `mend-complete/`, `press-complete/` — thirteen small pages built from the skill alone to test it, one verb each (turn, drag, scrub, step, hold, type, turn, turn, turn, step, drag, scrub, step)
- `scripts/lint-stage.mjs` — static check for a stage page folder: setup order, `smoothstep`, buffers, `.script` and `no-gl` reveals, print block
- `references/directions.md` — loose words → rules and slop lists; the 3D playbook
- `references/specs/` — saved reference captures (`study`) so the agent never re-researches
- `scripts/deck.mjs` — the deck data: archetypes, type pairs, colour logics, motions, materials, grids, directions, studios, structures (with the winner that sets the bar for each)
- `scripts/ref.mjs` — reference capture and the fidelity scorer
- `scripts/lib.mjs` — local server, browser launch, scroll pass, GPU-string helper

## Attribution

The anti-slop rules are adapted from Hallmark (Nutlope/hallmark, MIT) and Impeccable (pbakaus/impeccable, Apache-2.0): Tasty takes Hallmark's three tiers, dealt directions and rotation log, and Impeccable's steer-and-review vocabulary. Taste Skill (Leonxlnx/taste-skill) gives the reference board and copy lint; Vercel web-design-guidelines the accessibility checklist; UI UX Pro Max the industry catalog; Anthropic's frontend-design skill, Refactoring UI and Practical Typography the craft rules; Brutalist Web Design the honesty rules. Check each licence before redistributing text — Tasty paraphrases ideas, not wording. Studio sites, including the US National Design Studio (ndstudio.gov, the team behind America.gov), set the ambition: monumental type, monochrome discipline, hairlines, giant sourced facts, full-bleed photography, empty space.
