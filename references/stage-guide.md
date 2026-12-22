# Stage guide: the one-thread page and the stage page

Companion to `SKILL.md` §2.7 and §2.9. The measured one-thread system is in `references/thread.md`;
the room's numbers are in `references/active-theory.md`. Read this before you build or change a stage.

## 2.7 The one-thread page (5.2.0)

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
button that plays nothing, a loading bar that lies, and a 3D scene reproduced from someone else's artwork.

## 2.9 The stage page (6.5.0)

The second finished pattern, measured from **activetheory.net**: a site that is **one room you stand in**,
not a page you scroll. `references/active-theory.md` holds the numbers; `references/room-complete/` is the
working page. Use it for a studio, a portfolio or a launch where the visitor should feel they walked in.
Rules 9–14 hold for **every** stage page; rules 1–8 make the room one room.

> **The rule:** a room-stage build has a fixed canvas, **no page scroll**, stations placed on **one depth
> axis**, a camera key per station (`fov 30`, pointer lean under 0.6 units, idle wobble under 0.15, ease
> 0.06–0.09), the type **drawn inside the scene** at 0.1–0.4 world units, the same words **mirrored in the
> DOM**, and one control the visitor **turns** to move between stations.

The fourteen rules. 1–8 make it a room, not a canvas behind a stack of sections; 9–14 keep any stage page honest in a browser:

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
    now - t0;`), skip the ambient pointer listener when calm, and zero every other moving term
    (sway, lean, halo drift, twinkle, the sun road), not only the clock. A wave line that reads its
    own `performance.now()` still moves on a calm page. Keep only the answer to the visitor's own
    control; idle motion must stop. `scripts/lint-stage.mjs` prints a NOTE when a script animates
    and never reads the setting.

13. **Let the visitor share the state they made.** If the page turns on one value — a frame, a wind, a
    time, a word — keep that value in the address (`history.replaceState(null, '', '#' + key)` on
    every change) and read it back on load, so a reload, a bookmark or a pasted link opens the page
    where the visitor left it. Keep the hash short and readable (`#nw`, `#3`), listen for
    `hashchange`, and never let a bad hash break the page: fall back to the opening state **and
    write the real key back with `replaceState`**, so the bar matches the screen. Validate the
    exact spelling with one regex (`#06`, not `#6`) on load and on `hashchange`. If the page has
    a value that decays on its own (a `hold`), a value opened from the address is **pinned**: it
    stays on the shared value until the visitor touches the control. A stage with no addressable
    state is a toy that forgets. `references/ferry-complete/` is the small proof (`#06`–`#21`).

14. **A stage page must print as its words.** With scripting on, `.script` is clipped off-screen and the
    canvas prints as an empty or black box, so a visitor who prints the page gets a blank sheet. End
    the stylesheet with a print block: hide every canvas, fixed layer, control, loader and cursor.
    Naming only `.place` and `#ui` is not enough: a canvas called `#water` or `#stage` prints as a
    black box (`@media print { .place, #ui, canvas { display: none !important; } }`), let `.script` out of its clip (`position: static;
    left: auto; width: auto; height: auto; overflow: visible; clip-path: none; max-width: 70ch`),
    and set paper colours (`background: var(--ink); color: var(--ground);` — never a literal hex, or
    F1 fails). To test: print preview the page; the headings and every word must be on the paper.

What to refuse: a scrollbar behind a fixed canvas, a fake "scroll down" hint on a page that cannot scroll, a canvas-only page, and any claim of a 1:1 copy — the reference's engine and licensed face are not yours to ship (ceiling: `references/active-theory.md` §0).
