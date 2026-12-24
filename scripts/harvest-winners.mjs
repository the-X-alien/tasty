#!/usr/bin/env node
// harvest-winners — build the winner corpus the skill learns from.
//
//   node scripts/harvest-winners.mjs            # fetch (cached in data/raw) and write data/*.jsonl
//   node scripts/harvest-winners.mjs --offline  # rebuild from data/raw only
//
// Sources, all public:
//   1. awwwards-sotd-index (ESirop) — every Awwwards Site of the Day, 2009 to now,
//      with date, jury score, its four sub-scores, award flags, categories, tags,
//      technologies, country and colours.
//   2. awwwards-web-design (owenisas) — a deep sample: live URL, palette, font
//      families per site, submitted element shots, credits.
//   3. the font census and the asset probe from the same project.
//
// The corpus is study data. Rebuild it, do not republish it.

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const RAW = path.join(ROOT, 'data/raw');
const DATA = path.join(ROOT, 'data');
const UA = 'tasty-skill/9.0 (+study corpus; contact: repo owner)';

const SOURCES = {
  'sotd.js': 'https://raw.githubusercontent.com/ESirop/awwwards-sotd-index/HEAD/data/sotd.js',
  'deep.jsonl': 'https://raw.githubusercontent.com/owenisas/awwwards-web-design/HEAD/skills/awwwards-web-design/data/corpus.jsonl',
  'font_census.json': 'https://raw.githubusercontent.com/owenisas/awwwards-web-design/HEAD/skills/awwwards-web-design/data/font_census.json',
  'probe_summary.json': 'https://raw.githubusercontent.com/owenisas/awwwards-web-design/HEAD/skills/awwwards-web-design/data/probe_summary.json',
  'deep_stats.json': 'https://raw.githubusercontent.com/owenisas/awwwards-web-design/HEAD/skills/awwwards-web-design/data/stats.json',
};

const offline = process.argv.includes('--offline');
fs.mkdirSync(RAW, { recursive: true });
fs.mkdirSync(DATA, { recursive: true });

async function get(name, url) {
  const dest = path.join(RAW, name);
  if (offline || (fs.existsSync(dest) && fs.statSync(dest).size > 1024)) {
    return fs.readFileSync(dest, 'utf8');
  }
  const res = await fetch(url, { headers: { 'user-agent': UA } });
  if (!res.ok) throw new Error(`${name}: HTTP ${res.status}`);
  const text = await res.text();
  if (text.length < 1024) throw new Error(`${name}: too small (${text.length})`);
  fs.writeFileSync(dest, text);
  return text;
}

const splitFlags = (flags) => {
  const out = { country: null, awards: [], cats: [], tags: [], tech: [], colors: [] };
  for (const f of flags || []) {
    const i = f.indexOf(':');
    if (i < 0) continue;
    const k = f.slice(0, i);
    const v = f.slice(i + 1);
    if (k === 'country') out.country = v;
    else if (k === 'award') out.awards.push(v);
    else if (k === 'cat') out.cats.push(v);
    else if (k === 'tag') out.tags.push(v);
    else if (k === 'tech') out.tech.push(v);
    else if (k === 'color') out.colors.push(v);
  }
  return out;
};

const SUB = ['design', 'usability', 'creativity', 'content'];

function normalizeSotd(text) {
  let body = text.slice(text.indexOf('{'));
  body = body.replace(/[;\s]+$/, '');
  const data = JSON.parse(body);
  const rows = data.sites.map((s) => {
    const f = splitFlags(s.f);
    const sub = {};
    (s.sub || []).forEach((v, i) => { if (SUB[i] != null) sub[SUB[i]] = v; });
    return {
      slug: s.s,
      title: s.t,
      url: s.u,
      author: s.a || null,
      date: s.d,
      year: s.d ? Number(s.d.slice(0, 4)) : null,
      score: typeof s.sc === 'number' ? s.sc : null,
      sub,
      colors: (s.c && s.c.length ? s.c : f.colors),
      desc: s.desc || null,
      country: f.country,
      awards: f.awards,
      cats: f.cats,
      tags: f.tags,
      tech: f.tech,
    };
  });
  rows.sort((a, b) => (a.date < b.date ? 1 : -1));
  return { updated: data.updated, rows };
}

function normalizeDeep(text) {
  const rows = [];
  for (const line of text.split('\n')) {
    const t = line.trim();
    if (!t) continue;
    let r;
    try { r = JSON.parse(t); } catch { continue; }
    rows.push({
      slug: r.slug,
      title: r.title,
      live_url: r.live_url,
      award: r.award_heading,
      badges: r.badges || [],
      description: r.description,
      credits: r.credits || [],
      palette: r.palette || [],
      fonts: r.fonts || [],
      tags: r.tags || [],
      scores: r.scores || null,
      elements: (r.elements || []).map((e) => ({ title: e.title || '', tags: e.tags || [] })),
      thumbnail: r.thumbnail || null,
    });
  }
  return rows;
}

const write = (name, rows) => {
  const p = path.join(DATA, name);
  fs.writeFileSync(p, rows.map((r) => JSON.stringify(r)).join('\n') + '\n');
  return { file: name, rows: rows.length, bytes: fs.statSync(p).size };
};

const sotdText = await get('sotd.js', SOURCES['sotd.js']);
const { updated, rows } = normalizeSotd(sotdText);
const deepText = await get('deep.jsonl', SOURCES['deep.jsonl']);
const deep = normalizeDeep(deepText);
await get('font_census.json', SOURCES['font_census.json']);
await get('probe_summary.json', SOURCES['probe_summary.json']);
await get('deep_stats.json', SOURCES['deep_stats.json']);

const meta = {
  updated,
  built: new Date().toISOString(),
  sites_of_the_day: rows.length,
  first: rows.length ? rows[rows.length - 1].date : null,
  last: rows.length ? rows[0].date : null,
  deep_sample: deep.length,
  sources: Object.entries(SOURCES).map(([name, url]) => ({ name, url })),
};
fs.writeFileSync(path.join(DATA, 'corpus-meta.json'), JSON.stringify(meta, null, 2) + '\n');

console.log(JSON.stringify({ meta, winners: write('winners.jsonl', rows), deep: write('deep.jsonl', deep) }, null, 2));
