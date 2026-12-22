# Parity mode (5.1.1)

Companion to `SKILL.md` mode E. The scripts are `scripts/parity.mjs` and `scripts/awwwards.mjs`;
captured winners stay in `references/winners/` (study material, never shipped).

Parity is the answer to "why does this not look like the real thing?". It replaces opinion with a
number measured against a real Awwwards Site of the Day.

There are two honest ways to make a page that looks like the winner, and they are not the same:

| | what it is | score | when |
|---|---|---|---|
| **copy** (`mirror`) | the real page, kept locally with its own files: markup, fonts, photos, motion | 90–98 | the user wants it to look exactly like the winner, and it is for study or a private copy |
| **rebuild** (`capture` → `guide` → build) | the measured frame, colour and type, with new art and new words | 70–80 | the user wants their own site in that language |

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
getting the first screen right. The fix list names the worst bands, the reference's ground colour, its
ink share and the sections that sit there. Fix the top row, score again, repeat until the number clears
the target.

### The ceiling is decided before the build

Pixels are 62% of the score. That makes one thing true, and it is the most useful thing this mode
says: **a page cannot reach 92 without the reference's own artwork.** Measured on 21 Dec 2026:

| build | target | score | pixels | palette | why |
|---|---|---|---|---|---|
| `fladda` (deck-built, F31 place layer) | baseline.agency | **19** | 1 | 83 | a good page, nothing like the reference |
| `parity/quynh-folio` (layout rebuilt from `guide`) | quynh.moe | **69** | 54 | 99 | every box, colour and rhythm matched; the illustration is an original stand-in |
| `clones/quynh-folio` (`parity mirror`) | quynh.moe | **98** | 96 | 100 | the real page and its files, served locally |

So state the target before you build, and put it in `BRIEF.md`:

- **Structure parity (~70–80):** same frame, grid, type scale, colour, rhythm, labels. New artwork,
  new words. This is the honest target for build-it-yourself work, and it is already far beyond the
  deck alone.
- **Asset parity (92+):** the reference's own photographs, video and type files are used, in a study
  copy that is never republished. Only this can clear 92 on a page whose subject is an image.
- **Type parity (92+):** a page whose subject is type and layout — no photograph carrying the frame —
  can clear 92 with structure alone. Pick these when the point is to prove the build.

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
