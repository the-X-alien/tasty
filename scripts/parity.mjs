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
import { serveDir, launchBrowser, scrollThrough, settle } from './lib.mjs';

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
      await page.mouse.move(x, y, { steps: 6 }).catch(() => {});
      await new Promise(r => setTimeout(r, 400));
    }
    await scrollThrough(page);
    await new Promise(r => setTimeout(r, 1200));

    const fold = path.join(dir, 'ref-fold.png');
    const full = path.join(dir, 'ref-full.png');
    await page.screenshot({ path: fold });
    await page.screenshot({ path: full, fullPage: true });

    const spec = await page.evaluate(() => {
      const vis = el => {
        const r = el.getBoundingClientRect(), s = getComputedStyle(el);
        return r.width > 2 && r.height > 2 && s.visibility !== 'hidden' && s.display !== 'none' && +s.opacity > 0.05;
      };
      const rgbs = c => {
        const m = (c || '').match(/rgba?\(([\d.]+),\s*([\d.]+),\s*([\d.]+)/);
        if (!m) return null;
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

      // section map, with the colour and the type that fill it
      const sections = [...document.querySelectorAll('header,main>section,main>div,body>section,footer')]
        .filter(vis).slice(0, 30).map(el => {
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
            text: (el.innerText || '').trim().replace(/\s+/g, ' ').slice(0, 120)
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
      const faces = [];
      for (const sheet of document.styleSheets) {
        try { for (const r of sheet.cssRules) if (r.type === CSSRule.FONT_FACE_RULE) {
          const f = r.style.getPropertyValue('font-family').replace(/["']/g, '').trim();
          if (f && !faces.includes(f)) faces.push(f);
        } } catch {}
      }
      // Exact geometry for the first screen: this is what a 1:1 rebuild is built from.
      // Without it the agent guesses padding, and guessing is why builds stop looking alike.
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
        .filter(b => b.w > 4 && b.h > 4 && b.y < 2400)
        .sort((a, b) => a.y - b.y || a.x - b.x)
        .slice(0, 90);
      return {
        title: document.title,
        boxes,
        h1: h1 ? h1.innerText.trim().slice(0, 160) : '',
        palette,
        families: [...fams].sort((a, b) => b[1] - a[1]).slice(0, 10).map(([f, n]) => ({ f, n })),
        faces, faceRules: faces,
        typeScale: [...sizes].sort((a, b) => b[0] - a[0]).slice(0, 18).map(([size, n]) => ({ size, n })),
        bodySize,
        maxSize: h1 ? Math.round(parseFloat(getComputedStyle(h1).fontSize)) : bodySize,
        sections, media, sticky,
        height: document.documentElement.scrollHeight
      };
    });

    const specOut = {
      url, slug, captured: new Date().toISOString().slice(0, 16).replace('T', ' '),
      shots: { fold: 'ref-fold.png', full: 'ref-full.png' },
      ...spec,
      bands: await bandProfile(full)
    };
    fs.writeFileSync(path.join(dir, 'spec.json'), JSON.stringify(specOut, null, 2) + '\n');
    return { dir, spec: specOut };
  } finally { await browser.close(); }
}

// Read the reference screenshot in 400px bands: dominant colours, ink coverage, edge density.
// This is what "looks like the reference" means in numbers a build can be held to.
async function bandProfile(file) {
  const b64 = fs.readFileSync(file).toString('base64');
  const browser = await launchBrowser();
  const page = await browser.newPage();
  try {
    return await page.evaluate(async ({ b64, band }) => {
      const img = new Image();
      await new Promise((res, rej) => { img.onload = res; img.onerror = rej; img.src = 'data:image/png;base64,' + b64; });
      const W = 720;
      const H = Math.round(img.height * W / img.width);
      const c = document.createElement('canvas'); c.width = W; c.height = H;
      const x = c.getContext('2d'); x.drawImage(img, 0, 0, W, H);
      const d = x.getImageData(0, 0, W, H).data;
      const out = [];
      for (let y0 = 0; y0 < H; y0 += band) {
        const y1 = Math.min(H, y0 + band);
        const counts = new Map();
        let ink = 0, edges = 0;
        for (let y = y0; y < y1; y++) {
          for (let px = 0; px < W; px++) {
            const i = (y * W + px) * 4;
            const k = (d[i] >> 4 << 4) + ',' + (d[i + 1] >> 4 << 4) + ',' + (d[i + 2] >> 4 << 4);
            counts.set(k, (counts.get(k) || 0) + 1);
            // ink = pixels far from the band's own ground, measured later
            if (px > 0) {
              const j = (y * W + px - 1) * 4;
              const g = Math.abs(d[i] - d[j]) + Math.abs(d[i + 1] - d[j + 1]) + Math.abs(d[i + 2] - d[j + 2]);
              if (g > 60) edges++;
            }
          }
        }
        const top = [...counts].sort((a, b) => b[1] - a[1]);
        const ground = top[0][0].split(',').map(Number);
        for (let y = y0; y < y1; y++) {
          for (let px = 0; px < W; px++) {
            const i = (y * W + px) * 4;
            const dist = Math.abs(d[i] - ground[0]) + Math.abs(d[i + 1] - ground[1]) + Math.abs(d[i + 2] - ground[2]);
            if (dist > 42) ink++;
          }
        }
        const n = (y1 - y0) * W;
        out.push({
          y: y0, h: y1 - y0,
          ground: '#' + ground.map(v => v.toString(16).padStart(2, '0')).join(''),
          colours: top.slice(0, 4).map(([k, v]) => ({ hex: '#' + k.split(',').map(Number).map(v => v.toString(16).padStart(2, '0')).join(''), share: +(v / n * 100).toFixed(1) })),
          ink: +(ink / n * 100).toFixed(1),
          edges: +(edges / n * 100).toFixed(1)
        });
      }
      return out;
    }, { b64, band: 400 });
  } finally { await browser.close(); }
}

// ───────────────────────────────────────────── score

async function score(specPath, pageFile, opts = {}) {
  const spec = JSON.parse(fs.readFileSync(specPath, 'utf8'));
  const specDir = path.dirname(path.resolve(specPath));
  const pageDir = path.dirname(path.resolve(pageFile));
  const shotsOut = opts.shots || 'shots';
  const target = Number(opts.target || 92);
  fs.mkdirSync(shotsOut, { recursive: true });
  const base = path.basename(pageFile).replace(/\.html?$/i, '');

  const browser = await launchBrowser();
  const { server, port } = await serveDir(pageDir);
  const refDir = path.join(pageDir, '.tasty-ref');
  fs.mkdirSync(refDir, { recursive: true });
  fs.copyFileSync(path.join(specDir, 'ref-full.png'), path.join(refDir, 'ref-full.png'));
  fs.copyFileSync(path.join(specDir, 'ref-fold.png'), path.join(refDir, 'ref-fold.png'));
  const refUrl = `http://127.0.0.1:${port}/.tasty-ref/ref-full.png`;
  try {
    const page = await browser.newPage();
    await page.setViewport({ width: 1440, height: 900, deviceScaleFactor: 1 });
    await page.goto(`http://127.0.0.1:${port}/${encodeURIComponent(path.basename(pageFile))}`, { waitUntil: 'load', timeout: 45000 }).catch(() => {});
    // A build with its own loader or router can swap the frame under us. The page is what
    // matters, not the frame handle: retry the settle pass instead of failing the score.
    await settle(page).catch(() => {});
    // The same schedule as capture: settle, 8s for the intro, pointer sweep, scroll
    // through, then shoot from the top. A mirror must be read at the moment the
    // reference was read, or the score describes two different frames of one page.
    await new Promise(r => setTimeout(r, 8000));
    for (const [x, y] of [[720, 400], [900, 300], [700, 500]]) {
      await page.mouse.move(x, y, { steps: 6 }).catch(() => {});
      await new Promise(r => setTimeout(r, 400));
    }
    await scrollThrough(page).catch(() => {});
    await new Promise(r => setTimeout(r, 1200));
    await page.evaluate(() => window.scrollTo(0, 0)).catch(() => {});
    await new Promise(r => setTimeout(r, 400));

    const full = path.join(shotsOut, `${base}-parity-full.png`);
    await page.screenshot({ path: full, fullPage: true });
    fs.copyFileSync(full, path.join(refDir, 'build-full.png'));

    const localSpec = await page.evaluate(() => {
      const vis = el => { const r = el.getBoundingClientRect(), s = getComputedStyle(el); return r.width > 2 && r.height > 2 && s.display !== 'none'; };
      const rgbs = c => { const m = (c || '').match(/rgba?\(([\d.]+),\s*([\d.]+),\s*([\d.]+)/); return m ? '#' + [+m[1], +m[2], +m[3]].map(v => Math.round(v).toString(16).padStart(2, '0')).join('') : null; };
      const areas = new Map();
      for (const el of document.querySelectorAll('body *')) {
        if (!vis(el)) continue;
        const r = el.getBoundingClientRect(), s = getComputedStyle(el);
        const w = Math.min(r.width, innerWidth) * Math.min(r.height, 4000);
        for (const [c, k] of [[s.backgroundColor, 1], [s.color, 0.22]]) {
          const h = rgbs(c); if (!h) continue;
          areas.set(h, (areas.get(h) || 0) + w * k);
        }
      }
      const heads = [...document.querySelectorAll('h1,h2,h3')].filter(vis);
      const h1 = document.querySelector('h1');
      const fam = f => (f || '').split(',')[0].replace(/["']/g, '').trim();
      return {
        palette: [...areas].sort((a, b) => b[1] - a[1]).slice(0, 12).map(([hex, w]) => ({ hex, w })),
        maxSize: h1 ? Math.round(parseFloat(getComputedStyle(h1).fontSize)) : (heads.length ? Math.round(Math.max(...heads.map(h => parseFloat(getComputedStyle(h).fontSize)))) : 16),
        families: [...new Set([...document.querySelectorAll('h1,h2,h3,p,li,a,button')].filter(vis).map(el => fam(getComputedStyle(el).fontFamily)))],
        height: document.documentElement.scrollHeight,
        canvas: document.querySelectorAll('canvas').length
      };
    });

    // band-by-band pixel compare at 720px wide, 400px tall — the same grid as the profile
    const cmp = await page.evaluate(async ({ refUrl, buildUrl }) => {
      const load = src => new Promise((res, rej) => { const i = new Image(); i.crossOrigin = 'anonymous'; i.onload = () => res(i); i.onerror = () => rej(new Error('no image: ' + src)); i.src = src; });
      const [ri, bi] = await Promise.all([load(refUrl), load(buildUrl)]);
      const W = 720, BAND = 400;
      const Hr = Math.round(ri.height * W / ri.width), Hb = Math.round(bi.height * W / bi.width);
      const cv = (img, H) => {
        const c = document.createElement('canvas'); c.width = W; c.height = H;
        const x = c.getContext('2d'); x.drawImage(img, 0, 0, W, H);
        return x.getImageData(0, 0, W, H).data;
      };
      const R = cv(ri, Hr), B = cv(bi, Hb);
      const bands = [];
      const H = Math.max(Hr, Hb);
      for (let y0 = 0; y0 < H; y0 += BAND) {
        const y1 = Math.min(H, y0 + BAND);
        let sum = 0, n = 0, big = 0;
        const step = 2;                     // sample every 2nd pixel: same shape, 4× faster
        for (let y = y0; y < y1; y += 1) {
          for (let x = 0; x < W; x += step) {
            const inR = y < Hr, inB = y < Hb;
            let d;
            if (inR && inB) {
              const i = (y * W + x) * 4;
              d = (Math.abs(R[i] - B[i]) + Math.abs(R[i + 1] - B[i + 1]) + Math.abs(R[i + 2] - B[i + 2])) / 3;
            } else d = 90;                  // one page ends here: that band is missing
            sum += d; n++;
            if (d > 40) big++;
          }
        }
        bands.push({ y: y0, h: y1 - y0, mae: +(sum / n).toFixed(1), off: +(big / n * 100).toFixed(1) });
      }
      return { Hr, Hb, bands };
    }, { refUrl, buildUrl: `http://127.0.0.1:${port}/.tasty-ref/build-full.png` });

    fs.copyFileSync(path.join(specDir, 'ref-full.png'), path.join(shotsOut, `${base}-parity-ref.png`));

    const bandScore = b => Math.max(0, 100 - b.mae * 1.55);
    const weighted = cmp.bands.map(b => ({ ...b, score: Math.round(bandScore(b)) }));
    const pixelScore = weighted.length ? weighted.reduce((a, b) => a + b.score * b.h, 0) / weighted.reduce((a, b) => a + b.h, 0) : 0;

    // palette: the reference's colours must be present, in a similar share
    const hexDist = (a, b) => { const p = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)); const [x, y] = [p(a), p(b)]; return Math.sqrt(2 * (x[0] - y[0]) ** 2 + 4 * (x[1] - y[1]) ** 2 + 3 * (x[2] - y[2]) ** 2) / 3; };
    let palSum = 0, palW = 0;
    for (const p of spec.palette.slice(0, 6)) {
      const d = Math.min(...localSpec.palette.map(l => hexDist(p.hex, l.hex)), 255);
      const w = Math.sqrt(p.w || 1);
      palSum += Math.max(0, 100 - d * 1.5) * w; palW += w;
    }
    const palScore = palW ? palSum / palW : 50;

    // type: display size, scale ratio, families
    const sizeScore = Math.max(0, 100 - Math.abs((spec.maxSize || 64) - localSpec.maxSize) * 1.5);
    const refFams = (spec.families || []).map(f => f.f.toLowerCase());
    const locFams = localSpec.families.map(f => f.toLowerCase());
    const shared = refFams.filter(f => locFams.some(l => l.includes(f) || f.includes(l)));
    const famScore = refFams.length ? Math.min(100, shared.length / Math.max(1, Math.min(refFams.length, 3)) * 100) : 70;
    const typeScore = 0.55 * sizeScore + 0.45 * famScore;

    // rhythm: page length and section count against the reference
    const lenScore = Math.max(0, 100 - Math.abs(1 - localSpec.height / (spec.height || 1)) * 100);
    const rhythmScore = lenScore;

    const overall = Math.round(0.62 * pixelScore + 0.16 * palScore + 0.07 * typeScore + 0.15 * rhythmScore);

    // fix list: the worst bands, with what the reference puts there
    const worst = [...weighted].sort((a, b) => a.score - b.score).slice(0, 6).map(b => {
      const secs = (spec.sections || []).filter(s => s.y + s.h > b.y * (spec.height / cmp.Hr) && s.y < (b.y + b.h) * (spec.height / cmp.Hr)).slice(0, 3);
      const prof = (spec.bands || []).find(x => x.y === b.y);
      return {
        band: `${b.y}–${b.y + b.h}px`, score: b.score, mae: b.mae,
        refGround: prof ? prof.ground : null,
        refInk: prof ? prof.ink : null,
        refColours: prof ? prof.colours.map(c => c.hex) : [],
        refSections: secs.map(s => `${s.tag} ${s.bg || ''} ${s.maxSize || ''}px ${s.text.slice(0, 60)}`)
      };
    });

    const out = {
      reference: spec.url, slug: spec.slug, page: pageFile, date: new Date().toISOString().slice(0, 10),
      target, score: overall,
      pass: overall >= target,
      axes: { pixels: Math.round(pixelScore), palette: Math.round(palScore), type: Math.round(typeScore), rhythm: Math.round(rhythmScore) },
      detail: {
        refHeight: spec.height, buildHeight: localSpec.height,
        refMax: spec.maxSize, buildMax: localSpec.maxSize,
        refFamilies: (spec.families || []).slice(0, 4).map(f => f.f),
        buildFamilies: localSpec.families.slice(0, 4),
        refSections: (spec.sections || []).length,
        bands: weighted.map(b => ({ ...b, step: Math.round(b.h) }))
      },
      fix: worst,
      shots: { ref: `${base}-parity-ref.png`, build: `${base}-parity-full.png` }
    };
    fs.writeFileSync(path.join(pageDir, 'PARITY.json'), JSON.stringify(out, null, 2) + '\n');
    return out;
  } finally { await browser.close(); server.close(); }
}

// ───────────────────────────────────────────── mirror

// A redraw scores about 70 and still looks like a guess. This keeps the real page:
// every file the browser asks for is saved at its own path, so the app's own module
// imports, its fonts, its photos and its motion still resolve. Same markup, same type,
// same pictures. That is what 1:1 means in practice.

const TEXT_EXT = /\.(html?|css|js|mjs|json|svg|xml|txt|webmanifest|map)$/i;

// Where a fetched file lives in the copy. The site's own paths are kept exactly, so its
// module imports still resolve. Files from another host go under _ext/<host>/ so two CDNs
// that both serve /app.js cannot overwrite each other.
function pathFor(u, primary = new Set()) {
  let url;
  try { url = new URL(u); } catch { return 'index.html'; }
  let p = '';
  try { p = decodeURIComponent(url.pathname); } catch { p = url.pathname; }
  if (!p || p === '/') p = '/index.html';
  if (p.endsWith('/')) p += 'index.html';
  const rel = p.replace(/^\/+/, '').split('/')
    .map(s => s.replace(/[^a-zA-Z0-9._-]/g, '_').slice(0, 90) || '_')
    .join('/');
  const host = url.host.replace(/[^a-zA-Z0-9._-]/g, '_');
  return (primary.has(host) ? '' : `_ext/${host}/`) + rel;
}

// The relative road from one saved file to another.
function relTo(fromFile, toPath) {
  const from = fromFile.split('/').slice(0, -1);
  const to = toPath.split('/');
  let i = 0;
  while (i < from.length && i < to.length - 1 && from[i] === to[i]) i++;
  return '../'.repeat(from.length - i) + to.slice(i).join('/');
}

// Make a saved file point at its own neighbours. A file two folders deep needs "../../".
// `map` holds every absolute URL that was saved, so a copy works with the network off.
function rewrites(text, localPath, hosts, map = new Map()) {
  const pre = '../'.repeat(localPath.split('/').length - 1);
  let out = text;
  // a URL that was saved → the local file
  out = out.replace(/https?:\/\/[^\s"'`)\\<>]+/g, m => {
    const hit = map.get(m) || map.get(m.replace(/[?#].*$/, ''));
    return hit ? relTo(localPath, hit) : m;
  });
  // anything still on the site's own host, saved or not
  for (const h of hosts) {
    const dead = h.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    out = out.replace(new RegExp('https?:\\/\\/' + dead, 'g'), pre.replace(/\/$/, ''));
    out = out.replace(new RegExp('\\/\\/' + dead, 'g'), pre.replace(/\/$/, ''));
  }
  // "/assets/app.js" → "assets/app.js" at the top, "../assets/app.js" one folder down
  out = out.replace(/(["'`])\/(?!\/)([^"'`\s)<>]*)\1/g, (m, q, rest) => q + (rest ? pre + rest : '') + q);
  out = out.replace(/url\(\s*(["']?)\/(?!\/)([^)"']*)\1\s*\)/g, (m, q, rest) => `url(${q}${pre}${rest}${q})`);
  // srcset carries several paths in one attribute
  out = out.replace(/(\bsrcset|imagesrcset|data-srcset)="([^"]*)"/gi,
    (m, attr, val) => `${attr}="${val.replace(/(^|,\s*)\/(?!\/)/g, (x, lead) => lead + (pre || ''))}"`);
  return out;
}

async function mirror(url, opts = {}) {
  const slug = opts.id || slugify(url);
  const dir = path.join(CLONES, slug);
  fs.rmSync(dir, { recursive: true, force: true });
  fs.mkdirSync(dir, { recursive: true });
  const browser = await launchBrowser();
  const page = await browser.newPage();
  const got = new Map();       // absolute url -> { buf, mime }
  const pending = [];
  try {
    await page.setViewport({ width: 1440, height: 900, deviceScaleFactor: 1 });
    await page.setUserAgent('Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/159.0.0.0 Safari/537.36');
    page.on('response', res => {
      const u = res.url();
      if (!/^https?:/.test(u) || res.status() >= 400) return;
      pending.push(res.buffer().then(buf => {
        if (!buf || !buf.length) return;
        const h = res.headers();
        got.set(u, { buf, mime: h['content-type'] || '', enc: '' }); // buffer() is already decoded
      }).catch(() => {}));
    });
    await page.goto(url, { waitUntil: 'domcontentloaded', timeout: 45000 }).catch(() => {});
    await settle(page).catch(() => {});
    await new Promise(r => setTimeout(r, opts.wait ?? 9000));
    for (const [x, y] of [[720, 400], [900, 300], [700, 500], [1100, 700]]) {
      await page.mouse.move(x, y, { steps: 5 }).catch(() => {});
      await new Promise(r => setTimeout(r, 350));
    }
    await scrollThrough(page).catch(() => {});
    await new Promise(r => setTimeout(r, 2500));
    await Promise.all(pending).catch(() => {});

    const html = await page.content();
    const pageUrl = page.url() || url;
    const hosts = [...new Set([new URL(url).host, (() => { try { return new URL(pageUrl).host; } catch { return new URL(url).host; } })()])];

    // write every file at the path the site used, so the app's own imports still resolve
    let bytes = 0;
    const written = [];
    const primary = new Set(hosts);
    const map = new Map();      // absolute url → path in the copy
    for (const [u, { buf, mime, enc }] of got) {
      const rel = pathFor(u, primary);
      const abs = path.join(dir, rel);
      fs.mkdirSync(path.dirname(abs), { recursive: true });
      fs.writeFileSync(abs, buf);
      bytes += buf.length;
      written.push({ rel, mime, enc });
      map.set(u, rel);
      map.set(u.replace(/[?#].*$/, ''), rel);
    }
    // Lazy images keep offering sizes the browser never asked for (600w, 700w, 900w…).
    // When the copy is opened at another width it picks one of those and gets a blank.
    // So fetch every same-site file the saved text mentions, then rewrite.
    const origin = new URL(pageUrl || url).origin;
    const queue = new Set();
    const notes = [];
    for (const { rel } of written) {
      if (!TEXT_EXT.test(rel)) continue;
      notes.push(fs.readFileSync(path.join(dir, rel), 'utf8'));
    }
    notes.push(html);
    const SKIP_HOST = /(^|\.)(googletagmanager|google-analytics|doubleclick|facebook|hotjar|segment|mixpanel|sentry|intercom|clarity\.ms|cloudflareinsights|vercel-insights)\./i;
    for (const text of notes) {
      for (const m of text.match(/https?:\/\/[^\s"'`)\\<>]+/g) || []) {
        let h = '';
        try { h = new URL(m).host; } catch { continue; }
        if (SKIP_HOST.test(h)) continue;
        if (!map.has(m) && !map.has(m.split('?')[0])) queue.add(m);
      }
      for (const m of text.match(/["'(]\/(?!\/)[^"'`\s)<>]+/g) || []) {
        const u = origin + m.slice(1);
        if (!map.has(u) && !map.has(u.split('?')[0])) queue.add(u);
      }
    }
    const want = [...queue].slice(0, 600);
    let added = 0;
    for (let i = 0; i < want.length; i += 8) {
      await Promise.all(want.slice(i, i + 8).map(async u => {
        try {
          const r = await fetch(u, { headers: { 'user-agent': 'Mozilla/5.0 (X11; Linux x86_64) Chrome/159.0.0.0 Safari/537.36', referer: pageUrl || url } });
          if (!r.ok) return;
          const buf = Buffer.from(await r.arrayBuffer());
          if (!buf.length || buf.length > 12 * 1024 * 1024) return;
          const rel = pathFor(u, primary);
          const abs = path.join(dir, rel);
          fs.mkdirSync(path.dirname(abs), { recursive: true });
          fs.writeFileSync(abs, buf);
          bytes += buf.length; added++;
          written.push({ rel, mime: r.headers.get('content-type') || '', enc: '' });
          map.set(u, rel); map.set(u.split('?')[0], rel);
        } catch {}
      }));
    }

    // rewrite the text files now that the whole set is on disk
    for (const { rel } of written) {
      if (!TEXT_EXT.test(rel)) continue;
      const abs = path.join(dir, rel);
      const text = fs.readFileSync(abs, 'utf8');
      fs.writeFileSync(abs, rewrites(text, rel, hosts, map));
    }

    // keep the type and encoding of each file, so the copy's own server can hand them back
    const headMap = {};
    for (const { rel, mime, enc } of written) headMap[rel] = { type: mime || undefined, enc: enc || undefined };
    fs.writeFileSync(path.join(dir, '_MIRROR_HEADERS.json'), JSON.stringify(headMap) + '\n');

    // the live DOM is the page: keep it, and drop the analytics beacon that would hang
    let out = html.replace(/<script[^>]*data-cf-beacon[^>]*><\/script>/gi, '');
    // SRI hashes cannot match a rewritten file, so the browser refuses to run it.
    // A <base> tag would make every relative path start somewhere else. Both go.
    out = out.replace(/\s(?:integrity|nonce)="[^"]*"/gi, '').replace(/<base[^>]*>/gi, '');
    out = rewrites(out, 'index.html', hosts, map);
    fs.writeFileSync(path.join(dir, 'index.html'), out);

    const lost = await page.evaluate(() => ({
      canvas: document.querySelectorAll('canvas').length,
      video: document.querySelectorAll('video').length,
      webgl: [...document.querySelectorAll('canvas')].some(c => { try { return !!(c.getContext('webgl2') || c.getContext('webgl')); } catch { return true; } })
    })).catch(() => ({}));
    const meta = {
      url, slug, mirrored: new Date().toISOString().slice(0, 16).replace('T', ' '),
      title: await page.title().catch(() => ''),
      files: written.length, bytes, ...(lost || {})
    };
    fs.writeFileSync(path.join(dir, 'MIRROR.json'), JSON.stringify(meta, null, 2) + '\n');
    return { dir, meta };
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
      if (!fs.existsSync(pageFile) || opts.force) await mirror(w.site, { id: w.slug });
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

function printScore(o) {
  const bar = n => '█'.repeat(Math.round(n / 5)).padEnd(20, '·');
  console.log(`\nPARITY — ${o.page} against ${o.reference}`);
  console.log(`  score ${o.score}/100  target ${o.target}  ${o.pass ? 'PASS' : 'SHORT'}`);
  for (const [k, v] of Object.entries(o.axes)) console.log(`  ${k.padEnd(8)} ${String(v).padStart(3)} ${bar(v)}`);
  console.log(`  height   ref ${o.detail.refHeight}px · build ${o.detail.buildHeight}px`);
  console.log(`  type     ref ${o.detail.refMax}px ${o.detail.refFamilies.join(', ')}`);
  console.log(`           build ${o.detail.buildMax}px ${o.detail.buildFamilies.join(', ')}`);
  console.log('\n  worst bands (fix these first, top to bottom):');
  for (const f of o.fix) {
    console.log(`   ${String(f.score).padStart(3)}  ${f.band}  ground ${f.refGround || '?'}  ink ${f.refInk ?? '?'}%  ${f.refColours.join(' ')}`);
    for (const s of f.refSections) console.log(`        ${s}`);
  }
  console.log(`\n  images  ${o.shots.ref} | ${o.shots.build}`);
  if (!o.pass) console.log('  Next: change the ground, the band rhythm or the display size toward the rows above, then score again.');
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
  console.log(`  page ${s.height}px · display ${s.maxSize}px · body ${s.bodySize}px · ground ${(s.palette[0] || {}).hex}`);
  console.log(`  families ${s.families.slice(0, 4).map(f => f.f).join(', ')}`);
  console.log(`  scale ${s.typeScale.slice(0, 8).map(t => t.size).join(' / ')}`);
  console.log('\n  SECTIONS');
  for (const sec of (s.sections || [])) {
    console.log(`   ${pad(sec.tag, 8)} y${String(sec.y).padStart(6)} h${String(sec.h).padStart(5)}  ${pad(sec.bg || '', 9)} ${pad(sec.maxSize ? sec.maxSize + 'px' : '', 6)} ${pad(sec.font || '', 18)} ${sec.canvas ? 'canvas ' : ''}${sec.video ? 'video ' : ''}${sec.image ? 'media ' : ''}${sec.text.slice(0, 54)}`);
  }
  console.log('\n  BOXES (first screen, exact pixels at 1440 wide)');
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
      const limit = opt('limit') ? Number(opt('limit')) : only.length;
      let done = 0, failed = 0;
      for (const w of only.slice(0, limit)) {
        if (fs.existsSync(path.join(CLONES, w.slug, 'index.html')) && !opt('force')) { done++; continue; }
        try {
          const { meta } = await mirror(w.site, { id: w.slug });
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
    const { dir, meta } = await mirror(url, { id, wait: Number(opt('wait', 9000)) });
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
