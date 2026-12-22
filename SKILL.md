---
name: tasty
description: "Design skill for building award-level websites that look made by a studio with a point of view, not generated — and for recreating a reference site or a named studio's look. Use when the user asks for a new site, landing page, microsite, portfolio or brand page; when they point at an inspiration site; when they name a studio such as National Design Studio or Active Theory; or when they give a loose direction like 3D, animated, luxury or editorial. Tasty deals a complete card from a 85-million-combination deck so no two builds look alike, locks a brief, makes the hero a poster, gates the result, measures clones against the reference, and ships finished pages — a 3D stage, generated sound, a work modal and a real load screen are built, not promised."
argument-hint: "<what to build> | --inspo <url> | --studio <id> | --direction \"<words>\" | study <url> | match <spec> <page> | check <page.html> | worlds"
version: 6.11.0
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
| **E. Parity** | "rebuild this", "look like Awwwards", "1:1" | `parity sync` (capture + copy + score) or `parity capture` → `guide` → build to the numbers → `score` | this file, Parity mode |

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
node scripts/awwwards.mjs list --pages 3               read the Sites of the Day archive as a target list
node scripts/parity.mjs sync                          every archive winner: capture, copy, score
node scripts/parity.mjs mirror <slug>                 a working local copy of the real page
node scripts/parity.mjs capture --winner <slug>        capture a winner: shots, palette, boxes, bands
node scripts/parity.mjs guide <slug>                   the measured blueprint to build from
node scripts/parity.mjs score <slug> <page.html>       band-by-band pixel score against the winner
```

`--render` needs `npm install` once in the skill folder (installs puppeteer). Without it, `check` still runs the static rules.

**Setup, once:** copy this folder into your agent's skills directory (e.g. `~/.claude/skills/tasty/` or `.agents/skills/tasty/`) and run `npm install` inside it. `check --render` then works out of the box on a normal laptop. On a bare Linux box where Chrome will not start or cannot load fonts, see Troubleshooting at the end.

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

**Building a series** (a showcase, a campaign, several demos in one run): keep one shared `tasty-log.json` outside the site folders and pass `--log <path>` to every `deal`, `check` and `log` call, in build order. Each site then clears the ones before it. Each site's own log copy holds only the builds before it, so its gate never compares it with itself.

- Expand each world in one line of your own words.
- Pick by **fit with the real material**, not by taste alone. Name the pick and one reason.
- The three worlds must feel like three different sites, not three skins of one.
- If the user names a world they want ("make it like National Design Studio"), that pick wins over the deal. Still clear the constraint, signature, display face and palette against the log, and say why it fits.
- If none fits the material, ask for a redeal (`deal` again) — never silently build a fourth safe thing.

**Two sketches before you commit.** Write two hero directions in ten lines each — what is on the first screen, at what size, where the picture sits, what the signature is. They must disagree about one thing (centred vs off-centre, one big object vs one big word, dark vs light). Pick one, and say in one line why the other lost. This is the cheap version of drafting two directions side by side in a design canvas, and it catches the template before you build it.

Decide the signature element early (from the deal, or better, from the subject):

> A **signature** is the one thing a visitor remembers tomorrow. It is custom-made for this site: a viewport-clipping wordmark, a canvas of rising steam, a lookbook list that follows the cursor, a giant live clock to closing time, a hand-drawn oven in SVG. A row of cards, an emoji and an icon grid are never signatures.

### 2.4 The uncommon structure (the tenth axis)

Five straight rounds of this skill scored **75–80% on creativity** and **78–80% on design**. Competent, safe, forgettable. The cause is not the copy or the palette: every card still produced the same *kind* of page — a stack of sections in a nicer skin. So the deck now deals a tenth axis, and it is the one you may not skip.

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

The bar to sit beside is not "a nicer accordion". It is a page where the visitor's hand does the work and the content answers.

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

Some of the best Sites of the Day do not look expensive because of giant type or a 3D model. They look
expensive because **the page is one mechanism**. The bar is **Yogi Suria — One Thread**
([ysuriadesign.co](https://ysuriadesign.co/), Site of the Day, 14 Dec 2026): a black field, a single
glowing filament drawn live in WebGL, six chapters that appear one at a time, and 12px meta type. The
largest word on the site is 96px. Nothing is a card. Nothing is a panel.

> **The rule:** when a build is one maker, one idea, one continuous thing (a portfolio, a launch
> story, a single route), use the dealt `thread-scrub` structure with the `thread-gl` signature, and
> start from `references/thread-complete/`. It is a **finished page**, not a sketch: a 3D stage, a
> generated sound bed with a real control, a work modal with drawn media, a truthful load screen,
> chapters driven by one progress value, a rail, an index overlay, a DOM copy of every chapter, a
> no-WebGL fallback and a reduced-motion frame. Raw WebGL, no library, no build step. The gate reads
> it as **0 FAIL, 1 WARN, 43 PASS**. `references/thread-start/` is the small version (no stage, no
> sound, no modal) for a build that must stay under 30 KB.

The whole method, with the measured type scale, colours and the one detail that makes a hand-drawn
ribbon read as a thread, is in `references/thread.md`. Read it before changing the canvas.

Five things that make this pattern work, and that a stack of sections cannot fake:

1. **One input.** `scrollY / (track - innerHeight)` is the only state. Counter, rail, chapter and
   thread all read it. A second scroll listener makes them drift apart.
2. **Small type, loud mechanism.** Intro ~52px, chapter ~80px, finale ~96px, body 12px. If the type
   has to be 200px to feel like something, the mechanism is missing.
3. **No panels.** Text sits on the black with a halo (`text-shadow`), never in a card or a glass box.
4. **One chapter on screen.** The rest are absent, not dimmed. The one you are in arrives with a
   character stagger of 28ms and a 10px blur.
5. **The DOM keeps the words.** A `.script` section holds every chapter as text and is hidden only
   when JS runs. A canvas page with no DOM text is blank to a screen reader and to a crawler.

What to refuse: a canvas behind ordinary sections, a particle field that ignores the scroll, a sound
button that plays nothing, a loading bar that lies, and a 3D scene reproduced from someone else's
artwork. The reference's own scene is a real 3D stage per chapter with a 1 MB bundle; that is not the
idea and not the target.

### 2.9 The room stage (6.5.0)

The second finished pattern, measured from **activetheory.net**: a site that is **one room you stand in**,
not a page you scroll. `references/active-theory.md` holds the numbers; `references/room-complete/` is the
working page. Use it when the brief is a studio, a portfolio, an installation or a launch — anything where
the visitor should feel they walked in rather than scrolled down.

> **The rule:** a room-stage build has a fixed canvas, **no page scroll**, stations placed on **one depth
> axis**, a camera key per station (`fov 30`, pointer lean under 0.6 units, idle wobble under 0.15, ease
> 0.06–0.09), the type **drawn inside the scene** at 0.1–0.4 world units, the same words **mirrored in the
> DOM**, and one control the visitor **turns** to move between stations.

Four things that make it a room and not a canvas behind a stack of sections:

1. **The camera is the navigation.** Every station is a key: eye, look, field of view, lean, wobble. The
   visitor changes one value; the camera flies.
2. **Type lives in the world.** Hang it as a texture sized in world units, never as a DOM panel over the
   canvas. At 8 units away and fov 30, 0.28 units reads as a title.
3. **The DOM keeps every word.** A hidden text section, `aria-hidden` on the canvas, and the index on a
   real `role="slider"` with `aria-valuetext` in words. Their `.GLA11y` block is the same idea.
4. **One object with a silhouette per station.** A ring, a wall, a gem, a door. Fog alone is not a room.
5. **Each station has its own camera character.** Not four copies of one key: vary the field of view
   (27–35), the height, and a few degrees of roll. The frames then feel photographed, not stepped.
6. **The door test.** If a station asks the visitor to write, book or buy, that station carries a real
   control — a `mailto:`, a booking link, a form — at the station, not only the words drawn in the room.
   A room that says "say hello" and cannot take the hello is a picture of a door.
7. **A step must land.** When the verb is `step` or `turn`, use a real `<input type="number">` (or
   `range`) and let the scene ease toward the chosen value — the strip slides a fraction of a unit and
   settles. A repaint with no settle reads as a bug. A number field sends an empty string when the
   visitor clears it, so accept only valid values while typing and settle to a valid one on `change`
   and `blur`; write the result in words beside it (`aria-live`).
8. **Size everything to the frame, then check the safe margin.** Compute the visible half-width at the
   station first: `tan(fov/2) × distance × aspect`. A block inside 80% of that still crops under the
   pointer lean, so keep labels at least 12% of the width in from the edge. A 4.5-unit wall in a
   3.9-unit phone frame crops its own labels; 3.4 units with tags 5% in does not.
9. **Test the fallback with the stage off, not only with scripting off.** Every stage page hides
   `.script` with `.js .script { clip-path: inset(50%) }` or `display: none`. When WebGL is missing
   the script adds `body.no-gl` — and unless a later, stronger rule puts `.script` back as a plain
   readable page, a visitor without WebGL gets a blank screen. Every page ends its stylesheet with:
   `body.no-gl #ui, body.no-gl #scroll { display: none; }` and
   `body.no-gl .script { display: block; position: static; left: auto; width: auto; height: auto; overflow: visible; clip-path: none; max-width: 70ch; margin: 0 auto; padding: 12vh var(--gutter) 16vh; z-index: 5; }`
   plus readable headings and body size. To test: open the page, run
   `document.body.classList.add('no-gl')` in the console (or build a `?nogl` switch), and read it as
   a page. `scripts/lint-stage.mjs` fails a folder that adds `no-gl` and does not reveal `.script`.
