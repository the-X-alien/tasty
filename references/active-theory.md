# The room stage — how Active Theory builds a site

Measured from **activetheory.net** on 22 Dec 2026, from its HTML, its layout data and its live
behaviour. This page is the second half of the "one mechanism" pair: One Thread is a flight through a
world, Active Theory is one room you stand in and turn.

Two honest limits, said before anything else:

- **A pixel copy of that site is a copy of their engine, their video textures and their font.** Their
  stage is a proprietary WebGL toolset, `NB Architekt` is a licensed face, and the work room is fed by
  video files. You can mirror the page (their files, served locally, for study) and it scores 95+; you
  cannot *rebuild* it at 95 with your own art. A rebuild matches the structure, the pacing, the palette
  and the type system, and lands around 70–80 on a band-by-band pixel score. Say which one you did.
- **Their site has no page to scroll.** `overflow: hidden` on `html` and `body`, a fixed `#Stage`, and
  every "section" is a camera position. That is the whole idea, and it is the part worth taking.

`references/room-complete/` is our rebuild: four stations, one axis, a glass ring as the index, no
scrollbar, the type drawn inside the scene and mirrored in the DOM. Copy it, change the words.

---

## 1. What the page actually is

| Layer | What is there |
|---|---|
| `#Stage` | one full-screen WebGL canvas, `touch-action: none`, background `#000` |
| DOM | a pill nav (`WORK — CONTACT`), an audio toggle, a `.GLA11y` block that mirrors the drawn text for screen readers, and the "enable javascript" note |
| UI layout | **data**: `assets/data/uil.<stamp>.json`, 2,593 keys, one per element per property |
| Rooms | `Home`, `homeScene`, `CleanRoom`, `TreeScene`, `Work`, `WorkDetail`, `WorkDetailContent`, `About`, `Contact`, `ContactUs`, `Footer` |
| Art | particle scenes, video textures (a reel, one clip per project), `basis`/`draco` compressed meshes |

The nav is the only DOM control. Everything else — the titles, the work list, the arrows, the prompt —
is drawn into the scene as type, then copied into `.GLA11y` as text.

## 2. The measured numbers

Read out of `uil.json`, not from memory:

| What | Value |
|---|---|
| Stations on the depth axis | `z` from **−20 to +40** |
| Camera field of view | **30°** for the main rooms; one room at 20°, one at 35°, one at 120° for a wide reveal |
| Pointer parallax | `moveXY`, per room, e.g. `[0.4, 0.2]` — a small lean, never a follow |
| Camera ease | `lerpSpeed` **0.08** per frame — a heavy, expensive landing |
| Idle motion | `wobbleStrength` **0.1** — the camera breathes, it does not float |
| Room turn | `deltaRotate: 3` degrees on some rooms |
| Type size in the scene | world units **0.075 – 0.4** (`0.28` for a title, `0.07` for a note) |
| Line height | **1.1 – 2.0**, set per block |
| Alignment | `center` for statements, left for lists |
| Ink | `#eef4f4`-class bone, `#aaaaaa`, `#888888` for quiet lines |
| Accent | **`#7dc2f0`**, one cool blue, used sparsely |
| Faces | `NB Architekt Std` Regular / Light / Bold, `Helvetica, Arial` only in the no-JS note |
| Scroll | none. `overflow: hidden`; the wheel is captured, not scrolled |

## 3. What a visitor does

1. **Home.** A glass ring turns slowly in a dark room, dust drifts, a logo sits inside. A pill at the
   top holds `WORK` and `CONTACT`. A small hint says scroll down.
2. **Work.** The camera moves into a hall of project panels; each panel is a moving still. Below them,
   a list of **categories**, each an arrow line: `-> games`, `-> multiplayer`, `-> XR / VR / AI`,
   `-> installations`, `-> websites`. Above them, `What are you looking for?`.
3. **Detail.** A project opens as its own room, its media on a wall, not as a modal or a route change
   with a spinner.
4. **Contact.** A room with `Ask me anything` as the only control.

