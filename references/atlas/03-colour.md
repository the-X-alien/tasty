# 03 — Colour: the maths winners use

Two sources: palette tags across the corpus, and 31 measured captures in
`references/winners/` (the atlas layout census).

## Palette size

| Colours in the tagged palette | Rows (of 6,295) |
| --- | --- |
| 1 | 1,138 |
| 2 | 2,471 |
| 3 | 2,278 |
| 4 or more | 29 |

Three colours or fewer covers almost everything. The measured captures agree: the
median page shows **8 distinct colours only because shading and blending produce them**.
The design itself is a ground, an ink, one accent.

## Ground: light or dark?

This is where the two sources disagree, and the disagreement is the lesson.

- **Palette tags across all years:** 2,626 dark grounds against 535 light — 83% dark.
- **31 measured recent captures, band by band:** 233 dark bands, 241 light bands — 49% dark.

Old submissions and the tag list lean black. Recently measured winners are a coin flip.
So:

**Do not default to a black page.** Half the current field is light. Pick the ground from
the subject, then commit: one ground for 80% or more of the page, and let the accent and
the images carry the shifts.

The jury score for dark and light grounds is identical: **7.42 both**. Ground colour is
not a scoring lever. Coherence is.

## The accent

Of the entries with a real palette, the accent colour (second colour, skipping neutrals
below 12% saturation) has:

- **median saturation 0.63**
- mean 0.60

Accent hue, across 2,452 accents:

| Family | Count | Share |
| --- | --- | --- |
| Red (340°-20°) | 914 | 37% |
| Warm (orange to yellow, 20°-75°) | 785 | 32% |
| Cyan (165°-200°) | 365 | 15% |
| Blue (200°-260°) | 305 | 12% |
| Green (75°-165°) | 55 | 2% |
| Violet and magenta | 28 | 1% |

**Red and warm is two thirds of all accents.** Blue and violet, the default accent of
every AI page and every SaaS template, is 12% combined. A saturated red, orange or
acid yellow on a neutral ground is the single cheapest way to leave the template look
behind.

## The rules

1. **Ground, ink, accent. Three values.** Ground and ink must pass 4.5:1 for body text;
   write both hexes down before any CSS.
2. **The accent is saturated** (HSL saturation 60% to 90%), used on **5% or less of the
   visible area**: one word, one line, one button, one underline.
3. **One more neutral** for surfaces (cards, rows) that sits 4% to 8% away from the
   ground in lightness. Do not use the accent for surfaces.
4. **Derive with `oklch()`**, or `color-mix()`. 20% of probed winners use modern colour
   functions. `oklch(0.62 0.19 30)` gives a red you can lighten and darken without it
   turning grey.
5. **Keep the ink the ink.** Do not tint body text with the accent. Accent text is for
   labels and links.
6. **Images carry the rest of the colour.** The accent should echo one colour that
   already appears in the photographs or drawings, not fight them.

## The small-model failure, in one line

A small model writes a purple-to-blue gradient, three grey cards, and calls it a palette.
The fix is mechanical: choose ground (light or dark), one saturated warm accent, and one
surface neutral. Then use the accent in exactly three places on the whole page.