10. **A hold must decay.** When the verb is `hold`, the value climbs while pressed and falls on its
    own when let go; it must never stay stuck where the finger left it. Reach the top and hold there
    until release. Say the state in words at every step (`aria-valuetext` and an `aria-live` line)
    and give the key path the same power: Space or Enter holds, arrow keys nudge. Use `touch-action:
    none` and pointer capture on the pad so a drag off the pad still ends cleanly.

11. **Keep the words readable with scripting off.** Never write `.script { position: absolute;
    left: -9999px }` or a bare `.script` clip in the stylesheet: that hides the words for every
    visitor whose scripts do not run. Make `.script` a plain readable block by default, hide it
    only under `.js .script { position: absolute; left: -9999px; width: 1px; height: 1px; overflow:
    hidden; clip-path: inset(50%); }`, and let the script add the class itself at its first line:
    `document.documentElement.classList.add('js');`. Never hard-code `class="js"` on `<html>`.
    Dead controls go too: `html:not(.js) #ui { display: none; }` and `html:not(.js) canvas {
    display: none; }`. To test: disable JavaScript in the browser and read the page; you must
    see the headings and the words, and no dead controls. `scripts/lint-stage.mjs` fails a folder
    with a hard `class="js"` on `<html>` or a bare `.script` rule that hides the words.

