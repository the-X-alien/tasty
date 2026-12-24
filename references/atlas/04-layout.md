# 04 — Layout: the shape of a winning page

Source: **31 captures** in `references/winners/*/spec.json` (each one is a real winner
measured at 1440 wide by `scripts/parity.mjs capture`), plus element tags from the deep
sample of 732.

## The measured page

| Measure | Median | Range |
| --- | --- | --- |
| Page height | **12,510px** | 900 to 49,987 |
| Sections (`<section>`, `<header>`, `<footer>`) | **5** | 0 to 17 |
| 400px bands in the stitched screenshot | **13** | 0 to 63 |
| Distinct colours on screen | 8 | 1 to 12 |
| Font families | **2** | 0 to 9 |
| Visible boxes measured | 90 | 0 to 650 |
| Sticky elements | **6** | 0 to 29 |
| Images | 18 | 0 to 251 |
| Display face at top size | 100px | 14 to 293 |
| Body size | **16px** | 7 to 40 |
| Display ÷ body ratio | **6.2×** | — |
| Pages using a WebGL canvas | **42%** | — |
| Pages whose hero headline is an image | 6% | — |

Read it as a recipe for proportion, not a target:

- **A winner is long.** Twelve screens of scroll is the middle of the field. A page that
  ends after two screens has not been designed, it has been listed.
- **Five sections, thirteen bands.** So each section is roughly 2 to 3 screens of
  scroll. Sections are chapters, not slides.
- **Six sticky things.** Something stays: a nav, a caption, a word, a cursor layer, a
  progress rule. That is where the "designed" feel comes from, and it costs little.
- **The display is 6× the body.** Not 2×. A small model that sets a 40px headline over
  16px body has a ratio of 2.5 and it reads as a template.

## The band stack

Band-by-band ground in the same 31 captures: 49% dark, 51% light. Pages mostly stay on
one ground and switch for a beat — a colour block, a full-bleed image, a quote.

Practical structure that the captures support:

```
1  hero        ground + display word + one small fact        ~1 screen
2  proof       what it is, in one paragraph and 3 numbers    ~1 screen
3  work/items  3 to 12 items, each with a crop and a caption ~3-5 screens
4  detail      one mechanism at scale (type, canvas, list)   ~2 screens
5  statement   one large sentence, alone                     ~1 screen
6  contact     the ask, plus the small print                 ~1 screen
```

Element tags from the 732 deep entries, by how many sites submit them as a shot:
animation 488, 3D 337, WebGL 309, typography 252, scroll 237, interaction 235,
transition 173, GSAP 133, navigation 126, menu 119, storytelling 113, gallery 110,
illustration 104, portfolio 104, hover 103, footer 100, video 97, hero 93, parallax 80,
layout 77, about 70, ui 69, grid 66.

Every one of those is a *block you can build*. Menu, gallery, footer and hero appear
because winners almost always have them; hover and transition appear because the craft
is in the small states, not the layout.

## Grid rules that hold in the captures

1. **One column count per page.** 12 on desktop, 6 on tablet, 2 to 4 on phone. Do not
   mix.
2. **Use the edges.** Margins of 2% to 4% of the width, not 8%. Winners cheat outward,
   not inward.
3. **Break the grid exactly once.** One element that crosses the gutter, overlaps a
   section edge, or sits at an angle. Once.
4. **Full-bleed beats centred.** A section that spans the viewport reads as a chapter. A
   centred 1100px column reads as a blog.
5. **Vertical rhythm from real spacing**: section padding 8vh to 16vh, item gaps 2px to
   48px, never one uniform 24px everywhere.
6. **First screen: 3 to 5 elements total.** A mark, a display line, one secondary line,
   maybe one fact, and one thing that moves.

## The small-model failure, in one line

A small model builds a 900px hero, three equal feature cards, a CTA and a footer, then
stops. The fix is mechanical: five sections, thirteen screens, six sticky things, one
display line at six times body size, and one grid break.
