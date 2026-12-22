#!/usr/bin/env node
// tasty.mjs — the working parts of the Tasty design skill.
//   deal   deal three creative worlds (family + constraint + signature) that clear the log
//   check  static + rendered gate: anti-slop floor, boldness floor, variety against the log
//   copy   lint the prose for AI-written phrases
//   shot   screenshot a page at desktop and mobile sizes
//   log    append a build to the log so the next build differs
//   worlds print the world catalog as markdown
// MIT. Built on ideas from Impeccable (pbakaus/impeccable, Apache-2.0) and Hallmark (Nutlope/hallmark, MIT),
// with the accessibility checklist of Vercel's web-design-guidelines, the copy lint and reference
// board of Taste Skill, the industry anti-pattern catalog of UI UX Pro Max, and craft rules from
// Anthropic's frontend-design skill, Refactoring UI and Practical Typography.
// Gate tiers: FAIL = Floor (never ships). WARN = Reflex (waive in writing, in BRIEF.md). NOTE = Finish (advisory).

import fs from 'node:fs';
import path from 'node:path';
import { serveDir, launchBrowser, scrollThrough } from './lib.mjs';
import { capture, match } from './ref.mjs';
import {
  ARCHETYPES, TYPE_PAIRS, COLOUR_LOGICS, MOTIONS, MATERIALS, GRIDS,
  CONSTRAINTS, SIGNATURES, DIRECTIONS, STUDIOS, BRIEF_TRAITS, BRIEF_RULES, CARD_CLASHES, STRUCTURES
} from './deck.mjs';
import { expandHex, luminance, contrast, parseStamp, stripHtml, collectCss, staticChecks, renderedChecks, stamp } from './gate.mjs';

// ─────────────────────────────────────────────────────────────── data

