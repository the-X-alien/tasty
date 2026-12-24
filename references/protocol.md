# The small-model protocol

A cheap model cannot hold a design brief in its head. It can follow a numbered list,
copy files, and run one command. This protocol is that list.

**Rules for this mode**

- Do the steps **in order**. Do not skip. Do not batch steps.
- Every decision is already made for you. Do not re-decide the concept.
- After each step, run the check named at the end of the step.
- If a check fails, fix that step only. Do not rewrite the page.

---

## Step 0 — Get the bones (2 minutes)

```
mkdir build && cp -r references/protocol/starter/. build/
```

You now have a finished page: `index.html`, `style.css`, `page.js`, `plate.svg`.
It has a hero, an about, an index list with a hover preview, a live canvas with a
still fallback, a contact block, a footer, a progress rule, focus rings and reduced
motion. **Do not write a page from scratch.** The skeleton is the floor; every model
fails when it starts from an empty file.

The starter already carries the two things the gate demands and no other file mentions:

- the stamp on line 3 of the HTML,
  `<!-- tasty: world=<world> family=<family> signature=<id> display=<font> ground=<light|dark> ink=<light|dark> structure=<id> -->`
  (edit the values, keep the shape; a missing stamp is gate FAIL F10),
- `data-tasty="signature"` on the block that carries the one idea.

Every command below assumes the repo root, so `build/` sits inside it. If you build
somewhere else, copy the whole `scripts/` folder next to it or use absolute paths.

Check: `node scripts/slop-lint.mjs build/index.html` prints 0 fail.

## Step 1 — Write the one sentence (3 minutes)

Before any edit, write these six lines down in `build/BRIEF.md`:

```
Subject:      <one specific thing: a bakery, a ferry, a font foundry>
Audience:     <who it is for, one line>
Idea:         <the one thing this page does that no other page does>
Fact:         <a real number, date or name that proves it is not generic>
Ground:       <dark or light>
Accent:       <one saturated colour, warm unless the subject says otherwise>
Demo data:    <yes / no — and if yes, the one line in the footer that says so>
```

The **Idea** must be a mechanism, not an adjective: "the scroll turns a wall of type",
"the cursor pulls a thread through the page", "the menu is a drawer of specimens".
An idea you cannot picture as a moving part is not an idea.

Check: every line filled. Idea is a mechanism.

## Step 2 — Choose 6 blocks (2 minutes)

Open `references/atlas/06-blocks.md`. Pick exactly **6**: hero (1), index or gallery
(4), statement (8), contact (24), footer (19), plus **one** heavy block (6, 11, 15 or
16). The "how to choose" table in that file suggests 7 or 8 blocks; take the six above
first and add a seventh only if the subject has something the six cannot say.

Check: six names, exactly one heavy, no duplicates.

## Step 3 — Set the tokens (5 minutes)

Edit `:root` in `build/style.css`:

```css
--ground:  <hex>;   /* light: #f2efe9 .. dark: #14110f */
--ink:     <hex>;   /* must pass 4.5:1 on the ground */
--surface: <hex>;   /* 4% to 8% away from the ground */
--accent:  <hex>;   /* saturated, warm, used in 3 places only */
```

Then set the display size:

```css
--step-5: clamp(3.5rem, 11vw, 12rem);   /* never below 3.5rem */
```

`slop-lint` reads `--ground` and `--ink` and prints the contrast ratio as check S25.
It fails under 4.5:1. If it fails, change the ink, not the rule.

Check: `node scripts/slop-lint.mjs build/index.html` shows S25 PASS with a ratio.

## Step 4 — Replace the words (10 minutes)

Every `<!-- EDIT -->` in `build/index.html` becomes real content:

- `h1` is a **sentence fragment about the thing**, 2 to 5 words, broken over 2 or 3
  lines. Two words cannot fill three lines; do not force it.
- The three facts are true.
- The index rows are real items with real names. Three models or three faces means
  three rows: the starter's four rows are a shape, not a rule.
- The contact is a real `mailto:`.
- The footer names the real fonts.
- **Demo data is labelled once**, in the footer, in nine words or fewer
  ("Timetable is an example, not a live schedule."). That line is the honest way to
  satisfy the Floor without inventing facts.

