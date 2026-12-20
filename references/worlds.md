# World catalog

Twelve worlds. Each is a complete look, not a layout. `tasty.mjs deal` pairs them with a constraint and a signature.

## National Design Studio  `monument` · family: monumental

- **Look:** The US National Design Studio look (ndstudio.gov, the team behind America.gov): one flat paper-grey (#f2f2f2) or black ground, near-black ink, 1px hairlines, no cards, no shadows. Colour comes only from grainy full-bleed photographs. Whole empty columns and huge air between blocks.
- **Type:** One neo-grotesk used at every size (PP Neue Montreal; open substitutes Instrument Sans or Inter). Display 700 at 96-170px, tight tracking -0.02em, line-height 0.98-1.08, caps or tight sentence case. Body 18px, nav 16px, source labels 14px. Extreme scale jumps: 16px UI next to 130px+ statements.
- **Palette:** paper #f2f2f2, ink #010101, hairline #d9d9d9, caption grey #6b6b6b, white type on dark photos. No accent colour; pictures are the only colour.
- **Composition:** Label column left, content right; leave whole columns empty. A giant factual statement with a superscript source (1). Work as a three-up photo grid with small captions; news as hairline-separated rows; the text CTA is a bare label with a trailing arrow. Footer leads with a giant stacked-bar lettermark and a "Designed in D.C." style imprint.
- **Motion:** Almost none. One quiet rise on the hero lines; underline on links; arrow nudges 2px on hover. No parallax.
- **Risk:** Copy is the design. A weak or invented fact makes it look like a template. Every big claim needs a real source.

## Risograph Sheet  `riso` · family: print

- **Look:** Two spot inks printed slightly off-register. Paper grain, halftone dots, visible misprint edges. Flat fills only.
- **Type:** Heavy condensed or slab display, alphabet-block big, with a small honest text face. Misregistered second colour behind display words.
- **Palette:** paper + two spot inks only (e.g. fluorescent pink + federal blue). No third colour, no gradients.
- **Composition:** Poster logic: one loud block per screen, lots of margin, text set like a gig poster with real details.
- **Motion:** Tiny step-and-hold flips, like flipping a print. No easing chrome.
- **Risk:** Can look costume-y if the copy is not real and specific.

## Folio  `folio` · family: editorial

- **Look:** Magazine pages on warm paper. High-contrast serif display against a quiet sans or mono for captions. Folio numbers, rules, drop caps.
- **Type:** Display serif 72-160px, italic for one whole phrase (never one word). Body serif 18-20px. Captions in small caps or mono, 13px.
- **Palette:** paper, ink, one rule grey, one editorial red or mustard used like a proof mark.
- **Composition:** Asymmetric columns, one oversized image that bleeds off one edge, pull quotes with real words, marginal notes.
- **Motion:** Slow reveal, like pages settling. No parallax.
- **Risk:** Slips into generic "editorial AI" if the serif is a cliché or the layout stays symmetric.

## Datasheet  `datasheet` · family: technical

- **Look:** Cream or white ground, black rules, registration marks, numbered rows, monospaced figures. Reads like a spec sheet or a parts catalogue.
- **Type:** Mono for labels and numbers (12-13px, uppercase only in table heads), one grotesk for headlines 56-140px. Tables that actually align.
- **Palette:** ground, ink, one safety colour (signal orange or hi-vis yellow) on 2% of pixels.
- **Composition:** Full-width tables, hairline grids, big index numbers, one exploded diagram drawn in SVG.
- **Motion:** Counter ticking, row highlight. Precise, fast, no bounce.
- **Risk:** Can feel cold. One human picture or one warm line of copy fixes it.

## Night Reel  `nightreel` · family: cinematic

- **Look:** Near-black ground, one film-still photograph with grain and glow, type floating in the dark. Light is the subject.
- **Type:** Wide or elegant display face in mixed case at 64-150px, generous letter-spacing on small caps labels only if the theme is film credits. Body light weight, 17px, 55ch.
- **Palette:** black, bone white, one glow colour pulled from the photograph (amber, sodium orange, teal).
- **Composition:** Full-bleed still with type over the dark third. Long quiet gaps between sections. Credits roll in the footer.
- **Motion:** Slow scale drift on the image, type fading up. Respect reduced motion.
- **Risk:** Dark hero + centered text + two buttons is the default AI dark SaaS look. Must be composed like a film frame.

## Folk Hand  `folk` · family: handmade

- **Look:** Warm uncoated paper, ink that looks drawn, hand-made SVG marks, wobbly rules, real handwriting energy without being childish.
- **Type:** One characterful serif or brush-influenced display at 64-120px, one humanist sans body. Slight rotations (0.5-2 deg) on marks only.
- **Palette:** paper, ink-brown or ink-black, two earthy accents (tomato red, olive).
- **Composition:** Single column, centered or left, with hand-drawn arrows and circled words as wayfinding. One big drawn illustration as the hero.
- **Motion:** SVG line draws itself once. Cursor-follow on a small drawn mark.
- **Risk:** Can tip into craft-fair kitsch. Keep the typography grown-up.

## Loud Pop  `bigpop` · family: pop

- **Look:** Flat saturated colour blocks that meet edge to edge, chunky type, one playful shape language. No gradients, no soft shadows.
- **Type:** Fat rounded or extended display at 80-160px, tight leading, mixed case for friendliness. Body in a clean geometric sans, 17px.
- **Palette:** one loud ground (tomato, cobalt, butter) + ink + one contrast pop. Max three colours, flat.
- **Composition:** Stacked colour fields, big shapes that crop off-screen, stickers and badges rotated a few degrees, one huge wordmark.
- **Motion:** Springy press states, one marquee, one bouncing shape. Nothing decorative spins.
- **Risk:** Noise without hierarchy. One idea per screen, never two loud things fighting.

## Cut & Tape  `cuttape` · family: collage

- **Look:** Xeroxed photos cut out with white edges, tape strips, torn paper, typewriter labels, xerox grain and multiply blends. Deliberately imperfect grid.
- **Type:** Typewriter or grotesk caps for labels, one fat cut-out display face at 90-160px, rotated a few degrees. Underlines from a marker.
- **Palette:** newsprint grey-white, photocopy black, one highlighter colour.
- **Composition:** Overlapping scraps, each section a different found-composition, photos with halftone. Numbering like a zine.
- **Motion:** A scrap slides in on scroll; tape wobbles on hover.
- **Risk:** Can get messy. Keep one strong reading order; text never sits on busy grain.

## Rational Grid  `rational` · family: swiss

- **Look:** White or pale ground, strict columns, one huge neo-grotesque word, small precise sans body. Rules, indices, dates, a single diagonal or arrow.
- **Type:** Neo-grotesk display 88-180px, tracking -0.02em to -0.04em, sentence case or caps. Body 16px. Labels 13px, lowercase.
- **Palette:** white, ink, one primary signal (red or cobalt) used as rules and one word of the headline.
- **Composition:** 12-column grid visible only through alignment. One giant type gesture per screen; one image column bleeding off the right edge.
- **Motion:** Wipe reveals tied to scroll position. No easing flourishes.
- **Risk:** Plain if there is no giant gesture. The big word does the work.

## Atelier  `atelier` · family: luxury

- **Look:** Bone or ink ground, vast empty space, thin high-contrast serif at huge sizes, tiny wide-tracked caps used sparingly, one material photograph.
- **Type:** Thin display serif 96-190px, line-height 0.95, sentence case. Body 15-16px light, 48ch. Captions 11px caps, tracking 0.2em (one role only).
- **Palette:** bone, ink, one metal or earth tone. Photography carries the richness.
- **Composition:** Extreme whitespace, one object per screen, text low and off to one side. The image is treated like a product still.
- **Motion:** Very slow fades and 1.03 scale on images. Nothing moves fast.
- **Risk:** Can look like an empty template. The single photograph and the words must carry real weight.

## Chrome Foyer  `chrome` · family: retro

- **Look:** Y2K / 80s terminal foyer: dark or metallic ground, chrome or gradient-free metallic type, grid lines as architecture, bitmap details, blinking cursor used once.
- **Type:** Wide extended display 72-150px with metallic treatment (repeating-linear-gradient inside text is allowed as texture, not as colour slop), mono for UI text 14px.
- **Palette:** dark ground, silver-white, one electric accent (acid lime or hot magenta) on small areas.
- **Composition:** Grid-lined stage, perspective floor or horizon line, type in the centre of a drawn room. A status bar as nav.
- **Motion:** Marquee ticker, cursor blink, one scan sweep. Timed, not springy.
- **Risk:** Gimmick without substance. Needs real content and one clear action.

## Colossal Type  `colossal` · family: type-as-image

- **Look:** Type is the image. A word or numeral fills the viewport, cropped by the edges. No photographs except tiny ones used like stamps.
- **Type:** One variable or ultra-bold display face pushed to 18-40vw, tracking -0.05em, line-height 0.78. Everything else small and precise (14-16px).
- **Palette:** ground + ink + one signal. The giant letterforms are the visual.
- **Composition:** Giant words stacked or interlocked, scroll shifts the word, small text tucked into negative space.
- **Motion:** Word slides/replaces on scroll; letters compress on hover.
- **Risk:** Legibility collapses on phones. Test at 390px; reflow to stacked words, never shrink to fit.

## Constraints

- `two-inks` — Only two colours in the whole design. All other colour must come from pictures.
- `one-number` — One colossal numeral dominates one screen and carries a real number.
- `no-photos` — No photographs. Type, drawn marks and diagrams carry everything.
- `one-rule` — One continuous vertical rule runs the whole page and every section hangs off it.
- `one-break` — Every section sits on the grid, except one element that breaks it loudly, once.
- `ticket` — Design the page like a 1970s airline ticket or boarding pass: fields, codes, stub.
- `bleed-only` — Pictures are full-bleed only. Never framed, never rounded, never in a card.
- `table` — The main content is one giant, precisely aligned table or list, not cards.
- `caps-only` — All display type is caps, tight tracking, at least 120px on desktop.
- `one-signal` — One signal colour appears exactly once on the page. Make it count.
- `rotated` — One whole section is rotated or set sideways on purpose.
- `numbered` — Every section is numbered like chapters and the numbers are oversized.

## Signatures

- `wordmark-clip` (type) — A viewport-filling wordmark that deliberately clips the viewport edges.
- `ticker` (motion) — A marquee ticker that runs real items (today's specials, opening hours, prices).
- `canvas-layer` (canvas) — A generative canvas layer in the hero (steam, embers, flour dust, rain) drawn by hand in code.
- `scrub-sequence` (motion) — A scroll-scrubbed sequence where one gesture plays out as you scroll (assembling, cutting, pouring).
- `flap-board` (motion) — A split-flap style board flipping between real items or numbers.
- `cursor-list` (motion) — An oversized list where the hovered row reveals a picture or fills with colour and follows the cursor.
- `pin-turn` (motion) — A pin-and-reveal section where one object turns or opens as you scroll past.
- `screen-type` (type) — A screen-filling word that changes with each section as you scroll.
- `drawn-line` (svg) — A hand-drawn SVG line that draws itself on scroll and connects the sections.
- `real-counter` (motion) — A giant counter or clock showing a real live value (time till closing, number baked today).
- `side-gallery` (motion) — A horizontal gallery that scrolls sideways inside a vertical page.
- `shader-haze` (canvas) — A heat-haze or grain effect written in canvas/WebGL over the hero picture.
- `svg-illustration` (svg) — One large hand-coded SVG illustration (the oven, the shopfront, the ingredient) as the hero art.
- `sticker-move` (motion) — A big badge or seal that pops/rotates into place and stays as the page's anchor.
