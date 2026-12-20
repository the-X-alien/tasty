#!/usr/bin/env node
// tasty.mjs — the working parts of the Tasty design skill.
//   deal   deal three creative worlds (family + constraint + signature) that clear the log
//   check  static + rendered gate: anti-slop floor, boldness floor, variety against the log
//   shot   screenshot a page at desktop and mobile sizes
//   log    append a build to the log so the next build differs
//   worlds print the world catalog as markdown
// MIT. Built on ideas from Impeccable (pbakaus/impeccable) and Hallmark (Nutlope/hallmark).

import fs from 'node:fs';
import path from 'node:path';
import http from 'node:http';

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

export const CONSTRAINTS = [
  { id: 'two-inks', text: 'Only two colours in the whole design. All other colour must come from pictures.' },
  { id: 'one-number', text: 'One colossal numeral dominates one screen and carries a real number.' },
  { id: 'no-photos', text: 'No photographs. Type, drawn marks and diagrams carry everything.' },
  { id: 'one-rule', text: 'One continuous vertical rule runs the whole page and every section hangs off it.' },
  { id: 'one-break', text: 'Every section sits on the grid, except one element that breaks it loudly, once.' },
  { id: 'ticket', text: 'Design the page like a 1970s airline ticket or boarding pass: fields, codes, stub.' },
  { id: 'bleed-only', text: 'Pictures are full-bleed only. Never framed, never rounded, never in a card.' },
  { id: 'table', text: 'The main content is one giant, precisely aligned table or list, not cards.' },
  { id: 'caps-only', text: 'All display type is caps, tight tracking, at least 120px on desktop.' },
  { id: 'one-signal', text: 'One signal colour appears exactly once on the page. Make it count.' },
  { id: 'rotated', text: 'One whole section is rotated or set sideways on purpose.' },
  { id: 'numbered', text: 'Every section is numbered like chapters and the numbers are oversized.' }
];

