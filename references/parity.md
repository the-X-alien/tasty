# Parity mode (5.5.0)

Companion to `SKILL.md` mode E. The scripts are `scripts/parity.mjs`, `scripts/parity-score.mjs`
(its scorer, split out so each file stays small enough to ship whole) and `scripts/awwwards.mjs`;
captured winners stay in `references/winners/` (study material, never shipped).

Parity is the answer to "why does this not look like the real thing?". It replaces opinion with a
number measured against a real Awwwards Site of the Day.

There are two honest ways to make a page that looks like the winner, and they are not the same:

| | what it is | score | when |
|---|---|---|---|
| **copy** (`mirror`) | the real page, kept locally with its own files: markup, fonts, photos, motion | 90+ | the user wants it to look exactly like the winner, and it is for study or a private copy |
| **rebuild** (`capture` → `guide` → build) | the measured frame, colour and type, with new words and original art drawn in code | 65–85 | the user wants their own site in that language |

Say which one you are doing before you start. A rebuild is not a copy, and calling it one is a lie.

### The loop

```
node scripts/awwwards.mjs list --pages 3          # 3 pages = 93 winners, newest first
node scripts/parity.mjs sync                      # every winner: capture, copy, score, SUMMARY.md
node scripts/parity.mjs sync --shard 1/2          # half the archive in this process; run 2/2 beside it
node scripts/parity.mjs capture --winner <slug>   # shots, palette, type scale, sections, exact boxes, 400px bands
node scripts/parity.mjs guide <slug>              # print the blueprint: every box at x/y/w/h, font, size, colour
node scripts/parity.mjs score <slug> <page.html>  # band-by-band pixel score; PARITY.json + a fix list
```

Both sides are shot the same way: `capture` and `score` walk the page one screenful at a time and
stitch the frames in order at 720px wide (`scrollStitch` in `scripts/lib.mjs`). A single `fullPage`
screenshot draws a pinned page once and leaves the bands below it blank, which once scored an empty
page against a full one.

`score` compares the whole page, not one fold: 720px wide, in 400px bands, so a build cannot pass by
getting the first screen right. Each band blends colour error with **ink overlap** — the Dice
overlap of the two ink masks, each read against its own band's ground — and the overlap takes up to
75% of the band score once the band holds 3% ink. A band that is blank where the reference has a
headline therefore scores low even though most of its pixels are white; before this, an MAE-only
score gave 91 to a page whose headline font had not loaded.

Colours are read from the pixels of the full-page shot, not from CSS: an overlay or a background
image lies, pixels do not. If the headline is baked as an image, the spec says so (`displayIsImage`),
`guide` prints it, and the type axis compares only font families, and only real ones: a family is
credited when the reference names it and the build's computed primary family is actually loaded
(`document.fonts` status `loaded`) from a public font host (Google Fonts, Bunny, cdnfonts,
Fontshare, jsDelivr Fontsource). Generic keywords (`sans-serif`, `serif`, `system-ui`…) never count,
other fallbacks in a stack never count, a local stand-in renamed to the reference's family never
counts, and a reference that names no families scores zero on the family axis — there is no free 70.
`score` prints what it earned (`earned from public font hosts: …`). `capture` keeps blocks from the
whole page (duplicate rects dropped, up to 650), not only the first screen, so the blueprint of a
19,000px page reaches its foot. Scrolling and pointer moves are time-boxed and survive a mid-scroll
reload, so one slow or redirecting site no longer hangs a run.

Two guards keep the score from padding. **Empty bands:** a 400px band with under 1% ink on both
sides is marked empty, left out of the pixel average and the worst list, and reported (`empty bands
6 of 16 bands are blank on both sides …`), so blank space cannot earn pixel points. **Baked
images:** `capture` records live text characters, image share and `mostlyBaked`; `guide` and `score`
print it plainly — `the reference is mostly pictures: live text 0 chars, images cover 22% of the
page` — and say that a rebuild with its own artwork cannot match that frame, so the pixel number is
the real gap and palette and rhythm only score the ground and the height.

The fix list names the worst bands, the reference's ground colour, its ink share and the sections
that sit there. Fix the top row, score again, repeat until the number clears the target.

### When the blueprint calls for artwork

`capture` records every big image, video and canvas as an `artwork` box (x, y, w, h), up to 40, and
`score` also reads the media boxes in the block list so a long page never loses one. When `guide`
prints `ARTWORK TO DRAW`, or says `display is an image`, do not set a grey box or a plain text line:
draw an original graphic in code at those measured boxes — SVG/canvas type and shapes, or a
generated still — and place it exactly there. `score` reads the rendered pixels, so drawn ink counts
the same as a photograph; its `artwork` row reports the ink share in each box on both sides, measured
against the ground of the band the box sits in (the same test the bands use, so a dark page does not
read its own ground as artwork), and a nearly empty box gets its own line in the fix list. Never
paste the reference image itself: that is a copy, not a rebuild.

### The ceiling is decided before the build

Pixels are 62% of the score, so artwork and the type credit decide the ceiling — the reference's own
or original artwork drawn in code at its boxes, and real faces loaded from public hosts. Measured on
22 Dec 2026 under the earned-family and empty-band rules:

