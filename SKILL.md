---
name: tasty
description: "Design skill for building new websites and pages that look made by a studio with a point of view, not generated. Use when the user asks for a new site, landing page, microsite, or brand page that should feel distinctive, impressive and unlike the last one: restaurants, studios, launches, agencies, campaigns, portfolios, local businesses. Tasty deals a creative world, locks a brief, makes the hero a poster, and gates the result with anti-slop and boldness checks."
argument-hint: "<what to build> | check <page.html> | worlds"
version: 1.0.0
metadata:
  license: MIT
  built_on:
    - "Impeccable — pbakaus/impeccable (MIT): craft floor, design vocabulary, slop tells"
    - "Hallmark — Nutlope/hallmark (MIT): the Floor, dealt themes, rotation log, sloplint"
    - "US National Design Studio (ndstudio.gov, the team behind America.gov): paper-grey or black monochrome, one neo-grotesk at extreme scale jumps, 1px hairlines, giant sourced facts, grainy full-bleed photography, bare arrow text links, giant footer lettermark"
---

# Tasty

Most design skills stop the bad. Tasty also starts the good, and stops the safe-samey middle.

Three ways AI sites go wrong:

1. **Slop.** Purple gradient, eyebrow label, three feature cards, invented stats, centered generic hero.
2. **Bland.** Every rule followed, nothing remembered. Small safe headings, safe palette, conventional layout.
3. **Samey.** Passes every rule and looks like the last site you shipped.

Steps 1–5 of this skill fight bland and samey. Step 6 fights slop. You do not get to skip either half.

**Commands** (run from the skill folder, or prefix the path):

```
node scripts/tasty.mjs deal  --subject "<what>" [--log tasty-log.json]
node scripts/tasty.mjs check <page.html> [--render] [--log tasty-log.json]
node scripts/tasty.mjs shot  <page.html> [--out shots]
node scripts/tasty.mjs log   --entry '<json>' [--log tasty-log.json]
node scripts/tasty.mjs worlds
```

`--render` needs `npm install` once in the skill folder (installs puppeteer). Without it, `check` still runs the static rules.

**Setup, once:** copy this folder into your agent's skills directory (e.g. `~/.claude/skills/tasty/` or `.agents/skills/tasty/`) and run `npm install` inside it. `check --render` then works out of the box on a normal laptop. On a bare Linux box where Chrome will not start or cannot load fonts, see Troubleshooting at the end.

---

## Flow

### 0. Pre-flight

Read the project first. If there is a `BRIEF.md` or existing design system, it wins.

Ask once, in one short message, only for what you cannot infer:
1. **Material:** real photos, menu, prices, address, hours, names, numbers? Facts are never invented. No photo given → make a custom picture that fits the world and say it is generated.
2. **Audience:** who comes and what do they care about?
3. **Use:** the one action (book, order, visit, call, buy).
4. **Tone:** optional; if silent, decide in step 2.

If the user says "go ahead", infer everything and say what you picked in one line. No follow-up questions.

### 1. Mine the subject (write 5 lines, no code yet)

- **One real thing:** the single most concrete, ownable fact or object (the 48-hour dough, the wood oven, the corner shop since 1974, the one flavor).
- **Three true facts:** from the user. Never invent.
- **Two physical details:** sounds, smells, materials, the room, the hands.
- **The visitor's job:** what they came to do.
- **Category clichés to refuse:** what every site in this business looks like (for a pizzeria: dark red/green Italian flag, chalkboard menu, stock margherita on wood, "authentic" everywhere).

### 2. Deal worlds

```
node scripts/tasty.mjs deal --subject "<subject>" --log <project>/tasty-log.json
```

It deals three **worlds** — three different families from the catalog — each with a constraint and a signature move, and clears the families of the last two logged builds.

**Building a series** (a showcase, a campaign, several demos in one run): keep one shared `tasty-log.json` outside the site folders and pass `--log <path>` to every `deal`, `check` and `log` call, in build order. Each site then clears the ones before it. Each site's own log copy holds only the builds before it, so its gate never compares it with itself.

- Expand each world in one line of your own words.
- Pick by **fit with the real material**, not by taste alone. Name the pick and one reason.
- The three worlds must feel like three different sites, not three skins of one.
- If the user names a world they want ("make it like National Design Studio"), that pick wins over the deal. Still clear the constraint, signature, display face and palette against the log, and say why it fits.
- If none fits the material, ask for a redeal (`deal` again) — never silently build a fourth safe thing.

