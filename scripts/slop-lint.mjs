#!/usr/bin/env node
// slop-lint — the small-model failure detector.
//
//   node scripts/slop-lint.mjs <page.html> [--json]
//
// Reads the page, its linked stylesheet and its script, and checks the failures that
// cheap models make every time. Exit code 1 on any FAIL. This is not the gate: it is
// the fast list you run while building. The gate (scripts/tasty.mjs check) is deeper
// and needs a browser.

import fs from 'node:fs';
import path from 'node:path';

const file = process.argv[2];
if (!file) {
  console.error('usage: node scripts/slop-lint.mjs <page.html> [--json]');
  process.exit(2);
}
const asJson = process.argv.includes('--json');
const dir = path.dirname(path.resolve(file));
const html = fs.readFileSync(file, 'utf8');

const linked = (re, ext) => [...html.matchAll(re)]
  .map((m) => path.join(dir, m[1]))
  .filter((p) => p.endsWith(ext) && fs.existsSync(p));

const cssFiles = linked(/<link[^>]+href="([^"]+\.css)"[^>]*>/gi, '.css');
const jsFiles = linked(/<script[^>]+src="([^"]+)"[^>]*>/gi, '.js');
const css = cssFiles.map((p) => fs.readFileSync(p, 'utf8')).join('\n');
const js = jsFiles.map((p) => fs.readFileSync(p, 'utf8')).join('\n');
const all = `${html}\n${css}\n${js}`;

const stripped = html.replace(/<!--[\s\S]*?-->/g, ' ');
const visibleText = stripped
  .replace(/<script[\s\S]*?<\/script>/gi, ' ')
  .replace(/<style[\s\S]*?<\/style>/gi, ' ')
  .replace(/<[^>]+>/g, ' ')
  .replace(/\s+/g, ' ')
  .trim();

const results = [];
const add = (id, level, title, detail) => results.push({ id, level, title, detail });

// --- copy
const BANNED = ['seamless', 'elevate', 'unlock', 'unleash', 'empower', 'cutting-edge',
  'cutting edge', 'state-of-the-art', 'revolutionary', 'game-changing', 'world-class',
  'next-level', 'in today\u2019s', "in today's", 'passionate', 'leverage', 'synergy',
  'holistic', 'bespoke solutions', 'we believe', 'journey', 'delve', 'tapestry',
  'testament', 'nestled', 'bustling', 'furthermore', 'moreover'];
const copyLower = visibleText.toLowerCase();
const bannedHits = BANNED.filter((w) => copyLower.includes(w));
add('S01', bannedHits.length ? 'FAIL' : 'PASS', 'generated copy',
  bannedHits.length ? `banned words: ${bannedHits.join(', ')}` : 'no banned words');

const PLACEHOLDERS = ['lorem', 'ipsum', 'your company', 'your brand',
  'insert ', 'todo', 'tbd', 'dolor sit', 'company name', 'coming soon', 'lorem ipsum'];
const phHits = PLACEHOLDERS.filter((w) => all.toLowerCase().includes(w));
add('S02', phHits.length ? 'FAIL' : 'PASS', 'placeholder text',
  phHits.length ? `found: ${phHits.join(', ')}` : 'no placeholder text');

const words = visibleText.split(/\s+/).filter(Boolean).length;
add('S03', words >= 100 ? 'PASS' : 'FAIL', 'enough words',
  `${words} visible words (need 100+)`);

const fakeStats = [...visibleText.matchAll(/\b(\d{2,3})%\b|\b(\d+)x\b/gi)].map((m) => m[0]);
add('S04', fakeStats.length > 3 ? 'WARN' : 'PASS', 'invented numbers',
  fakeStats.length > 3 ? `check these are true: ${fakeStats.slice(0, 6).join(', ')}` : 'few or no bold claims');

// --- structure
const h1 = [...html.matchAll(/<h1\b/gi)].length;
add('S05', h1 === 1 ? 'PASS' : 'FAIL', 'one h1', `${h1} found`);

