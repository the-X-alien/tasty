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
import { bandProfile, paletteFromBands } from './parity-bands.mjs';
import { mirror } from './parity-mirror.mjs';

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
    // Park the pointer in the corner, then wait for fonts and visible images. A pointer left on
    // the content opens hover menus that sit over the screenshot; a font or image still loading
    // leaves a half-drawn page that a rebuild would then be scored against.
    await page.mouse.move(2, 2).catch(() => {});
    await page.evaluate(async () => {
      if (document.fonts && document.fonts.ready) await document.fonts.ready.catch(() => {});
      const imgs = [...document.images].filter(i => { const r = i.getBoundingClientRect(); return r.width > 10 && r.height > 10; });
      await Promise.race([Promise.all(imgs.map(i => i.complete ? 0 : new Promise(res => { i.onload = i.onerror = res; }))), new Promise(r => setTimeout(r, 5000))]);
    }).catch(() => {});
    await new Promise(r => setTimeout(r, 600));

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
        // per-letter spans (split-text headlines) hide the real blocks: drop the tiny ones
        .filter(b => !(b.tag === 'span' && b.w < 26))
        .sort((a, b) => a.y - b.y || a.x - b.x)
        .slice(0, 120);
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
      }).filter(a => a.w >= 400 && a.h >= 40).sort((a, b) => a.y - b.y || a.x - b.x).slice(0, 12);
      return {
        title: document.title,
        displayIsImage: !(h1 && h1.innerText.trim()) && bigHeadingImg,
        boxes, artwork,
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

    const bands = await bandProfile(full);
    const specOut = {
      url, slug, captured: new Date().toISOString().slice(0, 16).replace('T', ' '),
      shots: { fold: 'ref-fold.png', full: 'ref-full.png' },
      ...spec,
      // the palette comes from the pixels, not from CSS: a white page can sit in a black
      // body with a white overlay, and the DOM then reports black as its main colour
      palette: paletteFromBands(bands),
      bands
    };
    fs.writeFileSync(path.join(dir, 'spec.json'), JSON.stringify(specOut, null, 2) + '\n');
    return { dir, spec: specOut };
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
    await page.mouse.move(2, 2).catch(() => {});
    await page.evaluate(async () => {
      if (document.fonts && document.fonts.ready) await document.fonts.ready.catch(() => {});
      const imgs = [...document.images].filter(i => { const r = i.getBoundingClientRect(); return r.width > 10 && r.height > 10; });
      await Promise.race([Promise.all(imgs.map(i => i.complete ? 0 : new Promise(res => { i.onload = i.onerror = res; }))), new Promise(r => setTimeout(r, 5000))]);
    }).catch(() => {});
    await new Promise(r => setTimeout(r, 600));

    const full = path.join(shotsOut, `${base}-parity-full.png`);
    await page.screenshot({ path: full, fullPage: true });
    fs.copyFileSync(full, path.join(refDir, 'build-full.png'));
    // read the build's own band profile from the same pixels the comparison uses
    const buildBands = await bandProfile(full);

    const localSpec = await page.evaluate(() => {
      const vis = el => { const r = el.getBoundingClientRect(), s = getComputedStyle(el); return r.width > 2 && r.height > 2 && s.display !== 'none'; };
      const rgbs = c => { const m = (c || '').match(/rgba?\(([\d.]+),\s*([\d.]+),\s*([\d.]+)(?:,\s*([\d.]+))?/); if (!m || (m[4] !== undefined && +m[4] < 0.05)) return null; return '#' + [+m[1], +m[2], +m[3]].map(v => Math.round(v).toString(16).padStart(2, '0')).join(''); };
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

    // reference artwork boxes to report on: big images, video and canvas. Old specs without
    // the list fall back to the captured boxes that are images or film.
    const refArtwork = (spec.artwork && spec.artwork.length ? spec.artwork
      : (spec.boxes || []).filter(b => ['img', 'video', 'canvas'].includes(b.media)).map(b => ({ tag: b.media, x: b.x, y: b.y, w: b.w, h: b.h, alt: (b.text || b.cls || '').slice(0, 40) })))
      .filter(a => a.w >= 400 && a.h >= 40).slice(0, 8);

    // band-by-band pixel compare at 720px wide, 400px tall — the same grid as the profile.
    // Two numbers per band: colour error (MAE over every sampled pixel) and ink overlap
    // (Dice of the two ink masks, each measured from its own band ground). A page that is
    // only white scores well on colour error and nothing on ink overlap, which is the point.
    const cmp = await page.evaluate(async ({ refUrl, buildUrl, refBands, buildBands, artwork }) => {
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
      const rgb = h => (h && h[0] === '#') ? [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)) : [255, 255, 255];
      const bands = [];
      const H = Math.max(Hr, Hb);
      for (let y0 = 0; y0 < H; y0 += BAND) {
        const y1 = Math.min(H, y0 + BAND);
        const rG = rgb((refBands.find(x => x.y === y0) || {}).ground);
        const bG = rgb((buildBands.find(x => x.y === y0) || {}).ground);
        let sum = 0, n = 0, big = 0, inkR = 0, inkB = 0, inter = 0;
        const step = 2;                     // sample every 2nd pixel: same shape, 4× faster
        for (let y = y0; y < y1; y += 1) {
          for (let x = 0; x < W; x += step) {
            const inR = y < Hr, inB = y < Hb;
            let d, ir = false, ib = false;
            if (inR) {
              const i = (y * W + x) * 4;
              if (inB) d = (Math.abs(R[i] - B[i]) + Math.abs(R[i + 1] - B[i + 1]) + Math.abs(R[i + 2] - B[i + 2])) / 3;
              else d = 90;                  // the build ends here: that band is missing
              ir = Math.abs(R[i] - rG[0]) + Math.abs(R[i + 1] - rG[1]) + Math.abs(R[i + 2] - rG[2]) > 42;
              if (inB) ib = Math.abs(B[i] - bG[0]) + Math.abs(B[i + 1] - bG[1]) + Math.abs(B[i + 2] - bG[2]) > 42;
            } else {
              d = 90;
              if (inB) { const i = (y * W + x) * 4; ib = Math.abs(B[i] - bG[0]) + Math.abs(B[i + 1] - bG[1]) + Math.abs(B[i + 2] - bG[2]) > 42; }
            }
            sum += d; n++;
            if (d > 40) big++;
            if (ir) inkR++;
            if (ib) inkB++;
            if (ir && ib) inter++;
          }
        }
        const dice = (inkR + inkB) ? (2 * inter) / (inkR + inkB) : 1;
        bands.push({ y: y0, h: y1 - y0, mae: +(sum / n).toFixed(1), off: +(big / n * 100).toFixed(1), refInk: +(inkR / n * 100).toFixed(1), buildInk: +(inkB / n * 100).toFixed(1), dice: +dice.toFixed(2) });
      }
      // artwork boxes: how much dark ink each side puts inside the reference's image boxes.
      // Drawn artwork (SVG/canvas type, shapes, a generated still) raises buildDark; a grey or
      // empty box does not. The same ink is already scored in the bands' overlap.
      const darkShare = (px, H, a) => {
        const x0 = Math.max(0, Math.round(a.x * W / 1440)), x1 = Math.min(W, Math.round((a.x + a.w) * W / 1440));
        const y0 = Math.max(0, Math.round(a.y * W / 1440)), y1 = Math.min(H, Math.round((a.y + a.h) * W / 1440));
        let n = 0, dk = 0;
        for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) {
          const i = (y * W + x) * 4; n++;
          if ((px[i] + px[i + 1] + px[i + 2]) / 3 < 90) dk++;
        }
        return n ? +(dk / n * 100).toFixed(1) : 0;
      };
      const art = (artwork || []).map(a => ({ ...a, refDark: darkShare(R, Hr, a), buildDark: darkShare(B, Hb, a) }));
      return { Hr, Hb, bands, art };
    }, { refUrl, buildUrl: `http://127.0.0.1:${port}/.tasty-ref/build-full.png`, refBands: spec.bands || [], buildBands, artwork: refArtwork });

    fs.copyFileSync(path.join(specDir, 'ref-full.png'), path.join(shotsOut, `${base}-parity-ref.png`));

    // A band's score blends colour error with ink overlap. The overlap weight grows with the
    // ink in the band (75% at 3% ink and above, linear below), so a white band cannot score
    // 90+ by being blank while the reference has text or a picture there — the old MAE-only
    // score did exactly that: an empty white page at the right height was scoring 64/100.
    const bandScore = b => {
      const maeScore = Math.max(0, 100 - b.mae * 1.55);
      const w = 0.75 * Math.min(1, Math.max(b.refInk || 0, b.buildInk || 0) / 3);
      return maeScore * (1 - w) + (b.dice ?? 0) * 100 * w;
    };
    const weighted = cmp.bands.map(b => ({ ...b, score: Math.round(bandScore(b)) }));
    const pixelScore = weighted.length ? weighted.reduce((a, b) => a + b.score * b.h, 0) / weighted.reduce((a, b) => a + b.h, 0) : 0;

    // palette: the reference's colours must be present, in a similar share.
    // Both sides are read from the pixels of the full-page shot — the same way the bands are —
    // so a colour painted by an image still counts and a CSS colour under an overlay does not.
    // Old specs without band colours fall back to their saved palette.
    const refPal0 = paletteFromBands(spec.bands || []);
    const refPal = refPal0.length ? refPal0 : (spec.palette || []);
    const localPal = paletteFromBands(buildBands);
    const hexDist = (a, b) => { const p = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)); const [x, y] = [p(a), p(b)]; return Math.sqrt(2 * (x[0] - y[0]) ** 2 + 4 * (x[1] - y[1]) ** 2 + 3 * (x[2] - y[2]) ** 2) / 3; };
    let palSum = 0, palW = 0;
    for (const p of refPal.slice(0, 6)) {
      const d = Math.min(...localPal.map(l => hexDist(p.hex, l.hex)), 255);
      const w = Math.sqrt(p.w || 1);
      palSum += Math.max(0, 100 - d * 1.5) * w; palW += w;
    }
    const palScore = palW ? palSum / palW : 50;

    // type: display size and families.
    // A headline baked into an image has no DOM size (it reads the body size, usually 16px).
    // Scoring a text build against that 16px punishes it for setting type at all, so on those
    // references only the families count and the size row of the report says why.
    const sizeScore = Math.max(0, 100 - Math.abs((spec.maxSize || 64) - localSpec.maxSize) * 1.5);
    const refFams = (spec.families || []).map(f => f.f.toLowerCase());
    const locFams = localSpec.families.map(f => f.toLowerCase());
    const shared = refFams.filter(f => locFams.some(l => l.includes(f) || f.includes(l)));
    const famScore = refFams.length ? Math.min(100, shared.length / Math.max(1, Math.min(refFams.length, 3)) * 100) : 70;
    const typeScore = spec.displayIsImage ? famScore : 0.55 * sizeScore + 0.45 * famScore;

    // rhythm: page length and section count against the reference
    const lenScore = Math.max(0, 100 - Math.abs(1 - localSpec.height / (spec.height || 1)) * 100);
    const rhythmScore = lenScore;

    const overall = Math.round(0.62 * pixelScore + 0.16 * palScore + 0.07 * typeScore + 0.15 * rhythmScore);

    // fix list: the worst bands, with what the reference puts there
    const pxScale = (spec.height || cmp.Hr * 2) / cmp.Hr;   // 720-wide band pixels → page pixels
    const worst = [...weighted].sort((a, b) => a.score - b.score).slice(0, 6).map(b => {
      const secs = (spec.sections || []).filter(s => s.y + s.h > b.y * pxScale && s.y < (b.y + b.h) * pxScale).slice(0, 3);
      const prof = (spec.bands || []).find(x => x.y === b.y);
      const bprof = buildBands.find(x => x.y === b.y);
      return {
        band: `${Math.round(b.y * pxScale)}–${Math.round((b.y + b.h) * pxScale)}px`, score: b.score, mae: b.mae, dice: b.dice ?? 0,
        refGround: prof ? prof.ground : null,
        refInk: prof ? prof.ink : null,
        refColours: prof ? prof.colours.map(c => c.hex) : [],
        buildGround: bprof ? bprof.ground : null,
        buildInk: bprof ? bprof.ink : null,
        buildColours: bprof ? bprof.colours.map(c => c.hex) : [],
        refSections: secs.map(s => [s.tag, s.bg, s.maxSize ? s.maxSize + 'px' : '', s.text].filter(Boolean).join(' ').replace(/\s+/g, ' ').trim().slice(0, 84))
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
        displayIsImage: !!spec.displayIsImage,
        refMaxNote: spec.displayIsImage ? 'headline is an image — no DOM display size' : null,
        refPalette: refPal.slice(0, 6).map(p => p.hex),
        buildPalette: localPal.slice(0, 6).map(p => p.hex),
        refFamilies: (spec.families || []).slice(0, 4).map(f => f.f),
        buildFamilies: localSpec.families.slice(0, 4),
        refSections: (spec.sections || []).length,
        bands: weighted.map(b => ({ ...b, step: Math.round(b.h) })),
        artwork: cmp.art
      },
      fix: worst,
      shots: { ref: `${base}-parity-ref.png`, build: `${base}-parity-full.png` }
    };
    fs.writeFileSync(path.join(pageDir, 'PARITY.json'), JSON.stringify(out, null, 2) + '\n');
    return out;
  } finally { await browser.close(); server.close(); }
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