Decide the signature element early (from the deal, or better, from the subject):

> A **signature** is the one thing a visitor remembers tomorrow. It is custom-made for this site: a viewport-clipping wordmark, a canvas of rising steam, a lookbook list that follows the cursor, a giant live clock to closing time, a hand-drawn oven in SVG. A row of cards, an emoji and an icon grid are never signatures.

### 3. Lock `BRIEF.md`

Write this file in the project root before any HTML. Keep it under 40 lines. The HTML must carry the matching stamp comment:

```html
<!-- tasty: world=monument family=monumental signature=wordmark-clip display="Archivo Black" ground="#f2f1ec" ink="#0b0b0b" -->
```

Brief fields:

- **Concept sentence** (15 words max): the whole site in one breath.
- **World + family**: from the deal.
- **Constraint**: the dealt constraint, kept literally.
- **Palette**: ground, ink, one surface, one signal — or "monochrome, colour only from pictures". Limit: 4 colour values + neutral greys.
- **Type**: display family + body family, exact names. Display behavior: size on desktop, tracking, case, line-height. **Display must be ≥ 3× body on desktop** (hard floor, script checks it).
- **Composition rule**: one sentence (e.g. "text hangs right of centre, picture bleeds off the right edge, never centred").
- **Signature**: what it is, how it moves, what real thing it shows.
- **Motion**: one idea, easing, reduced-motion behaviour.
- **Banned for this site**: 4–6 category clichés plus the global bans you might trip on.
- **Mirror test**: would a rival in the same city get the same world? If yes, change one axis before building.

### 4. Signature first

Build the signature element alone before anything else. Decide how it is made:

| Signature kind | Make it with |
|---|---|
| Picture-led | Generate one excellent image (mood, light, framing from the world). One picture that is the place, better than five average ones. |
| Drawn | Hand-code one large SVG (the oven, the shopfront, the ingredient) — draw shapes, not clip-art icons. |
| Live | Canvas 2D for steam, embers, flour dust, rain. Small, 60fps, pauses when off-screen, off for reduced motion. |
| Type | Display type at 15–40vw, clipped by the viewport, with a scroll or hover behaviour. |

Never start with "navbar + centered headline + two buttons". That is the template you are here to avoid.

### 5. Hero as a poster

Write the nav and the hero only. Nothing below them yet.

Pass rules — all must be true before the rest is built:

1. Printed at A2, would it read as a poster? One idea, one dominant mass, empty space.
2. Headline ≥ 3× body size on desktop, fully visible at 1440×900, with the primary action.
3. The signature is visible in the first screen at 1440×900.
4. Something big carries the fold: full-bleed picture, giant type, or the live canvas. Never a decorative gradient wash.
5. Hero text is the headline, one sentence (12 words max), one or two actions. Word count in the `<h1>` is ideally 1–5 words.
6. Nothing is centred by default. Centre only if the world demands it (poster, seal, ticket).

Then:

```
node scripts/tasty.mjs shot index.html --out shots
```

Look at the screenshots. Fix within 2–3 rounds. Do not proceed while the hero is "fine". It must be **the** reason someone screenshots the site.

### 6. Build the page

- **Sections from the visitor's job**, 4–7 including footer: e.g. hero → the menu (real items, real prices) → the place/oven (picture + story) → hours/visit (address, map link, book/call) → footer. No "features", no "steps", no newsletter band unless the business truly uses one.
- **One idea per screen.** Each section has a composition with mass, not a heading over a row of cards.
- **Real copy.** Names, prices, hours, street, phone. Inventions are not allowed. Where a fact is missing, leave an obvious short placeholder like `[phone]` — never fake a number, quote, count or logo wall.
- **Copy voice:** from the world. Short, concrete, specific. No "Elevate your", "Where taste meets", "Experience the art of". If a sentence could sell anything, rewrite it.
- **Pictures:** one hero picture at most in the hero; pictures bleed or sit in an asymmetric column — never framed in cards or rounded boxes unless the world says so. One great picture beats three average ones.
- **Motion:** one idea, from the world. Reveal via transform/opacity, `IntersectionObserver`, and a full `prefers-reduced-motion` fallback. Content is visible with JavaScript off (put the "hide until revealed" class on from JS only, or default visible).
- **Type details:** fluid clamp() sizes, `overflow-wrap: break-word`, negative tracking on display, real measure (55–70ch) on body, links and buttons keyboard-visible (`:focus-visible`).
- **Container:** capped max-width; at 1920 the gutters grow, the content does not.
- **Footer:** a real footer for the business: address, phone, hours, "site by". No invented social icons.

