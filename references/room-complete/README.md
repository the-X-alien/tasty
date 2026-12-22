# room-complete — the room stage

A finished page built on the grammar measured from **activetheory.net**: one fixed WebGL stage, four
stations along one depth axis, type drawn inside the scene, and a ring you turn to move the camera.
No library, no build step, no scrollbar.

```
index.html      the page: nav pill, the dial, the DOM mirror of every word
style.css       tokens, the bar, the dial, reduced motion
room.js         the stage: geometry, camera keys, text in the room, the lens
assets/fonts/   Geist + Geist Mono woff2, bundled (never a CDN)
```

## Run it

```
node ../../scripts/serve.mjs .. --port 3000
# open http://127.0.0.1:3000/room-complete/
# #2 opens on the second station (?station=2 also works); ?raw=1 skips the post chain (debug)
```

The station you are on is kept in the address (`#1`–`#4`), so a reload or a shared link opens on
the same room.

## What each part does

- **Stations** at z `0, -40, -80, -120`. The camera sits 8–9 units in front of each and moves along the
  same line, so the flight between them is a dolly, not a cut.
- **Camera keys** (`CAMERA` in `room.js`): `{eye, look, fov: 30, par, wob}`. The eye eases at 0.075 per
  frame, leans with the pointer, and breathes on a slow sine.
- **The room** — a glass torus with a faceted gem, four drawn panels in a 2×2 wall, and type hung as
  textures at 0.3–3.5 world units. Nothing is a DOM panel over the canvas.
- **The lens** — chromatic split at the edges, a six-tap bloom, vignette, film grain and a coarse
  dither, in one fragment shader.
- **The index** — a ring you drag, roll or step. It is a `role="slider"` with the station written out,
  so it works from the keyboard and from a screen reader.
- **The DOM mirror** — a `.script` section with every word on the page, hidden only when the canvas runs.

## Use it

Copy the folder, replace the four stations' words and drawn panels, keep the axis, the camera keys and
the dial. Then run the gate:

```
node ../../scripts/tasty.mjs check room-complete/index.html
```

Read `../active-theory.md` before you change the camera. The numbers there are the reason this page
feels calm; a 60° field of view and a 0.4 ease will make it feel cheap.
