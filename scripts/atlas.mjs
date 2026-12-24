#!/usr/bin/env node
// atlas — turn the winner corpus into numbers the guide can quote.
//
//   node scripts/atlas.mjs                 # write data/atlas.json and print a report
//   node scripts/atlas.mjs --json          # print the atlas only
//
// Every number in references/atlas/*.md comes from this file's output.

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const DATA = path.join(ROOT, 'data');

const readJsonl = (name) => fs.readFileSync(path.join(DATA, name), 'utf8')
  .split('\n').filter(Boolean).map((l) => JSON.parse(l));

const winners = readJsonl('winners.jsonl');
const deep = readJsonl('deep.jsonl');
const census = JSON.parse(fs.readFileSync(path.join(DATA, 'raw/font_census.json'), 'utf8'));
const probe = JSON.parse(fs.readFileSync(path.join(DATA, 'raw/probe_summary.json'), 'utf8'));

const r2 = (n) => Math.round(n * 100) / 100;
const mean = (a) => (a.length ? a.reduce((x, y) => x + y, 0) / a.length : 0);
const median = (a) => {
  if (!a.length) return 0;
  const s = [...a].sort((x, y) => x - y);
  const m = s.length >> 1;
  return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2;
};
const pct = (n, d) => (d ? r2((100 * n) / d) : 0);
const top = (map, n = 20) => [...map.entries()].sort((a, b) => b[1] - a[1]).slice(0, n);
const count = (arr) => {
  const m = new Map();
  for (const v of arr) m.set(v, (m.get(v) || 0) + 1);
  return m;
};

const scored = winners.filter((w) => typeof w.score === 'number');
const allScores = scored.map((w) => w.score);
const overall = { n: winners.length, scored: scored.length, mean: r2(mean(allScores)), median: r2(median(allScores)) };

// --- score shape
const sortedAsc = [...allScores].sort((a, b) => a - b);
const quant = (p) => r2(sortedAsc[Math.min(sortedAsc.length - 1, Math.floor(p * sortedAsc.length))]);
const deciles = {};
for (let i = 1; i < 10; i++) deciles[`p${i * 10}`] = quant(i / 10);
const topDecile = sortedAsc.slice(Math.floor(sortedAsc.length * 0.9));
const bottomHalf = sortedAsc.slice(0, Math.floor(sortedAsc.length * 0.5));

// --- per year
const byYear = new Map();
for (const w of winners) {
  const y = w.date ? w.date.slice(0, 4) : 'unknown';
  if (!byYear.has(y)) byYear.set(y, []);
  byYear.get(y).push(w);
}
const years = [...byYear.keys()].sort().map((y) => {
  const g = byYear.get(y);
  const s = g.filter((w) => typeof w.score === 'number').map((w) => w.score);
  return { year: y, sites: g.length, mean: r2(mean(s)) };
});

// --- awards
const awardCount = count(winners.flatMap((w) => (w.awards.length ? w.awards : ['site-of-the-day'])));
const awardScores = new Map();
for (const w of winners) {
  for (const a of (w.awards.length ? w.awards : ['site-of-the-day'])) {
    if (!awardScores.has(a)) awardScores.set(a, []);
    if (typeof w.score === 'number') awardScores.get(a).push(w.score);
  }
}
const awards = top(awardCount, 20).map(([k, n]) => ({ award: k, n, mean: r2(mean(awardScores.get(k) || [])) }));

// --- sub-scores: where the top decile pulls away
const subKeys = ['design', 'usability', 'creativity', 'content'];
const subAll = {};
const subTop = {};
for (const k of subKeys) {
  subAll[k] = r2(mean(scored.map((w) => w.sub[k]).filter((v) => typeof v === 'number')));
  subTop[k] = r2(mean(scored.filter((w) => topDecile.includes(w.score)).map((w) => w.sub[k]).filter((v) => typeof v === 'number')));
}
const subGap = {};
for (const k of subKeys) subGap[k] = r2(subTop[k] - subAll[k]);

// --- categories
const catScores = new Map();
for (const w of winners) for (const c of w.cats) {
  if (!catScores.has(c)) catScores.set(c, []);
  if (typeof w.score === 'number') catScores.get(c).push(w.score);
}
const categories = top(count(winners.flatMap((w) => w.cats)), 30).map(([k, n]) => ({
  cat: k, n, share: pct(n, winners.length), mean: r2(mean(catScores.get(k) || [])),
}));