12. **Reduced motion must reach the script, not only the stylesheet.** A CSS `prefers-reduced-motion`
    block stops transitions; it does not stop the canvas breathing, the pointer lean or a shader that
    moves with time. Read the setting at the top of the script (`const CALM = matchMedia('(prefers-
    reduced-motion: reduce)').matches;`), freeze the time you feed the scene (`const t = CALM ? 0 :
    now - t0;`), skip the ambient pointer listener when calm, and zero every other term that moves
    on its own — sway, lean, halo drift, twinkle, the sun road — not only the clock. A wave line
    that reads its own `performance.now()` or a lean that keeps easing toward the pointer still
    moves on a calm page. Keep only the answer to the visitor's own control. A direct drag or scrub
    may still change the scene; idle motion must stop. `scripts/lint-stage.mjs` prints a NOTE when
    a script animates and never reads the setting.

13. **Let the visitor share the state they made.** If the page turns on one value — a frame, a wind, a
    time, a word — keep that value in the address (`history.replaceState(null, '', '#' + key)` on
    every change) and read it back on load, so a reload, a bookmark or a pasted link opens the page
    where the visitor left it. Keep the hash short and readable (`#nw`, `#3`), listen for
    `hashchange`, and never let a bad hash break the page: fall back to the opening state **and
    write the real key back with `replaceState`**, so the bar matches what is on screen. Validate
    the exact spelling you write with one regex (`#06` two digits, not `#6`; parse the string,
    never `Number()` it raw) on load and on `hashchange`. If the page has a value that decays on
    its own (a `hold`), a value opened from the address is **pinned**: it stays on the shared
    value until the visitor touches the control, or the shared link has cooled away before it is
    read. A stage with no addressable state is a toy that forgets. `references/ferry-complete/`
    is the small proof (`#06`–`#21`).

