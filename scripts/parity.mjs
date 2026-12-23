#!/usr/bin/env node
// parity.mjs — the 1:1 target. Capture a real Awwwards winner, score a build against it
// page-length at a time, and print what to change next, band by band.
//
//   node scripts/parity.mjs capture --winner <slug>          capture from references/awwwards.json
//   node scripts/parity.mjs capture <url> [--id <slug>]      capture any page
//   node scripts/parity.mjs score <spec.json> <page.html> [--out shots] [--target 92]
//   node scripts/parity.mjs list                             captured references
//
// Why a second scorer: ref.mjs `match` compares one downsampled fold and three rough axes.
// That can score 90 while the pages look nothing alike. Parity compares the whole page in
// 400px bands at 720px wide, so a build that changes the ground, the rhythm or the type
// scale cannot hide behind a good fold.
// MIT. Clones are for study and measurement. Do not republish a captured site.

import fs from 'node:fs';
import path from 'node:path';
import { serveDir, launchBrowser, scrollThrough, settle, scrollStitch } from './lib.mjs';
import { bandProfile, paletteFromBands } from './parity-bands.mjs';
import { mirror } from './parity-mirror.mjs';
import { score, printScore } from './parity-score.mjs';

const HERE = path.dirname(new URL(import.meta.url).pathname);
const ROOT = path.dirname(HERE);
const OUT = path.join(ROOT, 'references', 'winners');
const DB = path.join(ROOT, 'references', 'awwwards.json');
const CLONES = path.join(ROOT, '..', 'clones');

