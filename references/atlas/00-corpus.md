# 00 — The corpus

## What was collected

| Source | What it gives | Size |
| --- | --- | --- |
| `awwwards-sotd-index` (ESirop, GitHub) | Every Awwwards Site of the Day: date, jury total, the four sub-scores, award flags, category, tags, technologies, country, palette, one-line description | 6,295 entries, 2009-06-01 to 2026-10-28 |
| `awwwards-web-design` (owenisas, GitHub) | Deep sample: live URL, palette, per-site font families, the element shots studios submit, credits | 732 entries |
| Font census (same project) | Font families parsed from the live CSS of 525 winners | 525 sites |
| Asset probe (same project) | What 51 winners actually load: libraries, canvas contexts, 3D assets, modern CSS features | 51 sites |

Both are third-party scrapes of Awwwards. Awwwards owns the data and the shots.
The corpus is **study material**: rebuild it, read it, never republish a winner's
assets or copy.

## How to rebuild

```
node scripts/harvest-winners.mjs           # network, caches in data/raw/
node scripts/harvest-winners.mjs --offline # rebuild data/*.jsonl from data/raw/
node scripts/atlas.mjs                     # data/atlas.json + report
```

`data/winners.jsonl` — one winner per line:

```json
{"slug":"g-colombel-portfolio-2026","title":"G. Colombel — Portfolio 2026",
 "url":"https://guillaumecolombel.fr/","author":"Guillaume Colombel",
 "date":"2026-10-28","year":2026,"score":7.5,
 "sub":{"design":7.56,"usability":7.27,"creativity":7.81,"content":7.35},
 "colors":["#a74024","#000"],"desc":"Portfolio of Guillaume Colombel, ...",
 "country":"France","awards":["developer-award"],
 "cats":["promotional","web-interactive"],
 "tags":["animation","portfolio","gallery","sound-audio","3d","about-page"],
 "tech":["webgl","three-js","javascript"]}
```

`data/deep.jsonl` adds `fonts`, `palette`, `elements[{title,tags}]`, `credits`.

## How much to trust it

- **Award flags are partial.** Sites of the Day were indexed going back to 2009, but
  the Site of the Month and Site of the Year flags only cover later years: 175 and 53
  rows. Read the ladder, not the totals.
- **Technology flags are self-reported.** A studio checks boxes when it submits. The
  number of entries that list any technology drops to 90 in 2023-24, which is a
  reporting gap, not a change in the field. Every technology share in this atlas is
  computed over rows that list a technology, and the coverage is printed with it.
- **Palettes are half real.** 3,161 of 6,295 rows carry a palette that is not a
  default placeholder. The rest repeat `#000`, `#fff` or a stock three-colour set.
  Colour percentages count only the real half.
- **The font census read the live CSS** of one past day. A site that changed since
  will not match.
- **The deep sample is biased to recent years** and to studios that fill in the
  submission form properly.

## What the corpus cannot tell you

- Whether a page is good. It records what a jury scored and what a studio submitted.
- What a page does when you scroll it. That needs `scripts/parity.mjs capture`.
- Anything about a page that has since gone offline.

For a single page, measure it: `node scripts/parity.mjs capture <url> --id <slug>`
writes the numbers for that one page, and the parity score compares a rebuild to it.
The atlas tells you what the field does. The capture tells you what this page does.