| build | target | score | pixels | palette | why |
|---|---|---|---|---|---|
| `parity/signal-a-studio` (headline and statement drawn as SVG type, showreel still drawn by script) | signal-a.studio | **79** | 77 | 99 | every box, rule and word placed at its measured pixels; stand-in faces earn nothing (type 0), height 6201 vs 6288, rhythm 99. Worst bands: statement 60, footer 63, hero 68 |
| `parity/casa-momo` (19,327px dark-green page, 15 photographs and film frames replaced by code-drawn stills) | casa-momo.at | **82** | 82 | 100 | full-page blueprint (218 blocks), PIL stills at the measured boxes, type, rules and cards at their numbers; the headline is an image and the fonts are private, so type 0; rhythm 100; 8 of 25 bands blank on both sides and left out of pixels. Worst bands: reviews, hero, second living room |
| `parity/sweet-tape` (12,510px lime-and-orange tape page, 77 images, 0 live characters; seven code-drawn stills) | sweet-tape.com | **67** | 52 | 98 | mostly baked images: the drawn stills match four of six artwork boxes (ink share 94/100, 97/95, 65/64, 75/70) but the page's own photos, WebGL type and private Futura PT carry the frame; type 55 is the 293px display size alone, family 0; rhythm 100; 6 of 16 bands empty and excluded. Worst bands: 18, 22, 24, 40 |

The first two rows are the honest shape of a drawn rebuild: signal-a-studio 79 and casa-momo 82,
both short of 92 now that type credit is earned instead of borrowed from a fallback stack. The third
row is what a mostly-baked reference looks like: SweetTape has no live words, 77 images and a private
display face, so its own pictures and WebGL type set the ceiling. The score says so in plain lines
(`mostly baked images`, `pixels 52/100 is the real gap`) and neither the six blank lime bands nor a
stand-in font can pad it. Read the axes, not only the total.

So state the target before you build, and put it in `BRIEF.md`:

- **Structure parity (~70–80):** same frame, grid, type scale, colour, rhythm, labels, with live
  type and simple stand-ins. This is the honest target for build-it-yourself work, and it is already
  far beyond the deck alone.
- **Drawn parity (~75–85):** the same frame plus original artwork drawn in code at the artwork boxes
  — SVG/canvas type, shapes, a generated still. The signal-a-studio rebuild reached 79 and the
  casa-momo rebuild reached 82 this way. An image-baked headline, film still or private typeface
  stops short of 92: drawn artwork scores like a photo but is not the same pixels, and the family
  earns nothing unless the build really loads a public-host face. A mostly-baked page lands lower
  still (sweet-tape 67).
- **Asset parity (92+):** the reference's own photographs, video and type files are used, in a study
  copy that is never republished. Only this can clear 92 on a page whose subject is an image, a
  headline baked as an image, or a film.
- **Type parity (92+):** a page whose subject is type and layout set as live text — no photograph or
  headline image carrying the frame — can clear 92 with structure alone when the reference's faces
  come from public font hosts and the build loads those same real faces. Pick these when the point
  is to prove the build.

### What the score cannot tell you

It reads one 1440px-wide render at one moment against this one reference. It cannot judge craft,
motion, sound, mobile, accessibility, or whether the page is any good on its own; a page with its own
strong art direction will score low here, and for parity that is the correct answer, not a verdict on
the page. And 92 on a page like signal-a.studio or sweet-tape cannot be reached by better CSS — the remaining
gap is the reference's own artwork and typefaces, or an original graphic so close that only assets
separate the two. Say that in the answer instead of grinding the layout. On casa-momo the fifteen
drawn stills reached 82; that score is for tone, placement and ink share, not a claim that the
pictures are the same, and clearing 92 there needs the reference's own files.

### Rules

1. **Capture before you draw.** No measured boxes, no parity. Guessing padding is why builds stop
   looking like the reference.
2. **Type the real numbers.** A box at x=609 y=8 w=823 h=884 goes in the CSS as those numbers. The
   reference's scale wins over the card's type pair; say so in `BRIEF.md`.
3. **Band by band, top to bottom.** Fix the worst band first. One change, one score.
4. **The number goes in the answer.** "It looks much closer now" is not a result. `score 69/100` is.
5. **Study, never republish.** A captured site and its assets stay in `references/winners/` and are
   used for measurement only. The clone ships with new words and its own art, unless the user owns
   the original.
6. **Never call a deck build a clone.** A deck build is mode A. If the user asked for a winner, run
   mode E and show the score, even when it is low. A low honest number beats a confident wrong one.
7. **A copy keeps the site's own files.** `parity mirror` saves every file the browser asks for at
   its own path, so the page's module imports, fonts, photos and hover states still work. Do not
   rename assets into a flat folder: that is what breaks a copy and makes it look dead.
8. **Score a copy the way the reference was read.** Same 8s intro wait, same pointer sweep, same
   scroll, same shot from the top, same screen-by-screen capture. A copy read at a different moment
   scores 20 points lower for no reason. WebGL scenes and video need the same GPU flags as the capture.
9. **Draw the artwork; never grey-box it.** When `guide` prints `ARTWORK TO DRAW`, the reference has
   an image where a rebuild has no photo. Draw an original graphic in code at that box — type,
   shapes, a generated still — so the ink is real. The score counts drawn ink like a photograph, and
   the `artwork` row measures it against the ground of the band each box sits in.
10. **Earn the type; do not pad with blanks.** Family credit needs the reference's named family
    loaded as the build's primary face from a public font host — fallback members and renamed local
    stand-ins earn nothing. Bands blank on both sides are left out of pixels, and a mostly-baked
    reference prints its baked-image warning beside the score: read the pixel axis, not only the total.
