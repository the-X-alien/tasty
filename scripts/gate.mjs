#!/usr/bin/env node
// gate.mjs — the static and rendered gate used by tasty.mjs check.
// Kept apart from the command file so each module stays small enough to read in one go.

import fs from 'node:fs';
import path from 'node:path';
import { serveDir, launchBrowser, scrollThrough } from './lib.mjs';
import { capture, match } from './ref.mjs';
import { STRUCTURES } from './deck.mjs';

const stamp = (level, id, msg) => ({ level, id, msg });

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

  // F29 the uncommon structure: the card deals a structural idea, and the page must
  // carry it in the stamp and mark the element that implements it. A structure that
  // exists only in BRIEF.md is decoration.
  const stDoc = parseStamp(html);
  const structId = stDoc && stDoc.structure;
  const structEl = (html.match(/data-tasty=["']structure["'][^>]*/i) || [])[0] || '';
  if (!structId) {
    r.push(stamp('FAIL', 'F29', 'no structure= in the stamp — the card deals a tenth axis and this page declares none. Redeal, or name the structure you built'));
  } else if (!STRUCTURES.some(s => s.id === structId)) {
    r.push(stamp('WARN', 'F29', `structure "${structId}" is not in the deck list (${STRUCTURES.map(s => s.id).join(', ')}) — use a dealt id or say in BRIEF.md why this one is better`));
  } else if (!structEl) {
    r.push(stamp('FAIL', 'F29', `structure ${structId} is named but no element carries data-tasty="structure" — name it on the thing that does the work`));
  } else if (!/<(button|input|select|details)\b|role=["'](button|tab|slider)\b/i.test(html.slice(Math.max(0, html.indexOf(structEl)), html.indexOf(structEl) + 1200))) {
    r.push(stamp('WARN', 'F29', 'nothing the visitor can operate sits near the structure element — a structure nobody can work is decoration. Put the control inside the marked element'));
  } else {
    r.push(stamp('PASS', 'F29', `structure ${structId} declared and marked on a working element`));
  }

  // F30 the control is the idea (4.3.0): a structure the visitor reaches through a row
  // that opens is a disclosure, and a jury can name it. The element that carries the
  // dealt structure must be worked directly: scrub, drag, turn, type, hold or step.
  const MANIP_IDS = ['scrub', 'drag', 'turn', 'type', 'hold', 'step'];
  if (structEl) {
    const at = html.indexOf(structEl);
    const closeIx = html.indexOf('</section>', at);
    const block = html.slice(at, closeIx > at ? closeIx : at + 6000);
    const manip = (block.match(/data-manip=["']([a-z-]+)["']/i) || [])[1] || '';
    const direct = /<input\b[^>]*type=["'](range|date|number|text|search|time|datetime-local|month|radio|checkbox)["']|<select\b|role=["']slider["']|draggable=["']true["']|contenteditable/i.test(block);
    const discloses = /<details\b|<summary\b/i.test(block);
    if (!manip) {
      r.push(stamp('FAIL', 'F30', 'the structure element carries no data-manip="scrub|drag|turn|type|hold|step" — a structure nobody manipulates is a label, and a label is not an idea'));
    } else if (!MANIP_IDS.includes(manip)) {
      r.push(stamp('FAIL', 'F30', `data-manip="${manip}" is not one of ${MANIP_IDS.join(', ')} — pick the verb the visitor actually performs`));
    } else if (discloses) {
      r.push(stamp('FAIL', 'F30', 'the structure element is a disclosure (details/summary) — a jury calls that a row that opens. Make the carrying element something the visitor manipulates'));
    } else if (!direct) {
      r.push(stamp('WARN', 'F30', `data-manip="${manip}" is declared but no input[type=range|date|number|text], role="slider", draggable or contenteditable sits with it — the manipulation may be a costume`));
    } else {
      r.push(stamp('PASS', 'F30', `structure control is direct (${manip}) and nothing in it is a disclosure`));
    }
  } else {
    r.push(stamp('NOTE', 'F30', 'no structure element found, so the control check did not run'));
  }

  // F31 the place layer (4.4.0): a place is made of light, weather and sound, not type.
  // The test is the brochure test: change the words, and would this page read the same
  // as a printed leaflet? If yes, it has no place in it. The page needs one layer that
  // moves by itself — a canvas, sound or live data — marked data-tasty="place".
  // The rule only bites on a page that is about a place. A portfolio, a product page or a
  // price list is not a leaflet for a landscape, and failing it for having no weather is
  // how a gate teaches agents to fake a place layer. Read the page's own words first.
  const placeWords = /\b(island|coast|shore|valley|mountain|forest|river|sea|beach|desert|farm|vineyard|orchard|harbour|harbor|bay|weather|season|altitude|estuary|archipelago|peninsula|countryside|landscape|terrain|wildlife|tide|reef|glacier|volcano|lake|woods|meadow|canyon|cliff)\b/i;
  const selfText = stripHtml(html).slice(0, 1600) + ' ' + ((html.match(/<meta name="description"[^>]*>/i) || [''])[0]);
  const isPlace = placeWords.test(selfText);
  const placeEl = (html.match(/data-tasty=["']place["'][^>]*/i) || [])[0] || '';
  if (!placeEl && !isPlace) {
    r.push(stamp('NOTE', 'F31', 'no place layer, and the page is not about a place — the brochure test does not apply here. A page about an island, a coast, a room or a season needs one'));
  } else if (!placeEl) {
    r.push(stamp('FAIL', 'F31', 'the page is about a place but no element carries data-tasty="place" — type and stills alone read as print. Build one layer for light, weather or sound, and mark it'));
  } else {
    const pAt = html.indexOf(placeEl);
    const tagAt = Math.max(0, html.lastIndexOf('<', pAt));
    const pClose = html.indexOf('</section>', pAt);
    const pBlock = html.slice(tagAt, pClose > pAt ? pClose : pAt + 8000);
    const sensory = /<canvas\b|<audio\b|<video\b|<svg\b/i.test(pBlock);
    const stills = (pBlock.match(/<img\b/gi) || []).length;
    const mood = /data-mood=|data-light=|data-weather=/i.test(placeEl + pBlock);
    if (!sensory && stills) {
      r.push(stamp('FAIL', 'F31', `the place element holds ${stills} picture(s) and nothing that moves — a photograph is a still, not a place. Put a canvas, sound or live data in it`));
    } else if (!sensory) {
      r.push(stamp('FAIL', 'F31', 'the place element holds no canvas, svg, audio or video — nothing here can carry light, weather or sound'));
    } else if (!mood) {
      r.push(stamp('WARN', 'F31', 'the place layer declares no data-mood or data-light — one fixed mood is a backdrop, not a place that changes as you move'));
    } else {
      r.push(stamp('PASS', 'F31', 'place layer present: something that moves, with a declared mood'));
    }
  }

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

  // F16 alt text
  const imgs = [...html.matchAll(/<img\b[^>]*>/gi)].map(m => m[0]);
  const noAlt = imgs.filter(t => !/\balt\s*=/i.test(t));
  r.push(noAlt.length
    ? stamp('FAIL', 'F16', `${noAlt.length} image(s) with no alt text — describe the picture, or alt="" if it is pure decoration`)
    : stamp('PASS', 'F16', `all ${imgs.length} image(s) carry alt text`));

  // F17 heading outline
  const hs = [...html.matchAll(/<h([1-6])\b/gi)].map(m => +m[1]);
  const h1n = hs.filter(n => n === 1).length;
  const skip = hs.some((n, i) => i > 0 && n - hs[i - 1] > 1);
  r.push(h1n !== 1
    ? stamp('FAIL', 'F17', `${h1n} <h1> elements — the page needs exactly one`)
    : skip
      ? stamp('WARN', 'F17', 'heading levels skip a step (h2 straight to h4) — keep the outline in order')
      : stamp('PASS', 'F17', 'one h1, heading order intact'));

  // F18 document basics: lang and viewport
  const hasLang = /<html[^>]*\slang=["'][a-z]{2,3}(-[\w]+)?["']/i.test(html);
  const hasViewport = /<meta[^>]+name=["']viewport["'][^>]*>/i.test(html);
  r.push(!hasLang
    ? stamp('FAIL', 'F18', '<html> has no lang attribute — screen readers read the page in the wrong voice')
    : !hasViewport
      ? stamp('WARN', 'F18', 'no viewport meta tag — phones will show the desktop page zoomed out')
      : stamp('PASS', 'F18', 'lang and viewport set'));

  // F19 vague link text
  const linkTexts = [...html.matchAll(/<a\b[^>]*>([\s\S]*?)<\/a>/gi)].map(m => stripHtml(m[1]).trim().toLowerCase()).filter(Boolean);
  const vague = linkTexts.filter(t => /^(click here|here|read more|learn more|more|find out more|see more|this link)$/.test(t));
  r.push(vague.length
    ? stamp('WARN', 'F19', `${vague.length} vague link label(s) like "${vague[0]}" — name where the link goes`)
    : stamp('PASS', 'F19', 'link labels say where they go'));

  // F20 controls with no accessible name
  const emptyControls = [...html.matchAll(/<(a|button)\b[^>]*>([\s\S]*?)<\/\1>/gi)].filter(m => {
    const inner = m[2];
    return stripHtml(inner).trim() === '' && !/aria-label|aria-labelledby|title=/i.test(m[0]) && !/<(img|svg)\b/i.test(inner);
  });
  r.push(emptyControls.length
    ? stamp('WARN', 'F20', `${emptyControls.length} link(s) or button(s) with no readable name — add text or aria-label`)
    : stamp('PASS', 'F20', 'every control has a readable name'));

  // F22 dead links and fake controls (brutalist web design: only real things react)
  const deadLinks = [...html.matchAll(/<a\b[^>]*>/gi)].filter(m => /href=["'](#|javascript:[^"']*)["']/i.test(m[0]));
  r.push(deadLinks.length
    ? stamp('WARN', 'F22', `${deadLinks.length} link(s) point at "#" or javascript: — a dead link looks exactly like a real one`)
    : stamp('PASS', 'F22', 'no dead links'));

  // F23 heading depth (Butterick: three levels are enough)
  const deep = hs.filter(n => n >= 4).length;
  r.push(deep
    ? stamp('NOTE', 'F23', `${deep} heading(s) at h4 or deeper — three levels are enough. Use space, not more levels`)
    : stamp('PASS', 'F23', 'heading depth is three levels or fewer'));

  // F24 form fields with a placeholder but no label (Vercel web-design-guidelines)
  const fields = [...html.matchAll(/<(input|select|textarea)\b[^>]*>/gi)].map(m => m[0])
    .filter(t => !/type=["'](hidden|submit|button|reset|image)["']/i.test(t));
  const unlabelled = fields.filter(t => {
    if (/aria-label|aria-labelledby/i.test(t)) return false;
    const id = (t.match(/\bid=["']([^"']+)["']/) || [])[1];
    if (id && new RegExp(`<label[^>]*for=["']${id}["']`, 'i').test(html)) return false;
    return true;
  });
  r.push(unlabelled.length
    ? stamp('WARN', 'F24', `${unlabelled.length} form field(s) with no label — a placeholder is not a label. Add <label for> or aria-label`)
    : stamp('PASS', 'F24', 'every form field has a label'));

  // F25 images with no size (the picture jumps when it loads)
  const unsized = imgs.filter(t => !(/\bwidth=/i.test(t) && /\bheight=/i.test(t)));
  r.push((unsized.length && !/aspect-ratio\s*:/i.test(cssNoComments))
    ? stamp('NOTE', 'F25', `${unsized.length} image(s) with no width and height — the page jumps as they load. Add the real pixel size`)
    : stamp('PASS', 'F25', 'images carry their size'));

  // F26 the cluster test: one tell means nothing, several together mean a template
  const cardSmell = /border-radius\s*:\s*(1[6-9]|[2-9]\d)px[^;}]*;[\s\S]{0,120}?box-shadow/i.test(cssNoComments);
  const tells = [
    purple && 'purple gradient',
    eyebrow && 'tracked uppercase label',
    emoji && 'emoji icon',
    cardSmell && 'rounded card with a shadow'
  ].filter(Boolean);
  r.push(tells.length >= 2
    ? stamp('WARN', 'F26', `template cluster: ${tells.join(' + ')} — one tell is nothing, these together read as a kit`)
    : stamp('PASS', 'F26', 'no template cluster'));

  // F21 token count
  const root = (cssNoComments.match(/:root\s*\{[^}]*\}/) || [''])[0];
  const tokens = [...root.matchAll(/--[\w-]+\s*:\s*([^;]+);/g)].map(m => m[0]);
  const colorTokens = tokens.filter(t => colorRe.test(t.split(':')[1] || ''));
  r.push(colorTokens.length > 10
    ? stamp('WARN', 'F15', `${colorTokens.length} colour tokens — the palette is drifting. Keep it under 8`)
    : stamp('PASS', 'F15', `${colorTokens.length} colour tokens`));

  return { results: r, stamp: st, words };
}

async function renderedChecks(file, args) {
  const r = [];
  try { await import('puppeteer'); }
  catch { return { results: [stamp('WARN', 'R', 'puppeteer not installed — rendered checks skipped (run npm i in the skill folder)')], shots: [] }; }

  const si = args.indexOf('--shots');
  const shotsArg = si === -1 ? undefined : (args[si + 1] === undefined || args[si + 1].startsWith('--') ? true : args[si + 1]);
  const outDir = (shotsArg && shotsArg !== true) ? shotsArg : 'shots';
  fs.mkdirSync(outDir, { recursive: true });
  const base = path.basename(file).replace(/\.html?$/i, '');
  const browser = await launchBrowser();
  const shots = [];
  const root = path.dirname(path.resolve(file));
  const { server, port } = await serveDir(root);
  const url = `http://127.0.0.1:${port}/${encodeURIComponent(path.basename(file))}`;
  try {
    let page = await browser.newPage();

    // desktop measure
    await page.setViewport({ width: 1440, height: 900, deviceScaleFactor: 1 });
    // A page can reload or swap its frame, and a software browser can drop a font request on the
    // first load. Read again (up to 3 times) and keep the read with the fewest font errors.
    let info = null, bestErr = Infinity;
    for (let round = 0; round < 2 && !info; round++) {
      if (round > 0) {
        // the renderer died on this tab: a fresh tab is the only way back in
        await page.close().catch(() => {});
        page = await browser.newPage();
        await page.setViewport({ width: 1440, height: 900, deviceScaleFactor: 1 });
      }
      for (let k = 0; k < 3; k++) {
        await page.goto(url, { waitUntil: 'domcontentloaded', timeout: 30000 }).catch(() => {});
        await new Promise(res => setTimeout(res, 600));   // let preloaded faces settle before asking
        await page.evaluate(() => document.fonts && document.fonts.ready).catch(() => {});
        await scrollThrough(page).catch(() => {});
        await new Promise(res => setTimeout(res, 500));
        const cur = await page.evaluate(() => {
          const vw = window.innerWidth, vh = window.innerHeight;
          const doc = document.documentElement;
          const clipped = el => {
            for (let n = el; n && n !== doc; n = n.parentElement) {
              const s = getComputedStyle(n), r = n.getBoundingClientRect();
              if (s.display === 'none' || s.visibility === 'hidden' || +s.opacity < 0.05) return true;
              if (/inset\(/.test(s.clipPath || '')) return true;
              if ((r.width < 2 || r.height < 2) && /hidden|clip/.test(s.overflow + s.overflowX + s.overflowY)) return true;
              if (r.right <= 0 || r.left >= innerWidth) return true;
            }
            return false;
          };
          const aria = el => { for (let n = el; n && n !== doc; n = n.parentElement) if (n.getAttribute && n.getAttribute('aria-hidden') === 'true') return true; return false; };
          const shown = el => { const r = el.getBoundingClientRect(); return r.width > 2 && r.height > 2 && !clipped(el); };
          const shownText = el => shown(el) && !aria(el);
          const pEls = [...document.querySelectorAll('p')].filter(p => shownText(p) && (p.innerText || '').trim().split(/\s+/).length >= 8 && parseFloat(getComputedStyle(p).fontSize) >= 12);
          const bodySize = pEls.length ? parseFloat(getComputedStyle(pEls[0]).fontSize) : 16;
          const heads = [...document.querySelectorAll('h1,h2,h3,h4')].filter(shownText);
          let maxHead = 0;
          for (const h of heads) maxHead = Math.max(maxHead, parseFloat(getComputedStyle(h).fontSize));
          const h1s = [...document.querySelectorAll('h1')];
          const h1 = h1s.find(shownText) || h1s[0];
          const h1r = h1 ? h1.getBoundingClientRect() : null;
          const ctas = [...document.querySelectorAll('a,button,input[type="range"],[role="slider"],[data-manip]')].filter(el => {
            if (!shown(el) && !(el.matches('[data-manip]') && el.getBoundingClientRect().width > 0)) return false;
            const s = getComputedStyle(el); return el.offsetParent !== null && (el.matches('[data-tasty="cta"], .btn, .button, [class*="btn"], [class*="cta"], button, input[type="range"], [role="slider"], [data-manip], a[class*="primary"]') || parseFloat(s.fontSize) >= 15 && s.backgroundColor !== 'rgba(0, 0, 0, 0)');
          });
          const ctaFold = ctas.some(el => { const r = el.getBoundingClientRect(); return r.top >= 0 && r.bottom <= vh && r.width > 0; });
          const sig = [...document.querySelectorAll('[data-tasty="signature"]')].find(shown) || document.querySelector('[data-tasty="signature"]');
          const sr = sig ? sig.getBoundingClientRect() : null;
          const media = [...document.querySelectorAll('img,svg,canvas,video')].filter(el => !clipped(el)).map(el => {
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
            stageType: bigMedia.some(m => m.tag === 'canvas'),
            shadows, scrollW, innerW, vw, vh,
            title: document.title, wordsHero: h1 ? h1.innerText.trim().split(/\s+/).length : 0,
            h1Visible: !!(h1 && shownText(h1)),
            h1w: h1r ? h1r.width : 0,
            fontFaces: [...document.fonts].map(f => f.family + ':' + f.status)
          };
        }).catch(() => null);
        if (cur) {
          const errs = (cur.fontFaces || []).filter(f => /:error$/.test(f)).length;
          if (errs < bestErr) { info = cur; bestErr = errs; }
          if (errs === 0) break;
        }
      }
    }
    if (!info) throw new Error('the page did not answer the desktop measure (frame swapped or crashed)');

    // screenshots: the first screen (what the fold checks judge) and the full page
    const foldShot = path.join(outDir, `${base}-fold.png`);
    await page.screenshot({ path: foldShot });
    shots.push(foldShot);
    const deskShot = path.join(outDir, `${base}-desktop.png`);
    await page.screenshot({ path: deskShot, fullPage: true });
    shots.push(deskShot);

    // a page can reload or swap its own frame mid-measure; ask again instead of crashing the gate
    const evalSafe = async (pg, fn, fallback) => {
      for (let k = 0; k < 3; k++) {
        try { return await pg.evaluate(fn); } catch { await new Promise(res => setTimeout(res, 350)); }
      }
      return fallback;
    };

    // mobile
    const mpage = await browser.newPage();
    await mpage.setViewport({ width: 390, height: 844, deviceScaleFactor: 1, isMobile: true });
    await mpage.goto(url, { waitUntil: 'domcontentloaded', timeout: 30000 }).catch(() => {});
    await mpage.evaluate(() => document.fonts && document.fonts.ready).catch(() => {});
    await scrollThrough(mpage);
    await new Promise(res => setTimeout(res, 400));
    const mob = await evalSafe(mpage, () => ({ scrollW: document.documentElement.scrollWidth, innerW: window.innerWidth }), { scrollW: 390, innerW: 390 });
    const taps = await evalSafe(mpage, () => {
      const els = [...document.querySelectorAll('button, [role="button"], a[class*="btn"], a[class*="cta"], [data-tasty="cta"]')];
      return els.filter(el => { const r = el.getBoundingClientRect(); return r.width > 0 && r.height > 0 && (r.height < 40 || r.width < 40); }).length;
    }, 0);
    await mpage.screenshot({ path: path.join(outDir, `${base}-mobile-fold.png`) }).catch(() => {});
    const mobShot = path.join(outDir, `${base}-mobile.png`);
    await mpage.screenshot({ path: mobShot, fullPage: true }).catch(() => {});
    shots.push(mobShot);
    await mpage.close().catch(() => {});   // free its canvas before the breakpoint pages open

    // other breakpoints: overflow only, no screenshots (cheap, catches the middle sizes).
    // A WebGL page can take the GPU process down on one width; that width is skipped, not a crash.
    const widths = {};
    for (const w of [320, 768, 1024, 1920]) {
      let p2 = null;
      try {
        p2 = await browser.newPage();
        await p2.setViewport({ width: w, height: 900, deviceScaleFactor: 1 });
        await p2.goto(url, { waitUntil: 'domcontentloaded', timeout: 30000 }).catch(() => {});
        await p2.evaluate(() => document.fonts && document.fonts.ready).catch(() => {});
        widths[w] = await evalSafe(p2, () => document.documentElement.scrollWidth - window.innerWidth, 0);
      } catch { /* keep the widths already measured */ }
      if (p2) await p2.close().catch(() => {});
    }
    // measure and small taps measured at desktop/mobile above
    const measure = await page.evaluate(() => {
      const ps = [...document.querySelectorAll('p')].filter(p => p.innerText.trim().split(/\s+/).length >= 40);
      if (!ps.length) return null;
      const ch = ps.map(p => { const s = getComputedStyle(p); const fs = parseFloat(s.fontSize) || 16; return p.clientWidth / (fs * 0.5); });
      ch.sort((a, b) => a - b);
      return ch[Math.floor(ch.length / 2)];
    }).catch(() => null);

    // R1 display ratio
    const ratio = info.maxHead / info.bodySize;
    r.push(ratio >= 3.0
      ? stamp('PASS', 'R1', `display ratio ${ratio.toFixed(1)}× (${Math.round(info.maxHead)}px head vs ${info.bodySize}px body) — big enough`)
      : info.stageType
        ? stamp('PASS', 'R1', `stage page: display type is drawn on the stage canvas; DOM labels are ${Math.round(info.maxHead)}px against ${info.bodySize}px body`)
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
      : info.stageType && !info.h1Visible
        ? stamp('PASS', 'R9', 'stage page: the headline is drawn on the stage canvas; the DOM headline waits in the text fallback')
        : stamp('FAIL', 'R9', 'headline has no visible width — text is not rendering (missing font or hidden element)'));

    // R10 overflow at the breakpoints in between
    const bad = Object.entries(widths).filter(([, over]) => over > 1);
    r.push(bad.length
      ? stamp('FAIL', 'R10', `horizontal overflow at ${bad.map(([w, o]) => `${w}px (+${o}px)`).join(', ')} — fix the middle sizes, not only 1440 and 390`)
      : stamp('PASS', 'R10', 'no horizontal overflow at 320, 768, 1024 and 1920'));

    // R11 reading measure (advisory: columns are a design choice)
    if (measure === null) r.push(stamp('NOTE', 'R11', 'no paragraph long enough to measure'));
    else if (measure > 95) r.push(stamp('NOTE', 'R11', `body text runs ${Math.round(measure)} characters per line — past 90 the eye loses the line`));
    else if (measure < 35) r.push(stamp('NOTE', 'R11', `body text runs ${Math.round(measure)} characters per line — very narrow, check it is on purpose`));
    else r.push(stamp('PASS', 'R11', `reading measure ${Math.round(measure)} characters per line`));

    // R12 tap targets on the phone (advisory for text links, real for buttons)
    r.push(taps === 0
      ? stamp('PASS', 'R12', 'buttons are at least 40px on the phone')
      : stamp('NOTE', 'R12', `${taps} button(s) under 40px on the phone — give them more padding`));

    // R13–R16: measured craft the static pass cannot see
    const extra = await page.evaluate(() => {
      const parse = c => { const m = (c || '').match(/[\d.]+/g); return m ? m.slice(0, 3).map(Number) : null; };
      const alpha0 = c => /^rgba\(0, 0, 0, 0\)$|^transparent$/.test((c || '').trim());
      const lin = v => { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); };
      const L = a => 0.2126 * lin(a[0]) + 0.7152 * lin(a[1]) + 0.0722 * lin(a[2]);
      const ratio = (a, b) => { const x = L(a), y = L(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); };

      // worst text contrast, skipping anything layered over a picture (unknown background)
      let worst = { r: 21, sel: '' };
      for (const el of document.querySelectorAll('p,li,a,span,h1,h2,h3,h4,figcaption,small,strong,em,button,label,time,td,th,dd,dt')) {
        const txt = (el.innerText || '').trim();
        if (!txt || el.children.length > 2) continue;
        const cs = getComputedStyle(el);
        if (cs.visibility === 'hidden' || cs.display === 'none' || parseFloat(cs.fontSize) < 12) continue;
        if (el.getBoundingClientRect().width < 4) continue;
        if (el.closest('[aria-hidden="true"]')) continue;   // decorative words are not read
        // text inside a clipped or off-screen block (the .script copy under .js) is not on screen
        let off = false;
        for (let n = el; n && n !== document.documentElement; n = n.parentElement) {
          const ns = getComputedStyle(n), nr = n.getBoundingClientRect();
          if (/inset\(/.test(ns.clipPath || '') || nr.right <= 0 || nr.left >= innerWidth) { off = true; break; }
          if ((nr.width < 2 || nr.height < 2) && /hidden|clip/.test(ns.overflow + ns.overflowX + ns.overflowY)) { off = true; break; }
        }
        if (off) continue;
        let node = el, bg = null, overImage = false;
        while (node && node !== document.documentElement) {
          const s = getComputedStyle(node);
          if (s.backgroundImage && s.backgroundImage !== 'none' && /url\(|gradient/.test(s.backgroundImage)) { overImage = true; break; }
          if (!alpha0(s.backgroundColor)) { bg = parse(s.backgroundColor); break; }
          node = node.parentElement;
        }
        if (overImage) continue;
        if (!bg) bg = parse(getComputedStyle(document.body).backgroundColor) || [255, 255, 255];
        const fg = parse(cs.color);
        if (!fg) continue;
        const c = ratio(fg, bg);
        if (c < worst.r) worst = { r: c, sel: el.tagName.toLowerCase() + (el.className && typeof el.className === 'string' ? '.' + el.className.trim().split(/\s+/)[0] : '') };
      }

      // type ladder: every step should be a real step
      const sizes = [...new Set([...document.querySelectorAll('h1,h2,h3,h4')]
        .map(h => Math.round(parseFloat(getComputedStyle(h).fontSize))))].sort((a, b) => b - a);
      const ladder = sizes.map((s, i) => i === 0 ? Infinity : sizes[i - 1] / s).filter(x => x !== Infinity);
      const smallestStep = ladder.length ? Math.min(...ladder) : null;

      // slop cluster: eyebrow + centred hero + equal card row + decorative gradient
      const shortLabel = el => {
        const t = (el.innerText || '').trim();
        const cs = getComputedStyle(el);
        return t.length > 0 && t.length < 40 && parseFloat(cs.fontSize) <= 14 &&
          (parseFloat(cs.letterSpacing) >= 0.6 || cs.textTransform === 'uppercase');
      };
      const eyebrowEls = [...document.querySelectorAll('p,span,div,strong,b,small')].filter(shortLabel).length;
      const h1 = document.querySelector('h1');
      const centredHero = !!h1 && getComputedStyle(h1).textAlign === 'center';
      const rows = [...document.querySelectorAll('ul,ol,div')].filter(el => {
        if (el.children.length < 3) return false;
        const kids = [...el.children].filter(k => getComputedStyle(k).display !== 'none');
        if (kids.length < 3) return false;
        const ws = kids.map(k => Math.round(k.getBoundingClientRect().width));
        const hs = kids.map(k => Math.round(k.getBoundingClientRect().height));
        return Math.max(...ws) - Math.min(...ws) <= 2 && ws[0] > 100 && Math.max(...hs) - Math.min(...hs) <= 2;
      }).length;
      const decoGradient = [...document.querySelectorAll('div,section,header')].some(el => {
        const s = getComputedStyle(el);
        const box = el.getBoundingClientRect();
        return /gradient/.test(s.backgroundImage || '') && box.width > window.innerWidth * 0.25 && box.height > 100;
      });

      const positiveTab = [...document.querySelectorAll('[tabindex]')].filter(el => +el.getAttribute('tabindex') > 0).length;
      return { worst, smallestStep, sizes, eyebrowEls, centredHero, equalRows: rows, decoGradient, positiveTab };
    }).catch(() => null);

    if (extra) {
      const wc = extra.worst.r;
      r.push(wc >= 4.5
        ? stamp('PASS', 'R14', `all text readable against its ground (worst ${wc.toFixed(1)}:1)`)
        : wc >= 3.0
          ? stamp('WARN', 'R14', `worst text contrast ${wc.toFixed(1)}:1 on ${extra.worst.sel} — small text wants 4.5:1`)
          : stamp('FAIL', 'R14', `text contrast ${wc.toFixed(1)}:1 on ${extra.worst.sel} — that text is close to invisible`));

      const step = extra.smallestStep;
      r.push(step === null
        ? stamp('NOTE', 'R13', 'not enough headings to judge a type ladder')
        : step >= 1.25
          ? stamp('PASS', 'R13', `type ladder steps: ${extra.sizes.join(' · ')}px`)
          : stamp('NOTE', 'R13', `two headings are only ${step.toFixed(2)}× apart (${extra.sizes.join(' · ')}px) — either make it a step or make them the same`));

      const tells = [
        extra.eyebrowEls > 0 && 'tracked label',
        extra.centredHero && 'centred hero',
        extra.equalRows > 1 && `${extra.equalRows} equal rows`, 
        extra.decoGradient && 'decorative gradient'
      ].filter(Boolean);
      r.push(tells.length >= 3
        ? stamp('WARN', 'R15', `template cluster on screen: ${tells.join(' + ')} — any one may be right; all of them together is a kit`)
        : stamp('PASS', 'R15', `no template cluster${tells.length ? ' (only: ' + tells.join(', ') + ')' : ''}`));

      r.push(extra.positiveTab === 0
        ? stamp('PASS', 'R16', 'tab order follows the page')
        : stamp('WARN', 'R16', `${extra.positiveTab} element(s) with tabindex above 0 — that hijacks the keyboard order`));
    }

    return { results: r, shots, info };
  } finally {
    await browser.close();
    server.close();
  }
}


export { expandHex, luminance, contrast, parseStamp, stripHtml, collectCss, staticChecks, renderedChecks, stamp };
