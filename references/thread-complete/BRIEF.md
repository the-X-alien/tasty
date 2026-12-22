# BRIEF — thread-complete

A finished one-thread page, not a starter. Copy the folder, replace the words, ship it.

- **Concept:** one studio, one line of light, drawn live in three dimensions.
- **Card:** world `nightreel` · archetype `chapter-book` · type `one-typeface` (Geist) · colour
  `blackout-neon` · motion `scroll-scrub` · signature `thread-gl` · structure `thread-scrub`.
- **Files:** `index.html`, `style.css`, `thread.js` (page engine), `world.js` (places, flight,
  generated scenery), `stage.js` (renderer and lens), `model.js` (GLB reader, with skins), `sound.js`
  (generated sound bed), `assets/figure.glb` (the body), `assets/fonts/` (Geist + GeistMono variable,
  bundled).

## What the page is

- **One fixed canvas behind a fixed UI.** Six chapters scroll past it: counter `01/06` in the top
  bar, the index list at the top right with the current chapter lit, a rail on the right whose ticks
  sit at each chapter, a one-line telemetry block above the pills, and three glass pills in the
  bottom corner.
- **The stage:** a generated world of seven places — a red boulder field, a green grove, a hot room
  with a glowing frame, a hall of four work panels, a grey ridge with a red portal, a tunnel of
  fibres, a void. `world.js` builds the scenery (stones, a 33k-triangle valley, panels, portals,
  fibres) and the flight (31 camera keys with roll, pointer lean and flash). `stage.js` draws it
  through a framebuffer and grades it in the last pass: depth blur, bloom, exposure, contrast,
  vignette, grain, flash and letterbox. No model is loaded for the scenery.
- **The body:** one mannequin in a plain cloth, **built in Blender** by `tools/build-figure.py` from
  a table of twenty joints: a tube per bone, voxel remesh into one skin, smooth, decimate to 9,002
  vertices and 18,000 triangles, one matte material. It ships as `assets/figure.glb`, 0.51 MB,
  skinned to twenty bones, and stands a third of a metre behind the thread. The page skins it in the
  shader, four bones per vertex, and poses it with three sines: breath, a slow weight shift and a
  head that looks to the side. No animation file, no library.
- **The light** is drawn in the browser, not modelled: a cracked thread down the middle with a
  travelling pulse, a short fork, a beam across it, a bloom where they cross, dust with depth,
  out-of-focus bokeh, a vignette and film grain. Each ribbon is three columns wide with the outer
  columns at zero alpha, so the glow falls off instead of ending on a seam.
- **One flight, seven air profiles.** Scroll flies one camera through all seven places; the pointer
  leans it and the horizon rolls a few degrees. Each place has its own sky, fog, light, exposure,
  bloom, blur and dust; flash and a closing letterbox mark the breaks.
- **The work:** four labels, one per slice of chapter four, each opening the same glass card with a
  cover drawn in 2D, a caption, thumbnails, arrows, Escape, and focus returned to the label.
- **Sound:** generated, no audio file. Low drone, filtered brown noise for air, a slow chime. The
  loader asks first: *Enter with sound* or *Enter muted*. The bars move only while it plays, and the
  level follows the chapter depth.
- **Loader:** a real number from real events (fonts ready, stage compiled, first frame, window
  load), a hard time limit, and three independent ways to finish, so a hidden tab cannot leave it
  at 94%.
- **Copy:** a complete demo identity. Halyard, the four studies and the mail address are sample
  content — replace them before publishing. No real client, quote, award or figure is claimed. The
  figures on the page are facts about the page: 1 person, 7 places, 31 camera keys, 18k triangles of
  body, 20 bones, 26k triangles of ground, 4 bones per vertex, 4 scripts and no libraries.
- **Ban:** cards, glass panels standing in for content, a sound button with no sound, a loading bar
  that lies, a modal with no media, big type standing in for a missing mechanism.

## Gate

`node scripts/tasty.mjs check index.html --render` → **0 FAIL, 1 WARN, 4 NOTE, 43 PASS**.

## Waivers

- **F30 (WARN)** — `data-manip="scrub"` sits on the scroll track and there is no range input beside
  it. That is intended: the scrub **is** the page scroll, and a range input would be a second scroll
  source, which this page must not have. The rail links are keyboard reachable and repeat the same
  jump.
- **R6 (WARN, fixed by cutting to three shadows)** — the remaining glows are on the rail fill, the
  footer dot and the loader bar. They mark the only live things on the page; a fourth was removed.

## Critique

- First screen 4 · Memory 5 · Fit 4 · Craft 4 · Truth 4.