// --- tags: which tags carry a higher score
const tagScores = new Map();
for (const w of winners) for (const t of w.tags) {
  if (!tagScores.has(t)) tagScores.set(t, []);
  if (typeof w.score === 'number') tagScores.get(t).push(w.score);
}
const tagRows = [...tagScores.entries()].filter(([, v]) => v.length >= 40).map(([k, v]) => ({
  tag: k, n: v.length, mean: r2(mean(v)), delta: r2(mean(v) - overall.mean),
}));
const tagsLift = tagRows.sort((a, b) => b.delta - a.delta);
const tagsCommon = [...tagRows].sort((a, b) => b.n - a.n);

// --- technology share, overall and by era
const techCount = count(winners.flatMap((w) => w.tech));
const techs = top(techCount, 40).map(([k, n]) => ({ tech: k, n, share: pct(n, winners.length) }));
const eraTech = ['2015-2019', '2020-2022', '2023-2024', '2025-2026'].map((era) => {
  const [a, b] = era.split('-').map(Number);
  const g = winners.filter((w) => w.date && Number(w.date.slice(0, 4)) >= a && Number(w.date.slice(0, 4)) <= b);
  const flagged = g.filter((w) => w.tech.length);
  const row = { era, sites: g.length, tech_flagged: flagged.length };
  for (const t of ['webgl', 'three-js', 'gsap', 'webflow', 'react', 'next-js']) {
    row[t] = pct(flagged.filter((w) => w.tech.includes(t)).length, flagged.length);
  }
  const withGl = g.filter((w) => w.tech.includes('webgl') && typeof w.score === 'number').map((w) => w.score);
  const noGl = g.filter((w) => !w.tech.includes('webgl') && typeof w.score === 'number').map((w) => w.score);
  row.score_webgl = r2(mean(withGl));
  row.score_no_webgl = r2(mean(noGl));
  return row;
});

// --- colour maths
const hexToRgb = (h) => {
  let s = String(h).trim().replace('#', '');
  if (s.length === 3) s = s.split('').map((c) => c + c).join('');
  if (!/^[0-9a-f]{6}$/i.test(s)) return null;
  return [parseInt(s.slice(0, 2), 16), parseInt(s.slice(2, 4), 16), parseInt(s.slice(4, 6), 16)];
};
const lum = (r, g, b) => {
  const f = (v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; };
  return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b);
};
const sat = (r, g, b) => {
  const mx = Math.max(r, g, b); const mn = Math.min(r, g, b);
  return mx === 0 ? 0 : (mx - mn) / mx;
};
const hue = (r, g, b) => {
  const mx = Math.max(r, g, b); const mn = Math.min(r, g, b); const d = mx - mn;
  if (!d) return -1;
  let h;
  if (mx === r) h = ((g - b) / d) % 6; else if (mx === g) h = (b - r) / d + 2; else h = (r - g) / d + 4;
  return (h * 60 + 360) % 360;
};
const paletteKeys = count(winners.map((w) => (w.colors || []).map((c) => String(c).toLowerCase()).join('|')).filter(Boolean));
const placeholderKeys = new Set([...paletteKeys.entries()].filter(([, n]) => n >= 50).map(([k]) => k));
const paletteSizes = count(winners.map((w) => (w.colors || []).length));
const grounds = { light: 0, dark: 0, unknown: 0 };
const hueBuckets = { neutral: 0, warm: 0, green: 0, cyan: 0, blue: 0, violet: 0, magenta: 0, red: 0 };
const accentSats = [];
const groundHex = new Map();
let paletteN = 0;
for (const w of winners) {
  const key = (w.colors || []).map((c) => String(c).toLowerCase()).join('|');
  if (placeholderKeys.has(key)) { grounds.unknown++; continue; }
  const cs = (w.colors || []).map(hexToRgb).filter(Boolean);
  if (!cs.length) { grounds.unknown++; continue; }
  paletteN++;
  const [r, g, b] = cs[0];
  if (lum(r, g, b) > 0.5) grounds.light++; else grounds.dark++;
  groundHex.set(w.colors[0].toLowerCase(), (groundHex.get(w.colors[0].toLowerCase()) || 0) + 1);
  for (const c of cs.slice(1)) {
    const s = sat(...c);
    if (s < 0.12) continue;
    accentSats.push(s);
    const h = hue(...c);
    if (h < 0) continue;
    if (h < 20 || h >= 330) hueBuckets.red++;
    else if (h < 75) hueBuckets.warm++;
    else if (h < 165) hueBuckets.green++;
    else if (h < 200) hueBuckets.cyan++;
    else if (h < 260) hueBuckets.blue++;
    else if (h < 300) hueBuckets.violet++;
    else hueBuckets.magenta++;
  }
}
const groundScore = new Map();
for (const w of winners) {
  const key = (w.colors || []).map((c) => String(c).toLowerCase()).join('|');
  if (placeholderKeys.has(key) || typeof w.score !== 'number') continue;
  const first = hexToRgb(w.colors[0]);
  if (!first) continue;
  const band = lum(...first) > 0.5 ? 'light' : 'dark';
  if (!groundScore.has(band)) groundScore.set(band, []);
  groundScore.get(band).push(w.score);
}
const colour = {
  with_palette: paletteN,
  placeholder_palettes: [...placeholderKeys].slice(0, 6),
  ground_score: Object.fromEntries([...groundScore].map(([k, v]) => [k, { n: v.length, mean: r2(mean(v)) }])),
  share_with_palette: pct(paletteN, winners.length),
  palette_sizes: top(paletteSizes, 8).map(([k, n]) => ({ size: k, n })),
  ground: { light: grounds.light, dark: grounds.dark, light_share: pct(grounds.light, paletteN) },
  common_grounds: top(groundHex, 12).map(([hex, n]) => ({ hex, n, share: pct(n, paletteN) })),
  accent_saturation_mean: r2(mean(accentSats)),
  accent_saturation_median: r2(median(accentSats)),
  hue_buckets: hueBuckets,
};

