# Clone mode: recreate a reference, measured

The job: a user points at a site and says "make ours feel like that". The result must look
like the same design language, not a vague cousin. Tasty makes that a measured loop instead
of a guess.

**What 1:1 can mean.** For a normal HTML site, layout, type, palette, spacing and states can
be matched very closely — the score can pass 95. For a bespoke WebGL scene, the geometry,
lighting and timing are that studio's own artwork. You can match composition, palette, type,
motion behaviour and the feel of the scene, and you must say plainly that the scene is a
rebuild, not the original engine. Never claim a pixel-perfect copy of someone's 3D artwork.

---

## The loop

```
node scripts/tasty.mjs study <url> [--wait 12000]
node scripts/tasty.mjs match <spec.json> <page.html>
node scripts/tasty.mjs check <page.html> --render
```

1. **Study.** Captures the reference: screenshots (fold + full page), palette weighted by
   area, fonts and sizes, type scale, section boxes, media (canvas/video/WebGL), motion
   counts, page height, and a pixel measurement of the fold (ground colour, content box,
   glow colours). Saved under `references/specs/<slug>/`. It is now offline and reusable.
2. **Read the spec** and write `CLONE.md` (template below). Numbers first, adjectives second.
3. **Build** the page in the reference's order: ground → type → structure → the signature
   scene → states. Use the reference's own measurements, not your taste.
4. **Match.** Renders your page, compares it with the saved screenshots and scores four
   axes: pixels (fold similarity), palette, type, layout. Writes `CLONE.json` and a
   reference / ours / difference strip.
5. **Fix the lowest axis. Repeat.** Target: **92+ overall**, and no axis under 80.
6. **Gate.** `check --render` reads `CLONE.json` and reports `R17`. Clone mode relaxes the
   poster rules the reference never followed (R1/R3/R4/R9 become notes); fidelity is the test.

---

## CLONE.md template

```md
# Clone — <reference url> (<date>)

## Measured
- Display / body: 64px / 16px (ratio 4.0×) · fonts: <families> · fallback: <open face>
- Ground / ink / accent: #0b0b0c / #f2f2f0 / #37d6d0
- Container: 1440 max, 56px gutters · sections: 6 · page height: 4200px
- Media: 1 canvas (WebGL), 2 videos, 0 images · motion: pointer scene + scroll scrub

## Structure, in order
1. hero — ...
2. ...

## The signature
What the one memorable element is and how it is made.

## What is rebuilt, what is approximated
- Rebuilt: layout, type scale, palette, nav, transitions.
- Approximated: the 3D scene (geometry rebuilt in <tech>), proprietary font replaced by <open face>.
- Refused: their copy, logos, client names, photography.

## Score log
| run | pixels | palette | type | layout | total |
|---|---|---|---|---|---|
| 1 | 0 | 98 | 86 | 67 | 52 |
```

---

## Reading the score

- **Pixels (40%)** — the fold at 180×112, mean absolute difference. Below 80 usually means
  the big shapes are in the wrong place, not that the colours are slightly off.
- **Palette (25%)** — weighted distance to the reference's dominant colours. Fix by sampling
  their real ground and ink, not by guessing from memory.
- **Type (20%)** — display-to-body ratio, family overlap, biggest size. A substituted font
  caps this axis around 85–90. Say so in `CLONE.md`.
- **Layout (15%)** — section count, page length, and whether the reference uses a canvas or
  WebGL that your build also uses.

A high score with an ugly page means the reference was ugly. Always look at the shots.

---

## Hard-won capture notes

- **Some sites refuse software WebGL.** They check the renderer string and show "not
  supported". `study` reports a normal GPU and a normal user agent so the capture sees the
  real site. Geometry still draws in software; it is slower, not different.
- **Wait for the real first frame.** Many award sites open on a loader. `--wait 12000` plus
  the pointer pass usually lands on the settled home screen. Check `ref-fold.png` before
  you trust the spec.
- **Canvas sites have no DOM to read.** The spec's `visual` block (ground, content box,
  glow colours) and the screenshots are the source of truth. Measure positions in pixels and
  convert: `fraction = px / viewportHeight`.
- **Proprietary fonts.** Match the width, weight and rhythm with the closest open face; put
  the substitution in `CLONE.md`. Bundling the original font file is a licence problem.
- **Never copy assets.** No hotlinking their images, video, audio, logo files or copy. Rebuild
  the composition with your own material. The score measures structure and colour, not theft.
- **One screen or many?** If the reference has no scroll, honour that (`constraint=one-screen`).
  Keep the below-fold content reachable by keyboard and anchors, but do not invent sections
  the reference does not have.
- **Mobile parity.** Match the mobile fold too, and check the reference's own mobile layout
  before deciding what collapses.

---

## When the reference is a whole studio

Point at the studio's *client work*, not its own homepage, then deal a studio card
(`deal --studio <id>`) and change the subject. Clone mode is for one specific page; studio
mode is for a house style. Do not mix them in one brief.
