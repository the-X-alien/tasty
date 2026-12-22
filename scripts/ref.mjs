// ref.mjs — study a real site, then measure how close a build gets to it.
//   study <url>        capture a reference spec + screenshots into references/specs/<slug>/
//   match <page.html>  render the page and score it against the spec: palette, type, layout, pixels
// MIT.
//
// The point is not to copy files. It is to make "recreate this site" a measured job:
// the spec says what the site IS, and the score says whether the build actually landed.

import fs from 'node:fs';
import path from 'node:path';
import { serveDir, launchBrowser, scrollThrough, settle, spoofGPU } from './lib.mjs';

const slugify = s => s.replace(/^https?:\/\//, '').replace(/^www\./, '').replace(/[^a-z0-9]+/gi, '-').replace(/^-|-$/g, '').toLowerCase();

const hex = (r, g, b) => '#' + [r, g, b].map(v => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0')).join('');
const rgbDist = (a, b) => {
  const p = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
  const [x, y] = [p(a), p(b)];
  return Math.sqrt(0.3 * (x[0] - y[0]) ** 2 + 0.59 * (x[1] - y[1]) ** 2 + 0.11 * (x[2] - y[2]) ** 2);
};

// ───────────────────────────────────────────────────────── study

export async function capture(url, opts = {}) {
  const outDir = opts.out || path.join('references', 'specs', slugify(url));
  fs.mkdirSync(outDir, { recursive: true });
  const browser = await launchBrowser();
  const page = await browser.newPage();
  const errors = [];
  page.on('requestfailed', r => errors.push(r.url()));
  try {
    await page.setViewport({ width: 1440, height: 900, deviceScaleFactor: 1 });
    await page.setUserAgent('Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/159.0.0.0 Safari/537.36');
    await spoofGPU(page);
    await page.goto(url, { waitUntil: 'domcontentloaded', timeout: 45000 }).catch(() => {});
    await settle(page);
    // A live site often opens with a loader or an empty first frame. Wait for the state a
    // visitor actually sees, and move the pointer so pointer-driven scenes wake up.
    await new Promise(r => setTimeout(r, opts.wait ?? 9000));
    if (opts.move !== false) {
      for (const [x, y] of [[0.5, 0.45], [0.62, 0.35], [0.5, 0.55], [0.55, 0.5]]) {
        await page.mouse.move(Math.round(1440 * x), Math.round(900 * y), { steps: 8 });
        await new Promise(r => setTimeout(r, 500));
      }
    }
    await new Promise(r => setTimeout(r, 1500));

    const foldPath = path.join(outDir, 'ref-fold.png');
    const fullPath = path.join(outDir, 'ref-full.png');
    await page.screenshot({ path: foldPath });
    await page.screenshot({ path: fullPath, fullPage: true });

    const spec = await page.evaluate(() => {
      const visible = el => {
        const r = el.getBoundingClientRect(), s = getComputedStyle(el);
        return r.width > 2 && r.height > 2 && s.visibility !== 'hidden' && s.display !== 'none' && +s.opacity > 0.05;
      };
      const colourOf = c => {
        const m = (c || '').match(/rgba?\(([\d.]+),\s*([\d.]+),\s*([\d.]+)/);
        if (!m) return null;
        return { hex: '#' + [+m[1], +m[2], +m[3]].map(v => Math.round(v).toString(16).padStart(2, '0')).join(''), a: (c.match(/rgba\([^)]*,\s*([\d.]+)\)/) || [0, 1])[1] };
      };
      const areaWeight = new Map();
      for (const el of document.querySelectorAll('body *')) {
        if (!visible(el)) continue;
        const r = el.getBoundingClientRect();
        const s = getComputedStyle(el);
        const w = Math.min(r.width, window.innerWidth) * Math.min(r.height, 3000);
        for (const c of [s.backgroundColor, s.color]) {
          const col = colourOf(c);
          if (!col || (c.startsWith('rgba') && +col.a < 0.5)) continue;
          const k = col.hex;
          areaWeight.set(k, (areaWeight.get(k) || 0) + (c === s.backgroundColor ? w : w * 0.25));
        }
      }
      const palette = [...areaWeight].sort((a, b) => b[1] - a[1]).slice(0, 10)
        .map(([hex, weight]) => ({ hex, weight }));

      const fam = f => (f || '').split(',')[0].replace(/["']/g, '').trim();
      const fonts = new Map();
      const sizes = new Map();
      const addFont = (el, role) => {
        const s = getComputedStyle(el);
        const size = Math.round(parseFloat(s.fontSize));
        if (!size) return;
        const key = `${fam(s.fontFamily)} · ${size} · ${s.fontWeight}`;
        const f = fonts.get(key) || { family: fam(s.fontFamily), size, weight: s.fontWeight, roles: new Set(), count: 0 };
        f.roles.add(role); f.count++;
        fonts.set(key, f);
        sizes.set(size, (sizes.get(size) || 0) + 1);
      };
      const heads = [...document.querySelectorAll('h1,h2,h3')].filter(visible);
      heads.forEach(h => addFont(h, h.tagName.toLowerCase()));
      [...document.querySelectorAll('p,li,a,button,nav,footer,small,figcaption,label')].filter(visible).slice(0, 400)
        .forEach(el => addFont(el, el.tagName.toLowerCase()));
      const h1 = document.querySelector('h1');
      const bodyP = [...document.querySelectorAll('p')].find(p => (p.innerText || '').trim().length > 40);
      const fontSize = el => el ? Math.round(parseFloat(getComputedStyle(el).fontSize)) : null;
      const bodySize = fontSize(bodyP) || 16;
      const maxSize = heads.length ? Math.max(...heads.map(h => parseFloat(getComputedStyle(h).fontSize))) : bodySize;

      const faceRules = [];
      for (const sheet of document.styleSheets) {
        try {
          for (const rule of sheet.cssRules) {
            if (rule.type === CSSRule.FONT_FACE_RULE) {
              const f = rule.style.getPropertyValue('font-family').replace(/["']/g, '').trim();
              if (f && !faceRules.includes(f)) faceRules.push(f);
            }
          }
        } catch { /* cross-origin sheet */ }
      }

      const rect = el => { const r = el.getBoundingClientRect(); return { top: Math.round(r.top + scrollY), left: Math.round(r.left), w: Math.round(r.width), h: Math.round(r.height) }; };
      const sections = [...document.querySelectorAll('header,main>section,main>div,body>section,footer')]
        .filter(visible).slice(0, 24)
        .map(el => ({ tag: el.tagName.toLowerCase(), ...rect(el), text: (el.innerText || '').trim().slice(0, 90) }));

      const navLinks = [...document.querySelectorAll('nav a,header a')].filter(visible).map(a => (a.innerText || a.getAttribute('aria-label') || '').trim()).filter(Boolean);
      const ctas = [...document.querySelectorAll('a,button')].filter(visible).map(a => (a.innerText || '').trim()).filter(Boolean).slice(0, 14);

      const containers = [...document.querySelectorAll('main,section,div')].filter(visible)
        .map(el => el.getBoundingClientRect().width).filter(w => w > 500);
      const container = containers.length ? Math.round(Math.max(...containers.map(w => Math.min(w, window.innerWidth)))) : null;

      const sticky = [...document.querySelectorAll('*')].filter(el => {
        const p = getComputedStyle(el).position;
        return (p === 'fixed' || p === 'sticky') && visible(el);
      }).length;

      const transitions = [...document.querySelectorAll('*')].filter(el => {
        const t = getComputedStyle(el).transitionDuration;
        return t && t !== '0s' && visible(el);
      }).length;

      const cursors = [...document.querySelectorAll('*')].filter(el => getComputedStyle(el).cursor === 'none').length;

      const media = {
        img: document.querySelectorAll('img').length,
        picture: document.querySelectorAll('picture').length,
        canvas: document.querySelectorAll('canvas').length,
        video: document.querySelectorAll('video').length,
        svg: document.querySelectorAll('svg').length,
        webgl: [...document.querySelectorAll('canvas')].some(c => !!(c.getContext('webgl2') || c.getContext('webgl')))
      };

      const h1r = h1 ? h1.getBoundingClientRect() : null;
      const align = h1 ? getComputedStyle(h1).textAlign : null;
      const anchor = h1r ? (h1r.left < window.innerWidth * 0.18 ? 'left' : h1r.right > window.innerWidth * 0.82 ? 'right' : 'centre') : 'none';

      return {
        title: document.title,
        description: (document.querySelector('meta[name="description"]') || {}).content || '',
        h1: h1 ? h1.innerText.trim() : '',
        h1Style: h1 ? {
          size: fontSize(h1), family: fam(getComputedStyle(h1).fontFamily), weight: getComputedStyle(h1).fontWeight,
          tracking: getComputedStyle(h1).letterSpacing, leading: getComputedStyle(h1).lineHeight,
          transform: getComputedStyle(h1).textTransform, align, anchor,
          box: h1r ? { x: Math.round(h1r.x), y: Math.round(h1r.y), w: Math.round(h1r.width), h: Math.round(h1r.height) } : null
        } : null,
        subhead: [...document.querySelectorAll('h2,p')].map(e => (e.innerText || '').trim()).find(t => t.length > 20 && t.length < 180) || '',
        navLinks, ctas,
        palette,
        fonts: [...fonts.values()].sort((a, b) => b.count - a.count).slice(0, 18).map(f => ({ ...f, roles: [...f.roles] })),
        faceRules,
        typeScale: [...sizes].sort((a, b) => b[0] - a[0]).slice(0, 16).map(([size, count]) => ({ size, count })),
        bodySize, maxSize,
        displayRatio: +(maxSize / bodySize).toFixed(2),
        sections, container,
        motion: { sticky, transitions, customCursor: cursors > 0 ? cursors : 0, canvases: media.canvas, webgl: media.webgl },
        media,
        pageHeight: document.documentElement.scrollHeight
      };
    });

    // Pixels say what the DOM cannot: a canvas site has no headings to read. Measure the
    // first screen: ground colour, where the content actually sits, and the glow colours.
    const visual = await page.evaluate(async (foldUrl) => {
      const img = new Image(); img.crossOrigin = 'anonymous';
      await new Promise((res, rej) => { img.onload = res; img.onerror = rej; img.src = foldUrl; });
      const W = 360, H = 225;
      const c = document.createElement('canvas'); c.width = W; c.height = H;
      const x = c.getContext('2d'); x.drawImage(img, 0, 0, W, H);
      const d = x.getImageData(0, 0, W, H).data;
      const at = (px, py) => { const i = (py * W + px) * 4; return [d[i], d[i + 1], d[i + 2]]; };
      const hex = a => '#' + a.map(v => v.toString(16).padStart(2, '0')).join('');
      const all = new Map();
      for (let py = 0; py < H; py++) for (let px = 0; px < W; px++) {
        const p = at(px, py);
        const k = [p[0] >> 4 << 4, p[1] >> 4 << 4, p[2] >> 4 << 4].join(',');
        all.set(k, (all.get(k) || 0) + 1);
      }
      const groundK = [...all].sort((a, b) => b[1] - a[1])[0][0];
      const ground = groundK.split(',').map(Number);
      let minX = W, maxX = 0, minY = H, maxY = 0, bright = 0;
      const buckets = new Map();
      for (let py = 0; py < H; py++) {
        for (let px = 0; px < W; px++) {
          const p = at(px, py);
          const dist = Math.abs(p[0] - ground[0]) + Math.abs(p[1] - ground[1]) + Math.abs(p[2] - ground[2]);
          if (dist > 42) {
            minX = Math.min(minX, px); maxX = Math.max(maxX, px);
            minY = Math.min(minY, py); maxY = Math.max(maxY, py);
            if (dist > 140) bright++;
            const k = [p[0] >> 5 << 5, p[1] >> 5 << 5, p[2] >> 5 << 5].join(',');
            buckets.set(k, (buckets.get(k) || 0) + 1);
          }
        }
      }
      const colours = [...buckets].sort((a, b) => b[1] - a[1]).slice(0, 8)
        .map(([k, n]) => ({ hex: hex(k.split(',').map(Number)), share: +(n / (W * H) * 100).toFixed(1) }));
      return {
        ground: hex(ground),
        contentBox: maxX > 0 ? { x: +(minX / W * 100).toFixed(1), y: +(minY / H * 100).toFixed(1), w: +((maxX - minX) / W * 100).toFixed(1), h: +((maxY - minY) / H * 100).toFixed(1) } : null,
        brightShare: +(bright / (W * H) * 100).toFixed(1),
        colours
      };
        }, 'data:image/png;base64,' + fs.readFileSync(foldPath).toString('base64')).catch(() => null);

    const specOut = {
      url, slug: slugify(url), captured: new Date().toISOString().slice(0, 16).replace('T', ' '),
      shots: { fold: path.basename(foldPath), full: path.basename(fullPath) },
      ...spec,
      visual,
      failedRequests: errors.slice(0, 8)
    };
    const specPath = path.join(outDir, 'spec.json');
    fs.writeFileSync(specPath, JSON.stringify(specOut, null, 2) + '\n');
    return { report: `captured ${url}\n  spec: ${specPath}\n  fold: ${foldPath}\n  title: ${spec.title}\n  display ${spec.maxSize}px / body ${spec.bodySize}px (${spec.displayRatio}×)\n  palette: ${spec.palette.slice(0, 5).map(p => p.hex).join(' ')}\n  fonts: ${[...new Set(spec.fonts.map(f => f.family))].slice(0, 5).join(', ')}\n  media: ${JSON.stringify(spec.media)}\n  sections: ${spec.sections.length} · page height ${spec.pageHeight}px`, specPath, spec };
  } finally {
    await browser.close();
  }
}

// ───────────────────────────────────────────────────────── match

function normFamily(f) {
  return (f || '').toLowerCase().replace(/\s+/g, '');
}

export async function match(specPath, pageFile, opts = {}) {
  const spec = JSON.parse(fs.readFileSync(specPath, 'utf8'));
  const specDir = path.dirname(path.resolve(specPath));
  const pageDir = path.dirname(path.resolve(pageFile));
  const shotsOut = opts.shots || 'shots';
  fs.mkdirSync(shotsOut, { recursive: true });
  const base = path.basename(pageFile).replace(/\.html?$/i, '');
  const browser = await launchBrowser();
  const page = await browser.newPage();
  const { server: s2, port: p2 } = await serveDir(pageDir);
  // Both images must come from one origin: a canvas drawn from another port is tainted,
  // so the pixel compare would throw instead of measuring.
  const refDir = path.join(pageDir, '.tasty-ref');
  fs.mkdirSync(refDir, { recursive: true });
  for (const f of [spec.shots.fold, spec.shots.full]) fs.copyFileSync(path.join(specDir, f), path.join(refDir, f));
  try {
    await page.setViewport({ width: 1440, height: 900, deviceScaleFactor: 1 });
    await page.goto(`http://127.0.0.1:${p2}/${encodeURIComponent(path.basename(pageFile))}`, { waitUntil: 'load', timeout: 45000 }).catch(() => {});
    await settle(page);
    await scrollThrough(page);
    await new Promise(r => setTimeout(r, 1000));
    const fold = path.join(shotsOut, `${base}-match-fold.png`);
    const full = path.join(shotsOut, `${base}-match-full.png`);
    await page.screenshot({ path: fold });
    await page.screenshot({ path: full, fullPage: true });

    const local = await page.evaluate(() => {
      const visible = el => {
        const r = el.getBoundingClientRect(), s = getComputedStyle(el);
        return r.width > 2 && r.height > 2 && s.visibility !== 'hidden' && s.display !== 'none';
      };
      const colourOf = c => {
        const m = (c || '').match(/rgba?\(([\d.]+),\s*([\d.]+),\s*([\d.]+)/);
        if (!m) return null;
        return { hex: '#' + [+m[1], +m[2], +m[3]].map(v => Math.round(v).toString(16).padStart(2, '0')).join(''), a: (c.match(/rgba\([^)]*,\s*([\d.]+)\)/) || [0, 1])[1] };
      };
      const area = new Map();
      for (const el of document.querySelectorAll('body *')) {
        if (!visible(el)) continue;
        const r = el.getBoundingClientRect(), s = getComputedStyle(el);
        const w = Math.min(r.width, innerWidth) * Math.min(r.height, 3000);
        for (const c of [s.backgroundColor, s.color]) {
          const col = colourOf(c);
          if (!col || (c.startsWith('rgba') && +col.a < 0.5)) continue;
          area.set(col.hex, (area.get(col.hex) || 0) + (c === s.backgroundColor ? w : w * 0.25));
        }
      }
      const palette = [...area].sort((a, b) => b[1] - a[1]).slice(0, 10).map(([hex, weight]) => ({ hex, weight }));
      const fam = f => (f || '').split(',')[0].replace(/["']/g, '').trim();
      const h1 = document.querySelector('h1');
      const heads = [...document.querySelectorAll('h1,h2,h3')].filter(visible);
      const bodyP = [...document.querySelectorAll('p')].find(p => (p.innerText || '').trim().length > 40);
      const bodySize = bodyP ? Math.round(parseFloat(getComputedStyle(bodyP).fontSize)) : 16;
      const maxSize = heads.length ? Math.max(...heads.map(h => parseFloat(getComputedStyle(h).fontSize))) : bodySize;
      return {
        palette,
        families: [...new Set([...document.querySelectorAll('h1,h2,h3,p,li,a,button')].filter(visible).map(el => fam(getComputedStyle(el).fontFamily)))],
        maxSize, bodySize,
        sections: document.querySelectorAll('section').length,
        canvas: document.querySelectorAll('canvas').length,
        webgl: [...document.querySelectorAll('canvas')].some(c => !!(c.getContext('webgl2') || c.getContext('webgl'))),
        pageHeight: document.documentElement.scrollHeight
      };
    });

    // palette distance, weighted by the reference's share of pixels
    const refPal = spec.palette.slice(0, 6);
    let palScore = 0, wsum = 0;
    for (const p of refPal) {
      const d = Math.min(...local.palette.map(l => rgbDist(p.hex, l.hex)).concat([255]));
      const w = Math.sqrt(p.weight || 1);
      palScore += (100 - Math.min(100, d / 1.6)) * w; wsum += w;
    }
    palScore = wsum ? palScore / wsum : 50;

    // type: display ratio, family overlap, biggest size within range
    const ratioRef = spec.displayRatio || 1;
    const ratioLoc = local.maxSize / local.bodySize;
    const ratioScore = Math.max(0, 100 - Math.abs(ratioRef - ratioLoc) * 22);
    const refFamilies = [...new Set(spec.fonts.map(f => normFamily(f.family)))];
    const locFamilies = local.families.map(normFamily);
    const shared = refFamilies.filter(f => locFamilies.some(l => l.includes(f) || f.includes(l)));
    const familyScore = refFamilies.length ? Math.max(55, (shared.length / Math.min(refFamilies.length, 3)) * 100) : 70;
    const sizeScore = Math.max(0, 100 - Math.abs((spec.maxSize || 64) - local.maxSize) / 2.2);
    const typeScore = 0.45 * ratioScore + 0.3 * familyScore + 0.25 * sizeScore;

    // layout: section density, media technology, page length, hero anchor
    const sectionScore = Math.max(0, 100 - Math.abs((spec.sections.length || 4) - local.sections) * 12);
    const mediaScore = (spec.media.webgl && !local.webgl) ? 55 : 100;
    const lenRatio = local.pageHeight / (spec.pageHeight || 1);
    const lenScore = Math.max(0, 100 - Math.abs(1 - lenRatio) * 45);
    const layoutScore = 0.4 * sectionScore + 0.3 * mediaScore + 0.3 * lenScore;

    // pixels: compare the fold, downsampled to 180×112
    const W = 180, H = 112;
    const shot = async (url) => page.evaluate(async ({ url, W, H }) => {
      try {
        const img = new Image(); img.crossOrigin = 'anonymous';
        await new Promise((res, rej) => { img.onload = res; img.onerror = () => rej(new Error('image did not load: ' + url)); img.src = url; });
        const c = document.createElement('canvas'); c.width = W; c.height = H;
        const x = c.getContext('2d'); x.drawImage(img, 0, 0, W, H);
        return [...x.getImageData(0, 0, W, H).data];
      } catch (e) { throw new Error('pixel compare failed: ' + e.message); }
    }, { url, W, H });
    const a = await shot(`http://127.0.0.1:${p2}/.tasty-ref/${spec.shots.fold}`);
    fs.copyFileSync(fold, path.join(refDir, 'build-fold.png'));
    const b = await shot(`http://127.0.0.1:${p2}/.tasty-ref/build-fold.png`);

    let sum = 0, blocks = 0, changed = 0;
    const blockW = W / 12, blockH = H / 8;
    const blockSum = new Array(96).fill(0), blockN = new Array(96).fill(0);
    for (let y = 0; y < H; y++) {
      for (let x = 0; x < W; x++) {
        const i = (y * W + x) * 4;
        const d = (Math.abs(a[i] - b[i]) + Math.abs(a[i + 1] - b[i + 1]) + Math.abs(a[i + 2] - b[i + 2])) / 3;
        sum += d; blocks++;
        const bi = Math.floor(y / blockH) * 12 + Math.floor(x / blockW);
        blockSum[bi] += d; blockN[bi]++;
        if (d > 42) changed++;
      }
    }
    const mae = sum / blocks;               // 0–255
    const pixelScore = Math.max(0, 100 - mae * 1.9);
    const changedShare = changed / blocks;

    // write a heatmap strip: reference | build | difference
    const heat = path.join(shotsOut, `${base}-match-diff.png`);
    const dataUrl = await page.evaluate(async ({ refUrl, locUrl, W, H }) => {
      const load = src => new Promise((res, rej) => { const i = new Image(); i.crossOrigin = 'anonymous'; i.onload = () => res(i); i.onerror = rej; i.src = src; });
      const [ri, li] = await Promise.all([load(refUrl), load(locUrl)]);
      const c = document.createElement('canvas'); c.width = W * 3; c.height = H;
      const x = c.getContext('2d');
      x.drawImage(ri, 0, 0, W, H);
      x.drawImage(li, W, 0, W, H);
      const rd = x.getImageData(0, 0, W, H).data, ld = x.getImageData(W, 0, W, H).data;
      const out = x.createImageData(W, H);
      for (let i = 0; i < rd.length; i += 4) {
        const d = (Math.abs(rd[i] - ld[i]) + Math.abs(rd[i + 1] - ld[i + 1]) + Math.abs(rd[i + 2] - ld[i + 2])) / 3;
        out.data[i] = 255; out.data[i + 1] = Math.max(0, 220 - d * 2.2); out.data[i + 2] = Math.max(0, 200 - d * 2.2); out.data[i + 3] = 255;
      }
      x.putImageData(out, W * 2, 0);
      return c.toDataURL('image/png');
    }, { refUrl: `http://127.0.0.1:${p2}/.tasty-ref/${spec.shots.fold}`, locUrl: `http://127.0.0.1:${p2}/.tasty-ref/build-fold.png`, W: 320, H: 200 });
    fs.writeFileSync(heat, Buffer.from(dataUrl.split(',')[1], 'base64'));

    const score = Math.round(0.4 * pixelScore + 0.25 * palScore + 0.2 * typeScore + 0.15 * layoutScore);
    const out = {
      reference: spec.url, page: pageFile, date: new Date().toISOString().slice(0, 10),
      score, axes: {
        pixels: Math.round(pixelScore), palette: Math.round(palScore), type: Math.round(typeScore), layout: Math.round(layoutScore)
      },
      detail: {
        mae: +mae.toFixed(1), changedShare: +changedShare.toFixed(3),
        refPalette: refPal.map(p => p.hex), buildPalette: local.palette.slice(0, 6).map(p => p.hex),
        refRatio: ratioRef, buildRatio: +ratioLoc.toFixed(2),
        refMax: spec.maxSize, buildMax: Math.round(local.maxSize),
        refSections: spec.sections.length, buildSections: local.sections,
        refWebgl: !!spec.media.webgl, buildWebgl: !!local.webgl,
        refHeight: spec.pageHeight, buildHeight: local.pageHeight
      },
      shots: { fold, full, diff: heat }
    };
    fs.writeFileSync(path.join(pageDir, 'CLONE.json'), JSON.stringify(out, null, 2) + '\n');
    return out;
  } finally {
    await browser.close(); s2.close();
  }
}