export const WORLDS = [
  {
    id: 'monument', name: 'National Design Studio', family: 'monumental',
    look: 'The US National Design Studio look (ndstudio.gov, the team behind America.gov): one flat paper-grey (#f2f2f2) or black ground, near-black ink, 1px hairlines, no cards, no shadows. Colour comes only from grainy full-bleed photographs. Whole empty columns and huge air between blocks.',
    type: 'One neo-grotesk used at every size (PP Neue Montreal; open substitutes Instrument Sans or Inter). Display 700 at 96-170px, tight tracking -0.02em, line-height 0.98-1.08, caps or tight sentence case. Body 18px, nav 16px, source labels 14px. Extreme scale jumps: 16px UI next to 130px+ statements.',
    palette: 'paper #f2f2f2, ink #010101, hairline #d9d9d9, caption grey #6b6b6b, white type on dark photos. No accent colour; pictures are the only colour.',
    composition: 'Label column left, content right; leave whole columns empty. A giant factual statement with a superscript source (1). Work as a three-up photo grid with small captions; news as hairline-separated rows; the text CTA is a bare label with a trailing arrow. Footer leads with a giant stacked-bar lettermark and a "Designed in D.C." style imprint.',
    motion: 'Almost none. One quiet rise on the hero lines; underline on links; arrow nudges 2px on hover. No parallax.',
    risk: 'Copy is the design. A weak or invented fact makes it look like a template. Every big claim needs a real source.'
  },
  {
    id: 'riso', name: 'Risograph Sheet', family: 'print',
    look: 'Two spot inks printed slightly off-register. Paper grain, halftone dots, visible misprint edges. Flat fills only.',
    type: 'Heavy condensed or slab display, alphabet-block big, with a small honest text face. Misregistered second colour behind display words.',
    palette: 'paper + two spot inks only (e.g. fluorescent pink + federal blue). No third colour, no gradients.',
    composition: 'Poster logic: one loud block per screen, lots of margin, text set like a gig poster with real details.',
    motion: 'Tiny step-and-hold flips, like flipping a print. No easing chrome.',
    risk: 'Can look costume-y if the copy is not real and specific.'
  },
  {
    id: 'folio', name: 'Folio', family: 'editorial',
    look: 'Magazine pages on warm paper. High-contrast serif display against a quiet sans or mono for captions. Folio numbers, rules, drop caps.',
    type: 'Display serif 72-160px, italic for one whole phrase (never one word). Body serif 18-20px. Captions in small caps or mono, 13px.',
    palette: 'paper, ink, one rule grey, one editorial red or mustard used like a proof mark.',
    composition: 'Asymmetric columns, one oversized image that bleeds off one edge, pull quotes with real words, marginal notes.',
    motion: 'Slow reveal, like pages settling. No parallax.',
    risk: 'Slips into generic "editorial AI" if the serif is a cliché or the layout stays symmetric.'
  },
  {
    id: 'datasheet', name: 'Datasheet', family: 'technical',
    look: 'Cream or white ground, black rules, registration marks, numbered rows, monospaced figures. Reads like a spec sheet or a parts catalogue.',
    type: 'Mono for labels and numbers (12-13px, uppercase only in table heads), one grotesk for headlines 56-140px. Tables that actually align.',
    palette: 'ground, ink, one safety colour (signal orange or hi-vis yellow) on 2% of pixels.',
    composition: 'Full-width tables, hairline grids, big index numbers, one exploded diagram drawn in SVG.',
    motion: 'Counter ticking, row highlight. Precise, fast, no bounce.',
    risk: 'Can feel cold. One human picture or one warm line of copy fixes it.'
  },
  {
    id: 'nightreel', name: 'Night Reel', family: 'cinematic',
    look: 'Near-black ground, one film-still photograph with grain and glow, type floating in the dark. Light is the subject.',
    type: 'Wide or elegant display face in mixed case at 64-150px, generous letter-spacing on small caps labels only if the theme is film credits. Body light weight, 17px, 55ch.',
    palette: 'black, bone white, one glow colour pulled from the photograph (amber, sodium orange, teal).',
    composition: 'Full-bleed still with type over the dark third. Long quiet gaps between sections. Credits roll in the footer.',
    motion: 'Slow scale drift on the image, type fading up. Respect reduced motion.',
    risk: 'Dark hero + centered text + two buttons is the default AI dark SaaS look. Must be composed like a film frame.'
  },
  {
    id: 'folk', name: 'Folk Hand', family: 'handmade',
    look: 'Warm uncoated paper, ink that looks drawn, hand-made SVG marks, wobbly rules, real handwriting energy without being childish.',
    type: 'One characterful serif or brush-influenced display at 64-120px, one humanist sans body. Slight rotations (0.5-2 deg) on marks only.',
    palette: 'paper, ink-brown or ink-black, two earthy accents (tomato red, olive).',
    composition: 'Single column, centered or left, with hand-drawn arrows and circled words as wayfinding. One big drawn illustration as the hero.',
    motion: 'SVG line draws itself once. Cursor-follow on a small drawn mark.',
    risk: 'Can tip into craft-fair kitsch. Keep the typography grown-up.'
  },
  {
    id: 'bigpop', name: 'Loud Pop', family: 'pop',
    look: 'Flat saturated colour blocks that meet edge to edge, chunky type, one playful shape language. No gradients, no soft shadows.',
    type: 'Fat rounded or extended display at 80-160px, tight leading, mixed case for friendliness. Body in a clean geometric sans, 17px.',
    palette: 'one loud ground (tomato, cobalt, butter) + ink + one contrast pop. Max three colours, flat.',
    composition: 'Stacked colour fields, big shapes that crop off-screen, stickers and badges rotated a few degrees, one huge wordmark.',
    motion: 'Springy press states, one marquee, one bouncing shape. Nothing decorative spins.',
    risk: 'Noise without hierarchy. One idea per screen, never two loud things fighting.'
  },
  {
    id: 'cuttape', name: 'Cut & Tape', family: 'collage',
    look: 'Xeroxed photos cut out with white edges, tape strips, torn paper, typewriter labels, xerox grain and multiply blends. Deliberately imperfect grid.',
    type: 'Typewriter or grotesk caps for labels, one fat cut-out display face at 90-160px, rotated a few degrees. Underlines from a marker.',
    palette: 'newsprint grey-white, photocopy black, one highlighter colour.',
    composition: 'Overlapping scraps, each section a different found-composition, photos with halftone. Numbering like a zine.',
    motion: 'A scrap slides in on scroll; tape wobbles on hover.',
    risk: 'Can get messy. Keep one strong reading order; text never sits on busy grain.'
  },
  {
    id: 'rational', name: 'Rational Grid', family: 'swiss',
    look: 'White or pale ground, strict columns, one huge neo-grotesque word, small precise sans body. Rules, indices, dates, a single diagonal or arrow.',
    type: 'Neo-grotesk display 88-180px, tracking -0.02em to -0.04em, sentence case or caps. Body 16px. Labels 13px, lowercase.',
    palette: 'white, ink, one primary signal (red or cobalt) used as rules and one word of the headline.',
    composition: '12-column grid visible only through alignment. One giant type gesture per screen; one image column bleeding off the right edge.',
    motion: 'Wipe reveals tied to scroll position. No easing flourishes.',
    risk: 'Plain if there is no giant gesture. The big word does the work.'
  },
  {
    id: 'atelier', name: 'Atelier', family: 'luxury',
    look: 'Bone or ink ground, vast empty space, thin high-contrast serif at huge sizes, tiny wide-tracked caps used sparingly, one material photograph.',
    type: 'Thin display serif 96-190px, line-height 0.95, sentence case. Body 15-16px light, 48ch. Captions 11px caps, tracking 0.2em (one role only).',
    palette: 'bone, ink, one metal or earth tone. Photography carries the richness.',
    composition: 'Extreme whitespace, one object per screen, text low and off to one side. The image is treated like a product still.',
    motion: 'Very slow fades and 1.03 scale on images. Nothing moves fast.',
    risk: 'Can look like an empty template. The single photograph and the words must carry real weight.'
  },
  {
    id: 'chrome', name: 'Chrome Foyer', family: 'retro',
    look: 'Y2K / 80s terminal foyer: dark or metallic ground, chrome or gradient-free metallic type, grid lines as architecture, bitmap details, blinking cursor used once.',
    type: 'Wide extended display 72-150px with metallic treatment (repeating-linear-gradient inside text is allowed as texture, not as colour slop), mono for UI text 14px.',
    palette: 'dark ground, silver-white, one electric accent (acid lime or hot magenta) on small areas.',
    composition: 'Grid-lined stage, perspective floor or horizon line, type in the centre of a drawn room. A status bar as nav.',
    motion: 'Marquee ticker, cursor blink, one scan sweep. Timed, not springy.',
    risk: 'Gimmick without substance. Needs real content and one clear action.'
  },
  {
    id: 'colossal', name: 'Colossal Type', family: 'type-as-image',
    look: 'Type is the image. A word or numeral fills the viewport, cropped by the edges. No photographs except tiny ones used like stamps.',
    type: 'One variable or ultra-bold display face pushed to 18-40vw, tracking -0.05em, line-height 0.78. Everything else small and precise (14-16px).',
    palette: 'ground + ink + one signal. The giant letterforms are the visual.',
    composition: 'Giant words stacked or interlocked, scroll shifts the word, small text tucked into negative space.',
    motion: 'Word slides/replaces on scroll; letters compress on hover.',
    risk: 'Legibility collapses on phones. Test at 390px; reflow to stacked words, never shrink to fit.'
  }
];

// ─────────────────────────────────────────────────────────────── helpers

const argv = process.argv.slice(2);
const cmd = argv[0];

function opt(key) {
  const i = argv.indexOf('--' + key);
  if (i === -1) return undefined;
  const v = argv[i + 1];
  return v === undefined || v.startsWith('--') ? true : v;
}
function pos() {
  const out = [];
  for (let i = 1; i < argv.length; i++) {
    if (argv[i].startsWith('--')) { i++; continue; }
    out.push(argv[i]);
  }
  return out;
}
function shuffle(a) {
  const r = [...a];
  for (let i = r.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [r[i], r[j]] = [r[j], r[i]];
  }
  return r;
}
function readLog(p) {
  try { return JSON.parse(fs.readFileSync(p, 'utf8')); } catch { return { builds: [] }; }
}
function writeLog(p, log) {
  fs.mkdirSync(path.dirname(path.resolve(p)), { recursive: true });
  fs.writeFileSync(p, JSON.stringify(log, null, 2) + '\n');
}