const argv = process.argv.slice(2);
const cmd = argv[0];
function opt(k, dflt) {
  const i = argv.indexOf('--' + k);
  if (i === -1) return dflt;
  const v = argv[i + 1];
  return v === undefined || v.startsWith('--') ? true : v;
}
const slugify = u => String(u).replace(/^https?:\/\//, '').replace(/^www\./, '').replace(/[^a-z0-9]+/gi, '-').replace(/^-|-$/g, '').toLowerCase();
const hex = a => '#' + a.map(v => Math.max(0, Math.min(255, v | 0)).toString(16).padStart(2, '0')).join('');
// A page that freezes or drops frames must not hold a capture forever: every input waits at most ms.
const within = (p, ms) => Promise.race([Promise.resolve(p).catch(() => {}), new Promise(r => setTimeout(r, ms))]);
const PUBLIC_FONT_HOSTS = ['fonts.googleapis.com', 'fonts.gstatic.com', 'fonts.bunny.net', 'fonts.cdnfonts.com', 'fonts.fontshare.com', 'cdn.fontshare.com'];
const isPublicFontUrl = u => { try { const url = new URL(u); const h = url.hostname; if (PUBLIC_FONT_HOSTS.some(d => h === d || h.endsWith('.' + d))) return true; return h === 'cdn.jsdelivr.net' && /fontsource/i.test(url.pathname); } catch { return false; } };
const normFont = f => String(f || '').toLowerCase().replace(/["']/g, '').trim();

// ───────────────────────────────────────────── capture

async function capture(url, opts = {}) {
  const slug = opts.id || slugify(url);
  const dir = path.join(OUT, slug);
  fs.mkdirSync(dir, { recursive: true });
  const browser = await launchBrowser();
  const page = await browser.newPage();
  try {
    await page.setViewport({ width: 1440, height: 900, deviceScaleFactor: 1 });
    await page.setUserAgent('Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/159.0.0.0 Safari/537.36');
    await page.goto(url, { waitUntil: 'domcontentloaded', timeout: 45000 }).catch(() => {});
    await settle(page);
    await new Promise(r => setTimeout(r, opts.wait ?? 8000));
    for (const [x, y] of [[720, 400], [900, 300], [700, 500]]) {
      await within(page.mouse.move(x, y, { steps: 6 }), 3500);
      await new Promise(r => setTimeout(r, 400));
    }
    await within(scrollThrough(page), 45000);
    await new Promise(r => setTimeout(r, 1200));
    // Park the pointer in the corner, then wait for fonts and visible images. A pointer left on
    // the content opens hover menus that sit over the screenshot; a font or image still loading
    // leaves a half-drawn page that a rebuild would then be scored against.
    await within(page.mouse.move(2, 2), 2500);
    await page.evaluate(async () => {
      if (document.fonts && document.fonts.ready) await document.fonts.ready.catch(() => {});
      const imgs = [...document.images].filter(i => { const r = i.getBoundingClientRect(); return r.width > 10 && r.height > 10; });
      await Promise.race([Promise.all(imgs.map(i => i.complete ? 0 : new Promise(res => { i.onload = i.onerror = res; }))), new Promise(r => setTimeout(r, 5000))]);
    }).catch(() => {});
    await new Promise(r => setTimeout(r, 600));

    const fold = path.join(dir, 'ref-fold.png');
    const full = path.join(dir, 'ref-full.png');
    await page.screenshot({ path: fold });
    // the whole page as a visitor scrolls it, not one fullPage shot: a pinned page draws its
    // screen once and leaves the rest blank, and that blank was being scored as the site
    const stitched = await scrollStitch(page);
    fs.writeFileSync(full, Buffer.from(stitched.split(',')[1], 'base64'));

    const spec = await page.evaluate(() => {
      const vis = el => {
        const r = el.getBoundingClientRect(), s = getComputedStyle(el);
        return r.width > 2 && r.height > 2 && s.visibility !== 'hidden' && s.display !== 'none' && +s.opacity > 0.05;
      };
      const rgbs = c => {
        const m = (c || '').match(/rgba?\(([\d.]+),\s*([\d.]+),\s*([\d.]+)(?:,\s*([\d.]+))?/);
        if (!m) return null;
        // a transparent background is no colour: rgba(0,0,0,0) must not read as #000000
        if (m[4] !== undefined && +m[4] < 0.05) return null;
        return '#' + [+m[1], +m[2], +m[3]].map(v => Math.round(v).toString(16).padStart(2, '0')).join('');
      };
      const areas = new Map();
      for (const el of document.querySelectorAll('body *')) {
        if (!vis(el)) continue;
        const r = el.getBoundingClientRect(), s = getComputedStyle(el);
        const w = Math.min(r.width, innerWidth) * Math.min(r.height, 4000);
        for (const [c, k] of [[s.backgroundColor, 1], [s.color, 0.22]]) {
          const h = rgbs(c);
          if (!h || (c.startsWith('rgba') && /,\s*0?\.\d+\)/.test(c))) continue;
          areas.set(h, (areas.get(h) || 0) + w * k);
        }
      }
      const palette = [...areas].sort((a, b) => b[1] - a[1]).slice(0, 12).map(([hex, w]) => ({ hex, w }));

      const fam = f => (f || '').split(',')[0].replace(/["']/g, '').trim();
      const sizes = new Map(), fams = new Map();
      for (const el of [...document.querySelectorAll('h1,h2,h3,h4,p,li,a,button,nav,small')].filter(vis).slice(0, 600)) {
        const s = getComputedStyle(el);
        const size = Math.round(parseFloat(s.fontSize));
        if (!size) continue;
        sizes.set(size, (sizes.get(size) || 0) + 1);
        fams.set(fam(s.fontFamily), (fams.get(fam(s.fontFamily)) || 0) + 1);
      }
      const h1 = document.querySelector('h1');
      const bodyP = [...document.querySelectorAll('p')].find(p => (p.innerText || '').trim().length > 40);
      const bodySize = bodyP ? Math.round(parseFloat(getComputedStyle(bodyP).fontSize)) : 16;

      // section map, with the colour and the type that fill it.
      // A site built inside one scroll wrapper hides every band under a single div, so step
      // through wrappers that cover most of the page before taking the blocks inside them.
      const secEls = (() => {
        const docH = document.documentElement.scrollHeight;
        let host = document.querySelector('main') || document.body;
        for (let d = 0; d < 6; d++) {
          const kids = [...host.children].filter(vis).filter(k => k.getBoundingClientRect().height >= 30);
          if (!kids.length) break;
          const tall = kids.slice().sort((a, b) => b.getBoundingClientRect().height - a.getBoundingClientRect().height)[0];
          const th = tall.getBoundingClientRect().height;
          if (kids.length === 1 || th > docH * 0.85 || (host === document.body && th > docH * 0.6)) { host = tall; continue; }
          return kids;
        }
        return [...host.children].filter(vis).filter(k => k.getBoundingClientRect().height >= 30);
      })();
      const sections = secEls.slice(0, 30).map(el => {
          const r = el.getBoundingClientRect();
          const s = getComputedStyle(el);
          const heads = [...el.querySelectorAll('h1,h2,h3')].filter(vis);
          const maxSize = heads.length ? Math.max(...heads.map(h => parseFloat(getComputedStyle(h).fontSize))) : null;
          const firstHead = heads[0];
          return {
            tag: el.tagName.toLowerCase(),
            y: Math.round(r.top + scrollY), h: Math.round(r.height),
            bg: rgbs(s.backgroundColor),
            image: !!el.querySelector('img,video,canvas,picture'),
            canvas: !!el.querySelector('canvas'),
            video: !!el.querySelector('video'),
            maxSize: maxSize ? Math.round(maxSize) : null,
            font: firstHead ? fam(getComputedStyle(firstHead).fontFamily) : null,
            text: (el.innerText || '').trim().replace(/\s+/g, ' ').slice(0, 120) || (el.querySelector('img')?.alt || '').trim().slice(0, 80) || (el.className || '').toString().split(' ')[0]
          };
        });

      const media = {
        img: document.querySelectorAll('img').length,
        video: document.querySelectorAll('video').length,
        canvas: document.querySelectorAll('canvas').length,
        svg: document.querySelectorAll('svg').length,
        webgl: [...document.querySelectorAll('canvas')].some(c => { try { return !!(c.getContext('webgl2') || c.getContext('webgl')); } catch { return true; } })
      };
      const sticky = [...document.querySelectorAll('*')].filter(el => ['fixed', 'sticky'].includes(getComputedStyle(el).position) && vis(el)).length;
      const faces = [], fontRules = [], publicCss = [];
      for (const sheet of document.styleSheets) {
        try { for (const r of sheet.cssRules) if (r.type === CSSRule.FONT_FACE_RULE) {
          const f = r.style.getPropertyValue('font-family').replace(/["']/g, '').trim();
          if (f && !faces.includes(f)) faces.push(f);
          const srcs = (r.style.getPropertyValue('src') || '').match(/url\(["']?([^"')]+)/g) || [];
          if (f) for (const s of srcs) fontRules.push({ f, url: s.replace(/^url\(["']?/, '').replace(/["']$/, '') });
        } } catch { if (sheet.href) publicCss.push(sheet.href); }
      }
      // live text length and how much of the page big media covers: a page whose words are
      // baked into pictures must be named as such, not scored as if live type could match it.
      const textChars = (document.body.innerText || '').trim().length;
      const docH = document.documentElement.scrollHeight;
      let mediaArea = 0;
      for (const el of document.querySelectorAll('img,video,canvas')) {
        if (!vis(el)) continue;
        const r = el.getBoundingClientRect();
        const mx0 = Math.max(0, r.left), mx1 = Math.min(innerWidth, r.right);
        const my0 = Math.max(0, r.top + scrollY), my1 = Math.min(docH, r.bottom + scrollY);
        if (mx1 > mx0 && my1 > my0) mediaArea += (mx1 - mx0) * (my1 - my0);
      }
      const mediaShare = Math.round(Math.min(100, mediaArea / Math.max(1, innerWidth * docH) * 100));
      // Exact geometry across the whole page: this is what a 1:1 rebuild is built from.
      // Without it the agent guesses padding, and guessing is why builds stop looking alike.
      // A long page needs its blueprint all the way down, so keep blocks to the end, not just
      // the first screen; words, media and big structural blocks only, duplicate rects dropped.
      const boxes = [...document.querySelectorAll('body *')].filter(vis)
        .filter(el => !el.matches('br,meta,link,style,script'))
        .map(el => {
          const r = el.getBoundingClientRect(), s = getComputedStyle(el);
          const own = [...el.childNodes].filter(n => n.nodeType === 3).map(n => n.textContent.trim()).filter(Boolean).join(' ');
          return {
            tag: el.tagName.toLowerCase(),
            cls: (el.className || '').toString().slice(0, 40),
            x: Math.round(r.left), y: Math.round(r.top), w: Math.round(r.width), h: Math.round(r.height),
            font: fam(s.fontFamily), size: Math.round(parseFloat(s.fontSize)), weight: s.fontWeight,
            colour: rgbs(s.color), bg: rgbs(s.backgroundColor),
            transform: s.transform !== 'none' ? s.transform.slice(0, 60) : null,
            text: own.slice(0, 70),
            media: el.matches('img,canvas,video,svg,picture') ? el.tagName.toLowerCase() : null
          };
        })
        .filter(b => b.w > 4 && b.h > 4)
        // per-letter spans (split-text headlines) hide the real blocks: drop the tiny ones
        .filter(b => !(b.tag === 'span' && b.w < 26))
        .filter(b => b.text || b.media || /^(h[1-6]|p|a|button|li|section|header|footer|article|figure|img|video|canvas|svg)$/.test(b.tag) || (b.w >= 200 && b.h >= 60))
        .sort((a, b) => a.y - b.y || a.x - b.x);
      const seenBox = new Set();
      const boxList = boxes.filter(b => {
        const k = [b.x, b.y, b.w, b.h, b.tag, b.text, b.media].join('|');
        if (seenBox.has(k)) return false;
        seenBox.add(k);
        return true;
      }).slice(0, 650);
      // A headline set as an image has no DOM font size (it reads the body size, usually 16px).
      const bigHeadingImg = [...document.querySelectorAll('img')].filter(vis).some(i => {
        const r = i.getBoundingClientRect();
        return r.width >= 500 && r.height >= 40 && r.top + scrollY < 900;
      });
      // Big images, video and canvas: the reference's artwork. A rebuild draws its own graphic
      // in code at these boxes (SVG/canvas type, shapes, a generated still) — never a grey box.
      const artwork = [...document.querySelectorAll('img,video,canvas')].filter(vis).map(el => {
        const r = el.getBoundingClientRect();
        return {
          tag: el.tagName.toLowerCase(),
          x: Math.round(r.left), y: Math.round(r.top + scrollY), w: Math.round(r.width), h: Math.round(r.height),
          alt: (el.getAttribute('alt') || el.getAttribute('aria-label') || el.className || '').toString().split(' ')[0].slice(0, 40)
        };
      }).filter(a => a.w >= 400 && a.h >= 40).sort((a, b) => a.y - b.y || a.x - b.x).slice(0, 40);
      return {
        title: document.title,
        displayIsImage: !(h1 && h1.innerText.trim()) && bigHeadingImg,
        boxes: boxList, artwork,
        h1: h1 ? h1.innerText.trim().slice(0, 160) : '',
        palette,
        families: [...fams].sort((a, b) => b[1] - a[1]).slice(0, 10).map(([f, n]) => ({ f, n })),
        faces, faceRules: faces,
        typeScale: [...sizes].sort((a, b) => b[0] - a[0]).slice(0, 18).map(([size, n]) => ({ size, n })),
        bodySize,
        maxSize: h1 ? Math.round(parseFloat(getComputedStyle(h1).fontSize)) : bodySize,
        sections, media, sticky,
        textChars, mediaShare, fontRules, publicCss,
        height: document.documentElement.scrollHeight
      };
    });

    // public font hosts: real faces a rebuild may load for itself (fallback names never count)
    const cssFams = new Set();
    for (const href of (spec.publicCss || []).slice(0, 6)) {
      if (!isPublicFontUrl(href)) continue;
      try {
        const r = await fetch(href, { signal: AbortSignal.timeout(6000) });
        if (r.ok) { const t = await r.text(); for (const m of t.matchAll(/font-family\s*:\s*['"]?([^;'"}\n]+)/g)) cssFams.add(normFont(m[1])); }
      } catch {}
    }
    const publicFonts = [...new Set([...cssFams, ...(spec.fontRules || []).filter(r => isPublicFontUrl(r.url)).map(r => normFont(r.f))])];
    const bakedImages = { textChars: spec.textChars, mediaShare: spec.mediaShare, mostlyBaked: spec.textChars < 400 && (spec.mediaShare >= 25 || (spec.artwork || []).length >= 3) };

    const bands = await bandProfile(full);
    const { textChars, mediaShare, fontRules, publicCss, ...keepSpec } = spec;
    const specOut = {
      url, slug, captured: new Date().toISOString().slice(0, 16).replace('T', ' '),
      shots: { fold: 'ref-fold.png', full: 'ref-full.png' },
      ...keepSpec,
      publicFonts, bakedImages,
      // the palette comes from the pixels, not from CSS: a white page can sit in a black
      // body with a white overlay, and the DOM then reports black as its main colour
      palette: paletteFromBands(bands),
      bands
    };
    fs.writeFileSync(path.join(dir, 'spec.json'), JSON.stringify(specOut, null, 2) + '\n');
    return { dir, spec: specOut };
  } finally { await browser.close(); }
}

// ───────────────────────────────────────────── sync
// One winner, start to finish: measure the real page, keep a working local copy of it,
// then score the copy against the measurement. This is the "do it for every winner" loop.

function summaryMd(rows, db) {
  const done = rows.filter(r => typeof r.score === 'number');
  const avg = done.length ? Math.round(done.reduce((a, r) => a + r.score, 0) / done.length) : 0;
  const pass = done.filter(r => r.score >= 92).length;
  const lines = [
    '# Every winner, copied and scored\n',
    `Archive: ${db.count} winners (${db.updated.slice(0, 10)}). Run: ${rows.length}. Scored: ${done.length}. Pass (92+): ${pass}. Mean: ${avg}.\n`,
    '| score | winner | live site | note |',
    '|---|---|---|---|'
  ];
  for (const r of rows) {
    lines.push(`| ${typeof r.score === 'number' ? r.score : '–'} | ${r.title} | ${r.site} | ${r.error ? r.error.split('|').join('/') : ''} |`);
  }
  return lines.join('\n') + '\n';
}

async function sync(opts = {}) {
  const db = JSON.parse(fs.readFileSync(DB, 'utf8'));
  // --shard 1/2 runs half the archive, so two machines or two processes finish sooner.
  // Each shard keeps its own row file; the merged SUMMARY.json is rebuilt after each site.
  const shard = opts.shard || null;
  const all0 = (opts.from ? db.winners.slice(opts.from) : db.winners).slice(0, opts.limit || 10000);
  const winners = shard ? all0.filter((w, i) => i % shard[1] === shard[0] - 1) : all0;
  const ownPath = path.join(CLONES, shard ? `SUMMARY-${shard[0]}.json` : 'SUMMARY.json');
  const rowsPath = path.join(CLONES, 'SUMMARY.json');
  const readRows = () => {
    const seen = new Map();
    for (const f of fs.readdirSync(CLONES)) {
      if (!/^SUMMARY(-\d+)?\.json$/.test(f)) continue;
      try { for (const r of JSON.parse(fs.readFileSync(path.join(CLONES, f), 'utf8'))) seen.set(r.slug, r); } catch {}
    }
    return [...seen.values()];
  };
  const rows = fs.existsSync(ownPath) && !opts.fresh ? JSON.parse(fs.readFileSync(ownPath, 'utf8')) : [];
  const known = new Map(rows.map(r => [r.slug, r]));
  let n = 0;
  for (const w of winners) {
    n++;
    const specPath = path.join(OUT, w.slug, 'spec.json');
    const pageFile = path.join(CLONES, w.slug, 'index.html');
    const row = known.get(w.slug) || { slug: w.slug, title: w.title, site: w.site };
    if (row.score >= 92 && !opts.force) { console.log(`${String(n).padStart(3)} skip ${String(row.score).padStart(3)}  ${w.slug}`); continue; }
    try {
      if (!fs.existsSync(specPath) || opts.force) await capture(w.site, { id: w.slug });
      if (!fs.existsSync(pageFile) || opts.force) await mirror(w.site, { id: w.slug }, CLONES);
      const r = await score(specPath, pageFile, { shots: path.dirname(pageFile), target: opts.target || 92 });
      row.score = r.score; row.axes = r.axes; row.date = new Date().toISOString().slice(0, 10);
      delete row.error;
      console.log(`${String(n).padStart(3)} ${String(r.score).padStart(3)}  ${w.slug}`);
    } catch (e) {
      row.error = String(e.message).slice(0, 120);
      console.log(`${String(n).padStart(3)} FAIL ${w.slug} ${row.error}`);
    }
    known.set(w.slug, row);
    const own = winners.map(x => known.get(x.slug)).filter(Boolean);
    fs.writeFileSync(ownPath, JSON.stringify(own, null, 2) + '\n');
    const merged = readRows();
    const order = new Map(db.winners.map((x, i) => [x.slug, i]));
    merged.sort((a, b) => (order.get(a.slug) ?? 1e9) - (order.get(b.slug) ?? 1e9));
    fs.writeFileSync(rowsPath, JSON.stringify(merged, null, 2) + '\n');
    fs.writeFileSync(path.join(CLONES, 'SUMMARY.md'), summaryMd(merged, db));
  }
  const own = winners.map(x => known.get(x.slug)).filter(Boolean);
  const merged = readRows();
  const order = new Map(db.winners.map((x, i) => [x.slug, i]));
  merged.sort((a, b) => (order.get(a.slug) ?? 1e9) - (order.get(b.slug) ?? 1e9));
  fs.writeFileSync(rowsPath, JSON.stringify(merged, null, 2) + '\n');
  fs.writeFileSync(path.join(CLONES, 'SUMMARY.md'), summaryMd(merged, db));
  gallery();
  const done = merged.filter(r => typeof r.score === 'number');
  console.log(`\ndone ${done.length}/${db.count} · pass ${done.filter(r => r.score >= 92).length} · mean ${done.length ? Math.round(done.reduce((a, r) => a + r.score, 0) / done.length) : 0}`);
  console.log(`  ${path.relative(ROOT, path.join(CLONES, 'SUMMARY.md'))}`);
}

// A page that lists every copy, with its score and its first screen, so the whole run can
// be looked at in one place instead of 90 folders.
function gallery() {
  const dirs = fs.existsSync(CLONES) ? fs.readdirSync(CLONES).filter(d => fs.existsSync(path.join(CLONES, d, 'index.html'))) : [];
  const rows = dirs.map(d => {
    let meta = {}, parity = {};
    try { meta = JSON.parse(fs.readFileSync(path.join(CLONES, d, 'MIRROR.json'), 'utf8')); } catch {}
    try { parity = JSON.parse(fs.readFileSync(path.join(CLONES, d, 'PARITY.json'), 'utf8')); } catch {}
    return { d, meta, parity };
  }).sort((a, b) => (b.parity.score || 0) - (a.parity.score || 0));
  const card = r => {
    const shot = `${r.d}/${path.basename(r.parity.shots?.build || 'index-parity-full.png')}`;
    return `<a class="c" href="${r.d}/index.html"><div class="s">${r.parity.score ?? '–'}</div>` +
      `<img src="${shot}" loading="lazy" alt="">` +
      `<h2>${(r.meta.title || r.d).slice(0, 48)}</h2><p>${r.meta.url || ''}</p>` +
      `<span>${r.parity.axes ? Object.entries(r.parity.axes).map(([k, v]) => k[0].toUpperCase() + ' ' + v).join(' · ') : 'not scored'}</span></a>`;
  };
  const html = `<!doctype html><meta charset="utf-8"><title>Tasty — copies of the winners</title>
<style>
:root{color-scheme:dark}
body{margin:0;padding:40px;background:#111;color:#f2efe9;font:15px/1.5 ui-sans-serif,system-ui,sans-serif}
h1{font-size:28px;font-weight:600;letter-spacing:-.02em;margin:0 0 6px}
p.lead{margin:0 0 32px;color:#8b8880;max-width:60ch}
.grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(320px,1fr));gap:28px}
.c{display:block;text-decoration:none;color:inherit;position:relative}
.c img{width:100%;aspect-ratio:16/10;object-fit:cover;object-position:top;border-radius:4px;background:#1a1a1a;display:block}
.c h2{font-size:15px;margin:10px 0 2px;font-weight:600}
.c p{margin:0;font-size:12px;color:#7d7a72;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.c span{font-size:11px;color:#5f5d58;letter-spacing:.04em;text-transform:uppercase}
.s{position:absolute;top:8px;left:8px;background:#f2efe9;color:#111;font-weight:700;font-size:13px;padding:2px 7px;border-radius:3px}
</style>
<h1>Copies of the winners</h1>
<p class="lead">${rows.length} Sites of the Day, kept as working pages with their own files, sorted by parity score.</p>
<div class="grid">${rows.map(card).join('')}</div>`;
  const out = path.join(CLONES, 'index.html');
  fs.mkdirSync(CLONES, { recursive: true });
  fs.writeFileSync(out, html);
  return out;
}

// ───────────────────────────────────────────── main

// guide: the measured blueprint a 1:1 build is drawn from, not guessed at.
function cmdGuide(specArg) {
  let specPath = specArg;
  if (!specPath) { console.error('usage: parity.mjs guide <slug|spec.json>'); process.exit(1); }
  if (!fs.existsSync(specPath)) {
    const p = path.join(OUT, specArg, 'spec.json');
    if (!fs.existsSync(p)) { console.error(`no captured reference "${specArg}" — capture it first`); process.exit(1); }
    specPath = p;
  }
  const s = JSON.parse(fs.readFileSync(specPath, 'utf8'));
  const pad = (v, n) => String(v ?? '').padEnd(n).slice(0, n);
  console.log(`\nGUIDE — ${s.title || s.slug} · ${s.url}`);
  const ground = (s.bands && s.bands[0] && s.bands[0].ground) || (s.palette[0] || {}).hex;
  console.log(`  page ${s.height}px · ${s.displayIsImage ? 'display is an image — draw it (see ARTWORK)' : 'display ' + s.maxSize + 'px'} · body ${s.bodySize}px · ground ${ground}`);
  console.log(`  families ${s.families.slice(0, 4).map(f => f.f).join(', ')}${s.publicFonts && s.publicFonts.length ? ' · public font host: ' + s.publicFonts.join(', ') : ''}`);
  if (s.bakedImages && s.bakedImages.mostlyBaked) console.log(`  MOSTLY BAKED IMAGES — live text ${s.bakedImages.textChars} chars, images cover ${s.bakedImages.mediaShare}% of the page: draw the artwork; live type cannot match this frame`);
  console.log(`  scale ${s.typeScale.slice(0, 8).map(t => t.size).join(' / ')}`);
  const seenArt = new Set();
  const art = [...(s.artwork || []), ...(s.boxes || []).filter(b => ['img', 'video', 'canvas'].includes(b.media)).map(b => ({ tag: b.media, x: b.x, y: b.y, w: b.w, h: b.h, alt: (b.text || b.cls || '').slice(0, 40) }))]
    .filter(a => a.w >= 400 && a.h >= 40)
    .filter(a => { const k = [a.tag, a.x, a.y, a.w, a.h].join('|'); if (seenArt.has(k)) return false; seenArt.add(k); return true; })
    .sort((a, b) => a.y - b.y || a.x - b.x).slice(0, 24);
  if (s.displayIsImage || art.length) {
    console.log('\n  ARTWORK TO DRAW (images or film in the reference — no grey stand-ins)');
    for (const a of art) console.log(`   ${pad(a.tag, 6)} x${String(a.x).padStart(4)} y${String(a.y).padStart(6)} ${pad(a.w + '×' + a.h, 10)} ${a.alt || ''}`);
    console.log('   Draw an original graphic in code at these boxes: SVG/canvas type and shapes, or a generated still.');
    console.log('   Never paste the reference image. score reads pixels, so your drawn ink counts like a photo.');
  }
  console.log('\n  SECTIONS');
  for (const sec of (s.sections || [])) {
    console.log(`   ${pad(sec.tag, 8)} y${String(sec.y).padStart(6)} h${String(sec.h).padStart(5)}  ${pad(sec.bg || '', 9)} ${pad(sec.maxSize ? sec.maxSize + 'px' : '', 6)} ${pad(sec.font || '', 18)} ${sec.canvas ? 'canvas ' : ''}${sec.video ? 'video ' : ''}${sec.image ? 'media ' : ''}${sec.text.slice(0, 54)}`);
  }
  console.log('\n  BOXES (measured blocks across the whole page, exact pixels at 1440 wide)');
  for (const b of (s.boxes || [])) {
    const label = `${b.tag}${b.cls ? '.' + b.cls.split(' ')[0] : ''}`;
    console.log(`   ${pad('x' + b.x, 7)} ${pad('y' + b.y, 7)} ${pad(b.w + '×' + b.h, 10)} ${pad(label, 22)} ${pad(b.font + ' ' + b.size + '/' + b.weight, 26)} ${pad(b.colour || '', 8)} ${pad(b.bg || '', 8)} ${b.transform ? 'T ' : '  '}${b.text || b.media || ''}`);
  }
  console.log('\n  Build to these numbers. The gate that matters is parity.mjs score.');
}

async function main() {
  if (!cmd || cmd === '--help' || !['capture', 'score', 'list', 'guide', 'mirror', 'sync', 'gallery'].includes(cmd)) {
    console.log('tasty parity — capture an award winner, hold a build to it\n');
    console.log('  parity.mjs mirror <slug|url>                the real page, kept locally with its files');
    console.log('  parity.mjs mirror --all [--from N] [--limit N]   every winner in the archive');
    console.log('  parity.mjs sync [--from N] [--limit N] [--force] [--shard 1/2]  capture + copy + score every winner');
    console.log('  parity.mjs capture --winner <slug> | capture <url> [--wait ms]');
    console.log('  parity.mjs guide <slug>                    the measured blueprint to build from');
    console.log('  parity.mjs score <spec.json> <page.html> [--target 92] [--out shots]');
    console.log('  parity.mjs list');
    process.exit(cmd && cmd !== '--help' ? 1 : 0);
  }
  if (cmd === 'gallery') {
    console.log('wrote ' + path.relative(ROOT, gallery()));
    return;
  }
  if (cmd === 'sync') {
    const shardArg = opt('shard') ? String(opt('shard')).split('/').map(Number) : null;
    await sync({
      from: opt('from') ? Number(opt('from')) : 0,
      limit: opt('limit') ? Number(opt('limit')) : 0,
      force: !!opt('force'),
      shard: shardArg && shardArg.length === 2 && shardArg.every(n => n > 0) ? shardArg : null,
      target: opt('target') ? Number(opt('target')) : 92
    });
    return;
  }
  if (cmd === 'mirror') {
    const one = opt('winner') || argv.slice(1).find(a => !a.startsWith('--'));
    if (opt('all')) {
      const db = JSON.parse(fs.readFileSync(DB, 'utf8'));
      const only = opt('from') ? db.winners.slice(Number(opt('from'))) : db.winners;
      const limit = opt('limit') ? Number(opt('limit')) : db.winners.length;
      let done = 0, failed = 0;
      for (const w of only.slice(0, limit)) {
        if (fs.existsSync(path.join(CLONES, w.slug, 'index.html')) && !opt('force')) { done++; continue; }
        try {
          const { meta } = await mirror(w.site, { id: w.slug }, CLONES);
          console.log(`${(++done).toString().padStart(3)} ok   ${w.slug.padEnd(28)} ${String(meta.files).padStart(3)} files ${(meta.bytes / 1048576).toFixed(1)}MB ${meta.webgl ? 'webgl' : ''}`);
        } catch (e) { failed++; console.log(`    FAIL ${w.slug.padEnd(28)} ${String(e.message).slice(0, 60)}`); }
      }
      console.log(`\nmirrored ${done} · failed ${failed}`);
      return;
    }
    if (!one) { console.error('usage: parity.mjs mirror <slug|url> | mirror --all [--from N] [--limit N]'); process.exit(1); }
    let url = one, id = opt('id');
    if (!/^https?:/.test(one) && fs.existsSync(DB)) {
      const w = JSON.parse(fs.readFileSync(DB, 'utf8')).winners.find(x => x.slug === one || x.title.toLowerCase() === String(one).toLowerCase());
      if (w) { url = w.site; id = id || w.slug; }
    }
    const { dir, meta } = await mirror(url, { id, wait: Number(opt('wait', 9000)) }, CLONES);
    console.log(`\nmirrored ${meta.url}`);
    console.log(`  ${meta.files} files · ${(meta.bytes / 1048576).toFixed(1)}MB · ${meta.webgl ? 'webgl scene' : ''} ${meta.video ? meta.video + ' video' : ''}`);
    console.log(`  page  ${path.relative(ROOT, path.join(dir, 'index.html'))}`);
    console.log(`  score it: node scripts/parity.mjs score ${meta.slug} ${path.relative(ROOT, path.join(dir, 'index.html'))} --out ${path.relative(ROOT, dir)}`);
    return;
  }
  if (cmd === 'list') {
    const dirs = fs.existsSync(OUT) ? fs.readdirSync(OUT).filter(d => fs.existsSync(path.join(OUT, d, 'spec.json'))) : [];
    const got = new Set();
    console.log(`captured winners (${dirs.length}):`);
    for (const d of dirs) {
      const s = JSON.parse(fs.readFileSync(path.join(OUT, d, 'spec.json'), 'utf8'));
      if (s.slug) got.add(s.slug);
      console.log(`  ${d.padEnd(28)} ${s.url}  ·  ${s.maxSize}/${s.bodySize}px  ·  ${s.height}px  ·  ${(s.palette || []).slice(0, 3).map(p => p.hex).join(' ')}`);
    }
    if (fs.existsSync(DB)) {
      const db = JSON.parse(fs.readFileSync(DB, 'utf8'));
      console.log(`\narchive: ${db.count} winners in references/awwwards.json (${db.updated.slice(0, 10)})`);
      console.log(`  not yet captured: ${db.winners.filter(w => !got.has(w.slug)).length}`);
    }
    return;
  }
  if (cmd === 'capture') {
    const winner = opt('winner');
    let url = null, id = opt('id');
    if (winner) {
      const db = JSON.parse(fs.readFileSync(DB, 'utf8'));
      const w = db.winners.find(x => x.slug === winner || x.title.toLowerCase() === String(winner).toLowerCase());
      if (!w) { console.error(`no winner "${winner}" — run awwwards.mjs list first`); process.exit(1); }
      url = w.site; id = id || w.slug;
      console.log(`winner ${w.date} ${w.title} — ${url}`);
    } else {
      url = argv.slice(1).find(a => !a.startsWith('--'));
      // a bare slug is looked up in the archive instead of being passed to the browser as a bad URL
      if (url && !/^https?:/.test(url) && fs.existsSync(DB)) {
        const w = JSON.parse(fs.readFileSync(DB, 'utf8')).winners.find(x => x.slug === url || x.title.toLowerCase() === url.toLowerCase());
        if (w) { url = w.site; id = id || w.slug; }
      }
      if (url && !/^https?:/.test(url)) { console.error(`"${url}" is not a URL or a known winner slug — use capture --winner <slug> | capture <url>`); process.exit(1); }
    }
    if (!url) { console.error('usage: parity.mjs capture --winner <slug> | capture <url>'); process.exit(1); }
    const wait = Number(opt('wait', 8000));
    const { dir, spec } = await capture(url, { id, wait });
    console.log(`\ncaptured ${url}`);
    console.log(`  spec  ${path.relative(ROOT, path.join(dir, 'spec.json'))}`);
    console.log(`  ${spec.height}px tall · display ${spec.maxSize}px / body ${spec.bodySize}px`);
    console.log(`  palette ${(spec.palette || []).slice(0, 5).map(p => p.hex).join(' ')}`);
    console.log(`  media   ${JSON.stringify(spec.media)}`);
    console.log(`  bands   ${spec.bands.length} × 400px`);
    return;
  }
  if (cmd === 'guide') {
    cmdGuide(argv.slice(1).find(a => !a.startsWith('--')));
    return;
  }
  const args = argv.slice(1).filter(a => !a.startsWith('--'));
  const specArg = args[0], pageArg = args[1];
  if (!specArg || !pageArg) { console.error('usage: parity.mjs score <spec.json> <page.html>'); process.exit(1); }
  let specPath = specArg;
  if (!fs.existsSync(specPath) && fs.existsSync(path.join(OUT, specArg, 'spec.json'))) specPath = path.join(OUT, specArg, 'spec.json');
  const out = await score(specPath, pageArg, { shots: opt('out', 'shots'), target: opt('target', 92) });
  printScore(out);
  process.exit(out.pass ? 0 : 1);
}

await main();