Nothing is a section stack. The visitor moves by *changing rooms*, and the camera does the walking.

## 4. The transferable mechanism (what to build)

1. **One stage, no scroll.** A fixed canvas, `overflow: hidden`, and a control that moves the camera.
   If you keep the scrollbar you have a page with a big canvas behind it, which is the thing this
   pattern beats.
2. **Stations on one axis.** Place each station at a different depth on the same line and move the eye
   along it. The visitor learns the world in one move.
3. **A camera key per station.** `{eye, look, fov, parallax, wobble}`. fov 30 is calm and expensive.
   Ease at 0.06–0.09 per frame. Add 0.05–0.12 of pointer lean and a sine wobble under 0.15 units.
4. **Type lives in the world.** Draw the words into a canvas texture and hang it in the room, sized in
   world units. Match the scale to the camera: at 8 units away with fov 30, 0.28 units of cap height
   reads as a 28px title.
5. **The DOM keeps every word.** A hidden `.script` section with the same text, plus `aria-hidden` on
   the canvas. Their `.GLA11y` block is the same idea. Do not ship a canvas-only page.
6. **One index the visitor can manipulate.** Theirs is a nav pill. Ours is a ring you **turn**: drag,
   wheel, arrow keys, a real `role="slider"` with the state in words. A ring that only looks like a
   ring is decoration.
7. **Small palette, one accent.** Black ground, bone ink, two greys, one cool accent. The colour in
   the room comes from the media, not from the CSS.
8. **The lens does the expensive part.** Chromatic split at the edges, a soft bloom, vignette, grain,
   a coarse dither. Twenty lines of fragment shader do more for the "studio" feel than a hundred more
   triangles.

## 5. What to refuse

- Their logo, their reels, their project names, `NB Architekt`, or a "1:1" claim in the copy.
- A fake scroll hint on a page that does not scroll — ours says "turn", the truth.
- A canvas with nothing in the DOM, or a nav that only works with a mouse.
- Rooms that are only coloured fog. A room needs one object with a real silhouette.

## 6. The rebuild in this folder

`references/room-complete/` — a demo studio called Nadir, four stations:

| Station | What is on screen |
|---|---|
| 1 the ring | a glass torus, a faceted gem, dust; the index sits at the bottom-left |
| 2 the work | four panels in a 2×2 wall, `What are you looking for?`, four arrow lines |
| 3 the studio | a statement and a paragraph, hung in the dark |
| 4 the door | `Ask me anything`, the mail address, the availability line |

It uses the measured grammar: stations at z `0 / −40 / −80 / −120`, fov **30** (34 in portrait), pointer
lean `0.55/0.34 → 0.30/0.18` across the axis, idle wobble `0.05–0.11`, type hung at `0.3–3.5` world
units, ground `#04080a`, ink `#eef4f4`, quiet `#9fb2b6`, faint `#56686d`, accent `#7dc2f0`, one face
for display and mono for meta. The control is a ring you drag, wheel, or step with the arrow keys, with
`aria-valuetext` in words.

Build order for your own version: station geometry → camera keys → the type in the room → the index →
the lens → the DOM mirror → the gate.

## 7. What this page taught the skill

1. **A black screen is a bug you can see.** Our first build drew nothing: a `smoothstep` with reversed
   edges produced NaN, and an attribute array was left pointing at a deleted buffer, which made every
   later draw fail with `INVALID_OPERATION` and no error in the console. Read a pixel back, and keep a
   `?raw=1` switch that skips the post chain.
2. **A fullscreen stage needs a layout for the phone.** Four panels across is a desk idea; a 2×2 wall
   is the phone. Check the station at 320px before you tune the desktop.
3. **Type in depth must be sized by the camera, not by taste.** At 8 units and fov 30 the visible half
   height is about 2.1 units; a 3.5-unit-wide block is already wider than a portrait screen, and the
   words get cropped. Measure the frame, then set the width.
4. **The control is the page.** Without the ring the room is a slide deck with a nice shader.
