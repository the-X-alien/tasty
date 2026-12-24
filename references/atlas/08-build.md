# 08 — Build: the stack and the budget

## What winners run

From the technology flags (shares over rows that list any technology):

| Era | WebGL | Three.js | GSAP | Webflow | Next.js |
| --- | --- | --- | --- | --- | --- |
| 2015-2019 | 34.6% | 16.4% | 40.4% | 0% | 0% |
| 2020-2022 | 40.0% | 24.5% | 46.6% | 5.4% | 5.0% |
| 2025-2026 | 32.2% | 25.5% | 46.1% | 20.0% | 13.7% |

From the asset probe (51 winners, sites loading each file type):

```
png 43 · woff2 36 · json 34 · svg 29 · webp 29 · jpg 27 · mp4 22
glb 20 · ktx2 14 · otf 8 · avif 8 · riv 6 · hdr 4 · webm 3
```

**51% load a 3D asset. 42% of the 31 captured winners use a canvas.**

## The stack this skill builds

Three layers, in this order. Stop at the highest layer that does the job.

1. **Static HTML and CSS.** One document, one stylesheet, one small script. This is
   enough for 60% of award-level pages, and it is what a small model can finish.
2. **One canvas.** A `<canvas>` with a 2D or WebGL2 drawing, inline GLSL or a tiny
   module. No framework, no scene graph, unless the drawing needs one.
3. **A framework.** Only if the page has real state: a product configurator, a cart, a
   game. Nuxt and Next appear on 14% to 29% of probed winners, but they are there for
   the product, not the page.

Rules:

- **No CSS framework.** A utility layer makes every page look the same, and the corpus
  is full of pages that clearly share one theme.
- **No smooth-scroll library unless the page pins something.** Lenis is on 15% of
  probed winners, and it earns its place only when a section is pinned.
- **GSAP only if you need a timeline.** 46% of the recent field uses it; a 12-line
  IntersectionObserver covers most entrances for free.
- **Self-host the fonts.** 82% of the census does. Two woff2 files, `font-display:
  swap`, and a matched fallback.

## The budget

A small model with no budget ships 6 MB of everything. Hold these numbers:

| Item | Budget | Why |
| --- | --- | --- |
| Total page weight, first load | **≤ 1.5 MB** | Median probed winner is several MB; one screen under 1.5 MB loads fast everywhere |
| JavaScript | **≤ 120 KB** uncompressed | A one-pager needs far less |
| Fonts | **≤ 120 KB** total, 2 files | woff2 subset, latin only |
| Images | WebP or AVIF, `srcset` at 2 widths | PNG is 43 of 51 sites, and it is why they are heavy |
| Video | One file, poster image, `preload="none"` | 22 of 51 sites ship mp4 |
| 3D asset | ≤ 2 MB, draco or meshopt | glb 20, ktx2 14 in the probe |
| LCP | < 2.0s on a mid-range phone | Usability is the weakest sub-score in the field (7.13); speed is the cheapest point |
| CLS | < 0.1 | Font swap and hero media are the usual causes |
| INP | < 200ms | A canvas that blocks input kills the interaction score |

## Order of work

1. Content: real names, real numbers, real dates. No placeholder text, ever.
2. Tokens: ground, ink, accent, surface, two families, the scale.
3. Skeleton: five sections, real heights, mobile first at 390 wide.
4. The one mechanism: the canvas, the scrub or the type treatment.
5. The small states: hover, focus, active, disabled, empty, loading.
6. The trim: delete every block that does not earn its screen.

## The small-model failure, in one line

A small model reaches for a framework, a component library and a gradient, and ships an
empty shell. The fix: one HTML file, one CSS file, one script, no dependencies, within
the budget table above.
