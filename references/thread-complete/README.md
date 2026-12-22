# thread-complete

A finished one-thread site. Open `index.html` over a local server (`node ../scripts/serve.mjs . --port 3000`
from the skill folder), or copy this folder into a project and replace the words.

| File | What it does |
|---|---|
| `index.html` | the page, the stamp, the DOM copy of every chapter, the work dialog, the loader |
| `style.css` | the measured system: tokens only, black ground, one accent, 12px meta |
| `world.js` | the world: seven places with their air and light, 31 camera keys, stones, valley, panels, portals |
| `stage.js` | the renderer: generated scenery, skinned body, thread in 3D, depth blur, bloom, grain, flash, letterbox |
| `model.js` | a GLB reader: nodes, triangles, normals, base colour, and skins (joints, weights, inverse bind) |
| `assets/figure.glb` | a body on a twenty-bone rig, 18k triangles — built in Blender |
| `../../tools/build-stage.py` | the older Blender recipe for a stone ring (not loaded by this page) |
| `../../tools/build-figure.py` | the Blender recipe that rebuilds `figure.glb` |
| `sound.js` | the sound bed: drone, air, chime — generated, off until asked |
| `thread.js` | the engine: one scroll value drives chapter, index, rail, labels, camera, sound, modal |
| `BRIEF.md` | what it is, what is demo content, the gate result, the waivers |

No build step. No library. No file from another host. The gate reads it as **0 FAIL, 1 WARN, 43 PASS**.

The scenery is generated in the page: edit `PLACES`, `KEYS`, `rockField()`, `PANELS` or `PORTALS` in
`world.js`. The body is a Blender export; to change it, edit `tools/build-figure.py` and run it the
same way. The thread, the portals, the fibres, the dust and the lens are drawn in `stage.js`.

The body ships in its rest pose and is skinned in the shader, four bones per vertex. The idle —
breath, weight shift, a look to the side — is written in `stage.js` as three sines.
