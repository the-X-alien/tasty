# 02 — Type: what the winners set

Source: the font census, which parsed the live CSS of 525 winning sites.

## Fonts per site

| Families loaded | Sites |
| --- | --- |
| 1 | 126 |
| **2** | **172** |
| 3 | 99 |
| 4 or more | 128 |

Two families is the mode. One is common and fine. Four or more is usually a CMS default
or an icon font leaking into the count, not a decision.

## Where the fonts come from

| Host | Share of 525 sites |
| --- | --- |
| Self-hosted or custom licensed | ~82% |
| Google Fonts | 11.1% |
| Adobe Fonts | 7.1% |

This is the single biggest tell between an award site and an AI page. The default AI
page loads Inter from Google and stops. Four out of five winners license or self-host a
face, often a foundry grotesque.

You do not need to buy a font. You need to **not look like the free default**: pick a
less-travelled open family, self-host the woff2, and set it properly.

## The census, top of the list

| Family | Sites | Kind |
| --- | --- | --- |
| Inter | 60 | neutral grotesque, the default |
| Geist Mono | 27 | mono |
| PP Neue Montreal | 24 | licensed grotesque |
| Geist | 20 | neutral grotesque |
| Fragment Mono | 13 | mono |
| Neue Montreal | 13 | licensed grotesque |
| IBM Plex Mono | 12 | mono |
| Poppins | 12 | geometric round |
| Archivo | 11 | grotesque, wide range |
| Instrument Sans | 10 | grotesque |
| DM Sans | 10 | geometric grotesque |
| Playfair Display | 9 | high-contrast serif |
| Suisse Int'l | 9 | licensed grotesque |
| JetBrains Mono | 9 | mono |
| Manrope | 9 | geometric grotesque |
| Space Mono | 8 | mono |
| Instrument Serif | 8 | display serif |
| Montserrat | 8 | geometric grotesque |
| Switzer | 7 | licensed grotesque |
| Anton | 5 | condensed display |

**Read the column, not the row.** The list is dominated by two kinds: a plain grotesque
for everything, and a mono for labels, numbers and captions. Serif appears as the
*display* face on editorial work, not as body text.

## The pairing that keeps winning

```
display:  a licensed-feeling grotesque, or a display serif       1 family
text:     the same family, or a quiet grotesque                  0 or 1 family
label:    a mono, used for numbers, tags, coordinates, captions  1 family
```

Two families and a mono is enough. Three is the ceiling. Never pair two display faces.
Never pair two monos.

## Rules that follow from the census

1. **One display size, very large.** Display type is the cheapest way to look
   commissioned and the first thing small models under-set. Set the display at
   `clamp(56px, 9vw, 190px)` and let it break lines.
2. **Body stays small and quiet**: 15 to 18px, line-height 1.45 to 1.6, measure 55 to
   70 characters. A 19px+ body with wide tracking reads as a template.
3. **Tracking is not uniform.** Display: `-0.03em` to `-0.05em`. Small caps or labels:
   `+0.08em` to `+0.14em` at 10 to 12px. Mono labels: `+0.02em`.
4. **Use a real scale, not four sizes.** Six or seven steps, each at least 1.3× the
   last, with the top step 8× or more the body size. Winners run a wide range.
5. **Variable axes are normal now**: 35% of probed winners use variable font axes,
   and 35% use `clamp()`. Both are free.
6. **Numbers in mono, tabular.** Dates, counts, indices, prices. `font-variant-numeric:
   tabular-nums`.
7. **Self-host.** `@font-face` with `woff2`, `font-display: swap`, and a
   `size-adjust`-matched fallback so the swap does not jump.

## The small-model failure, in one line

A small model sets `font-family: system-ui` at four sizes, tracks the display at `0`,
and the page reads as a slide deck. The fix is mechanical: pick one display family, one
mono, and set the top size to something that frightens you.
