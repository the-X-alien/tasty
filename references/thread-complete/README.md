# thread-complete — Halyard

A finished one-thread site. Open `index.html` over a local server (`node ../scripts/serve.mjs . --port 3000`
from the skill folder), or copy this folder into a project and replace the words.

| File | What it does |
|---|---|
| `index.html` | the page, the stamp, the DOM copy of every chapter, the work dialog, the loader |
| `style.css` | the measured system: tokens only, black ground, one accent, 12px meta |
| `world.js` | the world: seven places with their air and light, 31 camera keys, stones, valley, panels, portals |
| `stage.js` | the renderer: generated scenery, skinned body, thread in 3D, depth blur, bloom, grain, flash, letterbox |
| `model.js` | a GLB reader: nodes, triangles, normals, base colour, and skins (joints, weights, inverse bind) |
| `sound.js` | the sound bed: drone, air, chime — generated, off until asked |
| `thread.js` | the engine: one scroll value drives chapter, index, rail, labels, camera, sound, modal |
| `BRIEF.md` | what it is, what is demo content, the gate result, the waivers |

No build step. No library. No file from another host. The gate reads it as **0 FAIL, 1 WARN, 43 PASS**.

## What stays local

Two kinds of file are **not** in the repo. They are binaries, and the repo keeps the code small:

| Path | What it is | Size |
|---|---|---|
| `assets/fonts/Geist-Variable.woff2` | Geist, the display face | ~57 KB |
| `assets/fonts/GeistMono-Variable.woff2` | Geist Mono, the meta face | ~58 KB |
| `assets/figure.glb` | the standing body: a twenty-bone rig, about 18k triangles, built in Blender | ~500 KB |

`assets/stage.glb` is an older stone export; the page does not load it.

## What the page looks like without them

- **Without the fonts:** the page falls back to the next face in the stack (`Helvetica Neue`, `Arial`,
  or the system mono). Layout, colour, motion and the 3D room are the same. Nothing is missing.
- **Without `figure.glb`:** the room draws without the standing body. The scene, the thread, the
  portals, the work panels, the sound, the loader and every word still run. `thread.js` catches the
  failed load, so the page does **not** drop into the plain-text fallback.
- **Without both:** you get the full page, drawn in the fallback fonts, with no body in the room.

The three binary paths are skipped on purpose. No error is shown to the visitor; the browser's own
console may log a 404 for the figure once.

## How to drop them back in

1. Copy the fonts from this skill's local `references/thread-complete/assets/fonts/` folder (or your
   own licensed Geist files) into `assets/fonts/` next to `index.html`.
2. Put `figure.glb` in `assets/figure.glb`.
3. Reload. Nothing else to change: `index.html` already preloads all three, `style.css` already
   declares the two faces, and `stage.js` loads the figure through `model.js`.

To rebuild the body instead of copying it, edit `tools/build-figure.py` and run it in Blender; its
output is written to `references/thread-complete/assets/figure.glb`.

## Editing

The scenery is generated in the page: edit `PLACES`, `KEYS`, `rockField()`, `PANELS` or `PORTALS` in
`world.js`. The body is a Blender export. The thread, the portals, the fibres, the dust and the lens
are drawn in `stage.js`.

The body ships in its rest pose and is skinned in the shader, four bones per vertex. The idle —
breath, weight shift, a look to the side — is written in `stage.js` as three sines.
