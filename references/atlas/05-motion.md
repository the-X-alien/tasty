# 05 — Motion: who moves what

Sources: technology flags in the corpus (shares computed over rows that list any
technology), the 51-site asset probe, and 31 measured captures.

## Motion changed, and then changed back

| Era | Rows with a tech listed | WebGL | Three.js | GSAP | Webflow | Next.js |
| --- | --- | --- | --- | --- | --- | --- |
| 2015-2019 | 1,507 | 34.6% | 16.4% | 40.4% | 0% | 0% |
| 2020-2022 | 950 | 40.0% | 24.5% | 46.6% | 5.4% | 5.0% |
| 2025-2026 | 466 | 32.2% | 25.5% | **46.1%** | **20.0%** | 13.7% |

The 2023-24 rows are not in the table: only 90 entries listed any technology in those
years, which is a reporting gap in the source, not a trend.

Three facts fall out:

1. **GSAP is the constant.** Since 2015 it has sat at 40% to 46% of every era. It is the
   most reliable motion tool in the field by a wide margin, and it is free for most use.
2. **WebGL is a plateau, not a wave**: 32% to 40% for a decade. It is not the price of
   admission.
3. **Webflow went from 0% to 20%** of recent tech-listing winners. A no-code build can
   win. The tool is not the reason a page wins.

## What live winners load

51 winners probed, share of sites:

| Library | Share |
| --- | --- |
| Nuxt | 29% |
| Webflow | 22% |
| Lenis (smooth scroll) | 15% |
| Vite | 12% |
| Lottie / bodymovin | 12% |
| ScrollTrigger | 12% |
| Rive | 12% |
| GSAP | 8% |

| Canvas context | Share |
| --- | --- |
| WebGL2 | 80% |
| 2D | 69% |
| WebGL1 | 18% |
| WebGPU | 4% |

**51% of probed winners load a 3D asset** (glb 19 sites, ktx2 14, exr 7, hdr 4).
**42% of the 31 captured winners use a canvas.**

So: one in two winners moves something real. The other half wins with type, layout and
images. Either path is open, but *something* must move.

## Modern CSS is now normal

Share of the 51 probed winners:

| Feature | Share |
| --- | --- |
| `clamp()` | 35% |
| Variable font axes | 35% |
| `:has()` | 33% |
| `text-wrap: balance / pretty` | 25% |
| `oklch()` / `color-mix()` | 20% |
| `dvh` units | 16% |
| Container queries | 10% |
| Scroll-driven animations | 8% |
| View transitions | 8% |
| Subgrid | 8% |

These are free and they separate a 2026 page from a 2019 one. Use `clamp()` and
`text-wrap: balance` in every build.

## Does WebGL raise the score?

| Era | Mean score with WebGL | Mean score without |
| --- | --- | --- |
| 2015-2019 | 7.52 | 7.37 |
| 2020-2022 | 7.57 | 7.51 |
| 2025-2026 | 7.42 | 7.38 |

**+0.05 to +0.15 on a ten-point scale.** WebGL buys a little. It does not buy a win, and
it can lose one: a slow or broken canvas fails the usability sub-score that every
winner is already weakest at.

## What to build instead of "animations everywhere"

The measured captures have a median of **6 sticky elements**. The motion that reads as
craft is *persistent and small*: a cursor, a line that tracks scroll, a caption that
changes, a word that stays while the page moves under it.

House timings (practice, not corpus numbers — they are what the captured pages feel like):

- Reveal on enter: 400 to 700ms, `cubic-bezier(0.16, 1, 0.3, 1)`.
- Hover: 120 to 180ms, linear or `ease-out`.
- One transform per element. Never animate `top`, `left`, `width` or `height`.
- `prefers-reduced-motion` stops all of it. No exceptions.
- The first screen animates in once, in under 1.2s total. A page that is still
  assembling at 3s has already lost the jury.

## The small-model failure, in one line

A small model adds a fade-up to every section with a 1s delay, and a floating gradient
blob. The fix: pick **one** motion mechanism — a cursor, a horizontal scrub, a type
mask — and make it respond to the pointer or the scroll within 16ms. One real
interaction beats twenty fades.
