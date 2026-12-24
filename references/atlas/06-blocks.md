# 06 — The 24 blocks winners ship

Each block is a part that appears in the deep sample or the captures, written as a
buildable spec with a pass/fail test. A page is a selection of 5 to 8 of these, not all
24.

The order below is also a sensible page order. The number in brackets is how many of the
732 deep entries submitted that part as an element shot — use it as a frequency guide,
not a target.

## 1. Hero (93)
Full viewport. A mark, one display line at 6× body size, one mono fact, one action.
```
h1    clamp(64px, 10vw, 190px), tracking -0.04em, line-height 0.86
label 11px mono, tracking +0.12em, upper case
fact  16px, max 30 characters
```
**Test:** at 1440 the first screen shows 3 to 5 elements and nothing else. The h1 breaks
across at least two lines, or it is not big enough.

## 2. Sticky index (navigation 126, menu 119)
A fixed line at the top or the side: the site name, 2 to 4 links, one state indicator.
```
position: fixed; inset: 24px 28px auto; mix-blend-mode: difference (optional)
```
**Test:** it stays visible through 100% of the page and never covers a heading.

## 3. Marquee (animation 488)
A single line that repeats, 40 to 120s per loop, moves 1px per frame, pauses on hover.
**Test:** it is a real sentence, not "lorem"; it does not jitter at the seam.

## 4. Work index (portfolio 104, gallery 110)
A list, one row per item: index number in mono, title at 32 to 64px, year at the right.
Row height 96 to 160px. Hover: the row shifts 8px and a crop appears.
**Test:** 5 to 12 rows, all real titles, hover changes something visible.

## 5. Hover crop (hover 103, interaction 235)
An image that follows the pointer over the index, 240 to 360px wide, appears in 120ms,
leaves in 180ms, clipped to the row.
**Test:** works with a mouse; on touch the crop is simply inline in the row.

## 6. Horizontal scrub (scroll 237, scrolling 96)
A pinned section where vertical scroll drives horizontal travel (`translate3d` only).
Length 2 to 3 screens. Snap or no snap, not both.
**Test:** scrolls on a trackpad without a jump; a keyboard user can still reach every
item; `prefers-reduced-motion` turns it into a plain horizontal scroll.

## 7. Full-bleed plate (video 97)
One image or film at 100vw, 60vh to 100vh, with a caption in the corner.
**Test:** the image has a reason to be that big: texture, colour or scale.

## 8. Statement (typography 252, storytelling 113)
One sentence, 40 to 64 words max, set at 40 to 72px, on its own ground, 2 screens of
scroll around it.
**Test:** the sentence means something without the rest of the page.

## 9. Numbered facts
Three to five rows: a mono figure (year, count, size) and a plain label.
**Test:** every number is true, or it is deleted.

## 10. Type detail (typography 252)
A zoomed crop of the site's own type: an oversized letter, a glyph, a rule.
**Test:** it uses the page's real face at 200px or more.

## 11. Canvas stage (webgl 309, 3d 337)
A WebGL or 2D canvas with a visible fallback: same size, same layout, a still image.
```
<canvas aria-hidden="true"> + <noscript>/<img> fallback at the same box
```
**Test:** with WebGL off, the page keeps its layout and its first screen; nothing
jumps; the fallback is not a grey box.

## 12. Cursor layer
A custom pointer: a 12 to 24px dot that lags 60 to 120ms, plus a label on hover of
interactive things.
**Test:** only on pointer devices; the native cursor is not hidden over text inputs;
the page is usable if the layer fails to load.

## 13. Progress rule
A 1 to 2px line at the edge that fills with scroll, or a mono counter `003 / 013`.
**Test:** it matches the real scroll position within 2px.

## 14. Sticky caption (scroll 237)
A short caption that swaps as sections pass, held in one corner.
**Test:** 3 to 6 captions, each under 8 words, changed at real section boundaries.

## 15. Mask reveal (transition 173, animation 488)
An image or heading revealed with a clip-path wipe, 600 to 900ms, once.
**Test:** runs once per element, not on every scroll direction change.

## 16. Split entrance (transition 173)
A heading whose lines rise from a clip, 80ms stagger, total under 700ms.
**Test:** the heading is readable in the DOM at all times (text, not images).

## 17. About (about 70)
One short paragraph, one portrait or object, one line of provenance.
**Test:** under 60 words, no adjectives about the studio.

## 18. Colophon (footer 100)
Typefaces, stack, year, city, email, one credit line.
**Test:** it names the real fonts used.

## 19. Footer (footer 100)
Full-bleed, the ask at display size, then 2 lines of small print.
**Test:** the email is a real `mailto:`, not a form that goes nowhere.

## 20. Loader (transition 173)
A 0 to 100 counter or a word, under 1.2s, then out. Only if the page loads media.
**Test:** never shown twice; it cannot trap the page; the content is visible if JS fails.

## 21. Menu overlay (menu 119)
Full-screen menu, 4 to 8 links at 48 to 96px, opens in 400ms, closes on Escape.
**Test:** focus moves into it, Escape closes, focus returns to the trigger.

## 22. Index table (grid 66, layout 77)
A dense table of everything on the site: number, name, type, year.
**Test:** alignment is exact; the mono column does not wobble.

## 23. Place detail
Coordinates, a time, a tiny map rule, a weather or a clock. One live value.
**Test:** the live value is real and updates, or it is removed.

## 24. The ask
One sentence and one action, at the end, on the accent. No form unless it submits.
**Test:** a visitor knows what to do in under 3 seconds of looking at it.

## How to choose

```
portfolio or studio   → 1, 2, 4, 5, 8, 11, 18, 19
product launch        → 1, 3, 6, 7, 9, 11, 24
editorial or culture  → 1, 8, 10, 15, 16, 22, 19
place or hospitality  → 1, 7, 8, 9, 23, 24
```

Never ship more than **two** of the heavy ones (6, 11, 15) on one page.