14. **A stage page must print as its words.** With scripting on, `.script` is clipped off-screen and the
    canvas prints as an empty or black box, so a visitor who prints the page gets a blank sheet. End
    the stylesheet with a print block: hide every canvas (`canvas`, and the canvas by id), every
    fixed layer, the controls, the loader and the cursor. Naming only `.place` and `#ui` is not
    enough: newer pages call the canvas `#water` or `#stage`, and a canvas left out prints as a
    black box (`@media print { .place, #ui, canvas { display: none !important; } }`), let `.script` out of its clip (`position: static;
    left: auto; width: auto; height: auto; overflow: visible; clip-path: none; max-width: 70ch`),
    and set paper colours (`background: var(--ink); color: var(--ground);` — never a literal hex, or
    F1 fails). To test: print preview the page; the headings and every word must be on the paper.

What to refuse: a scrollbar behind a fixed canvas, a fake "scroll down" hint on a page that cannot
scroll, a canvas-only page, and any claim of a 1:1 copy — the reference's engine, reels and licensed face
are not yours to ship. The honest ceiling is stated in `references/active-theory.md` §0.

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
- **Motion**: one idea, easing, reduced-motion behaviour.
- **Banned for this site**: 4–6 category clichés plus the global bans you might trip on.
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

### 7. The gate

```
node scripts/tasty.mjs check index.html --render --log tasty-log.json
```

- Fix every **FAIL**. A FAIL is not a suggestion.
- Fix or waive every **WARN** with a one-line reason in the brief.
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
- **B2 Picture:** one large custom or real visual carries the page (≥ 45% viewport width or full-bleed), not a decorative gradient. Script checks R5.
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

Floor covers safety, honesty and the hero: contrast, focus, reduced motion, alt text, one `h1`, no invented facts, the fold.
Reflex covers the model's default habits: tracked labels, single italic words, cards, shadows, a safe palette.
Finish covers craft detail: line length, tap size, long pages.

## After the gate: steer, review, finish

A gate stops bad pages. It does not make a good one. These five moves do. Each one names a target and one direction — never "make it better". Playbooks for each are in `references/moves.md`.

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

**Cold review.** Before the hand-off, review the page as if a stranger built it: open only the screenshots, not the code, and answer the four questions in step 7. If you built it, you are the wrong reviewer — use a subagent or a second pass after a break.

**Cluster, not single tell.** A centred hero, a purple accent, an eyebrow label or a rounded card is not proof of slop — real designers use all four. Studies of generated pages in 2026 found some of these tells as often on human-made sites as on AI ones. What marks a template is **several of them together, unchosen**. So `F26` and `R15` count the cluster, not the parts, and a single tell is a design decision you may defend in one line. Never let this rule turn into a list of banned ingredients: a page can break every tell and still be boring.

