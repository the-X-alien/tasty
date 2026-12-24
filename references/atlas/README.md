# The atlas

The atlas is what the skill knows about award-winning websites, in numbers.

It comes from a corpus of **6,295 Awwwards Sites of the Day** (June 2009 to October
2026) plus a **deep sample of 732** entries with live URLs, palettes, per-site font
families and the element shots the studios submitted.

```
node scripts/harvest-winners.mjs   # fetch sources into data/raw, write data/winners.jsonl
node scripts/atlas.mjs             # write data/atlas.json and print the report
```

The full corpus is **not committed** because of size (about 5 MB of JSONL). One
command rebuilds it from the public sources listed in `scripts/harvest-winners.mjs`.
`data/atlas.json` holds the numbers below and is committed, so a run with no network
still has the facts.

## Read this first

The numbers kill three popular beliefs. Do not build on the beliefs.

| Belief | What the corpus says |
| --- | --- |
| "Copy what the winners look like." | The winners share a *vocabulary* of parts (hero, menu, gallery, footer, hover, transition), not a look. 2,601 of 6,295 tag black, 2,564 tag white, and still 2,418 sit in one category. |
| "Chase the jury score." | The score band is narrow: p10 7.07, p50 7.39, p90 7.72. A whole point separates the median from a Site of the Year. Score cannot tell you what to fix. |
| "You need 3D." | 17.5% of all entries tag WebGL; in 2025-26 it is 32% of the sites that list any technology. Half of the probed winners load a 3D asset, and the other half win without one. |

## What the numbers are good for

1. **The parts list.** Which blocks real winners ship, in order of frequency.
2. **The material rules.** Type, colour, motion: what the field actually uses.
3. **The bar.** What the low end of the field looks like, so the gate can refuse it.
4. **The budget.** What a winner loads, so the build can stay inside it.

## Files

| File | What it answers |
| --- | --- |
| `00-corpus.md` | What was collected, how, and how much to trust it |
| `01-awards.md` | The ladder, the judges, and what the score really measures |
| `02-type.md` | Font census, pairings, the scale |
| `03-colour.md` | Ground, accent, palette size, the maths |
| `04-layout.md` | The band stack, grids, the first screen |
| `05-motion.md` | Who animates what, with which library, at what speed |
| `06-blocks.md` | The 24 blocks winners ship, with a spec for each |
| `07-copy.md` | What winners write, in how many words |
| `08-build.md` | Stack, weight budget, what to skip |
| `09-craft.md` | The usability floor, measured |

## The rule

Quote a number only from `data/atlas.json`. If a claim has no number, it is an
opinion and must be marked as one.