export const SIGNATURES = [
  { id: 'wordmark-clip', type: 'type', text: 'A viewport-filling wordmark that deliberately clips the viewport edges.' },
  { id: 'ticker', type: 'motion', text: 'A marquee ticker that runs real items (today\'s specials, opening hours, prices).' },
  { id: 'canvas-layer', type: 'canvas', text: 'A generative canvas layer in the hero (steam, embers, flour dust, rain) drawn by hand in code.' },
  { id: 'scrub-sequence', type: 'motion', text: 'A scroll-scrubbed sequence where one gesture plays out as you scroll (assembling, cutting, pouring).' },
  { id: 'flap-board', type: 'motion', text: 'A split-flap style board flipping between real items or numbers.' },
  { id: 'cursor-list', type: 'motion', text: 'An oversized list where the hovered row reveals a picture or fills with colour and follows the cursor.' },
  { id: 'pin-turn', type: 'motion', text: 'A pin-and-reveal section where one object turns or opens as you scroll past.' },
  { id: 'screen-type', type: 'type', text: 'A screen-filling word that changes with each section as you scroll.' },
  { id: 'drawn-line', type: 'svg', text: 'A hand-drawn SVG line that draws itself on scroll and connects the sections.' },
  { id: 'real-counter', type: 'motion', text: 'A giant counter or clock showing a real live value (time till closing, number baked today).' },
  { id: 'side-gallery', type: 'motion', text: 'A horizontal gallery that scrolls sideways inside a vertical page.' },
  { id: 'shader-haze', type: 'canvas', text: 'A heat-haze or grain effect written in canvas/WebGL over the hero picture.' },
  { id: 'svg-illustration', type: 'svg', text: 'One large hand-coded SVG illustration (the oven, the shopfront, the ingredient) as the hero art.' },
  { id: 'sticker-move', type: 'motion', text: 'A big badge or seal that pops/rotates into place and stays as the page\'s anchor.' }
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
function stamp(level, id, msg) { return { level, id, msg }; }

// ─────────────────────────────────────────────────────────────── deal

function cmdDeal() {
  const logPath = (opt('log') && opt('log') !== true) ? opt('log') : 'tasty-log.json';
  const log = readLog(logPath);
  const builds = log.builds || [];
  const recentFamilies = new Set(builds.slice(-2).map(b => b.family));
  const recentSig = new Set(builds.slice(-4).map(b => b.signatureId).filter(Boolean));
  const recentCons = new Set(builds.slice(-4).map(b => b.constraintId).filter(Boolean));

  let pool = WORLDS.filter(w => !recentFamilies.has(w.family));
  if (pool.length < 3) pool = [...WORLDS];
  pool = shuffle(pool).slice(0, 3);

  const cons = shuffle(CONSTRAINTS.filter(c => !recentCons.has(c.id)));
  const sigs = shuffle(SIGNATURES.filter(s => !recentSig.has(s.id)));

  console.log('TASTY DEAL — three worlds, three different families.\n');
  pool.forEach((w, i) => {
    const c = cons[i % cons.length];
    const s = sigs[i % sigs.length];
    console.log(`WORLD ${i + 1} — ${w.name}  (family: ${w.family} · id: ${w.id})`);
    console.log(`  Look        ${w.look}`);
    console.log(`  Type        ${w.type}`);
    console.log(`  Palette     ${w.palette}`);
    console.log(`  Composition ${w.composition}`);
    console.log(`  Motion      ${w.motion}`);
    console.log(`  Risk        ${w.risk}`);
    console.log(`  CONSTRAINT  [${c.id}] ${c.text}`);
    console.log(`  SIGNATURE   [${s.id}] ${s.text}`);
    console.log('');
  });
  console.log('Pick by fit with the subject\'s real material, not by taste alone. Then lock BRIEF.md.');
  if (recentFamilies.size) console.log(`Cleared against recent families: ${[...recentFamilies].join(', ')}`);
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

function expandHex(h) {
  h = h.replace('#', '');
  if (h.length === 3) h = h.split('').map(c => c + c).join('');
  if (h.length === 8) h = h.slice(0, 6);
  return '#' + h;
}
function luminance(hex) {
  const h = expandHex(hex).slice(1);
  const rgb = [0, 2, 4].map(i => parseInt(h.slice(i, i + 2), 16) / 255)
    .map(v => v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4));
  return 0.2126 * rgb[0] + 0.7152 * rgb[1] + 0.0722 * rgb[2];
}
function contrast(a, b) {
  const la = luminance(a), lb = luminance(b);
  return (Math.max(la, lb) + 0.05) / (Math.min(la, lb) + 0.05);
}
function parseStamp(html) {
  const m = html.match(/<!--\s*tasty:\s*([\s\S]*?)-->/);
  if (!m) return null;
  const out = {};
  const re = /(\w+)=("([^"]*)"|(\S+))/g;
  let x;
  while ((x = re.exec(m[1]))) out[x[1]] = x[3] !== undefined ? x[3] : x[4];
  return out;
}
function stripHtml(html) {
  return html
    .replace(/<script[\s\S]*?<\/script>/gi, ' ')
    .replace(/<style[\s\S]*?<\/style>/gi, ' ')
    .replace(/<!--[\s\S]*?-->/g, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&[a-z#0-9]+;/gi, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function collectCss(baseFile, html) {
  let css = '';
  // inline <style>
  for (const m of html.matchAll(/<style[^>]*>([\s\S]*?)<\/style>/gi)) css += '\n' + m[1];
  // linked stylesheets (local only)
  const dir = path.dirname(path.resolve(baseFile));
  for (const m of html.matchAll(/<link[^>]+rel=["']?stylesheet["']?[^>]*>/gi)) {
    const href = (m[0].match(/href=["']([^"']+)["']/) || [])[1];
    if (!href || /^https?:|^\/\//.test(href)) continue;
    const f = path.resolve(dir, href.split('?')[0]);
    if (fs.existsSync(f)) css += '\n' + fs.readFileSync(f, 'utf8');
  }
  // inline style attributes
  for (const m of html.matchAll(/\sstyle=["']([^"']*)["']/gi)) css += '\n.x{' + m[1] + '}';
  return css;
}

function staticChecks(html, css, file) {
  const r = [];
  const cssNoComments = css.replace(/\/\*[\s\S]*?\*\//g, '');
  const cssOutsideRoot = cssNoComments
    .replace(/:root\s*\{[^}]*\}/g, '')
    .replace(/\[data-theme[^\]]*\]\s*\{[^}]*\}/g, '');

  // F1 token-only colours
  const colorRe = /#[0-9a-fA-F]{3,8}\b|\brgba?\([^)]*\)|\bhsla?\([^)]*\)|\boklch\([^)]*\)/g;
  const stray = [...cssOutsideRoot.matchAll(colorRe)].map(m => m[0]);
  // allow pure black/white inside gradients? no: tokens only.
  r.push(stray.length
    ? stamp('FAIL', 'F1', `literal colour outside :root (${stray.length}): ${[...new Set(stray)].slice(0, 5).join(', ')} — use var(--token)`)
    : stamp('PASS', 'F1', 'colours go through tokens'));

  // F2 transition: all
  r.push(/transition(?:-property)?\s*:\s*all\b/i.test(cssNoComments)
    ? stamp('FAIL', 'F2', 'transition: all found — name the properties')
    : stamp('PASS', 'F2', 'no transition: all'));

  // F3 animating layout props (word-boundary lookbehind so border-bottom-width etc. do not count)
  const animDecls = [...cssNoComments.matchAll(/(?:transition|animation)[^;{}]*:[^;{}]+;/gi)].map(m => m[0]).join(' ');
  const layoutProp = /(?<![-\w])(width|height|top|left)(?![-\w])/.test(animDecls);
  const keyLang = [...cssNoComments.matchAll(/@keyframes[^{]+\{([\s\S]*?)\}\s*\}/g)].map(m => m[1]).join(' ');
  const layoutKf = /(?<![-\w])(width|height|top|left)(?![-\w])\s*:/.test(keyLang);
  r.push((layoutProp || layoutKf)
    ? stamp('FAIL', 'F3', 'animating width/height/top/left — use transform and opacity')
    : stamp('PASS', 'F3', 'only transform/opacity animate'));

  // F4 overflow / 100vw
  const hasClip = /overflow-x\s*:\s*clip/i.test(cssNoComments);
  const hasHidden = /overflow-x\s*:\s*hidden/i.test(cssNoComments);
  const hasVw = /width\s*:\s*100vw/i.test(cssNoComments);
  r.push((hasClip && !hasHidden && !hasVw)
    ? stamp('PASS', 'F4', 'overflow-x: clip, no 100vw')
    : stamp('FAIL', 'F4', `overflow set up wrong (clip:${hasClip}, hidden:${hasHidden}, 100vw:${hasVw}) — use overflow-x: clip on html and body, no 100vw`));

  // F5 focus-visible
  r.push(/:focus-visible/.test(cssNoComments)
    ? stamp('PASS', 'F5', 'focus-visible present')
    : stamp('FAIL', 'F5', 'no :focus-visible rule'));

  // F6 reduced motion
  r.push(/prefers-reduced-motion\s*:\s*reduce/.test(cssNoComments)
    ? stamp('PASS', 'F6', 'reduced-motion fallback present')
    : stamp('FAIL', 'F6', 'no prefers-reduced-motion fallback'));

  // F7 purple slop gradient
  const purple = /(linear|radial|conic)-gradient\([^)]*(7c3aed|8b5cf6|a855f7|6366f1|818cf8|4f46e5|c084fc|9333ea)/i.test(cssNoComments);
  r.push(purple
    ? stamp('FAIL', 'F7', 'purple/indigo gradient — the classic AI tell')
    : stamp('PASS', 'F7', 'no purple gradient'));

  // F8 emoji in copy
  const emoji = /[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]/u.test(html.replace(/<script[\s\S]*?<\/script>/gi, ''));
  r.push(emoji
    ? stamp('FAIL', 'F8', 'emoji found in markup — draw an SVG mark instead')
    : stamp('PASS', 'F8', 'no emoji'));

  // F9 container cap
  r.push(/max-width\s*:/.test(cssNoComments)
    ? stamp('PASS', 'F9', 'container capped')
    : stamp('FAIL', 'F9', 'no max-width container — add one and let gutters grow'));

  // F10 stamp
  const st = parseStamp(html);
  if (!st) r.push(stamp('FAIL', 'F10', 'no <!-- tasty: world=… family=… signature=… --> stamp in the HTML'));
  else {
    const missing = ['world', 'family', 'signature', 'display', 'ground', 'ink'].filter(k => !st[k]);
    r.push(missing.length
      ? stamp('FAIL', 'F10', `stamp missing fields: ${missing.join(', ')}`)
      : stamp('PASS', 'F10', `stamp: ${st.world} · ${st.family} · display ${st.display} · signature ${st.signature}`));
  }

  // F11 signature marker
  const sigEl = /data-tasty=["']signature["']/.test(html);
  r.push(sigEl
    ? stamp('PASS', 'F11', 'signature element marked')
    : stamp('FAIL', 'F11', 'no element with data-tasty="signature"'));

  // F12 word count
  const words = stripHtml(html).split(/\s+/).filter(Boolean).length;
  r.push(words > 800
    ? stamp('WARN', 'F12', `page text is ${words} words — trim toward 450 for a one-pager`)
    : stamp('PASS', 'F12', `page text ${words} words`));

  // F13 italic single word in heading (Hallmark 38i)
  const heads = [...html.matchAll(/<h[1-4][^>]*>([\s\S]*?)<\/h[1-4]>/gi)].map(m => m[1]);
  const italicWord = heads.some(h => /\d+\s*<\/?[^>]*>\s*<em>\s*\w+\s*<\/em>|<em>\s*\w+\s*<\/em>[^<]+<|\b<em>[^<]+<\/em>\s*\w+/i.test(h) && (h.replace(/<[^>]+>/g, ' ').trim().split(/\s+/).length > 2));
  r.push(italicWord
    ? stamp('WARN', 'F13', 'one italic word inside a roman heading — italic a whole phrase or nothing')
    : stamp('PASS', 'F13', 'no single italic word in headings'));

  // F14 all-caps tracked label check (eyebrow slop)
  const eyebrow = /letter-spacing\s*:\s*(0?\.\d+|[1-9]\d*)em[\s\S]{0,80}?text-transform\s*:\s*uppercase|text-transform\s*:\s*uppercase[\s\S]{0,80}?letter-spacing\s*:\s*(0?\.\d+|[1-9]\d*)em/i.test(cssNoComments);
  r.push(eyebrow
    ? stamp('WARN', 'F14', 'tracked uppercase label — the eyebrow tell. Use sentence case and open tracking, or accept with a reason')
    : stamp('PASS', 'F14', 'no tracked uppercase labels'));

  // F15 token count
  const root = (cssNoComments.match(/:root\s*\{[^}]*\}/) || [''])[0];
  const tokens = [...root.matchAll(/--[\w-]+\s*:\s*([^;]+);/g)].map(m => m[0]);
  const colorTokens = tokens.filter(t => colorRe.test(t.split(':')[1] || ''));
  r.push(colorTokens.length > 10
    ? stamp('WARN', 'F15', `${colorTokens.length} colour tokens — the palette is drifting. Keep it under 8`)
    : stamp('PASS', 'F15', `${colorTokens.length} colour tokens`));

  return { results: r, stamp: st, words };
}

// Scroll the whole page so scroll-reveal observers fire, then return to the top.
// Without this, a full-page screenshot shows reveal-on-scroll content as invisible.
async function scrollThrough(page) {
  await page.evaluate(async () => {
    await new Promise(resolve => {
      let y = 0;
      const step = () => {
        y += Math.round(window.innerHeight * 0.8);
        window.scrollTo(0, y);
        if (y < document.documentElement.scrollHeight + window.innerHeight) setTimeout(step, 70);
        else { window.scrollTo(0, 0); setTimeout(resolve, 900); } // let reveals finish before capture
      };
      step();
    });
  });
}

// Serve the page's folder over a throwaway local server. Pages opened as file://
// cannot load local fonts or fetch (browser security), so we never check that way.
function serveDir(root) {
  const mime = {
    '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8', '.js': 'text/javascript', '.mjs': 'text/javascript',
    '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.svg': 'image/svg+xml', '.webp': 'image/webp', '.gif': 'image/gif',
    '.woff2': 'font/woff2', '.woff': 'font/woff', '.json': 'application/json', '.mp4': 'video/mp4', '.webm': 'video/webm'
  };
  return new Promise((resolve) => {
    const srv = http.createServer((req, res) => {
      let rel = decodeURIComponent(new URL(req.url, 'http://x').pathname);
      let f = path.join(root, rel);
      if (!f.startsWith(root)) { res.statusCode = 403; res.end(); return; }
      if (fs.existsSync(f) && fs.statSync(f).isDirectory()) f = path.join(f, 'index.html');
      if (!fs.existsSync(f)) { res.statusCode = 404; res.end('not found'); return; }
      res.setHeader('Content-Type', mime[path.extname(f).toLowerCase()] || 'application/octet-stream');
      fs.createReadStream(f).pipe(res);
    });
    srv.listen(0, '127.0.0.1', () => resolve({ server: srv, port: srv.address().port }));
  });
}

// Launch Chrome/Chromium. On normal machines puppeteer's bundled Chrome just works.
// On locked-down machines you can point at your own browser and libraries:
//   TASTY_CHROME=/path/to/chrome TASTY_LIBS=/path/to/libs
async function launchBrowser() {
  const puppeteer = (await import('puppeteer')).default;
  const opts = {
    headless: 'shell',
    args: ['--no-sandbox', '--disable-setuid-sandbox', '--disable-gpu', '--hide-scrollbars']
  };
  if (process.env.TASTY_CHROME) opts.executablePath = process.env.TASTY_CHROME;
  if (process.env.TASTY_LIBS) opts.env = { ...process.env, LD_LIBRARY_PATH: process.env.TASTY_LIBS };
  return puppeteer.launch(opts);
}

async function renderedChecks(file, args) {
  const r = [];
  try { await import('puppeteer'); }
  catch { return { results: [stamp('WARN', 'R', 'puppeteer not installed — rendered checks skipped (run npm i in the skill folder)')], shots: [] }; }

  const outDir = (opt('shots') && opt('shots') !== true) ? opt('shots') : 'shots';
  fs.mkdirSync(outDir, { recursive: true });
  const base = path.basename(file).replace(/\.html?$/i, '');
  const browser = await launchBrowser();
  const shots = [];
  const root = path.dirname(path.resolve(file));
  const { server, port } = await serveDir(root);
  const url = `http://127.0.0.1:${port}/${encodeURIComponent(path.basename(file))}`;
  try {
    const page = await browser.newPage();

    // desktop measure
    await page.setViewport({ width: 1440, height: 900, deviceScaleFactor: 1 });
    await page.goto(url, { waitUntil: 'load', timeout: 30000 }).catch(() => {});
    await page.evaluate(() => document.fonts && document.fonts.ready).catch(() => {});
    await scrollThrough(page);
    await new Promise(res => setTimeout(res, 500));
    const info = await page.evaluate(() => {
      const vw = window.innerWidth, vh = window.innerHeight;
      const doc = document.documentElement;
      const p = document.querySelector('p');
      const bodySize = p ? parseFloat(getComputedStyle(p).fontSize) : 16;
      const heads = [...document.querySelectorAll('h1,h2,h3,h4')];
      let maxHead = 0;
      for (const h of heads) maxHead = Math.max(maxHead, parseFloat(getComputedStyle(h).fontSize));
      const h1 = document.querySelector('h1');
      const h1r = h1 ? h1.getBoundingClientRect() : null;
      const ctas = [...document.querySelectorAll('a,button')].filter(el => {
        const s = getComputedStyle(el); return el.offsetParent !== null && (el.matches('[data-tasty="cta"], .btn, .button, [class*="btn"], [class*="cta"], button, a[class*="primary"]') || parseFloat(s.fontSize) >= 15 && s.backgroundColor !== 'rgba(0, 0, 0, 0)');
      });
      const ctaFold = ctas.some(el => { const r = el.getBoundingClientRect(); return r.top >= 0 && r.bottom <= vh && r.width > 0; });
      const sig = document.querySelector('[data-tasty="signature"]');
      const sr = sig ? sig.getBoundingClientRect() : null;
      const media = [...document.querySelectorAll('img,svg,canvas,video')].map(el => {
        const rect = el.getBoundingClientRect();
        return { tag: el.tagName.toLowerCase(), w: rect.width, h: rect.height, top: rect.top, bottom: rect.bottom };
      });
      const bigMedia = media.filter(m => m.w >= vw * 0.45 && m.h >= vh * 0.35);
      const bigMediaAboveFold = bigMedia.some(m => m.top < vh && m.bottom > 0);
      const sigAboveFold = !!sr && sr.top < vh && sr.bottom > 0 && sr.width > 0;
      const shadows = [...document.querySelectorAll('*')].filter(el => {
        const s = getComputedStyle(el).boxShadow;
        return s && s !== 'none' && el.getBoundingClientRect().width > 0;
      }).length;
      const scrollW = doc.scrollWidth, innerW = window.innerWidth;
      return {
        bodySize, maxHead, h1Bottom: h1r ? h1r.bottom : null, h1Top: h1r ? h1r.top : null,
        ctaFold, sigAboveFold, bigMediaCount: bigMedia.length, bigMediaAboveFold,
        shadows, scrollW, innerW, vw, vh,
        title: document.title, wordsHero: h1 ? h1.innerText.trim().split(/\s+/).length : 0,
        h1w: h1r ? h1r.width : 0,
        fontFaces: [...document.fonts].map(f => f.family + ':' + f.status)
      };
    });

    // screenshots: the first screen (what the fold checks judge) and the full page
    const foldShot = path.join(outDir, `${base}-fold.png`);
    await page.screenshot({ path: foldShot });
    shots.push(foldShot);
    const deskShot = path.join(outDir, `${base}-desktop.png`);
    await page.screenshot({ path: deskShot, fullPage: true });
    shots.push(deskShot);

    // mobile
    const mpage = await browser.newPage();
    await mpage.setViewport({ width: 390, height: 844, deviceScaleFactor: 1, isMobile: true });
    await mpage.goto(url, { waitUntil: 'load', timeout: 30000 }).catch(() => {});
    await mpage.evaluate(() => document.fonts && document.fonts.ready).catch(() => {});
    await scrollThrough(mpage);
    await new Promise(res => setTimeout(res, 400));
    const mob = await mpage.evaluate(() => ({ scrollW: document.documentElement.scrollWidth, innerW: window.innerWidth }));
    await mpage.screenshot({ path: path.join(outDir, `${base}-mobile-fold.png`) });
    const mobShot = path.join(outDir, `${base}-mobile.png`);
    await mpage.screenshot({ path: mobShot, fullPage: true });
    shots.push(mobShot);

    // R1 display ratio
    const ratio = info.maxHead / info.bodySize;
    r.push(ratio >= 3.0
      ? stamp('PASS', 'R1', `display ratio ${ratio.toFixed(1)}× (${Math.round(info.maxHead)}px head vs ${info.bodySize}px body) — big enough`)
      : ratio >= 2.2
        ? stamp('WARN', 'R1', `display ratio ${ratio.toFixed(1)}× — could be bolder. Push one heading past 3× body`)
        : stamp('FAIL', 'R1', `display ratio ${ratio.toFixed(1)}× — bland. Biggest heading is ${Math.round(info.maxHead)}px against ${info.bodySize}px body`));

    // R2 horizontal overflow
    r.push(info.scrollW <= info.innerW + 1
      ? stamp('PASS', 'R2', 'no horizontal overflow at 1440')
      : stamp('FAIL', 'R2', `horizontal overflow at 1440: ${info.scrollW}px content vs ${info.innerW}px window`));
    r.push(mob.scrollW <= mob.innerW + 1
      ? stamp('PASS', 'R2b', 'no horizontal overflow at 390')
      : stamp('FAIL', 'R2b', `horizontal overflow at 390: ${mob.scrollW}px vs ${mob.innerW}px`));

    // R3 hero fold
    const foldOK = info.h1Bottom !== null && info.h1Bottom <= info.vh && info.h1Top < info.vh && info.ctaFold;
    r.push(foldOK
      ? stamp('PASS', 'R3', 'headline and an action fit above the fold at 1440×900')
      : stamp('FAIL', 'R3', `hero does not fit the fold (h1 bottom ${info.h1Bottom === null ? 'n/a' : Math.round(info.h1Bottom)}px, cta in fold: ${info.ctaFold})`));

    // R4 signature visible
    r.push(info.sigAboveFold
      ? stamp('PASS', 'R4', 'signature element sits above the fold')
      : stamp('WARN', 'R4', 'signature element is not in the first screen — the poster rule wants it there'));

    // R5 big custom visual
    r.push((info.bigMediaCount > 0 || info.maxHead >= 100)
      ? stamp('PASS', 'R5', `big visual present (${info.bigMediaCount} large media block(s), max head ${Math.round(info.maxHead)}px)`)
      : stamp('FAIL', 'R5', 'no big visual: no media ≥45% viewport width and no headline ≥100px'));

    // R6 shadows
    r.push(info.shadows > 3
      ? stamp('WARN', 'R6', `${info.shadows} elements with box-shadow — template smell. Flatten all but one`)
      : stamp('PASS', 'R6', `box-shadow count ${info.shadows}`));

    // R7 title
    r.push(info.title && info.title.length > 2
      ? stamp('PASS', 'R7', `title: ${info.title}`)
      : stamp('WARN', 'R7', 'missing page title'));

    // R8 web fonts actually load (a failed face means fallback text or no text at all)
    const errFaces = (info.fontFaces || []).filter(x => /:error$/.test(x));
    if (errFaces.length) r.push(stamp('FAIL', 'R8', `web font failed to load: ${errFaces.join(', ')} — check the @font-face paths, the local server, or that this machine has fontconfig`));
    else if (info.fontFaces && info.fontFaces.length) r.push(stamp('PASS', 'R8', `fonts loaded: ${[...new Set(info.fontFaces)].join(', ')}`));
    else r.push(stamp('PASS', 'R8', 'no webfonts declared (system fonts only)'));

    // R9 text actually paints (zero-width headline = fonts or CSS hiding it)
    r.push(info.h1w > 20
      ? stamp('PASS', 'R9', `headline paints (${Math.round(info.h1w)}px wide)`)
      : stamp('FAIL', 'R9', 'headline has no visible width — text is not rendering (missing font or hidden element)'));

    return { results: r, shots, info };
  } finally {
    await browser.close();
    server.close();
  }
}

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

  // print report
  const fails = results.filter(x => x.level === 'FAIL');
  const warns = results.filter(x => x.level === 'WARN');
  console.log(`\nTASTY GATE — ${file}${opt('render') ? ' (rendered)' : ' (static only, add --render)'}\n`);
  for (const x of results) {
    const mark = x.level === 'FAIL' ? '✘' : x.level === 'WARN' ? '▲' : '✔';
    console.log(`  ${mark} ${x.id.padEnd(3)} ${x.msg}`);
  }
  if (info) console.log(`\n  measured: max head ${Math.round(info.maxHead)}px · body ${info.bodySize}px · shadows ${info.shadows} · words in h1 ${info.wordsHero}`);
  if (shots.length) console.log(`  shots: ${shots.join(', ')}`);
  console.log(`\n  ${fails.length} FAIL · ${warns.length} WARN · ${results.length - fails.length - warns.length} PASS`);
  if (fails.length) console.log('\n  Fix every FAIL before shipping. Fix or waive every WARN with a one-line reason in the brief.');
  process.exit(fails.length ? 1 : 0);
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
}

// ─────────────────────────────────────────────────────────────── main

const commands = { deal: cmdDeal, log: cmdLog, check: cmdCheck, shot: cmdShot, worlds: cmdWorlds };
if (!cmd || cmd === '--help' || cmd === '-h' || !commands[cmd]) {
  console.log('tasty — design skill for sites with a point of view\n');
  console.log('  tasty.mjs deal  --subject "<what>" [--log tasty-log.json]   deal three worlds that clear the log');
  console.log('  tasty.mjs check <page.html> [--render] [--log tasty-log.json]  run the gate (static + rendered)');
  console.log('  tasty.mjs shot  <page.html> [--out shots]                  screenshot desktop + mobile');
  console.log('  tasty.mjs log   --entry \'<json>\' [--log tasty-log.json]   record a build');
  console.log('  tasty.mjs worlds                                           print the world catalog');
  process.exit(cmd && cmd !== '--help' && cmd !== '-h' ? 1 : 0);
}
await commands[cmd]();