// --- type: the deep sample and the census
const families = (census.families_by_site_count || []).slice(0, 30).map(([f, n]) => ({ family: f, sites: n, share: pct(n, census.sites_with_families) }));
const google = (census.google_fonts_by_site_count || []).slice(0, 20).map(([f, n]) => ({ family: f, sites: n }));
const type = {
  sites_in_census: census.sites_with_families,
  families_per_site: census.families_per_site_distribution || null,
  top_families: families,
  top_google_families: google,
  share_google: pct(census.sites_using_google_fonts || 0, census.sites_with_families),
  share_adobe: pct(census.sites_using_adobe_fonts || 0, census.sites_with_families),
  font_hosts: (census.font_hosts || []).slice(0, 10),
};

// --- the deep sample: palettes, elements, copy
const deepPalette = count(deep.map((d) => (d.palette || []).length));
const elementTags = count(deep.flatMap((d) => d.elements.flatMap((e) => e.tags)));
const elementWords = count(deep.flatMap((d) => (d.elements || []).map((e) => e.title))
  .filter(Boolean).flatMap((t) => t.toLowerCase().replace(/[^a-z0-9\s-]/g, ' ').split(/\s+/))
  .filter((w) => w.length > 3));
const stop = new Set(['with', 'that', 'this', 'from', 'your', 'into', 'over', 'each', 'then', 'than', 'their', 'through', 'page', 'using']);
const descWords = deep.map((d) => (d.description || '').split(/\s+/).filter(Boolean).length).filter((n) => n > 0);
const deepScores = deep.map((d) => d.scores && d.scores.total).filter((v) => typeof v === 'number');
const deepRun = {
  sites: deep.length,
  award_mix: top(count(deep.map((d) => (d.award || '').split(' - ')[0])), 6).map(([k, n]) => ({ award: k, n })),
  palette_sizes: top(deepPalette, 8).map(([k, n]) => ({ size: k, n })),
  element_tags: top(elementTags, 25).map(([k, n]) => ({ tag: k, n })),
  element_words: top([...elementWords.entries()].filter(([w]) => !stop.has(w)), 30).map(([k, n]) => ({ word: k, n })),
  desc_words_median: median(descWords),
  desc_words_mean: r2(mean(descWords)),
  scored: deepScores.length,
  score_mean: r2(mean(deepScores)),
};

