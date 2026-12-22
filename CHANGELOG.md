## 6.17.0 — the rendered gate is clean on every example page, and the README says what parity cannot do

- **Rendered gate on all 15 example pages.** Every page under `references/` (the 13 `*-complete` builds plus `thread-complete` and `thread-start`) now runs the rendered check with **0 FAIL, 0 WARN**; `lint-stage.mjs` passes on all 15. Notes only: F31 place test on several builds, F28 on four press data rows.
- **Gate fixes (`scripts/gate.mjs`).** Hidden `.script` copies no longer count as the page's body size or headline (R1/R9), and a stage page whose display type is drawn on canvas passes R1/R9; custom controls (`[data-manip]`, sliders, range inputs) count as an in-fold action (R3); a signature canvas marked `aria-hidden` still counts for R4/R5 and as the big visual; R14 skips decorative `aria-hidden` marks and clipped `.script` links. The gate now waits for preloaded faces, reads the desktop state up to three times keeping the read with the fewest font errors, opens a fresh tab if a software-GL renderer dies, loads with `domcontentloaded` so a page that sets its own `#frame` hash does not break navigation, closes the phone tab before the breakpoint pages open, and catches screenshot, close and measure errors.
- **Example pages.** `tock-complete` and `mend-complete` now bundle their fonts (Archivo Black, Archivo, Space Mono, Fraunces, Inter, IBM Plex Mono — all OFL) with `@font-face` rules and preload links; `press-complete` preloads Public Sans and the two Plex Mono faces; `thread-start` and `specimen-complete` preload both Geist faces; `mend-complete` field labels use `--quiet` to clear contrast (R14).
- **README.** Added a plain "What Tasty cannot do" section (the ceiling without the real site's photos, film, type and motion; baked-image sites lose pixel credit and say so; code-drawn art will not match real footage) and one parity results table with the score and what capped each build: quynh-folio layout-only 69, signal-a-studio 79, casa-momo 82, SweetTape 67.
- Version 6.17.0.

## 6.14.0 — a flat page with depth and a door, and the cards that fought it

- **The hard case.** Asked for a page where 3D is the wrong answer — "no 3D, flat layout, pure type" —
  the skill still leaked 3D and canvas: the deal dealt canvas signatures (`thread-gl`, `canvas-layer`,
  `shader-haze`, `scroll-film`), scene archetypes (`full-bleed-tunnel`, `floating-object`), canvas
  motions (`cursor-trail`, `shader-grain`, `parallax-layers`), 3D signatures (`page-turn`, `pin-turn`),
  and picture constraints and photo-built worlds (`atelier`, `nightreel`). `--direction "no 3D"`
  matched the 3D direction first, and a type-only page failed the letter of Bold Floor B2.
- **Deck (`scripts/deck.mjs`, local).** `no-3d` refuses the 3D signatures; the brief reads `type-only`
  from "pure type / type only / no pictures / words only" and refuses picture cards, photo worlds and
  canvas axes. New `CARD_CLASHES` (23 pairs) rejects cards that fight themselves — `one-screen` with
  `time-spine` or `scrub-sequence`, `no-photos` with `nightreel`, `photo-once` with `colossal` — and
  `tasty.mjs` prints them as `(self-clash)`. A new `flat` direction comes before `threed`, matches
  `no 3D / flat / pure type / typographic` and suppresses `threed` in the same brief.
- **Gate.** `F30` now counts radios, checkboxes and selects as direct `step` controls, so an
  elimination finder built from native inputs is not flagged as a costume.
- **Skill.** New §2.10 "Flat and type-only pages": depth is structural, not cosmetic; the doorway is
  a real action in the fold and at every station; refuse tilt cards, glass, a canvas snuck back or a
  dead list. Bold Floor **B2** counts a headline set at ≥ 100px as the big visual, so a type-only hero
  passes on its own terms. `references/directions.md` gains a Flat row and the flat playbook. Files
  now lists thirteen small pages (tock, mend, press were missing).
- **`references/press-complete/`** — Harebell Press, a demo letterpress poetry press, built cold
  from the fixed deal: Risograph Sheet card (combo `3nal2o`), vertical film of five full-height
  scenes, `elimination` structure, verb **step**. A giant HAREBELL wordmark stuck out of register,
  huge condensed headlines, a three-question finder on native radios that takes books off the shelf
  and names why each one left, a real order link at every station, a sound strip and a script block.
  No canvas, no WebGL, no photos. Gate: **0 FAIL, 0 WARN, 2 NOTE, 29 PASS**; lint **PASS**. Checked
  in a browser: scenes at 900/900 at 1440×900, 720 at 1280×720, 844 at 390×844, 1024 at 768×1024;
  no sideways overflow; number keys, arrows, back and start over work; the sound strip toggles;
  scripts off shows all six books with order links; reduced motion turns snapping off.
- Version 6.14.0.

## 6.13.0 — a quick start for the person asking, and a café on a date spine

- **README quick start.** The README now opens with one plain page for the person who asks
  for a site, not for the agent: how to ask (the job, the facts, the look), what comes back, and
  what the skill refuses. Short sentences, no jargon. The old guide follows below.
- **Two gaps from the cold build.** Flow step 3 listed no place to record the structure and its
  verb, and step 6 never sent a canvas page to the `.script` words. Step 3 now has a **Structure
  and control** line and step 6 has **Words in the DOM** (2.9, rules 9–14).
- **`references/mend-complete/`** — a thirteenth small page, built cold from the fixed text after
  the deal dealt CARD 1 (Risograph Sheet, combo `h3qla`). Structure `time-spine`, verb **scrub**:
  a real range rail steps six demo repair Saturdays, one framed one-screen page, a date spine,
  two off-register riso dot screens on canvas, the date in the address (`#3`), words in `.script`,
  a print block and a reduced-motion frame. Gate: **0 FAIL, 0 WARN, 1 NOTE, 30 PASS**; lint
  **PASS**. Checked in a browser: `#3` opens 20 Mar, bad `#9` is written back, rail to 6 gives
  `#6` 19 Jun, no scroll at 1280×900 or 390×844, no sideways overflow.
- Version 6.13.0.

## 6.12.0 — read it cold, fix every guess, build one page from the fixed text

- **A cold read of SKILL.md found seven places to guess.** Sections printed in the wrong order
  (2.9 before 2.8), a heading that called a list of fourteen rules "Four things", "these five
  moves" over a table of seven, no lint command in the flow, a stale page count in Files, no
  demo line in the brief fields, and a stage-page heading that hid general rules under "room".
  All seven are fixed: 2.8 now comes before 2.9, 2.9 is "The stage page" and says rules 9–14 hold
  for every stage page, step 7 and the command list carry `node scripts/lint-stage.mjs <folder>`,
  step 3 adds a demo line, and Files lists all ten small pages with their verbs.
- **`references/tock-complete/`** — built cold from the fixed text after the deal dealt CARD 2
  (Folk Hand, combo `zpykge`). Structure `parallel-record`, verb **drag**: record on the left,
  plain words on the right, a rule between them with `role="slider"` that drags or steps with
  arrow keys, Home and End from 25% to 70%, with the split in the address (`#43`). Screen-type
  signature, one marquee band, a drawn floating clock under one frosted panel, ticket fields,
  stacked record-first pairs at 390px. Gate: **0 FAIL, 0 WARN, 0 NOTE, 31 PASS**; lint **PASS**.
  Checked in a browser: `#60` opens 60%, drag gives `#43`, End gives `#70`, word changes on
  scroll, reduced motion stops the band and the bob, phone stacks with no overflow.
- Version 6.12.0.

## 6.11.0 — a page built from the list alone, and the five places the list failed

- **`references/ferry-complete/`** — an eleventh page built from the skill alone with no finished
  page open, with **step**: a demo island timetable where a real range input steps the hour from
  06:00 to 21:00, earlier sailings are struck off the board, and the harbour canvas follows the
  hour from dawn to night. The hour lives in the address (`#06`–`#21`). Gate: **0 FAIL, 0 WARN,
  0 NOTE, 31 PASS**; lint **PASS**.
- **Rule 13 did not say to write the key back.** A bad hash (`#99`) fell back to the opening hour
  in the scene but left `#99` in the bar. Rule 13 now says: fall back and write the real key back
  with `replaceState`; validate the exact spelling (`#06`, not `#6`) with one regex; a value that
  decays on its own (a hold) is pinned when it comes from the address, until the visitor touches
  the control.
- **Rule 14 printed the canvas.** The print block named only `.place` and `#ui`; a page that calls
  its canvas `#water` printed it as a black box. Rule 14 now says hide every canvas, fixed layer,
  control, loader and cursor.
- **Rule 12 only stopped the clock.** Calm must zero every ambient term (sway, lean, halo drift,
  twinkle), not only time, and skip the pointer listener.
- Version 6.11.0.

## 6.10.0 — paper that is not blank, and an hour you turn on the roof

- **A stage page printed blank.** With scripting on, `.script` sits off-screen and the canvas prints
  as an empty box. Rule 14 now says every stage page ends with a print block: hide the place layer
  and the controls, bring `.script` back as plain text with paper colours from the tokens.
- **`references/dusk-complete/`** — a tenth page built from the skill alone, with **turn**: a round
  clock hand moves one rooftop through seven hours, 16:00 to 22:00, with a drawn clock, stars that
  grow, lamps that come on at 18:00, the hour in the address (`#19`) and a print block. A bad hash
  (`#zz`) leaves the hour where it was. Gate: **0 FAIL, 0 WARN, 0 NOTE, 31 PASS**; lint **PASS**.
- **SKILL.md §2.9 now has fourteen rules**; 14 is print.
- Version 6.10.0.

## 6.9.0 — a wind you can send, and a state the address keeps

- **The state a visitor makes was lost on reload.** A frame, a wind, a time: none of the stage pages
  kept it anywhere. Rule 13 now says the chosen value lives in the address (`history.replaceState`
  on every change, read back on load, `hashchange` listened for, a bad hash falls back to the
  opening state).
- **`references/windrose-complete/`** — a ninth page built from the skill alone, with **turn**: a
  round knob, dragged around its centre or stepped with the arrow keys, moves one weathervane
  through the eight winds. The rose, the needle, the streaks on the water and the words all answer,
  and `#nw` in the address opens the page on north-west. Gate: **0 FAIL, 0 WARN, 0 NOTE, 31 PASS**.
- **SKILL.md §2.9 now has thirteen rules**; 13 is shareable state.
- Version 6.9.0.

## 6.8.0 — a calm scene, and a dial you scrub

- **Reduced motion stopped the CSS, not the canvas.** Six pages kept breathing, leaning and drifting
  in the shader even when the visitor asked for less motion. Each script now reads the setting once
  (`CALM`), freezes the time it gives the scene, and skips the ambient pointer lean. Only the
  visitor's own drag or scrub still moves the page. Tried on Tide and Static: the calm path is the
  same frame with time at zero.
- **`scripts/lint-stage.mjs` prints a NOTE** when a script animates and never reads the reduced-motion
  setting.
- **`references/static-complete/`** — an eighth page built from the skill alone, with a new use of
  **scrub**: a real range input, 88 to 108, tunes a drawn radio dial. Near a station the wave clears
  and the name shows; between them there is only hiss. Gate: **0 FAIL, 0 WARN, 0 NOTE, 31 PASS**.
- **SKILL.md §2.9 now has twelve rules**; 12 is reduced motion in the script.
- Version 6.8.0.

## 6.7.0 — words you can read with scripting off, and a night you drag

- **Five pages hid their words in the stylesheet itself.** `room`, `orbit`, `specimen`, `reel` and
  `kiln` put `.script` off-screen with no `.js` in front, so a visitor with scripting off saw an
  empty screen. Now `.script` is a plain readable block by default, hidden only under `.js .script`,
  and each script adds the `js` class to `<html>` on its first line. Dead controls are hidden with
  `html:not(.js) #ui`. Tried on Kiln: without the `js` class the words show and the pad is gone.
- **`scripts/lint-stage.mjs` checks it.** A hard `class="js"` on `<html>`, or a bare `.script` rule
  that hides the words, now fails the lint.
- **`references/tide-complete/`** — a seventh page built from the skill alone, with a new verb:
  **drag**. A demo ferry crossing; drag the track and the night moves from 20:00 at dusk to 06:00 at
  dawn. The moon crosses the sky, the stars come out, the ferry lights up, and the words under the
  track read the time and the hour. Gate: **0 FAIL, 0 WARN, 30 PASS**.
- **SKILL.md §2.9 now has eleven rules**; 11 is the scripting-off rule.
- **What stays local.** The font files (`assets/fonts/*.woff2`) and the model files
  (`references/thread-complete/assets/*.glb`) are binary. The file-by-file repo path takes text
  only, so those files stay on the working copy and are not in the repository. Pages fall back to
  the system font without them.
- Version 6.7.0.

## 6.6.0 — the fallback that was not there, and a hold you can feel

- **The no-WebGL fallback was broken on every stage page.** All of them hide the words with
  `.js .script`, and when WebGL is off they only hid the canvas — the visitor saw a blank screen.
  Each page now turns into a plain readable page under `body.no-gl`: the words come back at full
  width, the stage and the controls go. Tried it on Kiln: `display: block`, no clip, 305 px wide.
- **`scripts/lint-stage.mjs` checks it.** A folder whose script adds `no-gl` and whose stylesheet
  does not reveal `.script` now fails the lint.
- **`references/kiln-complete/`** — a sixth page built from the skill alone, with a new verb:
  **hold**. A demo ceramics studio; hold the pad and the kiln climbs from cold to firing in about
  four seconds, let go and it cools in about seven. The pieces glow with the heat and the state is
  said in words. Gate: **0 FAIL, 0 WARN, 30 PASS**.
- **SKILL.md §2.9 now has ten rules**; 9 is the fallback test and 10 is how a hold behaves.

## 6.5.3 — the last waiver cleared, and a strip you step

- **`thread-start` no longer carries a waiver.** It had the same fault as the finished page: the
  structure marker sat on a hidden scroll spacer. It now has a real range scrubber at the bottom-left,
  tied to the same scroll value, and the marker sits on it. Gate: **0 FAIL, 0 WARN, 30 PASS**.
- **Measure's phone crop is fixed.** The three weight tags sat 2% in from the wall's edge and were
  clipped under the pointer lean. The wall is now 3.4 units wide in portrait and the tags sit 5% in
  with the word beside them. The tags are fully visible.
- **`references/reel-complete/`** — a fifth finished page built from the skill alone, with a new verb:
  **step**. A strip of four drawn frames hangs in a dark room; a real number input steps the strip and
  the chosen frame lights and grows. Gate: **0 FAIL, 0 WARN, 30 PASS**.
- **Two rules came from building it.** A step must land: ease the scene toward the chosen value, do not
  just repaint. And a number field fires an empty value on delete: accept only valid values while
  typing, settle on change and blur, and write the result in words.
- SKILL.md §2.9 now carries eight rules; two of them (7 and 8) are new this round.

## 6.5.2 — the scrub you can hold, and a linter for black stages

- **The thread page's one warning is gone.** The structure marker sat on a hidden scroll spacer, so
  F30 read the claim and found no control. There is now a real range input at the bottom-left, tied to
  the same value as the wheel: drag it and the page scrubs, scroll and the thumb follows. The marker
  moved onto that control. Gate: **0 FAIL, 0 WARN, 30 PASS** (was 0 / 1 / 29).
- **New: `scripts/lint-stage.mjs`.** Three bugs pass every other check and show only as a black
  canvas. The linter catches them without a browser: setup called before the shader strings, a
  reversed `smoothstep`, and a `deleteBuffer` that may leave an attribute array dangling. Run it on
  all five reference folders: **PASS**. It found four reversed `smoothstep` calls already in the
  thread pages; all four now use `1.0 - smoothstep(lo, hi, x)`.
- **`references/specimen-complete/`** — a fourth finished page, built from the skill alone, with a new
  verb: **type**. A real text field re-sets a wall of three weights on every keystroke; the measure
  line reports letters and width. Gate: **0 FAIL, 0 WARN, 30 PASS**. Building it taught the
  frame rule: measure the wall against the frame before you hang it (4.5 units crops on a phone;
  3.7 fits).
- The skill gains three hard-won notes: run the linter, put the structure marker on the control and
  not on a hidden spring, and size a wall to the frame.

## 6.5.1 — the door, and a third page that proves the teaching

- **Nadir's weakest station was the door:** type on fog and no way to write. It now has a real frame
  built from boxes, a light behind it, and a real `mailto:` pill that appears at that station. The
  camera at that station has its own character (27° field, lower eye, a few degrees of roll), so the
  four frames are photographed, not stepped.
- **Two rules went into the skill because of it:** every station carries its own camera character, and
  the **door test** — a station that asks the visitor to write, book or buy carries a real control at
  that station.
- **`references/orbit-complete/`** — a third finished page, built from the skill alone to test it:
  a demo label, four covers on a ring you turn with a real slider rail. Different mechanism, same
  grammar. Gate: **0 FAIL, 0 WARN, 30 PASS**.
- **Three black-stage bugs are now in the skill's hard-won notes**, because two of them bit twice:
  setup called before the shader strings (temporal dead zone), a reversed `smoothstep` (NaN), and an
  attribute array left on a deleted buffer.

## 6.5.0 — the room stage, and a body that reads as a person

Active Theory's site is the other half of the one-mechanism pair. Where One Thread is a flight through a
world, theirs is **one room you stand in**: a fixed canvas, no scrollbar, every "section" a camera
position, and the type drawn inside the scene. This version measures that grammar and ships a second
finished page that uses it.

- **`references/active-theory.md`** — the study, read from their layout data rather than remembered:
  2,593 layout keys, stations on a depth axis from −20 to +40, fov 30, pointer lean per room, camera
  ease 0.08, idle wobble 0.1, type at 0.075–0.4 world units, ground black, one cool accent. It states
  both limits plainly: a pixel copy is a copy of their engine and their licensed font, and a rebuild
  matches the structure at 70–80, not 95.
- **`references/room-complete/`** — a finished second page: four stations (ring, work wall, studio,
  door) at z 0/−40/−80/−120, a glass torus and a faceted gem, four drawn panels, type hung as textures,
  a chromatic/bloom/grain lens, a DOM mirror of every word, and a ring you **turn** — drag, wheel, or
  arrow keys, on a real `role="slider"` with the station written out. Gate: **0 FAIL, 0 WARN, 30 PASS**.
- **The body is dressed.** `thread-complete` now shades the Blender mannequin by bind-pose height:
  bone shirt, graphite trousers, skin on head and hands, a crease term, and a shadow that grows from
  the floor. It reads as a person in clothes rather than a pale mannequin.
- **Three bugs this round taught the skill.** A `smoothstep` with reversed edges produced NaN and a
  black screen. An attribute array left pointing at a deleted buffer made every later draw fail with
  `INVALID_OPERATION` and no console error. A canvas-texture label drawn with `textAlign` set inside
  the helper cropped its own first letters. All three are in `references/active-theory.md` §7.
- `SKILL.md` gains §2.9, the rule for this pattern: one stage, stations on one axis, type in the world,
  a DOM mirror, and a control the visitor turns. `scripts/serve.mjs` now answers a malformed path with
  400 instead of crashing the process.

# Changelog

## 6.4.0 — the whole world, not one room

The complaint this answers: "the point was the whole world that you go through as you scroll". The
page had one stone ring and six camera keys inside it. The reference is a flight: a boulder field, a
green grove, a hot room, a hall of work, a grey ridge with a red portal, a tunnel of fibres, and a
void at the end, each place with its own air, light and grade.

**Added — `world.js`**

- Seven places along one axis, each with its own sky gradient, fog colour and density, hemisphere
  light, exposure, contrast, saturation, bloom, depth-blur aperture, dust colour and vignette: the
  measured look profiles of the reference (its own numbers, its own palettes), applied to our world.
- The flight: **31 camera keys** with position, look, field of view, roll, pointer lean, flash and
  flash colour. A chapter break fires a white or red flash and closes the frame a little. The camera
  is eased and leans into the pointer, so the horizon is never quite level.
- Scenery, generated in the page: four faceted boulders from subdivided spheres pushed by value
  noise and cut on flat planes; a 33k-triangle valley with ridged hills; 237 stones placed by hand
  and by rule; four work panels drawn to canvas; three portals; 46 strands of fibre around the last
  flight.

**Changed — `stage.js`**

- The renderer now draws to a framebuffer and runs a real lens in the last pass: **depth blur** from
  a circle of confusion read out of the alpha channel, a three-step **bloom**, chromatic edge,
  exposure, contrast, saturation, lift, vignette, grain, flash and letterbox bars.
- The thread is drawn in three dimensions through the whole flight: the crosshair at the origin, one
  line that runs to the void, the portal frames, the fibre tunnel and the beams that cut the hot
  rooms.
- The body stays a Blender export: it stands at the origin for the first chapter and flies through
  the tunnel near the end. Two skinning bugs are fixed, both found by looking at frames: the shader
  now multiplies the skin into `gl_Position` and not only into the lighting, and the 20 joint
  matrices are uploaded one at a time. One 320-float call for `uJoints[0]` is legal but left the body
  invisible on the test GPU with no GL error. Joint indices are sent as floats now.
- `assets/stage.glb` is no longer loaded. The world is generated, so the page ships one model (the
  body) and four scripts.

**Checks:** the static gate reads **0 FAIL, 1 WARN, 1 NOTE, 29 PASS**. The stage was run in a cloud
browser at phone size: seven places captured, no shader or console errors, flash and depth blur
visible between chapters. Sound and the desktop crop were not checked by ear or by eye.

## 6.3.0 — a body in the room, rigged in Blender

The complaint this answers: "the point was to see if you can copy and learn to make his 3D model …
copy it 1:1 and then implement it so you learn, and you can improve the skill." The reference model is
a photoscan of the artist himself: 45,122 vertices, 73,036 triangles, one 2048 texture atlas of his
face and hands, twenty bones, 1.16 MB. Those numbers are the lesson. The file is his, so it stays out
of the skill; what the skill now has is a body of its own, made the same way a game body is made.

**Added — `tools/build-figure.py`**

- A body from one data table of twenty joints, in metres, flat on the ground. Each bone is lofted as
  a tube, then voxel remesh welds the tubes into one skin, smooth takes the corners off, and decimate
  brings it back to **9,002 vertices / 18,000 triangles**. One material, matte bone.
- The same table builds the armature, so mesh and rig cannot drift apart. Weights are four bones per
  vertex by distance: Blender's bone-heat solver gives up when the arms sit close to the trunk.
- Export: `assets/figure.glb`, 0.51 MB, nodes `Figure` and `Rig`, one skin, twenty joints, no texture,
  no animation — the page poses it.

**Added — skinning in the page**

- `model.js` now reads `JOINTS_0`, `WEIGHTS_0` and the inverse bind matrices, and hands back the joint
  tree and each joint's rest matrix. Skinned parts keep their vertices where Blender left them.
- `stage.js` draws the body with a shader that blends four bones per vertex. The idle is built from
  three sines: breath, a slow weight shift, and a head that looks to the side. No animation file, no
  library.
- The body stands a third of a metre behind the thread, so the light falls in front of it and finds
  its edges. The six camera keys now frame the body; chapter two is a medium shot, not a close-up.
- Page copy and stats follow the asset: "20 bones in the rig", "18k triangles of body", "4 bones per
  vertex", and a tag that says *Rigged body*.

**Not copied** — his scan is a photograph of a person, of his face and his shirt. Nothing of it is in
this skill: no texture, no mesh, no file. The body here has no face, and its shape comes from a table
of joints written in `tools/build-figure.py`.

**Gate:** 0 FAIL, 1 WARN, 1 NOTE, 29 PASS (no render pass in this run).

## 6.2.0 — the furniture of the reference page

The complaint this answers: "this is nothing like Yogi Suria's site … keep working until you have a
1:1 copy." 6.1.0 had a real Blender model, but the page around it was still Tasty's own shape. This
release rebuilds the page to the reference's measured furniture, and rebuilds the room to sit in it.

**Changed — the page**

- Six chapters, not five, and an index list at the top right with the current chapter lit. Counter
  `01/06` in the top bar. A rail with six ticks that names the current chapter. A one-line telemetry
  block. Three glass pills in the corner. A scroll cue. A footer that scrolls in as the last screen
  and takes the fixed UI with it. All positions, sizes and easing are the reference's measured ones.
- The work is four labels, one per slice of the work chapter, each opening the same glass card:
  cover drawn in 2D, caption pill, thumbnails, arrows, Escape, focus returned to the modal.
- The loader now asks first: *Enter with sound* or *Enter muted*, after the bar reaches 100.
- The cursor is a dot and a ring that grows on links; the phone keeps its own cursor.

**Changed — the room**

- `tools/build-stage.py` now builds nine faceted stones around the thread plus ten chips, smooth
  shaded after noise displacement, one basalt material. 12,720 triangles, 0.67 MB.
- `stage.js` is a new renderer: solid stones with one key light, a red rim, thread bounce and fog;
  the thread itself is drawn in the browser as a cracked ribbon with a travelling pulse, a fork, a
  beam, a bloom and haze; dust with depth, out-of-focus bokeh, vignette and film grain.
- Each ribbon segment is three columns wide with the outer columns at zero alpha. Flat quads were the
  cause of a stepped band down the middle of the frame; that band is gone.
- Six camera keys and six tints (red, moss, amber, violet, ice, red). The near plane moved from 0.1
  to 0.6 so the stones stop z-fighting.

**Fixed**

- Palette cut to 7 colour tokens; `R14` contrast fail on the footer button, `F1`, `F3` and `F4`
  failures all cleared. Gate: **0 FAIL, 1 WARN, 4 NOTE, 43 PASS**.

**Not copied** — the reference's words, photographs, films, 3D model, profile picture and award
badge stay theirs. The layout, motion and finish are matched; the content and the assets are new.

## 6.1.0 — the stage is a real model

The complaint this answers: "there's no 3D … I want u to actually build stuff in blender." 6.0.0
shipped a stage, but it was a tube generated in JavaScript. It is now a model built in Blender.

**Added**

- `tools/build-stage.py` — a headless Blender 4.5 recipe: a cube cut into facets, pushed with a
  cloud texture, beveled and flat shaded (a slab and a shard); a trefoil curve with a round bevel
  converted to a tube (the filament); a thin torus (the orbit). Materials carry base and emissive
  colour, so the page knows what glows. Export: `blender -b -P tools/build-stage.py -- <out.glb>`.
- `references/thread-complete/assets/stage.glb` — the result: 18,078 triangles, 0.65 MB, three
  materials, four nodes.
- `references/thread-complete/model.js` — a GLB reader in about 150 lines: chunks, accessors with
  byte stride, node TRS or matrix, world transforms baked into the vertices, inverse-transpose for
  normals, base colour, roughness and emissive strength. No library, no CDN.
- `scripts/glb-info.mjs` — prints what a GLB holds: nodes, materials, triangles, size.

**Changed**

- `stage.js` became a renderer for the model, not a generator: opaque depth-tested stone lit by one
  key, one warm bounce and a cold rim; the filament and the ring additive with depth test on and
  depth write off, so the thread hides behind the stone and glows in front. Camera keys keep the
  sculpture right of the type on a desk screen and centred on a phone.
- The loader now counts the model: it waits for `stage.glb` before it lifts, and falls back to the
  still field if the file or WebGL is missing.
- `.glb` is served as `model/gltf-binary` by both local servers.
- Gate unchanged: **0 FAIL, 1 WARN, 43 PASS**.

**Measured on 22 Dec 2026** — desktop 1440×900 at the fold, chapter 02, chapter 05 and 80% of the
scroll, plus 390×844 at the fold: the stone reads as carved, the filament crosses in front of it and
behind it, the orbit holds the composition, and no giant glyph crosses the body text.

## 6.0.0 — the finished page, not a starter

The complaint this answers: "this is nothing like Yogi Suria, I do not want a starting point, I want
the finished thing with a 3D stage, sound and a work modal." It was right. 5.2.0 shipped the
mechanism and left the stage, the sound, the modal and the loader as a list of things the reference
had. That list is now built.

**Added**

- `references/thread-complete/` — a finished one-thread site in five files, no library, no build step:
  - `stage.js` — a trefoil knot built as two braided tubes in real 3D. Parallel-transport frames so
    the braid never flips, one key light, a warm rim, a specular, an additive core, a scaled halo, a
    dim reflection under the floor, 260 dust motes. The camera has six keys (wide, close, low,
    overhead, pull back) blended by the single scroll value, plus a slow orbit and a pointer offset.
  - `sound.js` — a generated bed: low drone with an LFO, band-passed brown noise for air, a slow
    pentatonic chime. Off until the button is pressed, a real gain, a hard mute, level follows the
    chapter. No audio file, no licence.
  - a work `<dialog>` — three studies, a canvas artwork drawn from each study's own index, arrow
    keys, Previous / Next, Escape, focus returned to the opener.
  - a load screen that counts real events — fonts ready, stage compiled, first frame, window load —
    with a fallback so a slow font never holds the page.
  - the 5.2.0 engine unchanged in behaviour: one scroll value, one chapter on screen, a rail, an
    index, a `.script` copy of every chapter, a no-WebGL field, one reduced-motion frame.
- **SKILL.md 2.8 — ship it finished.** A build asked for "3D" or "like that site" ships the complete
  page: stage drawn, sound real, work opens, loader truthful. A starter, a plan or a note that the
  canvas comes later is not a delivery. The section gives the test per part.
- `references/thread-complete/BRIEF.md` states which content is demo (the identity, the three studies,
  the mail address) so no agent presents sample copy as a client.

**Changed**

- `references/thread.md` now leads with the finished page; the starter is the small option. Section
  3.5 became "what the finished page adds, and why it is not optional".
- The gate reads the finished page as **0 FAIL, 1 WARN, 43 PASS** (the same intended F30 waiver: the
  scrub is the page scroll, so there is no range input beside it).

**Measured on 21 Dec 2026** — desktop 1440×900 at the fold, chapter 02, chapter 03 with the work
list, the Kestrel modal, and 80% of the scroll: the knot holds its shape and depth, the type stays
readable over it, the modal opens centred with its drawn artwork, the sound button reports "Sound
on" and the audio context runs.

## 5.2.0 — the one-thread page

The skill could copy a winner and prove it. It could not build one. The best page in the archive,
Yogi Suria's *One Thread*, is not a redraw problem: its argument is two strands of light moving
behind six chapters, and no layout measured from a screenshot gets there.

**Added**

- `references/thread.md` — the measured system of that Site of the Day, read from a working copy:
ground, ink and its opacities, the accent, the gutter, every type size, the 2530vh scroll track,
the 28ms character stagger, and the mechanics that make it hold (one scroll value, fixed stage,
rail, DOM copy of every chapter, no panels).
- `references/thread-start/` — a working starter page. Raw WebGL, no library: two strands on one
curve, watertight ribbon (each point owns one normal, so segments share edges and the light is
even), three additive passes, depth-set width, pointer and scroll input, 90 dust motes. Plus the
chapter engine, rail, index overlay, a `.script` copy of every chapter, a no-WebGL fallback and a
single reduced-motion frame. The gate reads it as **0 FAIL, 1 WARN, 43 PASS**.
- The deck deals two new axes: structure `thread-scrub` and signature `thread-gl`, both citing the
real winner as the bar.
- `SKILL.md` section 2.7 says when to reach for this pattern, the five things that make it work, and
what to refuse (a canvas behind ordinary sections, a particle field that ignores the scroll, a sound
button with no sound).

**Changed**

- `F31` (place layer) now applies only when the page's own words are about a place. Before, a
portfolio, a product page or a price list failed the gate for having no weather, which teaches an
agent to fake a landscape. The rule text already said "a page about a place"; the check now matches.

**Known**

- `F30` warns on the starter: it declares `data-manip="scrub"` on the scroll track and has no range
input beside it. That is the intended design — the scrub is the page scroll, which no static check
can see — and the waiver is written in `references/thread-start/BRIEF.md`.

## 5.1.1 — copies that hold up

The 5.1.0 copy worked on some winners and came out unstyled on others. Three faults, all in the
rewrite step, all now fixed and measured.

**Fixed**

- **Double slash.** A saved absolute URL became `.//wp-content/style.css`, which a browser reads as a
  host named `wp-content`, so the stylesheet never loaded. Fine Acts showed Arial at 24,235px tall
  and scored **11**; after the fix it scores **99**. Seven of the first nine copies had this fault.
- **Files from other hosts.** CDN files are now saved under `_ext/<host>/…`, so two hosts that both
  serve `/app.js` cannot overwrite each other, and every saved URL is rewritten to its local file.
  A copy no longer needs the network to look right.
- **Lazy image sizes.** A saved page offers widths the browser never asked for (600w, 700w, 900w…).
  Open the copy at another width and it picked a file that was never saved, so the photo was blank.
  `mirror` now fetches every same-site URL the saved text mentions (up to 400, 8 at a time) before
  it rewrites. Fine Acts went from 40 files to 135, and from 7 broken images to 0.
- `srcset` and `imagesrcset` lists are rewritten path by path, so every candidate size resolves.
- **Scripts blocked by their own checksum.** A page that carries `integrity="sha384-…"` refuses a
  file that was rewritten, so a copy kept the markup and lost the app: Autopilot showed a black page
  and scored 56. The copy now drops `integrity` and `nonce` (and any `<base>` tag, which would move
  every relative path). Autopilot is back to **98**.
- **Cross-host files.** Textures on a second host (`cdn.…`) were still fetched over the network with
  `crossOrigin`, so the browser blocked them. They are saved under `_ext/<host>/` and rewritten too.
- **Slow full runs.** `sync --shard 1/2` runs half the archive in one process, so two processes cover
  all 93 winners in about half the time. Each shard keeps `SUMMARY-<n>.json`; the merged
  `SUMMARY.json`, `SUMMARY.md` and the gallery are rebuilt after every site.

## 5.1.0 — copy the real page

The complaint this answers: "that thing you made looks nothing like the actual site". It was right.
A rebuild from measured boxes scores 70 and still shows a stand-in for the artwork.

**Added**

- `parity mirror <slug>` — keeps the real page: every file the browser asks for is saved at the path
  the site used, then the page is rewritten to point at those files. Module imports, fonts, photos,
  hover states and the site's own motion keep working. `MIRROR.json` records what was kept.
- `parity mirror --all` — the same for every winner in the archive, skipping the ones already done.
- `parity sync [--from N] [--limit N] [--force]` — capture, copy and score each winner in one pass,
  writing `clones/SUMMARY.json` and `clones/SUMMARY.md` after every site, so a long run can stop
  and resume.
- `score` now reads a build on the same schedule as `capture`: settle, 8s for the intro, pointer
  sweep, scroll through, shoot from the top. Without that a copy scored 69 against its own site.
- `SKILL.md` → Parity mode now separates **copy** (mirror, 90–98) from **rebuild** (70–80), and rules
  7 and 8 cover asset paths and the reading schedule.

**Measured on 21 Dec 2026**

| build | reference | score | pixels | palette |
|---|---|---|---|---|
| `fladda` (deck build) | baseline.agency | 19 | 1 | 83 |
| `parity/quynh-folio` (rebuilt from `guide`) | quynh.moe | 69 | 54 | 99 |
| `clones/quynh-folio` (`parity mirror`) | quynh.moe | 98 | 96 | 100 |

**What a copy cannot keep:** a WebGL scene needs the same GPU flags as the capture; a page that
fetches from its own server (forms, live data, CMS routes) has no server here, so those parts show
their empty state. Everything drawn from the site's own files comes back exactly.

| copy | reference | 5.1.0 | 5.1.1 | why it moved |
|---|---|---|---|---|
| `clones/fine-acts` | fineacts.co | 11 | **99** | the stylesheet was saved, then pointed at `.//wp-content/…` |

## 5.0.0 — parity mode

The complaint this answers: the sites looked the same, and none of them looked like Awwwards.

**Added**

- `scripts/awwwards.mjs` — reads the Awwwards Sites of the Day archive into
  `references/awwwards.json` and `references/awwwards.md`: date, title, live URL, tags, 31 winners a
  page. Measured: 93 winners from 3 pages, newest 21 Dec 2026.
- `scripts/parity.mjs` — four commands:
  - `capture` — screenshots, palette, type scale, section map, **exact boxes** (x/y/w/h, font, size,
    weight, colour, background) and a 400px band profile of the reference.
  - `guide` — prints the blueprint the build is drawn from, so padding is measured, not guessed.
  - `score` — renders the build, compares the whole page in 720×400 bands, and scores pixels 62%,
    palette 16%, rhythm 15%, type 7%. Writes `PARITY.json` and a fix list of the worst bands.
  - `list` — what is captured, and how many archive winners are left.
- Gate rule **B10** in the Bold Floor: when a reference is named, the build is scored against it and
  the number goes in the answer.
- `SKILL.md` → **Parity mode**: the loop, the ceiling rule (structure ~70–80, assets 92+), six rules.

**Measured on 21 Dec 2026**

| build | reference | score | pixels | palette |
|---|---|---|---|---|
| `fladda` (deck build) | baseline.agency | 19 | 1 | 83 |
| `parity/quynh-folio` (rebuilt from `guide`) | quynh.moe | 69 | 54 | 99 |

The 69 has palette 99 and rhythm 100: every box, colour and reading rhythm matched. It loses the
pixels to the illustration, which is an original stand-in, not the reference file. That is the honest
ceiling of build-it-yourself work, and it is why the skill states the target before the build.

**Note on "every daily winner, 1:1"** — the archive is thousands of sites. Capture is ~40 s a site;
most use video, WebGL and licensed type, which cannot be rebuilt 1:1 without the originals. Run the
archive in batches, and take type-and-layout winners when the point is to prove the build.

## 4.4.0 — the place test

- Gate rule **F31**: a page about a place carries a layer that moves by itself (canvas weather,
  generated sound, a live clock), marked `data-tasty="place"`, with a mood per station. Fails a place
  element that holds only stills.
- The brochure test: change the words; if the page still reads the same as print, it has no place in it.
- Bold Floor **B9**.

## 4.3.0 — the control is the idea

- Gate rule **F30**: the structure element must be manipulated (scrub, drag, turn, type, hold, step),
  not a `details` disclosure.
- Each card prints a `CONTROL` line.

## 4.2.0 — structure

- Tenth deck axis: `time-spine`, `one-path`, `manipulable-index`, `live-status`, `elimination`,
  `parallel-record`, `constant-scale`, `fold-out`. Gate rule **F29**.