// ─────────────────────────────────────────────────────────────── deal

// A seeded shuffle, so a card can be reproduced exactly from its seed.
function hashSeed(str) {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); }
  return h >>> 0;
}
function rng(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6D2B79F5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const pickOne = (arr, rnd) => arr[Math.floor(rnd() * arr.length)];
function briefTraits(text) {
  const t = String(text || '');
  const out = [];
  for (const tr of BRIEF_TRAITS) {
    const byWord = tr.match.test(t);
    const byId = new RegExp('\\b' + tr.id + '\\b').test(t);
    if (byWord || byId) out.push(tr.id);
  }
  return out;
}
function cardFit(card, traits) {
  for (const rule of BRIEF_RULES) {
    if (!traits.includes(rule.trait)) continue;
    const ax = card[rule.axis];
    if (ax && rule.ids.includes(ax.id)) return { rule: rule.trait, axis: rule.axis, value: ax.id, reason: rule.reason };
  }
  return null;
}
function cardClash(card) {
  for (const rule of CARD_CLASHES) {
    const av = card[rule.a[0]], bv = card[rule.b[0]];
    if (av && bv && av.id === rule.a[1] && bv.id === rule.b[1]) {
      return { rule: 'deck', axis: rule.b[0], value: bv.id + ' vs ' + av.id, reason: rule.reason };
    }
  }
  return null;
}

function comboOf(card) {
  const key = [card.world.id, card.archetype.id, card.type.id, card.colour.id, card.motion.id, card.material.id, card.grid.id, card.signature.id, card.constraint.id, card.structure ? card.structure.id : '-'].join('|');
  let h = 2166136261;
  for (let i = 0; i < key.length; i++) { h ^= key.charCodeAt(i); h = Math.imul(h, 16777619); }
  return (h >>> 0).toString(36).slice(0, 8);
}

function drawCard(rnd, pools) {
  const take = (list, pool, used) => {
    const allowed = pool ? list.filter(x => pool.includes(x.id) || pool.includes(x.name)) : list;
    const fresh = allowed.filter(x => !used.has(x.id));
    const chosen = pickOne(fresh.length ? fresh : allowed, rnd);
    used.add(chosen.id);
    return chosen;
  };
  const used = pools.used || new Set();
  const card = {
    world: take(WORLDS, pools.worlds, used),
    archetype: take(ARCHETYPES, pools.archetypes, used),
    type: take(TYPE_PAIRS, pools.type, used),
    colour: take(COLOUR_LOGICS, pools.colour, used),
    motion: take(MOTIONS, pools.motions, used),
    material: take(MATERIALS, pools.materials, used),
    grid: take(GRIDS, pools.grids, used),
    signature: take(SIGNATURES, pools.signatures, used),
    constraint: take(CONSTRAINTS, pools.constraints, used),
    structure: take(STRUCTURES, pools.structures, used)
  };
  pools.used = used;
  card.combo = comboOf(card);
  return card;
}

function printCard(card, n) {
  console.log(`CARD ${n} — ${card.world.name}  ·  combo ${card.combo}`);
  console.log(`  ARCHETYPE   [${card.archetype.id}] ${card.archetype.text}`);
  console.log(`  WORLD       [${card.world.id}] ${card.world.look}`);
  console.log(`  TYPE        [${card.type.id}] ${card.type.display} + ${card.type.body}${card.type.mono ? ' + ' + card.type.mono : ''}`);
  console.log(`              ${card.type.note}`);
  console.log(`  COLOUR      [${card.colour.id}] ${card.colour.rule}  (${card.colour.ground} ground, ${card.colour.ink} ink, ${card.colour.accent} signal)`);
  console.log(`  MOTION      [${card.motion.id}] ${card.motion.text}`);
  console.log(`              avoid: ${card.motion.slop}`);
  console.log(`  MATERIAL    [${card.material.id}] ${card.material.text}`);
  console.log(`  GRID        [${card.grid.id}] ${card.grid.text}`);
  console.log(`  SIGNATURE   [${card.signature.id}] ${card.signature.text}`);
  console.log(`  CONSTRAINT  [${card.constraint.id}] ${card.constraint.text}`);
  console.log(`  STRUCTURE   [${card.structure.id}] ${card.structure.text}`);
  console.log(`              build: ${card.structure.build}`);
  console.log(`              not: ${card.structure.bad}`);
  console.log(`  CONTROL     [${card.structure.manip}] ${card.structure.control}`);
  console.log(`              bar: ${card.structure.evidence.site} — ${card.structure.evidence.award}, ${card.structure.evidence.studio} (${card.structure.evidence.url})`);
  console.log(`  STAMP       <!-- tasty: world=${card.world.id} family=${card.world.family} archetype=${card.archetype.id} type=${card.type.id} colour=${card.colour.id} motion=${card.motion.id} signature=${card.signature.id} constraint=${card.constraint.id} structure=${card.structure.id} combo=${card.combo} display="${card.type.display}" ground="${card.colour.ground}" ink="${card.colour.ink}" -->`);
  console.log('');
}

function cmdDeal() {
  const logPath = (opt('log') && opt('log') !== true) ? opt('log') : 'tasty-log.json';
  const log = readLog(logPath);
  const builds = log.builds || [];
  const recentFamilies = new Set(builds.slice(-2).map(b => b.family));
  const recentType = new Set(builds.slice(-3).map(b => b.typeId || b.display).filter(Boolean));
  const recentSigs = new Set(builds.slice(-4).map(b => b.signatureId).filter(Boolean));
  const recentCombos = new Set(builds.map(b => b.combo).filter(Boolean));
  const recentWorlds = new Set(builds.slice(-2).map(b => b.world));

  const studioId = (opt('studio') && opt('studio') !== true) ? opt('studio') : null;
  const inspo = (opt('inspo') && opt('inspo') !== true) ? opt('inspo') : null;
  const directionText = (opt('direction') && opt('direction') !== true) ? opt('direction') : null;
  const seedArg = (opt('seed') && opt('seed') !== true) ? String(opt('seed')) : null;
  const seed = seedArg || (new Date().getTime().toString(36) + Math.random().toString(36).slice(2));
  const rnd = rng(hashSeed(seed));

  const subjectText = (opt('subject') && opt('subject') !== true) ? opt('subject') : '';
  const briefText = (opt('brief') && opt('brief') !== true) ? opt('brief') : '';
  const traits = briefTraits(subjectText + ' ' + briefText);
  console.log(`TASTY 5.0 DEAL — three complete cards. seed ${seed}${seedArg ? ' (reproduce with --seed ' + seedArg + ')' : ''}\n`);
  if (traits.length) {
    console.log(`BRIEF — read as: ${traits.join(', ')}${briefText ? '' : '  (from the subject; add --brief "<traits>" when the brief says more)'}`);
    console.log('  The deck now refuses a card that fights these traits, and prints why.\n');
  } else {
    console.log('BRIEF — no traits read. Pass --brief "long read, quiet" (or a trait id) so the deck can refuse cards that fight it.\n');
  }

  // direction mode: words decide part of the deck, and print the guardrail
  let dir = null;
  if (directionText) {
    dir = DIRECTIONS.find(d => d.match.test(directionText));
    console.log(`DIRECTION — "${directionText}"${dir ? ' → ' + dir.id : ' (no exact match: use the closest, and write the thesis yourself)'}`);
    if (dir) {
      console.log(`  Rule   ${dir.rule}`);
      console.log(`  Slop   ${dir.slop}`);
      console.log('  A direction is a constraint, not a style. The rule above is what makes it good.\n');
    }
  }

  if (studioId) {
    const studio = STUDIOS.find(s => s.id === studioId || s.name.toLowerCase() === studioId.toLowerCase());
    if (!studio) {
      console.error(`no studio "${studioId}". Known: ${STUDIOS.map(s => s.id).join(', ')}`);
      process.exit(1);
    }
    const card = {
      world: WORLDS.find(w => w.id === studio.world) || WORLDS[0],
      archetype: ARCHETYPES.find(a => a.id === studio.archetype) || ARCHETYPES[0],
      type: TYPE_PAIRS.find(t => t.id === studio.type) || TYPE_PAIRS[0],
      colour: COLOUR_LOGICS.find(c => c.id === studio.colour) || COLOUR_LOGICS[0],
      motion: MOTIONS.find(m => m.id === studio.motion) || MOTIONS[0],
      material: MATERIALS.find(m => m.id === studio.material) || MATERIALS[0],
      grid: GRIDS.find(g => g.id === studio.grid) || GRIDS[0],
      signature: SIGNATURES.find(s => s.id === studio.signature) || SIGNATURES[0],
      constraint: pickOne(CONSTRAINTS, rnd),
      structure: pickOne(STRUCTURES, rnd)
    };
    card.combo = comboOf(card);
    console.log(`STUDIO MODE — ${studio.name} (${studio.url})\n`);
    console.log(`  Look      ${studio.look}`);
    console.log(`  Palette   ${studio.palette}`);
    console.log(`  Type      ${studio.typeNote}`);
    console.log(`  Motion    ${studio.motionNote}`);
    console.log(`  Copy      ${studio.copyNote}`);
    console.log(`  Study     ${studio.refs}`);
    console.log('  Working from a studio is not a licence to copy their site. Take the system, change the subject and the material. Say in BRIEF.md what you refused.\n');
    printCard(card, 1);
    console.log('Next: write BRIEF.md, build the signature first, then check --render. Log the combo.');
    return;
  }

  if (inspo) {
    console.log(`INSPO MODE — ${inspo}`);
    console.log('  1. node scripts/tasty.mjs study "' + inspo + '"   (spec + screenshots, offline afterwards)');
    console.log('  2. read references/specs/' + inspo.replace(/^https?:\/\//, '').replace(/[^a-z0-9]+/gi, '-').replace(/^-|-$/g, '').toLowerCase() + '/spec.json and write CLONE.md');
    console.log('  3. build, then node scripts/tasty.mjs match references/specs/.../spec.json index.html');
    console.log('  4. iterate until score ≥ 92, then the gate.\n');
  }

  // pools
  const pools = { used: new Set() };
  if (recentFamilies.size) pools.worlds = WORLDS.filter(w => !recentFamilies.has(w.family)).map(w => w.id);
  if (recentSigs.size) pools.signatures = SIGNATURES.filter(s => !recentSigs.has(s.id)).map(s => s.id);
  if (dir) {
    pools.archetypes = dir.axes.archetypes;
    pools.motions = dir.axes.motions;
    pools.signatures = dir.axes.signatures;
    pools.worlds = dir.axes.worlds;
  }

  const cards = [];
  const rejected = [];
  let guard = 0;
  while (cards.length < 3 && guard++ < 400) {
    const card = drawCard(rnd, pools);
    const clash = cards.some(c => {
      const same = ['world', 'archetype', 'type', 'colour', 'motion', 'signature'].filter(k => c[k].id === card[k].id).length;
      return same > 3;
    });
    if (clash && guard < 120) continue;
    if (recentCombos.has(card.combo) && guard < 150) continue;
    const fit = cardFit(card, traits) || cardClash(card);
    if (fit) { if (rejected.length < 12) rejected.push({ card, fit }); continue; }
    cards.push(card);
  }

  cards.forEach((c, i) => printCard(c, i + 1));
  if (rejected.length) {
    console.log(`REJECTED BY THE DECK — ${rejected.length} card(s) fought the brief and were not shown:`);
    for (const r of rejected) console.log(`  combo ${r.card.combo} · ${r.fit.axis} ${r.fit.value} (${r.fit.rule === 'deck' ? 'self-clash' : 'trait ' + r.fit.rule}) — ${r.fit.reason}`);
    console.log('  These refusals are part of the draw: they are why the three cards above are the ones on the table.\n');
  }
  console.log('Pick by fit with the subject\'s real material, not by taste. Two cards can both be valid; the material decides.');
  console.log('Write the pick, the two rejected cards and one refusal line in BRIEF.md. Log the combo so the next deal avoids it.');
  if (recentFamilies.size) console.log(`Cleared against recent families: ${[...recentFamilies].join(', ')}`);
}

// ─────────────────────────────────────────────────────────────── study / match / direction

async function cmdStudy() {
  const args = pos();
  const savedDir = path.join('references', 'specs');
  if (opt('list') || (!args.length && fs.existsSync(savedDir))) {
    const dirs = fs.existsSync(savedDir) ? fs.readdirSync(savedDir).filter(d => fs.existsSync(path.join(savedDir, d, 'spec.json'))) : [];
    console.log(`saved specs (${dirs.length}):`);
    for (const d of dirs) {
      try {
        const sp = JSON.parse(fs.readFileSync(path.join(savedDir, d, 'spec.json'), 'utf8'));
        console.log(`  ${d.padEnd(32)} ${sp.url}  ·  ${sp.maxSize}/${sp.bodySize}px  ·  ${sp.palette.slice(0, 3).map(p => p.hex).join(' ')}`);
      } catch { console.log(`  ${d}`); }
    }
    console.log('\nPoint the agent at a saved spec instead of the live site: study --id <slug>');
    return;
  }
  const id = (opt('id') && opt('id') !== true) ? opt('id') : null;
  if (id) {
    const sp = path.join(savedDir, id, 'spec.json');
    if (!fs.existsSync(sp)) { console.error(`no saved spec "${id}" — run study <url> first, or study --list`); process.exit(1); }
    const spec = JSON.parse(fs.readFileSync(sp, 'utf8'));
    console.log(JSON.stringify(spec, null, 2));
    return;
  }
  const url = args[0];
  if (!url) { console.error('usage: tasty.mjs study <url> | study --list | study --id <slug>'); process.exit(1); }
  try { await import('puppeteer'); }
  catch { console.error('puppeteer not installed — run npm i in the skill folder'); process.exit(1); }
  const r = await capture(url);
  console.log(r.report);
}

async function cmdMatch() {
  const args = pos();
  const specArg = (opt('ref') && opt('ref') !== true) ? opt('ref') : args[0];
  const pageArg = (opt('ref') && opt('ref') !== true) ? args[0] : args[1];
  if (!specArg || !pageArg) {
    console.error('usage: tasty.mjs match <spec.json> <page.html> [--shots shots]');
    process.exit(1);
  }
  let specPath = specArg;
  if (!fs.existsSync(specPath)) {
    const guess = path.join('references', 'specs', specArg, 'spec.json');
    if (fs.existsSync(guess)) specPath = guess;
    else { console.error(`no spec at ${specArg}`); process.exit(1); }
  }
  try { await import('puppeteer'); }
  catch { console.error('puppeteer not installed — run npm i in the skill folder'); process.exit(1); }
  const out = await match(specPath, pageArg, { shots: (opt('shots') && opt('shots') !== true) ? opt('shots') : 'shots' });
  console.log(`\nTASTY MATCH — ${out.page} vs ${out.reference}\n`);
  console.log(`  score ${out.score}/100   pixels ${out.axes.pixels} · palette ${out.axes.palette} · type ${out.axes.type} · layout ${out.axes.layout}`);
  console.log(`  palette   ref ${out.detail.refPalette.join(' ')}\n            ours ${out.detail.buildPalette.join(' ')}`);
  console.log(`  type      ref ${out.detail.refMax}px / ratio ${out.detail.refRatio}×   ours ${out.detail.buildMax}px / ${out.detail.buildRatio}×`);
  console.log(`  layout    sections ${out.detail.refSections} → ${out.detail.buildSections} · webgl ${out.detail.refWebgl} → ${out.detail.buildWebgl}`);
  console.log(`  height    ${out.detail.refHeight}px → ${out.detail.buildHeight}px`);
  console.log(`  images    ${out.shots.diff} (reference | ours | difference)`);
  console.log(`  ${out.score >= 92 ? '✔ 1:1 territory. Check the diff by eye, then log.' : out.score >= 75 ? '▲ close. Fix the lowest axis and run again.' : '✘ not yet. Work the lowest axis first — usually palette or type ratio.'}`);
  process.exit(out.score >= 75 ? 0 : 1);
}

function cmdDirection() {
  const words = pos().join(' ') || (opt('text') && opt('text') !== true ? opt('text') : '');
  if (!words) { console.error('usage: tasty.mjs direction "3d animated fashion site"'); process.exit(1); }
  console.log(`\nTASTY DIRECTION — "${words}"\n`);
  let hits = DIRECTIONS.filter(d => d.match.test(words));
  if (hits.some(d => d.id === 'flat')) hits = hits.filter(d => d.id !== 'threed');
  if (!hits.length) {
    console.log('  No known direction word. That is fine — write the thesis yourself:');
    console.log('  "This site is <one noun> that <one verb>." If the sentence would fit any brand, it is not a thesis yet.');
    return;
  }
  for (const d of hits) {
    console.log(`  [${d.id}]`);
    console.log(`  Rule   ${d.rule}`);
    console.log(`  Slop   ${d.slop}`);
    console.log(`  Deck   archetype ${d.axes.archetypes.join(' / ')} · motion ${d.axes.motions.join(' / ')} · signature ${d.axes.signatures.join(' / ')}`);
    console.log('');
  }
  console.log('  Run deal --direction "<the same words>" to get three cards inside these limits.');
}

// ─────────────────────────────────────────────────────────────── log

function cmdLog() {
  const logPath = (opt('log') && opt('log') !== true) ? opt('log') : 'tasty-log.json';
  const raw = opt('entry');
  if (!raw || raw === true) { console.error('usage: tasty.mjs log --entry \'<json>\' [--log path]'); process.exit(1); }
  let entry;
  try { entry = JSON.parse(raw); } catch (e) { console.error('bad json: ' + e.message); process.exit(1); }
  const log = readLog(logPath);
  log.builds = log.builds || [];
  entry.date = entry.date || new Date().toISOString().slice(0, 10);
  log.builds.push(entry);
  writeLog(logPath, log);
  console.log(`logged ${entry.subject || 'build'} · now ${log.builds.length} build(s) in ${logPath}`);
}

// ─────────────────────────────────────────────────────────────── check

async function cmdCheck() {
  let files = pos();
  if (files.length === 0) {
    const guess = fs.readdirSync('.').find(f => /^index\.html?$/i.test(f)) || fs.readdirSync('.').find(f => /\.html?$/i.test(f));
    if (guess) files = [guess];
  }
  if (files.length === 0) { console.error('usage: tasty.mjs check <page.html> [--render] [--log tasty-log.json] [--shots shots]'); process.exit(1); }
  const file = files[0];
  const html = fs.readFileSync(file, 'utf8');
  const css = collectCss(file, html);

  const st = staticChecks(html, css, file);
  let results = [...st.results];
  let shots = [];
  let info = null;

  if (opt('render')) {
    const out = await renderedChecks(file, argv);
    results = results.concat(out.results);
    shots = out.shots || [];
    info = out.info || null;
  }

  // variety vs log
  const logPath = (opt('log') && opt('log') !== true) ? opt('log') : 'tasty-log.json';
  if (fs.existsSync(logPath) && st.stamp) {
    const log = readLog(logPath);
    const prev = log.builds || [];
    if (prev.length) {
      const last2 = prev.slice(-2);
      const last3 = prev.slice(-3);
      const sameFam = last2.find(b => b.family === st.stamp.family);
      const sameFont = last3.find(b => b.display && b.display.toLowerCase() === st.stamp.display.toLowerCase());
      const samePal = last3.find(b => b.ground && b.ground.toLowerCase() === st.stamp.ground.toLowerCase() && b.ink && b.ink.toLowerCase() === st.stamp.ink.toLowerCase());
      if (sameFam) results.push(stamp('WARN', 'V1', `same world family "${st.stamp.family}" as "${sameFam.subject}" — the log asks for a different family`));
      if (sameFont) results.push(stamp('WARN', 'V2', `same display face "${st.stamp.display}" as "${sameFont.subject}" — rotate it`));
      if (samePal) results.push(stamp('WARN', 'V3', `same ground+ink as "${samePal.subject}" — rotate the palette`));
      if (!sameFam && !sameFont && !samePal) results.push(stamp('PASS', 'V', 'clears the log — different family, face and palette from recent builds'));
    }
  }

  // F27 — the whole card, not only the family. Two builds can differ in family and still
  // be the same site because they drew the same archetype, motion and signature.
  if (st.stamp) {
    const combo = st.stamp.combo;
    if (!combo) results.push(stamp('NOTE', 'F27', 'no combo= in the stamp — the deck check is blind to this build. Deal a card and paste its stamp'));
    else {
      const prev = fs.existsSync(logPath) ? (readLog(logPath).builds || []) : [];
      const twin = prev.find(b => b.combo === combo);
      results.push(twin
        ? stamp('WARN', 'F27', `combo ${combo} was already built as "${twin.subject}" — the deck exists so this does not happen. Redeal, or change two axes`)
        : stamp('PASS', 'F27', `combo ${combo} is new`));
    }
  }

  // F28 — every row is a door. A catalogue or a price table is a shop, not a list:
  // a row with a name and a price and no way in is a dead end. Only the catalogue
  // archetype and the table constraint are held to it, so a plain spec table stays legal.
  const dataRows = [...html.matchAll(/<tr\b[^>]*>([\s\S]*?)<\/tr>/gi)]
    .map(m => m[1])
    .filter(row => /<td\b/i.test(row) && !/<th\b[^>]*scope=["']col/i.test(row));
  if (dataRows.length) {
    const dead = dataRows.filter(row => !/<a\b/i.test(row) && !/<button\b/i.test(row));
    const shopping = st.stamp && (st.stamp.archetype === 'catalogue' || st.stamp.constraint === 'table');
    results.push(dead.length === 0
      ? stamp('PASS', 'F28', `every data row leads somewhere (${dataRows.length} row(s))`)
      : stamp(shopping ? 'FAIL' : 'NOTE', 'F28', `${dead.length} of ${dataRows.length} data row(s) have no link or button — a catalogue row with a price and no way in is a dead end. Make each row a door (specimen, licence, mailto)`));
  } else {
    results.push(stamp('PASS', 'F28', 'no data rows to check (no table on the page)'));
  }

  // R17 — if this page is a recreation, read the score from CLONE.json (written by `match`).
  const clonePath = path.join(path.dirname(path.resolve(file)), 'CLONE.json');
  if (fs.existsSync(clonePath)) {
    try {
      const cl = JSON.parse(fs.readFileSync(clonePath, 'utf8'));
      if (cl.page && path.basename(cl.page) === path.basename(file)) {
        const sc = cl.score;
        results.push(sc >= 92
          ? stamp('PASS', 'R17', `fidelity ${sc}/100 against ${cl.reference} (pixels ${cl.axes.pixels} · palette ${cl.axes.palette} · type ${cl.axes.type} · layout ${cl.axes.layout})`)
          : sc >= 75
            ? stamp('WARN', 'R17', `fidelity ${sc}/100 against ${cl.reference} — close, not 1:1. Fix the lowest axis (pixels ${cl.axes.pixels}, palette ${cl.axes.palette}, type ${cl.axes.type}, layout ${cl.axes.layout})`)
            : stamp('FAIL', 'R17', `fidelity ${sc}/100 against ${cl.reference} — this is not the reference yet (pixels ${cl.axes.pixels} · palette ${cl.axes.palette} · type ${cl.axes.type} · layout ${cl.axes.layout})`));
      }
    } catch { /* a broken CLONE.json is not a gate item */ }
  }

  // contrast from tokens
  const root = (css.replace(/\/\*[\s\S]*?\*\//g, '').match(/:root\s*\{[^}]*\}/) || [''])[0];
  const tok = {};
  for (const m of root.matchAll(/--([\w-]+)\s*:\s*(#[0-9a-fA-F]{3,8})\s*;/g)) tok[m[1]] = expandHex(m[2]);
  const pick = (names) => names.map(n => tok[n]).find(Boolean);
  const ground = pick(['ground', 'paper', 'color-ground', 'color-paper', 'bg', 'color-bg', 'background', 'color-background']);
  const ink = pick(['ink', 'color-ink', 'text', 'color-text', 'fg', 'color-fg']);
  if (ground && ink) {
    const c = contrast(ground, ink);
    results.push(c >= 4.5
      ? stamp('PASS', 'C1', `ground/ink contrast ${c.toFixed(1)}:1`)
      : stamp('FAIL', 'C1', `ground/ink contrast only ${c.toFixed(1)}:1 — raise it to 4.5:1`));
  }

  // Clone mode: a page that recreates a reference is judged on fidelity, not on the
  // poster rules the reference itself never followed. R1/R9 and the hero-size items
  // become notes, and R17 becomes the real test.
  if (st.stamp && st.stamp.mode === 'clone') {
    const exempt = new Set(['R1', 'R9', 'R3', 'R4']);
    for (const x of results) {
      if (exempt.has(x.id) && x.level === 'FAIL') {
        x.level = 'NOTE';
        x.msg = `clone mode — the reference makes a different choice here: ${x.msg}`;
      }
    }
  }

  // print report, grouped by tier
  const fails = results.filter(x => x.level === 'FAIL');
  const warns = results.filter(x => x.level === 'WARN');
  const notes = results.filter(x => x.level === 'NOTE');
  const tier = x => x.level === 'FAIL' ? 'floor' : x.level === 'WARN' ? 'reflex' : x.level === 'NOTE' ? 'finish' : 'pass';
  const mark = x => x.level === 'FAIL' ? '✘' : x.level === 'WARN' ? '▲' : x.level === 'NOTE' ? '·' : '✔';
  console.log(`\nTASTY GATE — ${file}${opt('render') ? ' (rendered)' : ' (static only, add --render)'}\n`);
  for (const x of results) console.log(`  ${mark(x)} ${x.id.padEnd(4)} [${tier(x)}] ${x.msg}`);
  if (info) console.log(`\n  measured: max head ${Math.round(info.maxHead)}px · body ${info.bodySize}px · shadows ${info.shadows} · words in h1 ${info.wordsHero}`);
  if (shots.length) console.log(`  shots: ${shots.join(', ')}`);
  console.log(`\n  ${fails.length} FAIL (floor) · ${warns.length} WARN (reflex) · ${notes.length} NOTE (finish) · ${results.filter(x => x.level === 'PASS').length} PASS`);
  if (fails.length) console.log('\n  Floor: every FAIL is fixed, never argued with.');
  if (warns.length) console.log('  Reflex: every WARN gets one line in BRIEF.md — fix it, or say why it stays.');
  if (notes.length) console.log('  Finish: NOTE items are advice. Take what makes the page better, leave the rest.');
  process.exit(fails.length ? 1 : 0);
}

// ─────────────────────────────────────────────────────────────── copy

// Phrases that mark copy as written by a model that has read too many landing pages.
// Adapted from the copy linter in Taste Skill (Leonxlnx/taste-skill) and Impeccable's slop list.
const SLOP_PHRASES = [
  'elevate your', 'elevate the', 'seamlessly', 'seamless', 'unleash', 'leverage', 'cutting-edge',
  'state-of-the-art', 'world-class', 'game-chang', 'revolutioni', 'empower your', 'delve into',
  'rich tapestry', 'a testament to', 'not just a', 'more than just a', "isn't just", 'where taste meets',
  'experience the art of', 'crafted with passion', 'passion for', 'look no further', "whether you're",
  'at the heart of', 'nestled in', 'hidden gem', "in today's", 'fast-paced', 'next level',
  'reimagined', 'curated experience', 'bespoke experience', 'one-stop', 'solutions for all',
  'take your', 'unlock the', 'transform your', 'the future of', 'designed to impress'
];

function cmdCopy() {
  const files = pos();
  const file = files[0] || 'index.html';
  if (!fs.existsSync(file)) { console.error(`no such file: ${file}`); process.exit(1); }
  const html = fs.readFileSync(file, 'utf8');
  const text = stripHtml(html);
  const lower = text.toLowerCase();

  const hits = SLOP_PHRASES
    .map(p => ({ p, n: lower.split(p).length - 1 }))
    .filter(h => h.n > 0)
    .sort((a, b) => b.n - a.n);

  // structural tells in the prose
  const sentences = text.split(/(?<=[.!?])\s+/).map(s => s.trim()).filter(s => s.length > 20);
  const starts = new Map();
  for (const s of sentences) {
    const k = s.split(/\s+/).slice(0, 2).join(' ').toLowerCase();
    starts.set(k, (starts.get(k) || 0) + 1);
  }
  const repeats = [...starts].filter(([, n]) => n >= 3).map(([k, n]) => `"${k}…" ×${n}`);
  const lorem = /lorem ipsum/i.test(text);
  const bangs = (text.match(/!/g) || []).length;
  const latinate = (lower.match(/\b(utilise|utilize|facilitate|endeavour|endeavor|commence|prioritise|prioritize|optimise|optimize|implement|solution|innovative|dynamic|holistic)\b/g) || []).length;

  const level = hits.length >= 3 ? 'FAIL' : hits.length ? 'WARN' : 'PASS';
  console.log(`\nTASTY COPY — ${file}`);
  if (hits.length) {
    for (const h of hits.slice(0, 12)) console.log(`  ${level === 'FAIL' ? '✘' : '▲'} phrase  "${h.p}" ×${h.n} — say the real thing instead`);
  } else console.log('  ✔ no stock phrases');
  if (repeats.length) console.log(`  ▲ ${repeats.length} repeated sentence opening(s): ${repeats.slice(0, 4).join(', ')} — vary the rhythm`);
  if (lorem) console.log('  ✘ placeholder Latin is still in the page');
  if (bangs > 2) console.log(`  ▲ ${bangs} exclamation marks — one is plenty, none is calmer`);
  if (latinate > 3) console.log(`  ▲ ${latinate} long business words — plain verbs read as real`);
  if (!hits.length && !repeats.length && !lorem) console.log('  ✔ reads like a person who knows the place');
  console.log('');
  process.exit((hits.length >= 3 || lorem) ? 1 : 0);
}

// ─────────────────────────────────────────────────────────────── shot

async function cmdShot() {
  const files = pos();
  if (!files.length) { console.error('usage: tasty.mjs shot <page.html> [--out shots] [--w 1440]'); process.exit(1); }
  const file = files[0];
  const outDir = (opt('out') && opt('out') !== true) ? opt('out') : 'shots';
  fs.mkdirSync(outDir, { recursive: true });
  const base = path.basename(file).replace(/\.html?$/i, '');
  try { await import('puppeteer'); }
  catch { console.error('puppeteer not installed — run npm i in the skill folder'); process.exit(1); }
  const browser = await launchBrowser();
  const root = path.dirname(path.resolve(file));
  const { server, port } = await serveDir(root);
  const url = `http://127.0.0.1:${port}/${encodeURIComponent(path.basename(file))}`;
  try {
    for (const [name, w, h] of [['desktop', 1440, 900], ['mobile', 390, 844]]) {
      const p = await browser.newPage();
      await p.setViewport({ width: w, height: h, deviceScaleFactor: 1 });
      await p.goto(url, { waitUntil: 'load', timeout: 30000 }).catch(() => {});
      await p.evaluate(() => document.fonts && document.fonts.ready).catch(() => {});
      await scrollThrough(p);
      await new Promise(r => setTimeout(r, 400));
      const out = path.join(outDir, `${base}-${name}.png`);
      await p.screenshot({ path: out, fullPage: true });
      console.log(out);
      await p.close();
    }
  } finally { await browser.close(); server.close(); }
}

// ─────────────────────────────────────────────────────────────── worlds

function cmdWorlds() {
  console.log('# World catalog\n');
  console.log('Twelve worlds. Each is a complete look, not a layout. `tasty.mjs deal` pairs them with a constraint and a signature.\n');
  for (const w of WORLDS) {
    console.log(`## ${w.name}  \`${w.id}\` · family: ${w.family}\n`);
    console.log(`- **Look:** ${w.look}`);
    console.log(`- **Type:** ${w.type}`);
    console.log(`- **Palette:** ${w.palette}`);
    console.log(`- **Composition:** ${w.composition}`);
    console.log(`- **Motion:** ${w.motion}`);
    console.log(`- **Risk:** ${w.risk}\n`);
  }
  console.log('## Constraints\n');
  for (const c of CONSTRAINTS) console.log(`- \`${c.id}\` — ${c.text}`);
  console.log('\n## Signatures\n');
  for (const s of SIGNATURES) console.log(`- \`${s.id}\` (${s.type}) — ${s.text}`);
  console.log('\n## Archetypes (composition engines)\n');
  for (const a of ARCHETYPES) console.log(`- \`${a.id}\` — ${a.text}`);
  console.log('\n## Type pairs\n');
  for (const t of TYPE_PAIRS) console.log(`- \`${t.id}\` — ${t.display} + ${t.body}${t.mono ? ' + ' + t.mono : ''}. ${t.note}`);
  console.log('\n## Colour logics\n');
  for (const c of COLOUR_LOGICS) console.log(`- \`${c.id}\` — ${c.rule}`);
  console.log('\n## Motion engines\n');
  for (const m of MOTIONS) console.log(`- \`${m.id}\` — ${m.text} Avoid: ${m.slop}`);
  console.log('\n## Materials\n');
  for (const m of MATERIALS) console.log(`- \`${m.id}\` — ${m.text}`);
  console.log('\n## Grids\n');
  for (const g of GRIDS) console.log(`- \`${g.id}\` — ${g.text}`);
  console.log('\n## Directions\n');
  for (const d of DIRECTIONS) console.log(`- \`${d.id}\` — matches \`${d.match.source}\`. ${d.rule}`);
  console.log('\n## Structures (the tenth axis — how the page works)\n');
  for (const s of STRUCTURES) console.log(`- \`${s.id}\` — ${s.text}\n  - build: ${s.build}\n  - not: ${s.bad}\n  - control: [${s.manip}] ${s.control}\n  - bar: ${s.evidence.site} — ${s.evidence.award}, ${s.evidence.studio} (${s.evidence.url})`);
  console.log('\n## Studios\n');
  for (const st of STUDIOS) console.log(`- \`${st.id}\` — ${st.name} (${st.url}). ${st.look}`);
  const combos = WORLDS.length * ARCHETYPES.length * TYPE_PAIRS.length * COLOUR_LOGICS.length * MOTIONS.length * MATERIALS.length * GRIDS.length * SIGNATURES.length * CONSTRAINTS.length * STRUCTURES.length;
  console.log(`\n## Combinations: ${combos.toLocaleString('en-US')}`);
}

// ─────────────────────────────────────────────────────────────── main

const commands = { deal: cmdDeal, log: cmdLog, check: cmdCheck, copy: cmdCopy, shot: cmdShot, worlds: cmdWorlds, study: cmdStudy, match: cmdMatch, direction: cmdDirection };
if (!cmd || cmd === '--help' || cmd === '-h' || !commands[cmd]) {
  console.log('tasty — design skill for sites with a point of view\n');
  console.log('  tasty.mjs deal  [--subject "<what>"] [--studio <id>] [--inspo <url>] [--direction "<words>"] [--seed <s>]');
  console.log('                                                             deal three complete cards that clear the log');
  console.log('  tasty.mjs study <url> | --list | --id <slug>               capture or read a reference spec');
  console.log('  tasty.mjs match <spec.json> <page.html>                    score a build against the reference');
  console.log('  tasty.mjs direction "<words>"                             turn a vague brief into a rule');
  console.log('  tasty.mjs check <page.html> [--render] [--log tasty-log.json]  run the gate (static + rendered)');
  console.log('  tasty.mjs shot  <page.html> [--out shots]                  screenshot desktop + mobile');
  console.log('  tasty.mjs log   --entry \'<json>\' [--log tasty-log.json]   record a build');
  console.log('  tasty.mjs worlds                                           print the world catalog\n');
  console.log('  awwwards.mjs list [--pages N]                              read the Sites of the Day archive');
  console.log('  parity.mjs capture --winner <slug> | guide <slug> | score <slug> <page.html>');
  console.log('                                                             measure a build against a real winner');
  process.exit(cmd && cmd !== '--help' && cmd !== '-h' ? 1 : 0);
}
await commands[cmd]();
