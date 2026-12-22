# Parity mode (5.4.0)

Companion to `SKILL.md` mode E. The scripts are `scripts/parity.mjs`, `scripts/parity-score.mjs`
(its scorer, split out so each file stays small enough to ship whole) and `scripts/awwwards.mjs`;
captured winners stay in `references/winners/` (study material, never shipped).

Parity is the answer to "why does this not look like the real thing?". It replaces opinion with a
number measured against a real Awwwards Site of the Day.

There are two honest ways to make a page that looks like the winner, and they are not the same:

| | what it is | score | when |
|---|---|---|---|
| **copy** (`mirror`) | the real page, kept locally with its own files: markup, fonts, photos, motion | 90+ | the user wants it to look exactly like the winner, and it is for study or a private copy |
| **rebuild** (`capture` → `guide` → build) | the measured frame, colour and type, with new words and original art drawn in code | 70–92 | the user wants their own site in that language |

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

`score` compares the whole page, not one fold: 720px wide, in 400px bands, so a build cannot pass by
getting the first screen right. Each band blends colour error with **ink overlap** — the Dice
overlap of the two ink masks, each read against its own band's ground — and the overlap takes up to
75% of the band score once the band holds 3% ink. A band that is blank where the reference has a
headline therefore scores low even though most of its pixels are white; before this, an MAE-only
score gave 91 to a page whose headline font had not loaded.

Colours are read from the pixels of the full-page shot, not from CSS: an overlay or a background
image lies, pixels do not. If the headline is baked as an image, the spec says so (`displayIsImage`),
`guide` prints it, and the type axis compares only font families, read from the whole declared stack
(a reference that names `sans-serif` or a fallback family gets credit when the build's stack names it
too). `capture` keeps blocks from the whole page (duplicate rects dropped, up to 650), not only the
first screen, so the blueprint of a 19,000px page reaches its foot. Scrolling and pointer moves are
time-boxed and survive a mid-scroll reload, so one slow or redirecting site no longer hangs a run.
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

Pixels are 62% of the score, so artwork decides the ceiling — the reference's own or original artwork
drawn in code at its boxes. Measured on 22 Dec 2026:

| build | target | score | pixels | palette | why |
|---|---|---|---|---|---|
| `parity/_blank` (empty white page, height matched) | signal-a-studio | **51** | 36 | 88 | nothing on the page; only its white ground and height feed palette and rhythm. The axes show it: pixels 36, type 0 |
| `parity/signal-a-studio` (layout rebuilt from `guide`, live type) | signal-a.studio | **79** | 66 | 100 | every box, rule and word placed; stand-in typefaces and CSS showreel art. Worst bands: statement 41, footer 37, hero 44 |
| `parity/signal-a-studio` (same frame, artwork drawn in code) | signal-a.studio | **86** | 77 | 99 | hero and statement drawn as SVG type at the measured word boxes; showreel still drawn by script; footer rules, headings and marquee moved to their measured pixels. Worst bands: statement 60, footer 63, hero 68 |
| `parity/casa-momo` (19,327px dark-green page, 15 photographs and film frames replaced by code-drawn stills) | casa-momo.at | **92** | 87 | 100 | full-page blueprint (218 blocks), PIL stills drawn at the measured boxes, type, rules and cards at their numbers; pixels 87, palette 100, type 100, rhythm 100. Worst bands: reviews 56, hero 63, second living room 72 |

The third row is the honest shape of a rebuild that draws its own artwork on an image-baked page: it
moved 7 points (79 → 86) and still falls 6 short of 92, because the reference's headline and
statement are images of its own typeface and its showreel is film — drawn ink scores like a photo,
but it is not the same pixels. The fourth row is the other shape: a photo-led page whose type is
plain live text, rebuilt on a 19,327px blueprint with fifteen code-drawn stills in place of its
photographs and film, cleared 92. A second winner is not proof the first score was luck, nor a law:
the ceiling depends on what carries the frame. A blank page with the right height can still reach
about 51 — read the axes, not only the total; pixels and type are where a real build separates from
an empty one.

So state the target before you build, and put it in `BRIEF.md`:

- **Structure parity (~70–85):** same frame, grid, type scale, colour, rhythm, labels, with live
  type and simple stand-ins. This is the honest target for build-it-yourself work, and it is already
  far beyond the deck alone.
- **Drawn parity (~80–92):** the same frame plus original artwork drawn in code at the artwork boxes
  — SVG/canvas type, shapes, a generated still. The signal-a-studio rebuild reached 86 and the
  casa-momo rebuild reached 92 this way. An image-baked headline or film still stops short of 92
  because the typeface and the frame are originals, not the reference's files; photo panels with
  live type can clear it when the stills match the blueprint's boxes, tones and ink share.
- **Asset parity (92+):** the reference's own photographs, video and type files are used, in a study
  copy that is never republished. Only this can clear 92 on a page whose subject is an image, a
  headline baked as an image, or a film.
- **Type parity (92+):** a page whose subject is type and layout set as live text — no photograph or
  headline image carrying the frame — can clear 92 with structure alone. Pick these when the point
  is to prove the build.

### What the score cannot tell you

It reads one 1440px-wide render at one moment against this one reference. It cannot judge craft,
motion, sound, mobile, accessibility, or whether the page is any good on its own; a page with its own
strong art direction will score low here, and for parity that is the correct answer, not a verdict on
the page. And 92 on a page like signal-a.studio cannot be reached by better CSS — the remaining gap
is the reference's own artwork and typefaces, or an original graphic so close that only assets
separate the two. Say that in the answer instead of grinding the layout. On a photo-led page like
casa-momo, drawn stills can clear 92 without being the reference's photographs: that score is for
tone, placement and ink share, not a claim that the pictures are the same.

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
   scroll, same shot from the top. A copy read at a different moment scores 20 points lower for no
   reason. WebGL scenes and video need the same GPU flags as the capture.
9. **Draw the artwork; never grey-box it.** When `guide` prints `ARTWORK TO DRAW`, the reference has
   an image where a rebuild has no photo. Draw an original graphic in code at that box — type,
   shapes, a generated still — so the ink is real. The score counts drawn ink like a photograph, and
   the `artwork` row measures it against the ground of the band each box sits in.