## Gate reference

Static: `F1` tokens only · `F2` no `transition: all` · `F3` only transform/opacity animate · `F4` overflow-x clip, no 100vw · `F5` focus-visible · `F6` reduced-motion fallback · `F7` no purple gradient · `F8` no emoji · `F9` container capped · `F10` tasty stamp · `F11` signature marker · `F12` word count · `F13` no lone italic word in headings · `F14` no tracked uppercase labels · `F15` colour-token count · `F16` alt text on every image · `F17` one h1, heading order intact · `F18` lang and viewport · `F19` link labels say where they go · `F20` every control has a readable name · `F21` colour-token count · `F22` no dead links (`href="#"`) · `F23` heading depth ≤ 3 levels · `F24` every form field has a label, not just a placeholder · `F25` images carry width and height · `F26` the template cluster · `F27` combo already in the log (the nine-axis card, not just the family) · `F28` table rows must be doors · `F29` the dealt structure is declared in the stamp and marked on a working element · `F30` the structure element is manipulated directly (`data-manip`) and is never a `details`/`summary` disclosure · `F31` a page about a place carries a moving layer (canvas, sound or live data) marked `data-tasty="place"`, never a still alone — it applies only when the page's own words are about a place (island, coast, valley, season, room with a view), so a portfolio is not failed for having no weather.

Rendered (`--render`): `R1` display ratio ≥ 3× body · `R2/R2b` no horizontal overflow at 1440 and 390 · `R10` no overflow at 320, 768, 1024 and 1920 · `R3` headline + action in the fold at 1440×900 · `R4` signature in the fold · `R5` big visual present · `R6` shadow count ≤ 3 · `R7` page title · `R8` web fonts loaded without error · `R9` headline paints with real width · `R11` reading measure 35–95 characters (NOTE) · `R12` tap targets ≥ 40px on the phone (NOTE) · `R13` type ladder, each heading step ≥ 1.25× · `R14` every text colour on its own ground ≥ 4.5:1 (FAIL under 3:1) · `R15` the template cluster on screen · `R16` no `tabindex` above 0 · `C1` ground/ink contrast ≥ 4.5:1 · `V1–V3` variety against `tasty-log.json` · `R17` fidelity score when `CLONE.json` exists (PASS ≥ 92, WARN ≥ 75, FAIL below).

Clone mode (`mode=clone` in the stamp) turns R1, R3, R4 and R9 into notes: the reference may
have no big headline, no folded CTA or no DOM text at all. Fidelity (`R17`) is the test that
replaces them.

Prose (`copy`, separate command): `copy` finds stock phrases ("elevate your", "seamlessly", "where taste meets"), repeated sentence openings, leftover `Lorem ipsum`, exclamation marks and long business words. Three or more stock phrases exits non-zero.

Screenshots written by `check --render` and `shot`: `<name>-fold.png` (1440×900 first screen), `<name>-desktop.png` (full page), `<name>-mobile-fold.png`, `<name>-mobile.png`.

## Hard-won notes from testing

- **Bundle the fonts into the site.** Download the real woff2 files into `assets/fonts/` and declare `@font-face` yourself. Never leave a font CDN as the only source: a blocked or slow CDN turns an expensive site into fallback text.
- **Never judge or check a page over `file://`.** Browsers block local fonts on file URLs. `tasty.mjs` already serves the folder over a throwaway local server for `check --render` and `shot`.
- **Reveal-on-scroll hides content from screenshots.** The script scrolls the page and waits for the transition before capturing, so shots show the finished state. Every reveal must be added from JS or behind a `.js` class so the site works with scripts off, and the `prefers-reduced-motion` block must cancel the hidden state.
- **Text that does not paint is a FAIL, not a screenshot glitch.** `R8` and `R9` catch a failed font or a headline with zero width. If you see pictures but no words, check those two lines first.
- **The design-skill trap:** a page can pass every rule and still be boring. Steps 2–5 exist for that. When `check` is clean, judge the fold shot against the world reference once more before logging.
- **Run `node scripts/lint-stage.mjs <page-folder>` before the browser.** It catches the three
  black-stage bugs statically: setup called before the shader strings, a reversed `smoothstep`, and a
  `deleteBuffer` that may leave an attribute array dangling. All three pass every other check and show
  only as a black canvas.
