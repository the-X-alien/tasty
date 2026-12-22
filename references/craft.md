# Craft notes

Read this before building. It is short on purpose.

## Type

- Two families maximum. One display, one body. They must argue: a loud condensed display with a quiet grotesk, a high-contrast serif with a plain mono, a fat rounded face with a neutral sans.
- Display is a gesture, not a heading. Push it until it feels too big, then check the phone. Desktop display: 96–200px, or 15–40vw for type-as-image. Tracking −0.02em to −0.05em. Line-height 0.85–0.95.
- Body 16–20px, line-height 1.5–1.7, measure 55–70ch. Never grey-on-grey body for style.
- Headlines stay upright. Italic either runs for a whole phrase (2+ words) or not at all.
- Small labels are sentence case and untracked unless the world gives them one dedicated role (e.g. film credits). Never put a tiny caps label above a headline.
- Fluid sizes: `font-size: clamp(3rem, 9vw, 9rem)` — never a fixed px display that shrinks to fit the phone. Reflow instead.
- Watch text over pictures: add a real scrim (dark gradient from the edge) or put the type in empty space. Contrast must stay ≥ 4.5:1.

## Colour

- Start from the world's palette rule. Ground + ink + at most two accents. A sixth colour is a smell.
- NDS-style discipline: monochrome ground and ink; the only colour lives inside the photograph. Consider it for one of every few projects.
- Signal colour is a scalpel: one button, one rule, one underlined word, one number. If the accent covers more than 10% of the page, it is no longer an accent.
- All colours are tokens in `:root`. Literal colours in rules are a FAIL.
- Ground and ink need ≥ 7:1 if you can; 4.5:1 is the floor. Check with `tasty.mjs check`.

## Composition

- Every screen should pass the poster test: screenshot it alone and it still reads.
- Asymmetry is the cheapest way out of the template. Text column 4/12, picture 8/12 bleeding off the edge. Empty left column, content right of centre. A giant word crossing a column boundary.
- Empty space is a material. Leave at least half a screen of air in one place.
- One dominant mass per screen: a picture, a giant word, a table, a canvas. Everything else is small and precise around it.
- The grid may break exactly once. Decide where before building.
- Avoid: three equal cards in a row, centred icon-grid, box-inside-box, hero with two floating UI mockup cards.
- Mobile is a re-composition, not a shrink: giant type reflows to stacked lines; columns become a single sequence; full-bleed stays full-bleed.

## Motion

- One idea per site, from the world. Not three.
- Reveals: `opacity` + `transform` only, via `IntersectionObserver` with `rootMargin` so the user rarely sees the trigger. 500–900ms, slow-out easing.
- Never hide content by default in CSS. Add the hidden state from JS or gate it behind a class, so content is visible with scripts off and under reduced motion.
- Canvas layers: pause when off-screen, cap devicePixelRatio at 2, stop on `prefers-reduced-motion`.
- Scroll-scrubbed effects use `requestAnimationFrame` + transform; never bind to `scroll` with layout reads.
- Cursor-follow lists: keep touch devices a plain list; keep keyboard focusable links.

## Copy

- Write from the real facts. Short declarative lines. Concrete nouns, numbers, place names.
- Replace any sentence that could sell any product. "Wood-fired in 90 seconds." beats "Crafted with passion since day one."
- One voice per world: a ticket talks in codes and fields; a datasheet is clinical; a folk world is warm and plain.
- Button labels are verbs: "Book a table", "See the menu", "Call". Not "Learn more", not "Get started".
- Pizzeria-style local business: hours, address, phone, the menu with prices, the one thing that makes the place itself. That is the content. Everything else is decoration.

## Imagery

- One excellent picture > four average ones. Generate one picture that is the place, the oven, the hand, the cross-section — with the world's light and mood.
- Frame full-bleed or in an asymmetric column. Never in a rounded card with a shadow unless the world is literally a card-throwing world (almost never).
- Give every picture real alt text that describes the image plainly.
- Generated pictures: choose the aspect ratio needed and ask for the world's palette and light in the prompt.

## Patterns that actually look expensive

- A giant clipped wordmark at the top that you scroll past once.
- Real prices set huge, or a real number set huge (years open, minutes to closing, dough hours).
- A tight table of real items (menu) with hairline rules that align to the pixel.
- One section of just type on a coloured field with generous air.
- A footer that behaves like a printed imprint: address, hours, phone, year.
- A single off-grid element (a sticker, a rotated seal, a picture breaking the margin) with the rest strictly aligned.
- A picture with type set over its dark or empty third, never dead-centre over a busy area.

## Checks quick reference

- `R1` display ratio ≥ 3× (FAIL under 2.2×, WARN under 3×)
- `R2/R2b` no horizontal scroll at 1440 and 390 · `R10` nor at 320, 768, 1024, 1920
- `R3` headline + action in the first 900px at 1440
- `R4` signature in the first screen
- `R5` big visual present
- `R6` box-shadow count ≤ 3
- `R13` type ladder: each heading step ≥ 1.25× · `R14` every text colour readable on its ground
- `R15` template cluster (eyebrow + centred hero + equal rows + gradient)
- `R16` no `tabindex` above 0
- `F1–F26` floor and reflex rules from SKILL.md · `copy` lints the prose
- `V1–V3` variety against `tasty-log.json`