Copy rules from `references/atlas/07-copy.md`: no banned words, no invented numbers, no
"we believe", no lorem.

Check: `node scripts/slop-lint.mjs build/index.html` → no FAIL.

## Step 5 — Make the one mechanism (20 minutes)

Only the heavy block. Pick the simplest version that works:

| Idea | How |
| --- | --- |
| A field that responds | The starter canvas. Change the shape, the colour, the speed. |
| Type that moves | Wrap the h1 words in spans; translate them on pointer move, `clamp` the offset. |
| A thread | One `<svg>` path, `stroke-dashoffset` tied to scroll. |
| A room | One image per section, `clip-path` wipe on enter, no scroll hijack. |

Rules: `transform` and `opacity` only. **Two rAF loops total on the page** — the starter
ships two (hover preview and canvas), so adding a third means removing one. Stop when
off screen. Stop dead on `prefers-reduced-motion`. Keep a still fallback in the same box.

Check: resize to 390 wide and reload. Nothing overflows sideways.

## Step 6 — The small states (10 minutes)

- Hover on every link: colour or 8px shift, 120 to 180ms.
- `:focus-visible`: 2px accent ring, offset 3px.
- Active: 1px downward shift.
- Empty or missing image: the surface colour shows, no broken icon.
- Menu closed on mobile: nothing is hidden that the page needs.

Check: Tab through the whole page. The ring is visible on every stop.

## Step 7 — Fill the page to length (15 minutes)

The measured median winner is **12,510px tall with 5 sections and 13 bands of 400px**.
A page that ends at 2,000px will not read as designed. Add height with **content**, not
padding:

- Give each index row more air (row height 96 to 160px).
- Let the plate run 60vh to 100vh.
- Add one statement section with 2 screens of scroll around it.
- Add the facts row as full-width bands.

Check, without a browser: at least 5 sections, at least 4 of them set to `100svh` or
`60vh` or more, and no section without a heading or a picture. If a browser is
available, measure the real height and hold **6,000px at 1440 wide** as the floor.

## Step 8 — The pass list (5 minutes)

Open `references/protocol/pass.md`. Answer all 20 items with yes or no. Any "no" is a
bug: fix it before you show the page.

Check: 20 yes.

## Step 9 — The gate (5 minutes)

```
node scripts/slop-lint.mjs build/index.html
node scripts/tasty.mjs check build/index.html --render --shots build/shots
```

Fix every FAIL. A WARN you can waive in `BRIEF.md` with one line of reason. Then stop:
do not polish, do not add another section.

If `--render` cannot start a browser, run `check` without it and say so in the answer.
The static rules still catch the stamp, the floor and the copy. What you lose is the
rendered fold test: open the page yourself at 1440×900 and at 390 wide before you call
it done.

---

## When two files disagree

- **The starter wins over the block spec.** The starter is a page that passed the gate;
  a spec line is a description. Where they differ, keep the starter and note it.
- **No `fonts/` files?** That is fine. Keep the named families in `--display` and
  `--mono` with real fallbacks behind them, leave the `@font-face` block commented, and
  say "fonts not self-hosted" in `BRIEF.md`. Naming a real face is the rule; shipping
  the file is the ideal.
- **No ladder in the block list?** Six blocks, as in step 2. Do not invent a seventh to
  fill space; fill height with air and one more index row instead.

## What this protocol refuses

- More than one heavy block.
- Any framework, any CDN script, any utility CSS.
- Generated images of text.
- Placeholder names, lorem, "Your Company".
- A page under 6,000px.
- A display face under 56px.
- A system-only font stack.
- Any animation that ignores `prefers-reduced-motion`.
- Purple-to-blue gradients, three equal feature cards, invented statistics.

## Why the order matters

Steps 1 to 2 decide the page. Steps 3 to 5 make it. Steps 7 to 9 stop it from shipping as
a demo. A small model that skips 1 and 2 produces the template; one that skips 7 produces
a demo; one that skips 9 ships a broken page. Every skip has a known failure, which is
why the checks sit where they do.