function printScore(o) {
  const bar = n => '█'.repeat(Math.round(n / 5)).padEnd(20, '·');
  console.log(`\nPARITY — ${o.page} against ${o.reference}`);
  console.log(`  score ${o.score}/100  target ${o.target}  ${o.pass ? 'PASS' : 'SHORT'}`);
  for (const [k, v] of Object.entries(o.axes)) console.log(`  ${k.padEnd(8)} ${String(v).padStart(3)} ${bar(v)}`);
  console.log(`  height   ref ${o.detail.refHeight}px · build ${o.detail.buildHeight}px`);
  console.log(`  type     ref ${o.detail.refMaxNote ? '— (' + o.detail.refMaxNote + ')' : o.detail.refMax + 'px'} ${o.detail.refFamilies.join(', ')}`);
  console.log(`           build ${o.detail.buildMax}px ${o.detail.buildFamilies.join(', ')}`);
  if (o.detail.refPalette) console.log(`  palette  ref ${o.detail.refPalette.join(' ')}\n           build ${(o.detail.buildPalette || []).join(' ')}`);
  if (o.detail.artwork && o.detail.artwork.length) {
    console.log('  artwork  the reference uses images or film here; drawn ink counts the same in pixels');
    for (const a of o.detail.artwork.slice(0, 6)) console.log(`           ${a.tag} ${a.x},${a.y} ${a.w}×${a.h}  dark ${a.refDark}% ref · ${a.buildDark}% build`);
  }
  console.log('\n  worst bands (fix these first, top to bottom):');
  for (const f of o.fix) {
    console.log(`   ${String(f.score).padStart(3)}  ${f.band}  ink overlap ${Math.round((f.dice ?? 0) * 100)}%  ref ink ${f.refInk ?? '?'}% · build ${f.buildInk ?? '?'}%`);
    console.log(`             ref ground ${f.refGround || '?'}  ${f.refColours.join(' ')}`);
    if (f.buildGround) console.log(`             build ground ${f.buildGround}  ${f.buildColours.join(' ')}`);
    for (const s of f.refSections) console.log(`        ${s}`);
  }
  console.log(`\n  images  ${o.shots.ref} | ${o.shots.build}`);
  const artLow = (o.detail.artwork || []).some(a => a.refDark >= 2 && a.buildDark < Math.max(2, a.refDark * 0.25));
  if (!o.pass) console.log('  Next: match the ink and where it sits, the ground colour or the band rhythm toward the rows above, then score again.');
  if (!o.pass && artLow) console.log('  An artwork box is still nearly empty: draw original art there in code (SVG/canvas type, shapes, a generated still) — never a grey or empty box.');
  if (!o.pass) console.log('  Ceiling: pixels are 62% of the score. 92 needs the reference\'s own artwork or your own drawn artwork matched to its boxes (SVG/canvas type, shapes, a generated still); grey stand-ins top out near 70–80.');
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
  console.log(`  families ${s.families.slice(0, 4).map(f => f.f).join(', ')}`);
  console.log(`  scale ${s.typeScale.slice(0, 8).map(t => t.size).join(' / ')}`);
  const art = (s.artwork && s.artwork.length ? s.artwork
    : (s.boxes || []).filter(b => ['img', 'video', 'canvas'].includes(b.media)).map(b => ({ tag: b.media, x: b.x, y: b.y, w: b.w, h: b.h, alt: (b.text || b.cls || '').slice(0, 40) })))
    .filter(a => a.w >= 400 && a.h >= 40).slice(0, 8);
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
  console.log('\n  BOXES (measured blocks to y=2400, exact pixels at 1440 wide)');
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
