#!/usr/bin/env node
// awwwards.mjs — read the Awwwards Sites of the Day archive.
//   list [--pages N] [--from N] [--out references/awwwards.json]   harvest the archive
//   show <slug>                                                    one entry
//
// The archive is the target list for parity mode: every entry has the winning page's
// own URL, so the loop can capture it, score a build against it, and say the number.
// The list is data about the award, not a licence to republish the site.
// MIT.

import fs from 'node:fs';
import path from 'node:path';

const BASE = 'https://www.awwwards.com/websites/sites_of_the_day/';
const UA = 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/122 Safari/537.36';

const argv = process.argv.slice(2);
const cmd = argv[0];
function opt(k, dflt) {
  const i = argv.indexOf('--' + k);
  if (i === -1) return dflt;
  const v = argv[i + 1];
  return v === undefined || v.startsWith('--') ? true : v;
}
const sleep = ms => new Promise(r => setTimeout(r, ms));

function decode(s) {
  return s.replace(/&quot;/g, '"').replace(/&#039;|&apos;/g, "'").replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&nbsp;/g, ' ');
}

// One <li> per card. The model attribute is JSON; the outbound link is the winning site.
export function parsePage(html) {
  const out = [];
  const items = html.split('<li class="col-3 js-collectable"').slice(1);
  for (const raw of items) {
    const li = raw.slice(0, 24000);
    const modelRaw = (li.match(/data-collectable-model-value="([\s\S]*?)">/) || [])[1];
    if (!modelRaw) continue;
    let m;
    try { m = JSON.parse(decode(modelRaw)); } catch { continue; }
    const live = (li.match(/href="(https?:\/\/(?!www\.awwwards\.com)[^"]+)"/) || [])[1] || null;
    out.push({
      slug: m.slug,
      title: m.title,
      site: live,
      date: m.createdAt ? new Date(m.createdAt * 1000).toISOString().slice(0, 10) : null,
      tags: m.tags || [],
      thumb: m.images && m.images.thumbnail ? 'https://assets.awwwards.com/awards/media/cache/thumb_880_660/' + m.images.thumbnail : null
    });
  }
  return out;
}

async function getPage(n) {
  const url = n === 1 ? BASE : `${BASE}?page=${n}`;
  const res = await fetch(url, { headers: { 'User-Agent': UA, 'Accept-Language': 'en-GB,en;q=0.9' } });
  if (!res.ok) throw new Error(`page ${n}: HTTP ${res.status}`);
  return res.text();
}

async function cmdList() {
  const out = opt('out', 'references/awwwards.json');
  const pages = Math.min(Number(opt('pages', 5)), 400);
  const from = Math.max(1, Number(opt('from', 1)));
  const all = [];
  for (let n = from; n < from + pages; n++) {
    let html;
    try { html = await getPage(n); } catch (e) { console.error('  ' + e.message); break; }
    const items = parsePage(html);
    if (!items.length) { console.log(`  page ${n}: no cards — archive ends here`); break; }
    all.push(...items);
    console.log(`  page ${n}: ${items.length} winners${items[0].date ? ' · newest ' + items[0].date : ''}`);
    await sleep(700);
  }
  let prev = { winners: [] };
  if (fs.existsSync(out)) { try { prev = JSON.parse(fs.readFileSync(out, 'utf8')); } catch {} }
  const seen = new Map((prev.winners || []).map(w => [w.slug, w]));
  for (const w of all) if (w.slug && !seen.has(w.slug)) seen.set(w.slug, w);
  const winners = [...seen.values()].sort((a, b) => String(b.date).localeCompare(String(a.date)));
  fs.mkdirSync(path.dirname(out), { recursive: true });
  fs.writeFileSync(out, JSON.stringify({ source: BASE, updated: new Date().toISOString(), count: winners.length, winners }, null, 2) + '\n');
  // readable index
  const lines = ['# Awwwards Sites of the Day — the target list', '',
    `Read ${winners.length} winners from ${BASE}. Newest first.`, '',
    '| date | site | live page | tags |', '|---|---|---|---|'];
  for (const w of winners) {
    lines.push(`| ${w.date || '—'} | ${w.title} | ${w.site ? `<${w.site}>` : '—'} | ${(w.tags || []).slice(0, 5).join(', ')} |`);
  }
  fs.writeFileSync(path.join(path.dirname(out), 'awwwards.md'), lines.join('\n') + '\n');
  const withSite = winners.filter(w => w.site).length;
  console.log(`\n${winners.length} winners in ${out} (${withSite} with a live URL)`);
  if (winners.length) console.log(`  newest ${winners[0].date} ${winners[0].title} — ${winners[0].site || '?'}`);
}

function cmdShow() {
  const slug = argv[1];
  const f = opt('out', 'references/awwwards.json');
  const db = JSON.parse(fs.readFileSync(f, 'utf8'));
  const w = (db.winners || []).find(x => x.slug === slug);
  if (!w) { console.error(`no winner "${slug}" in ${f}`); process.exit(1); }
  console.log(JSON.stringify(w, null, 2));
}

if (!cmd || cmd === '--help' || !['list', 'show'].includes(cmd)) {
  console.log('tasty awwwards — the award archive as a target list\n');
  console.log('  awwwards.mjs list [--pages N] [--from N] [--out references/awwwards.json]');
  console.log('  awwwards.mjs show <slug>');
  process.exit(cmd && cmd !== '--help' ? 1 : 0);
}
(await (cmd === 'list' ? cmdList : cmdShow)());
