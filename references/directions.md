# Directions: from vague words to a rule

"Make it 3D animated" is not a design direction. It is a wish. A model given a wish makes
the average of everything it has seen with that word — which is exactly the slop the user
is tired of.

A direction becomes usable when it is a **rule**: one sentence that says what must be true
on every screen. Tasty turns the common words into rules, decks and slop lists:

```
node scripts/tasty.mjs direction "3d animated fashion site"
node scripts/tasty.mjs deal --direction "3d animated"
```

The deck stays inside the direction's limits and still varies the archetype, type, colour,
material and signature.

---

## The thesis sentence

Before any card, write one line:

> This site is **<one noun>** that **<one verb>**.

- "This site is a **cider year** that **turns as the seasons turn**."
- "This site is a **flight deck** that **shows the fund taking off**."
- "This site is a **public lobby** that **answers in plain language**."

If the sentence fits any brand, it is not a thesis. Rewrite until it cannot be swapped.

---

## The direction table

| Word the user says | The rule that makes it good | The slop to refuse |
|---|---|---|
| 3D / WebGL / immersive | One scene, one material, one light. A real object with geometry and a light source; pointer and scroll act on it; 2D fallback; stop rendering off-screen. | Purple particles on black, a glowing sphere, "Welcome to the future", a loader hiding an empty page. |
| Animated / motion / kinetic | Motion explains the subject: something is made, opened, poured, cut or travelled. One idea, one easing, a composed reduced-motion state. | Everything fades up from 20px; a looping abstract blob; a marquee of slogans. |
| Minimal / clean | Remove until one thing is left, then make it enormous or exact. Minimal is one decision held without wobble. | Grey-on-grey, 14px body, a small centred headline, three icons. |
| Flat / no 3D / pure type | Remove the camera and the pictures. Depth comes from the structure the visitor works, type at poster scale and copy with real facts; flat fills, hairlines, one signal colour. One real action in the first screen and at every station. | Tilt cards, glass panels, shadows faking depth, a canvas snuck back in, a stock hero photo, a dead list with no way in. |
| Luxury / fashion / beauty | One object, one light, vast air; the product photographed like evidence; thin type, quiet. | Gold gradients, script fonts, "timeless elegance" over a stock watch. |
| Brutalist / raw | Expose the structure: real rules, real numbers, huge default-ish type, links that look like links. | A fake terminal, a glitch font, "404" as decoration. |
| Editorial / museum / archive | Read like an issue: masthead, lead, departments, folios, captions with sources. Text and pictures are edited, not stacked. | A serif headline, three cards, "Read our latest insights". |
| Playful / fun | One game-like rule the whole site obeys (gravity, stickers, a deck). The interaction is the joke; the content is real. | Confetti, emoji, a wobbling blob mascot. |
| Tech / SaaS / AI / launch | Show the product working: a real interface, real numbers, one live element. The product is the picture. | Purple gradient, "Supercharge your workflow", three feature cards, a logo wall. |
| Cinematic / film / dark | Compose each screen as a frame: one subject, one light, a horizon; type in the dark third; real credits. | A dark hero, centred text, two buttons, a fog overlay. |
| Retro / Y2K / arcade | Pick one real era and obey its limits: palette, resolution, type, sound. Never mix three decades. | Chrome type, scanlines, "loading…" jokes with no content. |
| Organic / food / farm / craft | One season, one place, one process; real dates, fields and hands; colour from the material. | Sage green, a leaf icon, "farm to table", a stock wheat field. |
| Fashion / streetwear / drop | The garment is the composition: one crop, one attitude, real product data; break the grid exactly once. | A model in a grey studio, "New collection", a cookie-cutter product grid. |

The deck has the full regex and the axis pools in `scripts/deck.mjs` (`DIRECTIONS`). The brief
carries the veto too: `--brief "no 3D, flat, pure type"` reads `no-3d` and `type-only`, so the deal
refuses canvas signatures, scene archetypes, motions and picture constraints, and a card that
fights itself (`CARD_CLASHES`, e.g. `one-screen` with `time-spine`) is rejected before it is dealt.

---

## The 3D playbook (the one people ask for most)

Most "3D" requests fail because the model builds a background, not an object.

1. **Name the object.** A bottle, a ring, a rover, a shoe, a door, a seed. Not "an abstract
   shape". If the product is software, the object is the interface.
2. **Name the light.** One key light, one rim, one ambient. Say the colour of each.
3. **Name the move.** Pointer parallax only? Scroll assembly? A turn? One verb.
4. **Build the geometry.** WebGL (three.js or raw) with real meshes or SDFs; or a canvas 2D
   scene with real perspective and shading. A stock particle field is not geometry.
5. **Give it a floor.** Contact shadow, horizon, or a ground plane. Objects that float in
   nothing read as a tech demo.
6. **2D fallback + reduced motion + off-screen pause.** Non-negotiable.
7. **Judge it as a poster.** Screenshot the fold. If the object is small, centred and
   safe, scale it until it crops. If it fills everything, give the type its own air.

Slop in 3D almost always comes from one of three things: no object, no light, or no floor.
Fix those three and the word "3D" starts producing award-level work.

---

## The flat playbook (the one people think is easy)

"No 3D, just type" is not the absence of a concept. It fails in the other direction: a tidy
column of text with nothing to do and nowhere to go.

1. **Name the structure the visitor works.** An elimination finder, a shelf with reasons, a
   ledger line, a spine, a scale. That structure is the depth: the page changes as they use it.
2. **Make the type the picture.** One word or headline at poster scale (25vw is fine) with a
   clear crop; a headline set at ≥ 100px passes R5 without a single image.
3. **Stay flat on purpose.** Flat fills, hairlines, one signal colour, a deliberate misregister.
   No shadows, no tilt, no glass, no fake 3D. Flat is a discipline, not a missing texture.
4. **Keep a doorway.** A real action in the first screen (the finder, the order, the booking) and
   a real link at every station. Rows the visitor removes lose their link and say why they left.
5. **Stay honest without scripts.** The finder form hides when scripts are off, and every
   book or item stays on the page with its order link.

---

## Direction mode rules

1. **One direction word wins.** "Luxury 3D animated editorial" is three sites. Ask which one
   matters, or choose and say so in one line.
2. **The rule goes in `BRIEF.md`** under `## Direction`, with the slop list.
3. **The deck still varies.** Direction limits the pools; the combo must stay new.
4. **Check the result against the slop list by name.** "No glowing sphere, no purple" is a
   test you can pass or fail, not a mood.
