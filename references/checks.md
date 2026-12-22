# Checks: the gate lists, notes and troubleshooting

Companion to `SKILL.md` step 7. Run the gate with
`node scripts/tasty.mjs check index.html --render --log tasty-log.json`.

## Gate reference

Static: `F1` tokens only · `F2` no `transition: all` · `F3` only transform/opacity animate · `F4` overflow-x clip, no 100vw · `F5` focus-visible · `F6` reduced-motion fallback · `F7` no purple gradient · `F8` no emoji · `F9` container capped · `F10` tasty stamp · `F11` signature marker · `F12` word count · `F13` no lone italic word in headings · `F14` no tracked uppercase labels · `F15` colour-token count · `F16` alt text on every image · `F17` one h1, heading order intact · `F18` lang and viewport · `F19` link labels say where they go · `F20` every control has a readable name · `F21` colour-token count · `F22` no dead links (`href="#"`) · `F23` heading depth ≤ 3 levels · `F24` every form field has a label, not just a placeholder · `F25` images carry width and height · `F26` the template cluster · `F27` combo already in the log (the nine-axis card, not just the family) · `F28` table rows must be doors · `F29` the dealt structure is declared in the stamp and marked on a working element · `F30` the structure element is manipulated directly (`data-manip`) and is never a `details`/`summary` disclosure · `F31` a page about a place carries a moving layer (canvas, sound or live data) marked `data-tasty="place"`, never a still alone — it applies only when the page's own words are about a place (island, coast, valley, season, room with a view), so a portfolio is not failed for having no weather.

Rendered (`--render`): `R1` display ratio ≥ 3× body · `R2/R2b` no horizontal overflow at 1440 and 390 · `R10` no overflow at 320, 768, 1024 and 1920 · `R3` headline + action in the fold at 1440×900 · `R4` signature in the fold · `R5` big visual present · `R6` shadow count ≤ 3 · `R7` page title · `R8` web fonts loaded without error · `R9` headline paints with real width · `R11` reading measure 35–95 characters (NOTE) · `R12` tap targets ≥ 40px on the phone (NOTE) · `R13` type ladder, each heading step ≥ 1.25× · `R14` every text colour on its own ground ≥ 4.5:1 (FAIL under 3:1) · `R15` the template cluster on screen · `R16` no `tabindex` above 0 · `C1` ground/ink contrast ≥ 4.5:1 · `V1–V3` variety against `tasty-log.json` · `R17` fidelity score when `CLONE.json` exists (PASS ≥ 92, WARN ≥ 75, FAIL below).

Clone mode (`mode=clone` in the stamp) turns R1, R3, R4 and R9 into notes: the reference may
have no big headline, no folded CTA or no DOM text at all. Fidelity (`R17`) is the test that
replaces them.

Prose (`copy`, separate command): `copy` finds stock phrases ("elevate your", "seamlessly", "where taste meets"), repeated sentence openings, leftover `Lorem ipsum`, exclamation marks and long business words. Three or more stock phrases exits non-zero.

Screenshots written by `check --render` and `shot`: `<name>-fold.png` (1440×900 first screen), `<name>-desktop.png` (full page), `<name>-mobile-fold.png`, `<name>-mobile.png`.

## Hard-won notes from testing

- **Bundle the fonts into the site.** Download the real woff2 files into `assets/fonts/` and declare `@font-face` yourself. Never leave a font CDN as the only source: a blocked or slow CDN turns an expensive site into fallback text.
- **Never judge or check a page over `file://`.** Browsers block local fonts on file URLs. `tasty.mjs` already serves the folder over a throwaway local server for `check --render` and `shot`.
- **Reveal-on-scroll hides content from screenshots.** The script scrolls and waits for the transition, so shots show the finished state. Add every reveal from JS or behind a `.js` class so the site works with scripts off, and let the `prefers-reduced-motion` block cancel the hidden state.
- **Text that does not paint is a FAIL, not a screenshot glitch.** `R8` and `R9` catch a failed font or a headline with zero width. If you see pictures but no words, check those two lines first.
- **The design-skill trap:** a page can pass every rule and still be boring. Steps 2–5 exist for that. When `check` is clean, judge the fold shot against the world reference once more before logging.
- **Run `node scripts/lint-stage.mjs <page-folder>` before the browser.** It catches the three
  black-stage bugs statically: setup called before the shader strings, a reversed `smoothstep`, and a
  `deleteBuffer` that may leave an attribute array dangling. All three pass every other check and show
  only as a black canvas.
- **Put the structure marker on the control, not on a hidden spring.** A scroll spacer with
  `data-tasty="structure"` and no visible control is a claim, not a mechanism. If the page's verb is
  scrub, place a real range input at the edge of the screen, tie it to the same value as the wheel,
  and move the marker onto it. `F30` checks the block from the marker to the next `</section>`; a
  slider that sits after a `</section>` does not count.
- **A stage that draws nothing: check three things first.** Call the setup after the shader strings
  exist (a `boot()` call above a `const` shader hits the temporal dead zone and the page stays black);
  never write `smoothstep(hi, lo, x)` with reversed edges (it is undefined and can return NaN); and
  never leave an attribute array pointing at a deleted buffer (every later draw fails with
  `INVALID_OPERATION` and no console error). Keep a `?raw=1` switch that skips the post chain so you
  can see which half is black.
- **A reveal mid-flight moves things by a few pixels.** Wait for transitions; measure alignment, do not eyeball a screenshot taken during scroll.
- **Never set `scroll-behavior: smooth`.** It makes anchors and the check's scroll-through fight each other, so scroll-revealed text misses the full-page screenshot and can stay hidden. Remove it.
- **Image tool limits happen.** If picture generation runs out mid-build, use one great generated picture plus type and drawn marks, or openly licensed photos credited in the page and the brief. Never fake a credit.

## Troubleshooting `check --render`

| Symptom | Cause | Fix |
|---|---|---|
| `Failed to launch the browser process` / missing `.so` files | bare Linux box without Chrome's libraries | install Chrome's system deps, or point at your own browser: `TASTY_CHROME=/path/to/chrome TASTY_LIBS=/path/to/libs` |
| Images show, text does not; `R8` says font `error` | machine has no fontconfig / no fonts, so the browser cannot decode any font | install fontconfig + a font package, or point at a config: `FONTCONFIG_FILE=/path/to/fonts.conf` (also set `TASTY_LIBS` if the libs live outside the system) |
| `puppeteer not installed` | `npm install` not run in the skill folder | `cd <skill folder> && npm install` |
| typography changed between runs | a font CDN was used | bundle the woff2 into `assets/fonts/` |
| a reference site shows "not supported" on capture | it rejects software WebGL renderers | `study` already reports a normal GPU and user agent; make sure `TASTY_GL=1 TASTY_HEADLESS=chrome` and a full Chrome, not `chrome-headless-shell` |
| WebGL is `false` in `study`/`match` | headless shell has no GL | use full Chrome with `TASTY_CHROME`, `TASTY_HEADLESS=chrome`, `TASTY_GL=1` |
