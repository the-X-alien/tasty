# Tasty

A design skill for AI agents. It makes new websites look like a studio with a point of view, not like generated slop.

Most design skills stop bad work. Tasty also starts good work, and stops the safe middle.

AI sites go wrong in three ways:

1. **Slop.** Purple gradient, eyebrow label, three feature cards, made-up stats, centred generic hero.
2. **Bland.** Every rule is followed and nothing is remembered.
3. **Samey.** Passes every rule and looks like the last site you shipped.

Tasty deals a **creative world** (12 worlds, 12 constraints, 14 signatures), holds a brief, makes the hero a poster, then gates the page with anti-slop and boldness checks. A variety log stops two builds in a row from looking the same.

## Install as a skill

Copy this folder into your agent's skills directory:

```bash
git clone https://github.com/the-X-alien/tasty.git ~/.claude/skills/tasty
# or: ~/.agents/skills/tasty
cd ~/.claude/skills/tasty && npm install
```

`npm install` is only needed for the rendered check (it installs puppeteer). The static rules work without it.

## Use

```bash
node scripts/tasty.mjs deal  --subject "a pizzeria in Providence" --log tasty-log.json
node scripts/tasty.mjs check index.html --render --log tasty-log.json
node scripts/tasty.mjs shot  index.html --out shots
node scripts/tasty.mjs log   --log tasty-log.json --entry '{...}'
node scripts/tasty.mjs worlds
```

- `deal` picks three worlds from different families and clears the families of the last two builds.
- `check` runs the gate. `--render` adds the measured rules and writes screenshots.
- `shot` writes `-fold`, `-desktop`, `-mobile-fold` and `-mobile` pictures at 1440 and 390 wide.

Then read [SKILL.md](SKILL.md) for the full flow: mine the subject, deal a world, lock `BRIEF.md`, build the signature first, hero as a poster, build the page, pass the gate.

## What the gate checks

Static rules: colour and font tokens only, no `transition: all`, transform and opacity only, `overflow-x: clip`, focus rings, reduced-motion fallback, no purple gradient, no emoji icons, capped container, the `<!-- tasty: … -->` stamp, the `data-tasty="signature"` marker, word count, no lone italic word, no tracked uppercase labels, colour-token count.

Measured rules: display type ≥ 3× body, no horizontal overflow at 1440 and 390, headline and action in the fold, signature in the fold, one big visual, shadow count, page title, fonts loaded, headline painted, contrast ≥ 4.5:1, and variety against the log.

Sample run on one of the demo builds: `0 FAIL · 0 WARN · 27 PASS`.

## Files

- `SKILL.md` — the skill: flow, floor, bold floor, gate reference, notes from testing, troubleshooting.
- `scripts/tasty.mjs` — deal, check, shot, log, worlds. Node 18+, ESM.
- `references/craft.md` — type, colour, composition, motion, copy, imagery per world.
- `references/worlds.md` — the catalog, generated from the script.

## Credit

The anti-slop rules are adapted from [Hallmark](https://github.com/Nutlope/hallmark) (MIT) and [Impeccable](https://github.com/pbakaus/impeccable) (MIT). The ambition comes from studio sites, including the US National Design Studio ([ndstudio.gov](https://ndstudio.gov), the team behind America.gov): monumental type, monochrome discipline, hairlines, giant sourced facts, full-bleed photography, empty space. Tasty adds the world deal, the boldness floor, the signature rule and the variety log.

MIT.