// --- the probe: what live winners actually load
const craft = {
  probed: probe.sites,
  libraries: (probe.libraries_by_sites || []).slice(0, 20).map(([k, n]) => ({ lib: k, sites: n, share: pct(n, probe.sites) })),
  canvas: (probe.canvas_contexts_by_sites || []).map(([k, n]) => ({ ctx: k, sites: n, share: pct(n, probe.sites) })),
  loads_3d: probe.sites_loading_3d_assets,
  share_3d: pct(probe.sites_loading_3d_assets || 0, probe.sites),
  css_features: (probe.css_features_by_sites || []).slice(0, 20).map(([k, n]) => ({ feature: k, sites: n, share: pct(n, probe.sites) })),
};

// --- best work by score, and what it looks like
const best = [...scored].sort((a, b) => b.score - a.score).slice(0, 40).map((w) => ({
  slug: w.slug, title: w.title, score: w.score, date: w.date, url: w.url,
  tech: w.tech, tags: w.tags.slice(0, 6), colors: w.colors, awards: w.awards,
}));

const atlas = {
  generated: new Date().toISOString(),
  corpus: {
    sites_of_the_day: winners.length,
    deep_sample: deep.length,
    first_date: winners.at(-1)?.date,
    last_date: winners[0]?.date,
    overall,
  },
  score_shape: { deciles, top_decile_mean: r2(mean(topDecile)), bottom_half_mean: r2(mean(bottomHalf)) },
  years,
  awards,
  sub_scores: { mean: subAll, top_decile: subTop, gap: subGap },
  categories,
  tags: { lift: tagsLift.slice(0, 20), drag: tagsLift.slice(-12).reverse(), common: tagsCommon.slice(0, 25) },
  techs,
  era_tech: eraTech,
  colour,
  type,
  deep: deepRun,
  craft,
  best,
};

// compact on disk: same numbers, a quarter of the bytes
fs.writeFileSync(path.join(DATA, 'atlas.json'), JSON.stringify(atlas) + '\n');

if (process.argv.includes('--json')) {
  console.log(JSON.stringify(atlas, null, 2));
} else {
  const fmt = (rows, cols) => rows.map((r) => cols.map((c) => String(r[c]).padEnd(12)).join(' ')).join('\n');
  console.log(`corpus  ${winners.length} SOTD, ${deep.length} deep, ${atlas.corpus.first_date}..${atlas.corpus.last_date}, mean score ${overall.mean}`);
  console.log(`shape   p10 ${deciles.p10} p50 ${deciles.p50} p90 ${deciles.p90}; top decile ${atlas.score_shape.top_decile_mean} bottom half ${atlas.score_shape.bottom_half_mean}`);
  console.log('sub     ' + JSON.stringify(subAll) + ' top ' + JSON.stringify(subTop) + ' gap ' + JSON.stringify(subGap));
  console.log('\nyears\n' + fmt(years.slice(-14), ['year', 'sites', 'mean']));
  console.log('\nawards\n' + fmt(awards, ['award', 'n', 'mean']));
  console.log('\ncats (top 12)\n' + fmt(categories.slice(0, 12), ['cat', 'n', 'share', 'mean']));
  console.log('\ntag lift\n' + fmt(tagsLift.slice(0, 12), ['tag', 'n', 'mean', 'delta']));
  console.log('\ntag drag\n' + fmt(tagsLift.slice(-12).reverse(), ['tag', 'n', 'mean', 'delta']));
  console.log('\ntechs\n' + fmt(techs.slice(0, 16), ['tech', 'n', 'share']));
  console.log('\nera tech\n' + fmt(eraTech, ['era', 'sites', 'webgl', 'gsap', 'webflow', 'react', 'next-js', 'score_webgl', 'score_no_webgl']));
  console.log('\ncolour  ' + JSON.stringify({ ...colour, common_grounds: colour.common_grounds.slice(0, 6) }));
  console.log('\ntype  ' + JSON.stringify({ sites: type.sites_in_census, share_google: type.share_google, top: type.top_families.slice(0, 12) }));
  console.log('\ndeep  ' + JSON.stringify(deepRun.element_tags.slice(0, 12)));
  console.log('\ncraft ' + JSON.stringify(craft.libraries.slice(0, 8)));
}