- **Put the structure marker on the control, not on a hidden spring.** A scroll spacer with
  `data-tasty="structure"` and no visible control is a claim, not a mechanism. If the page's verb is
  scrub, place a real range input at the edge of the screen, tie it to the same value as the wheel,
  and move the marker onto it. `F30` checks the block from the marker to the next `</section>`; a
  slider that sits after a `</section>` does not count.
- **A stage that draws nothing: check three things first.** Call the setup after the shader strings
  exist (a `boot()` call above a `const` shader hits the temporal dead zone and the page stays black);
  never write `smoothstep(hi, lo, x)` with reversed edges (it is undefined and can return NaN); and
  never leave an attribute array pointing at a deleted buffer (every later draw fails with
  `INVALID_OPERATION` and no console error). Keep a `?raw=1` switch that skips the post chain so you
  can see which half is black.
- **A reveal mid-flight moves things by a few pixels.** Wait for transitions; measure alignment, do not eyeball a screenshot taken during scroll.
- **Never set `scroll-behavior: smooth`.** It makes anchors and the check's scroll-through fight each other, so scroll-revealed text misses the full-page screenshot and can stay hidden. Remove it.
- **Image tool limits happen.** If picture generation or a photo source runs out mid-build, use one great generated picture plus type and drawn marks, or public-domain / openly licensed photos with the credit written in the page and the brief. Never fake a credit.

## Troubleshooting `check --render`

| Symptom | Cause | Fix |
|---|---|---|
| `Failed to launch the browser process` / missing `.so` files | bare Linux box without Chrome's libraries | install Chrome's system deps, or point at your own browser: `TASTY_CHROME=/path/to/chrome TASTY_LIBS=/path/to/libs` |
| Images show, text does not; `R8` says font `error` | machine has no fontconfig / no fonts, so the browser cannot decode any font | install fontconfig + a font package, or point at a config: `FONTCONFIG_FILE=/path/to/fonts.conf` (also set `TASTY_LIBS` if the libs live outside the system) |
| `puppeteer not installed` | `npm install` not run in the skill folder | `cd <skill folder> && npm install` |
| typography changed between runs | a font CDN was used | bundle the woff2 into `assets/fonts/` |
| a reference site shows "not supported" on capture | it rejects software WebGL renderers | `study` already reports a normal GPU and user agent; make sure `TASTY_GL=1 TASTY_HEADLESS=chrome` and a full Chrome, not `chrome-headless-shell` |
| WebGL is `false` in `study`/`match` | headless shell has no GL | use full Chrome with `TASTY_CHROME`, `TASTY_HEADLESS=chrome`, `TASTY_GL=1` |

## Where the rules come from

Tasty is one skill assembled from the best of the others. Nothing here is invented to look original; it is chosen.