const lang = /<html[^>]+lang=["'][a-z-]+["']/i.test(html);
add('S06', lang ? 'PASS' : 'FAIL', 'html lang', lang ? 'set' : 'missing');

const title = stripped.match(/<title>([^<]*)<\/title>/i)?.[1]?.trim() || '';
add('S07', title.length >= 3 ? 'PASS' : 'FAIL', 'title', title || 'missing');

const desc = stripped.match(/<meta[^>]+name=["']description["'][^>]+content=["']([^"']+)/i)?.[1] || '';
add('S08', desc.length >= 20 ? 'PASS' : 'WARN', 'meta description',
  desc ? `${desc.length} chars` : 'missing');

const imgs = [...html.matchAll(/<img\b[^>]*>/gi)].map((m) => m[0]);
const noAlt = imgs.filter((t) => !/\balt=/.test(t));
add('S09', noAlt.length ? 'FAIL' : 'PASS', 'image alt',
  noAlt.length ? `${noAlt.length} of ${imgs.length} images have no alt` : `${imgs.length} images, all with alt`);

const sections = [...html.matchAll(/<section\b/gi)].length;
add('S10', sections >= 4 ? 'PASS' : 'FAIL', 'sections', `${sections} sections (need 4+)`);

const mains = [...html.matchAll(/<main\b/gi)].length;
add('S11', mains === 1 ? 'PASS' : 'WARN', 'main landmark', `${mains} found`);

// --- type
const sizes = [...all.matchAll(/font-size:\s*(?:clamp\(\s*)?([\d.]+)(px|rem)/gi)]
  .map((m) => (m[2] === 'rem' ? Number(m[1]) * 16 : Number(m[1])))
  .concat([...all.matchAll(/clamp\(\s*[\d.]+rem\s*,\s*[\d.]+vw\s*,\s*([\d.]+)rem/gi)].map((m) => Number(m[1]) * 16));
const maxSize = sizes.length ? Math.max(...sizes) : 0;
add('S12', maxSize >= 56 ? 'PASS' : 'FAIL', 'display size',
  `largest type ${Math.round(maxSize)}px (need 56+)`);

const GENERIC = ['system-ui', 'sans-serif', 'serif', 'monospace', 'ui-sans-serif',
  'ui-monospace', 'ui-serif', '-apple-system', 'blinkmacsystemfont', 'segoe ui',
  'helvetica', 'arial', 'inherit', 'initial', 'var('];
const stacks = [...all.matchAll(/font-family:\s*([^;}]+)/gi)].map((m) => m[1]);
const named = stacks.some((s) => s.split(',').map((x) => x.trim().replace(/["']/g, '').toLowerCase())
  .some((f) => f && !GENERIC.includes(f)));
const customVar = /--display:\s*["']?[A-Z]/.test(all) || /--mono:\s*["']?[A-Z]/.test(all);
add('S13', named || customVar ? 'PASS' : 'FAIL', 'named font family',
  named || customVar ? 'a real family is named' : 'system fonts only');

// --- colour
const purple = all.match(/(purple|violet|indigo|#(?:8b5cf6|a855f7|7c3aed|6366f1|6d28d9|9333ea)\b)/gi);
add('S14', purple ? 'FAIL' : 'PASS', 'template purple',
  purple ? `found ${[...new Set(purple.map((p) => p.toLowerCase()))].join(', ')}` : 'no default purple');

const gradients = [...all.matchAll(/linear-gradient\([^)]*\)/gi)].length;
add('S15', gradients > 2 ? 'WARN' : 'PASS', 'gradients', `${gradients} linear-gradients`);

// --- motion and states
const reduce = /prefers-reduced-motion/i.test(css);
add('S16', reduce ? 'PASS' : 'FAIL', 'reduced motion', reduce ? 'handled' : 'no prefers-reduced-motion block');

const focus = /:focus-visible/i.test(css);
add('S17', focus ? 'PASS' : 'FAIL', 'focus visible', focus ? 'styled' : 'no :focus-visible rule');

const hovers = [...css.matchAll(/:hover/gi)].length;
add('S18', hovers >= 3 ? 'PASS' : 'WARN', 'hover states', `${hovers} :hover rules (need 3+)`);

const important = [...css.matchAll(/!important/gi)].length;
add('S19', important > 3 ? 'WARN' : 'PASS', 'important', `${important} uses`);

// --- dependencies
const cdn = [...html.matchAll(/<(?:script|link)[^>]+(?:src|href)=["']https?:\/\/[^"']+/gi)].map((m) => m[0]);
add('S20', cdn.length ? 'FAIL' : 'PASS', 'external dependencies',
  cdn.length ? `${cdn.length} remote file(s): ${cdn.slice(0, 3).join(' ')}` : 'none');

const frameworks = ['tailwindcss', 'bootstrap', 'bulma', 'uikit', 'jquery'].filter((f) => all.toLowerCase().includes(f));
add('S21', frameworks.length ? 'FAIL' : 'PASS', 'utility frameworks',
  frameworks.length ? `found: ${frameworks.join(', ')}` : 'none');

// --- the template shape
const cardClass = [...html.matchAll(/class=["'][^"']*\bcard\b[^"']*["']/gi)].length;
add('S22', cardClass >= 3 ? 'WARN' : 'PASS', 'card grid',
  cardClass >= 3 ? `${cardClass} elements classed "card"` : 'no card row');

const emptyLinks = [...html.matchAll(/href=["'](?:#|javascript:void\(?0?\)?)["']/gi)].length;
add('S23', emptyLinks ? 'WARN' : 'PASS', 'dead links', `${emptyLinks} href="#" links`);

const height = /min-height:\s*(?:100svh|100vh|100dvh)/i.test(css);
add('S24', height ? 'PASS' : 'WARN', 'full first screen', height ? 'set' : 'no 100svh section');

// --- colour contrast, from the tokens
const token = (name) => (css.match(new RegExp(`--${name}\\s*:\\s*(#[0-9a-fA-F]{3,8})`)) || [])[1];
const rgb = (h) => {
  if (!h) return null;
  let s = h.replace('#', '');
  if (s.length === 3) s = s.split('').map((c) => c + c).join('');
  if (s.length !== 6) return null;
  return [0, 2, 4].map((i) => parseInt(s.slice(i, i + 2), 16));
};
const relLum = ([r, g, b]) => {
  const f = (v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; };
  return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b);
};
const ground = rgb(token('ground'));
const ink = rgb(token('ink'));
let ratio = 0;
if (ground && ink) {
  const [a, b] = [relLum(ground), relLum(ink)].sort((x, y) => y - x);
  ratio = (a + 0.05) / (b + 0.05);
}
add('S25', !ground || !ink ? 'WARN' : ratio >= 4.5 ? 'PASS' : 'FAIL', 'body contrast',
  ground && ink ? `${ratio.toFixed(2)}:1 ink on ground (need 4.5:1)` : 'no --ground / --ink tokens to read');

// --- report
const fails = results.filter((r) => r.level === 'FAIL');
const warns = results.filter((r) => r.level === 'WARN');
const passes = results.filter((r) => r.level === 'PASS');

if (asJson) {
  console.log(JSON.stringify({ file, fails: fails.length, warns: warns.length, passes: passes.length, results }, null, 2));
} else {
  console.log(`slop-lint ${path.relative(process.cwd(), path.resolve(file))}\n`);
  for (const r of results) {
    const mark = r.level === 'FAIL' ? 'FAIL' : r.level === 'WARN' ? 'WARN' : 'PASS';
    if (r.level === 'PASS') continue;
    console.log(`${mark}  ${r.id}  ${r.title}: ${r.detail}`);
  }
  console.log(`\n${passes.length} pass, ${warns.length} warn, ${fails.length} fail`);
  if (!fails.length) console.log('No blocking problems. Run the gate for the deeper list.');
}
process.exit(fails.length ? 1 : 0);
