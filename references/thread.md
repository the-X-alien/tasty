# The one-thread page

How a page like **Yogi Suria — One Thread** ([ysuriadesign.co](https://ysuriadesign.co/), Awwwards
Site of the Day, 14 Dec 2026) is built, measured from a working local copy, and how to build one
without copying it.

Two working pages do the work:

- `references/thread-complete/` — **the finished site.** A 3D stage built in Blender and shipped as
  a GLB (carved stone, a glowing filament tied around it, a thin orbit), a generated sound bed with a
  real control, a work modal with drawn media, and a truthful load screen. The gate reads it as
  **0 FAIL, 1 WARN, 43 PASS**. This is the target, not a demo of it.
- `references/thread-start/` — the small version, for a build that must stay under 30 KB. Same
  mechanism, no stage, no sound, no modal.

Both are real code, drawn in WebGL with no library, and both are working sites, not pictures of one.

---

## 1. Why it wins

The site has no hero image, no cards, no logo wall and no gradient. It has:

- a **black field** and one warm bone ink,
- **one continuous glowing filament** drawn live in 3D, crossing itself in the middle of the screen,
- **six chapters** that appear one at a time in the lower-left while the thread keeps moving,
- **micro-type** (12px mono) for the counter, the rail and the labels,
- a **scroll that is the page**: 25 viewports of scroll, no section breaks you can see.

The idea is the mechanism: the thread *is* the table of contents, the progress bar and the artwork.
Take the thread away and the page has nothing to say. That is the test this page passes and a
"stack of sections with a canvas behind it" fails.

## 2. The measured system

Read from the copy in `files/clones/yogi-suria-one-thread/` (CSS + bundle), not from memory.

| What | Value |
|---|---|
| Ground | `#000000` |
| Ink | `#f2eee7`, then `#f2eee79e` (62%) and `#f2eee747` (28%) for quiet meta |
| Line | `#f2eee72e` (18%) — 1px, everywhere |
| Accent | `#ff3a26`, used on the counter digit, the rail fill, the footer dot |
| Gutter | `clamp(16px, 3.2vw, 48px)` |
| Faces | one family (Geist) for display, body and mono; mono is a size, not a second voice |
| Meta | 12px, tracking `0.01em`, sentence case, no uppercase labels |
| Intro | `clamp(26px, 3.3vw, 52px)`, weight 300, line-height 1.08, tracking `-0.03em`, max 19ch |
| Chapter title | `clamp(34px, 5vw, 80px)`, weight 300, line-height **0.96**, tracking `-0.04em`, max 11.5ch |
| Stats | `clamp(28px, 3vw, 46px)`, weight 300 |
| Finale | `clamp(38px, 6vw, 96px)`, weight 400 |
| Text halo | `text-shadow: 0 0 24px #0008c, 0 0 2px #0006` — the type sits over the thread without a panel |
| Scroll length | **2530vh** (the spacer is `height: 2530vh`) |
| Easing | `cubic-bezier(.2,.7,.1,1)` — fast out, long soft landing, never a spring |
| Reveal | characters rise `0.35em`, blur `10px → 0`, stagger **28ms**, 900ms, `ease` |

Two things matter more than the numbers:

1. **The type is small.** The largest word on the site is 96px, not 300px. The drama comes from the
   thread, the black, and the fact that only **one** chapter is on screen. Big type is the cheap way
   to look expensive; this page does not use it.
2. **Nothing is a panel.** No card, no glass box, no border. Text floats on the black with a halo.

## 3. The mechanics

### 3.1 Fixed stage, tall scroll track

```
canvas#gl    position: fixed; inset: 0; z-index: 0
div#scroll   height: 2530vh; z-index: -1; width: 1px
#ui          position: fixed; inset: 0; z-index: 2; pointer-events: none
```

`#ui` takes no pointer events; links and buttons take them back. So the canvas can be dragged and
hovered through the type. One scroll value, `scrollY / (spacerHeight - innerHeight)`, is the only
input the page has. Everything else — chapter index, rail fill, counter, thread phase, camera — is a
function of it. **No second scroll listener, no IntersectionObserver for chapter state.** Two
sources of truth is how the counter and the page drift apart.

### 3.2 Chapters

- Each chapter is `{num, title, line, stats[]}`.
- The index is `floor(progress * chapters)`.
- One chapter element is reused; its title is split into `<span class="ch-char">` with `--i` for the
  stagger. The old chapter gets `.on` removed, the new one added on the next frame, so the blur-in
  always plays.
- The accessible version stays in the DOM: a `.script` section with every chapter as real text,
  hidden only when JS runs (`.js .script { display: none }`). With scripts off, the page is a
  readable document. This is not optional; a canvas page with no DOM text is a blank page to a
  screen reader, a crawler and a broken phone.

### 3.3 The rail

A 1px line at the right, height `min(46vh, 380px)`, one tick per chapter. The fill is
`transform: scaleY(progress)`. The active tick grows and turns accent; its label fades in on hover or
on the active chapter. 9.5px labels — smaller than body, not a badge.

### 3.4 The thread (the part that is hard)

The reference uses three.js r186 with PBR stone, procedural rock geometry, a thermal shader and a
dust particle system: 1 MB of bundle, 4.2 MB of files. You do not need that to get the feeling, and
trying to reproduce it by hand is how builds end up at 56.

The starter draws **one braided filament** in raw WebGL, in about 120 lines:

1. **Two strands.** One 3D curve, sampled 240 times. The second strand is the same curve offset on a
   helix of radius `0.055` — they cross, so it reads as one twisted thread, not two wires.
2. **Project, then ribbon.** Project each sample to screen space; for each point take the normal of
   the tangent, and build a quad between point *i-1* and *i* using **that point's own normal**. Both
   segments that share a point share its normal, so the strip is watertight and evenly lit. (Building
   each segment with its own normal leaves V-shaped gaps; overlapping the segments instead makes
   bright beads where they double up. This one detail is why hand-rolled ribbons look wrong.)
3. **Three passes of the same curve.** Halo 34px at 10% alpha, body 12px at 28%, core 3.4px at full.
   Additive blending (`SRC_ALPHA, ONE`) — light adds to light on black, no alpha mud.
4. **Soft edges.** `pow(1 - |side|, 1.7)` across the ribbon, and the ends dissolve with `smoothstep`
   so the thread never stops dead at the screen edge.
5. **Colour along the thread.** Accent `#ff3a26` at the top → bone at the bottom. Depth sets width,
   so the near part of the curve is thicker.
6. **Pointer and scroll.** Pointer is eased at 0.06 per frame into a small offset; scroll changes the
   phase (`p * 5.2`) and lifts the whole curve. No pointer, no scroll: still composed.
7. **Cost.** 240 samples × 2 strands × 3 passes ≈ 8.6k vertices per frame, capped at DPR 2, plus 90
   dust motes. It runs on a laptop and on a phone. Cap the DPR; do not render at 3× on a Retina
   screen for a glow.

### 3.6 The world you fly through (6.4.0)

The reference is not one room with six views. It is a flight through a whole world: a red boulder
field, a green grove, a hot room with a glowing frame, a hall of work, a grey ridge with a red
portal, a tunnel of fibres, a void at the end. Each place has its own air, light and lens.

- `world.js` holds **seven places** on one axis. Each row is a look profile: sky top/horizon/bottom,
  fog colour and density, hemisphere light, exposure, contrast, saturation, bloom, blur aperture,
  dust colour and vignette. Between places the grade blends, so the air changes before the set does.
- **31 camera keys** (`t`, eye, look, fov, roll, par, flash, flashColor). `t` is the scroll value, so
  a shot can sit exactly where its room is. The camera is eased inside each segment and leans with
  the pointer; `roll` tilts the horizon a few degrees, `flash` fires white or red on a chapter break.
- Scenery is **generated in the page**, not loaded: four boulders (subdivided spheres pushed by value
  noise, cut on three flat planes, flat shaded), a 33k-triangle valley, 237 stones placed by hand and
  by rule, four work panels drawn to canvas, three portal frames, 46 strands of fibre around the last
  flight. `makeRock`, `makeTerrain`, `rockField`, `PANELS`, `PORTALS`.
- **The lens is real.** `stage.js` renders the scene to a framebuffer whose alpha channel carries view
  distance. The last pass reads it back as a circle of confusion: a 18-tap disc blur far from the
  focus plane, a bright-pass bloom blurred at a third of the size, chromatic edge, exposure, contrast,
  saturation, lift, vignette, grain, flash and letterbox bars. This is what makes a stone in front
  of the lens soft and the glow behind it wide.
- **The thread is drawn in 3D through all of it**: the crosshair at the origin (a vertical and a
  horizontal line with a hot core), one continuous line running to the void, the portal frames, the
  beams that cut the hot rooms, the fibre tunnel. Ribbons are still three columns wide with the
  outer ones at zero alpha, so the light dissolves instead of ending on a seam.
- The one model left is the body (`assets/figure.glb`, Blender). It stands at the origin for the
  first chapter and flies through the tunnel near the end. Two mistakes to avoid, both found by
  running it:
  1. The skin matrix must go into `gl_Position`, not only into the lighting. Sending it only into
     the lighting leaves the mesh in bind pose — the camera still frames it, so the bug hides.
  2. Upload the 20 joint matrices **one at a time**. One `uniformMatrix4fv` call with a 320-float
     array for `uJoints[0]` worked in the spec and left the body invisible on the test GPU: every
     vertex collapsed to nothing, with no GL error. `for (i…) uniformMatrix4fv(loc[i], …)` fixed it.
     Send the joint indices as floats as well; it costs 144 KB and removes a whole class of driver
     bugs. Keep the shader's `int(min(aJoint.x, 19.0))` guard.
  3. **Dress it, or it reads as a mannequin.** A pale grey body under a hot light looks like a ghost.
     Split the material by bind-pose height in the fragment shader — bone shirt above the hip, graphite
     trousers below, skin on head and hands, a crease term, and a shadow that grows from the floor.
     Twenty lines of shader do more than a new mesh.
- `scripts/glb-info.mjs <file.glb>` prints what a model holds: nodes, materials, triangles, size.

**The body, and the rig.** A room with no person in it is a still life. The finished page also ships
`assets/figure.glb`, and it is the file to study if you want to know how a game body is priced:

- 1.90 m tall, 9,002 vertices, 18,000 triangles, 0.29 MB, twenty bones, one skin, one material, no
texture, no animation. The reference model on this page is a photoscan of the artist: 45,122 vertices,
73,036 triangles, a 2048 atlas of his face and hands, twenty bones, 1.16 MB. Same skeleton, a tenth
of the geometry, no face.
- `tools/build-figure.py` builds it from a table of twenty joints in metres. Each bone is lofted as a
tube, then **voxel remesh** welds the tubes into one skin, **smooth** takes the corners off, and
**decimate** brings the count back to 9k. Tubes alone read as a doll; remesh is what makes a shoulder.
- The same table builds the armature, so the mesh and the rig cannot drift apart. Weights are four
bones per vertex, chosen by distance to the bone: Blender's bone-heat solver fails on a body whose
arms sit close to the trunk, and a failed solve exports a mesh with no skin at all.
- The page skins it in the shader — four bones per vertex, twenty joint matrices in a uniform array —
and poses it with three sines: breath, a slow weight shift, a head that looks to the side. There is no
animation file. A joint's pose is `restLocal * turn`, the skin is `inverse(meshWorld) * jointWorld *
inverseBind`, and the mesh node's own world matrix must be taken out or the body jumps.
- Read the joints as unsigned bytes or shorts; check `componentType` and pick the right
`vertexAttribPointer` type, or every vertex follows bone zero.

**Fallbacks, both required:**

- No WebGL → `.no-gl` class, two soft radial washes as a still field. Never an empty black page.
- `prefers-reduced-motion` → **one** rendered frame at progress 0, no loop, no pointer easing.

### 3.5 What the complete page adds, and why it is not optional

`references/thread-start/` is the mechanism in its smallest form. `references/thread-complete/` is
the page a client can open, and it carries the four things a jury checks first:

- **A 3D stage you travel through.** A generated world of seven places, 31 camera keys, a thread in
  three dimensions, a depth-blur and bloom lens, and a skinned body from Blender. `world.js` builds
  the places and the flight; `stage.js` draws and grades them. Change a row in `PLACES` to change the
  air of a chapter; change a row in `KEYS` to change a shot.
- **Sound, generated.** A low drone, filtered brown noise for air and a slow chime. No audio file, no
  licence. It is off until the visitor presses the button, the bars move only while it really plays,
  and the level follows the chapter. A sound button that plays nothing is worse than none.
- **A work modal.** A real `<dialog>`: a canvas artwork drawn from each study's own index, arrow
  keys, Previous / Next, Escape, focus returned to the button that opened it. The media is drawn, so
  there is no stock photo and no empty frame.
- **A load screen with a real number.** It counts real events: fonts ready, stage compiled, first
  frame, window load. Never a timer dressed as progress.

The reference's own stage is 1 MB of three.js with stone, a monolith and a thermal shader. Do not
reproduce its scene. Build your own object, key your own camera, and keep the cost low.

## 4. Build one (the recipe)

1. **Copy the finished page.** `cp -R references/thread-complete/ <project>/` — it is a whole working
   site: stage, sound, modal, loader, chapters, rail, index, DOM text. Use `thread-start/` only when
   the build must be tiny or has no 3D in the brief.
2. **Say what the thread means.** One sentence: what is travelling, why it is one line, and what the
   stations are. If you cannot say it, this pattern is wrong for the job; use `one-path` or
   `manipulable-index` instead.
3. **Replace the content, not the layout.** Five or six chapters with real words and real figures.
   Placeholders stay in `[square brackets]` until a fact arrives.
4. **Retune the world to the subject.** Edit `PLACES` and `KEYS` in `world.js`: seven rows of air and
   light, the shots between them. Move a stone in `rockField()`, a panel in `PANELS`, a portal in
   `PORTALS`. The boulders, the ground, the panels and the fibres are all generated, so there is no
   asset to re-export; the body is the only Blender file.
5. **Keep one display size jump.** Intro small, chapter medium, finale large. Do not inflate the
   chapter to 200px because it "feels empty": the emptiness is the design.
6. **Run the gate** and the number:
   ```
   node scripts/tasty.mjs check index.html --render
   ```
   Then look at the fold shot. Ask the two questions the gate cannot: does the thread carry the
   page, and would a rival need a new idea to copy it?

## 5. What not to do

- **Do not copy the site's assets, words or its 3D scene.** The copy in `files/clones/` is for
  measurement. Its look profiles and shot grammar are lessons; its meshes, textures, words and
  photos are not. A build ships its own art and its own words.
- **Do not put the thread behind a normal stacked page.** One canvas + six `<section>`s with headings
  is a background, not a structure. F29/F30 catch the claim; a jury catches the page.
- **Do not make the type huge to hide that nothing else is happening.** This page is quiet type and a
  loud mechanism. Flip that and you have a template with a blob.
- **Do not add a second scroll source.** If the rail uses `scrollIntoView` with `smooth` and the
  canvas reads `scrollY`, they disagree for a second and the counter lies.
- **Do not animate `width`, `height`, `top` or `left`.** Rail fill, tick growth, underline: all
  `transform`.
- **Do not fake sound or live data.** A "Sound off" button with no audio, or a counter that is not
  real, is worse than neither.
- **Do not ship without the DOM text.** The `.script` section is what makes this page a website.