| Source | What Tasty took |
|---|---|
| **Hallmark** (Nutlope/hallmark, MIT) | The three tiers, dealt directions, the rotation log, the floor rules |
| **Impeccable** (pbakaus/impeccable, Apache-2.0) | Craft floor, slop tells, steer vocabulary, critique, audit, P0–P3 |
| **Anthropic frontend-design** | Subject-first direction, the hero test, one memorable element, restraint, the cluster caution |
| **Vercel web-design-guidelines** | Labels, tab order, image sizing, focus order, interaction honesty (`F22`, `F24`, `F25`, `R16`) |
| **Taste Skill** (Leonxlnx/taste-skill) | The reference board, multi-width inspection, the copy lint, the finish gate |
| **UI UX Pro Max** (nextlevelbuilder) | `references/industries.md`: the cliché and the real material per site type |
| **Refactoring UI** | Feature before shell, limit choices, de-emphasise to emphasise, labels are a last resort |
| **Practical Typography** (Butterick) | Three heading levels, measure, do not default to caps or centred heads |
| **Brutalist Web Design** | Content first, links look like links, only real things respond |
| **US National Design Studio** | The `monument` world: monochrome discipline, giant sourced facts, hairlines, air |

Tasty's own additions: the world deal, the boldness floor, the signature rule, the variety log, the cluster check, and the three-step build (board → sketch → signature first).

## Parity mode (5.1.1)

Parity is the answer to "why does this not look like the real thing?". It replaces opinion with a
number measured against a real Awwwards Site of the Day.

There are two honest ways to make a page that looks like the winner, and they are not the same:

| | what it is | score | when |
|---|---|---|---|
| **copy** (`mirror`) | the real page, kept locally with its own files: markup, fonts, photos, motion | 90–98 | the user wants it to look exactly like the winner, and it is for study or a private copy |
| **rebuild** (`capture` → `guide` → build) | the measured frame, colour and type, with new art and new words | 70–80 | the user wants their own site in that language |

Say which one you are doing before you start. A rebuild is not a copy, and calling it one is a lie.

### The loop

```
node scripts/awwwards.mjs list --pages 3          # 3 pages = 93 winners, newest first
node scripts/parity.mjs sync                      # every winner: capture, copy, score, SUMMARY.md
node scripts/parity.mjs sync --shard 1/2          # half the archive in this process; run 2/2 beside it
node scripts/parity.mjs capture --winner <slug>   # shots, palette, type scale, sections, exact boxes, 400px bands
node scripts/parity.mjs guide <slug>              # print the blueprint: every box at x/y/w/h, font, size, colour
node scripts/parity.mjs score <slug> <page.html>  # band-by-band pixel score; PARITY.json + a fix list
```

`score` compares the whole page, not one fold: 720px wide, in 400px bands, so a build cannot pass by
getting the first screen right. The fix list names the worst bands, the reference's ground colour, its
ink share and the sections that sit there. Fix the top row, score again, repeat until the number clears
the target.

### The ceiling is decided before the build

Pixels are 62% of the score. That makes one thing true, and it is the most useful thing this mode
says: **a page cannot reach 92 without the reference's own artwork.** Measured on 21 Dec 2026:

| build | target | score | pixels | palette | why |
|---|---|---|---|---|---|
| `fladda` (deck-built, F31 place layer) | baseline.agency | **19** | 1 | 83 | a good page, nothing like the reference |
| `parity/quynh-folio` (layout rebuilt from `guide`) | quynh.moe | **69** | 54 | 99 | every box, colour and rhythm matched; the illustration is an original stand-in |
| `clones/quynh-folio` (`parity mirror`) | quynh.moe | **98** | 96 | 100 | the real page and its files, served locally |

So state the target before you build, and put it in `BRIEF.md`:

- **Structure parity (~70–80):** same frame, grid, type scale, colour, rhythm, labels. New artwork,
  new words. This is the honest target for build-it-yourself work, and it is already far beyond the
  deck alone.
- **Asset parity (92+):** the reference's own photographs, video and type files are used, in a study
  copy that is never republished. Only this can clear 92 on a page whose subject is an image.
- **Type parity (92+):** a page whose subject is type and layout — no photograph carrying the frame —
  can clear 92 with structure alone. Pick these when the point is to prove the build.

### Rules

1. **Capture before you draw.** No measured boxes, no parity. Guessing padding is why builds stop
   looking like the reference.