### 7. The gate

```
node scripts/tasty.mjs check index.html --render --log tasty-log.json
```

- Fix every **FAIL**. A FAIL is not a suggestion.
- Fix or waive every **WARN** with a one-line reason in the brief.
- Look at the screenshots, `shots/<name>-fold.png` first and then the full pages, with fresh eyes and answer:
  - Would this look at home next to the world reference, or next to a template?
  - What is the one thing I remember? Is it the signature?
  - Where is the safest, most generic screen? Make that one braver or cut it.
  - Is there any text that reads like an AI wrote it? Rewrite.
- If the fresh-eyes answer is "fine", go back to the worst screen and push it one step further (bigger type, stronger crop, more air, one bolder move). Bland is a FAIL even when the script passes.

Then log the build and update the brief:

```
node scripts/tasty.mjs log --log tasty-log.json --entry '{"subject":"…","world":"monument","family":"monumental","constraintId":"caps-only","signatureId":"wordmark-clip","signatureType":"type","display":"Archivo Black","body":"Archivo","ground":"#f2f1ec","ink":"#0b0b0b","palette":["#f2f1ec","#0b0b0b","#c8452c"],"notes":"…"}'
```

---

## The Floor (never waivable)

Adapted from Hallmark's Floor (MIT) and Impeccable's craft floor, plus Tasty's additions marked **V**.

1. Every colour and every font goes through a token in `:root`. No literal colour or `font-family` past the token block.
2. Never `transition: all`. Never animate `width`, `height`, `top`, `left`. Use `transform` and `opacity`.
3. Never one italic word inside a roman heading.
4. `overflow-x: clip` on `html` and `body`. Never `hidden`, never `100vw` for widths.
5. Image-bearing grid tracks use `minmax(0, 1fr)`; display heads carry `overflow-wrap: break-word; min-width: 0`.
6. Every interactive element has `:focus-visible`, appearing instantly.
7. Every animation has a `prefers-reduced-motion: reduce` fallback, and content is visible with scripting off.
8. Never invent a metric, testimonial, logo wall, review or case-study count.
9. Never an eyebrow label; never tracked-uppercase small labels. Labels are the body face, smaller, sentence case, untracked — unless the world's type role says otherwise, and then only one role.
10. Never a purple-to-blue gradient, a card inside a card, an emoji as an icon, or a hand-drawn browser window.
11. The hero's headline, one sentence and primary action are visible at 1440×900 without scrolling.
12. Roughly 80 words on any one screen; hero text is the headline, one sentence and its actions.
13. The container is capped and centred: at 1920 the gutters grow, the content does not.
14. **V** — The HTML starts with the `<!-- tasty: … -->` stamp. The signature element carries `data-tasty="signature"`.
15. **V** — Display type is ≥ 3× body size on desktop. Small safe headings are bland, and bland is a FAIL.
16. **V** — The palette is ground + ink + at most two accents, and the page has at most 8 colour tokens. Colour comes from pictures, not decoration.
17. **V** — No template smell: at most one element carries a shadow; cards are not the default composition; the category's cliché look is on the banned list.

## The Bold Floor

Generic safety is the second failure mode. These are checked (or judged) in step 7:

- **B1 Scale:** one display gesture ≥ 3× body (ideally 5–15×), presented without apology. The script checks R1.
- **B2 Picture:** one large custom or real visual carries the page (≥ 45% viewport width or full-bleed), not a decorative gradient. Script checks R5.
- **B3 Signature:** one marked custom element a visitor would remember. Script checks F11/R4.
- **B4 Composition:** at least one asymmetric or off-grid move; at most one centred heading group if the world is not a poster world.
- **B5 Restraint:** the constraint from the deal is visibly honoured. A constraint you cannot see is not a constraint.
- **B6 Variation:** family, display face and ground+ink differ from the last logged builds. Script checks V1–V3.

