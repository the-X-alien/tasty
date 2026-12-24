# 09 — Craft: the floor that cannot be waived

## Why this chapter exists

Across all 6,295 rows, **usability is the lowest sub-score every time**: 7.13 mean
against design 7.51, creativity 7.52 and content 7.43. At the top decile it is still
the lowest (7.54 against creativity 8.13). Judges do not reward a clean flow. They
punish a broken one, and they ignore the rest.

So the floor is not a nice-to-have. It is the only part of the work that can only lose
points. Ship it silently and spend the visible effort on the idea.

## The pass list

Each line is binary. A page either passes or it does not.

**Readability**
- Body text contrast at least 4.5:1 against its ground. Large display text 3:1.
- Body 15px or more on desktop, 16px or more on phone.
- Measure 45 to 75 characters. No full-width paragraphs at 1440.
- `text-wrap: balance` on headings, `pretty` on paragraphs.

**Keyboard**
- Every action reachable with Tab, in visual order.
- Focus visible on every interactive element: 2px outline, 3:1 against both neighbours.
- No focus trap except in a modal, and Escape closes that modal.
- Skip link to the main content.

**Pointer and touch**
- Hit targets 44×44 CSS px minimum, 8px apart.
- Hover is never the only way to get information.
- A custom cursor never hides the native one over inputs.
- Nothing depends on a right-click or a double-click.

**Motion**
- `prefers-reduced-motion: reduce` stops parallax, marquees, scrub and canvas animation.
- No scroll hijack: the wheel moves the page unless a section is pinned, and pinned
  sections release.
- Nothing flashes more than three times a second.
- The first screen is readable within 1.2s, with or without the animation.

**Structure**
- One `h1`. Heading levels do not skip.
- `<html lang>`, a real `<title>`, a meta description.
- Landmarks: `header`, `main`, `footer`, `nav`.
- Images have `alt` (or `alt=""` when decorative). Canvas is `aria-hidden` with a text
  equivalent nearby.

**Honesty**
- Every number on the page is true.
- Every link goes somewhere, or it is not a link.
- No form that cannot submit. No "coming soon" panel.

**Performance**
- Inside the budget in `08-build.md`.
- No layout shift from fonts, images or injected banners.

## How to check it

```
node scripts/tasty.mjs check <page.html> --render --shots <dir>
```

The gate runs these as named rules and prints PASS, WARN, NOTE or FAIL with the reason.
`references/checks.md` lists every rule and how to fix it. Do not "fix" a FAIL by
changing the rule. Fix the page.

## The small-model failure, in one line

A small model animates everything, hides the focus ring to make it look clean, and puts
the only navigation behind a hover. The fix: run this list top to bottom before showing
the page to anyone, and treat every FAIL as a blocking bug.