2. **Type the real numbers.** A box at x=609 y=8 w=823 h=884 goes in the CSS as those numbers. The
   reference's scale wins over the card's type pair; say so in `BRIEF.md`.
3. **Band by band, top to bottom.** Fix the worst band first. One change, one score.
4. **The number goes in the answer.** "It looks much closer now" is not a result. `score 69/100` is.
5. **Study, never republish.** A captured site and its assets stay in `references/winners/` and are
   used for measurement only. The clone ships with new words and its own art, unless the user owns
   the original.
6. **Never call a deck build a clone.** A deck build is mode A. If the user asked for a winner, run
   mode E and show the score, even when it is low. A low honest number beats a confident wrong one.
7. **A copy keeps the site's own files.** `parity mirror` saves every file the browser asks for at
   its own path, so the page's module imports, fonts, photos and hover states still work. Do not
   rename assets into a flat folder: that is what breaks a copy and makes it look dead.
8. **Score a copy the way the reference was read.** Same 8s intro wait, same pointer sweep, same
   scroll, same shot from the top. A copy read at a different moment scores 20 points lower for no
   reason. WebGL scenes and video need the same GPU flags as the capture.

## Files

- `scripts/tasty.mjs` — deal, check, copy, shot, log, worlds (Node 18+, ESM; `npm install` once for rendered checks)
- `scripts/awwwards.mjs` — read the Sites of the Day archive into `references/awwwards.json` + `.md`
- `scripts/parity.mjs` — capture a winner, print its blueprint, copy the real page (`mirror`), score a
  build band by band (`score`), and run the whole archive (`sync`)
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
- `references/industries.md` — site type → cliché to refuse, material that is yours, structure
- `references/library.md` — how to board three references and steal a mechanism, not a skin
- `references/awwwards.md` — the study of award winners: twelve mechanisms, landmark sites, what wins and what dates
- `references/studios.md` — fourteen studio systems and how to use one without copying it
- `references/clone.md` — capture a reference (`study`), write `CLONE.md`, score with `match`, iterate to 92+
- `references/tide-complete/`, `references/static-complete/`, `references/kiln-complete/`, `references/reel-complete/`, `references/specimen-complete/`, `references/orbit-complete/` — six pages built from the skill alone to test it, one verb each: drag, scrub, hold, step, type, turn
- `references/directions.md` — loose words → rules and slop lists; the 3D playbook
- `references/specs/` — saved reference captures (`study`) so the agent never re-researches
- `scripts/deck.mjs` — the deck data: archetypes, type pairs, colour logics, motions, materials, grids, directions, studios, structures (with the winner that sets the bar for each)
- `scripts/ref.mjs` — reference capture and the fidelity scorer
- `scripts/lib.mjs` — local server, browser launch, scroll pass, GPU-string helper

## Attribution

The anti-slop rules are adapted from Hallmark (Nutlope/hallmark, MIT) and Impeccable (pbakaus/impeccable, Apache-2.0). Tasty takes Hallmark's three tiers, its dealt directions and its rotation log; Impeccable's steer-and-review vocabulary and its context files become the moves and critique above. The reference board and copy lint follow Taste Skill (Leonxlnx/taste-skill); the accessibility checklist follows Vercel's web-design-guidelines; the industry catalog follows UI UX Pro Max (nextlevelbuilder/ui-ux-pro-max-skill); the craft rules follow Anthropic's frontend-design skill, Refactoring UI and Butterick's Practical Typography; the honesty rules follow Brutalist Web Design. Check each project's licence before you redistribute its text — Tasty paraphrases the ideas, it does not copy the wording. The aesthetic ambition is borrowed from studio sites, including the US National Design Studio (ndstudio.gov, the team behind America.gov): monumental type, monochrome discipline, hairline rules, giant sourced facts, full-bleed photography, empty space. Tasty adds the world deal, the boldness floor, the signature requirement and the variety log.