## Gate reference

Static: `F1` tokens only · `F2` no `transition: all` · `F3` only transform/opacity animate · `F4` overflow-x clip, no 100vw · `F5` focus-visible · `F6` reduced-motion fallback · `F7` no purple gradient · `F8` no emoji · `F9` container capped · `F10` tasty stamp · `F11` signature marker · `F12` word count · `F13` no lone italic word in headings · `F14` no tracked uppercase labels · `F15` colour-token count.

Rendered (`--render`): `R1` display ratio ≥ 3× body · `R2/R2b` no horizontal overflow at 1440 and 390 · `R3` headline + action in the fold at 1440×900 · `R4` signature in the fold · `R5` big visual present · `R6` shadow count ≤ 3 · `R7` page title · `R8` web fonts loaded without error · `R9` headline paints with real width · `C1` ground/ink contrast ≥ 4.5:1 · `V1–V3` variety against `tasty-log.json`.

Screenshots written by `check --render` and `shot`: `<name>-fold.png` (1440×900 first screen), `<name>-desktop.png` (full page), `<name>-mobile-fold.png`, `<name>-mobile.png`.

## Hard-won notes from testing

- **Bundle the fonts into the site.** Download the real woff2 files into `assets/fonts/` and declare `@font-face` yourself. Never leave a font CDN as the only source: a blocked or slow CDN turns an expensive site into fallback text.
- **Never judge or check a page over `file://`.** Browsers block local fonts on file URLs. `tasty.mjs` already serves the folder over a throwaway local server for `check --render` and `shot`.
- **Reveal-on-scroll hides content from screenshots.** The script scrolls the page and waits for the transition before capturing, so shots show the finished state. Every reveal must be added from JS or behind a `.js` class so the site works with scripts off, and the `prefers-reduced-motion` block must cancel the hidden state.
- **Text that does not paint is a FAIL, not a screenshot glitch.** `R8` and `R9` catch a failed font or a headline with zero width. If you see pictures but no words, check those two lines first.
- **The design-skill trap:** a page can pass every rule and still be boring. Steps 2–5 exist for that. When `check` is clean, judge the fold shot against the world reference once more before logging.
- **A reveal mid-flight moves things by a few pixels.** Wait for transitions; measure alignment, do not eyeball a screenshot taken during scroll.
- **Never set `scroll-behavior: smooth`.** It makes anchors and the check's scroll-through fight each other, so scroll-revealed text misses the full-page screenshot and can stay hidden. Remove it.
- **Image tool limits happen.** If picture generation or a photo source runs out mid-build, use one great generated picture plus type and drawn marks, or public-domain / openly licensed photos with the credit written in the page and the brief. Never fake a credit.

## Troubleshooting `check --render`

| Symptom | Cause | Fix |
|---|---|---|
| `Failed to launch the browser process` / missing `.so` files | bare Linux box without Chrome's libraries | install Chrome's system deps, or point at your own browser: `TASTY_CHROME=/path/to/chrome TASTY_LIBS=/path/to/libs` |
| Images show, text does not; `R8` says font `error` | machine has no fontconfig / no fonts, so the browser cannot decode any font | install fontconfig + a font package, or point at a config: `FONTCONFIG_FILE=/path/to/fonts.conf` (also set `TASTY_LIBS` if the libs live outside the system) |
| `puppeteer not installed` | `npm install` not run in the skill folder | `cd <skill folder> && npm install` |
| typography changed between runs | a font CDN was used | bundle the woff2 into `assets/fonts/` |

## Files

- `scripts/tasty.mjs` — deal, check, shot, log, worlds (Node 18+, ESM; `npm install` once for rendered checks)
- `references/craft.md` — craft notes: type, colour, composition, motion, copy, imagery, patterns per world
- `references/worlds.md` — the 12 worlds, 12 constraints, 14 signatures (generated from the script)

## Attribution

The anti-slop rules are adapted from Hallmark (Nutlope/hallmark, MIT) and Impeccable (pbakaus/impeccable, MIT). The aesthetic ambition is borrowed from studio sites, including the US National Design Studio (ndstudio.gov, the team behind America.gov): monumental type, monochrome discipline, hairline rules, giant sourced facts, full-bleed photography, empty space. Tasty adds the world deal, the boldness floor, the signature requirement and the variety log.
