// parity-score.mjs — score a rebuild band by band against a captured winner.
// Split out of parity.mjs so each file stays small enough to commit whole through the connector.
// MIT.

import fs from 'node:fs';
import path from 'node:path';
import { serveDir, launchBrowser, scrollThrough, settle, scrollStitch } from './lib.mjs';
import { bandProfile, paletteFromBands } from './parity-bands.mjs';

const within = (p, ms) => Promise.race([Promise.resolve(p).catch(() => {}), new Promise(r => setTimeout(r, ms))]);
const GENERIC = new Set(['sans-serif', 'serif', 'monospace', 'cursive', 'fantasy', 'system-ui', 'ui-sans-serif', 'ui-serif', 'ui-monospace', 'ui-rounded', 'emoji', 'math', 'fangsong', 'inherit', 'initial', 'unset', 'revert']);
// Free public font hosts a rebuild can load the real face from. A site's own CDN or a Framer
// asset host is not one of them, and a fallback name in a font stack never earns credit.
const PUBLIC_FONT_HOSTS = ['fonts.googleapis.com', 'fonts.gstatic.com', 'fonts.bunny.net', 'fonts.cdnfonts.com', 'fonts.fontshare.com', 'cdn.fontshare.com'];
const isPublicFontUrl = u => { try { const url = new URL(u); const h = url.hostname; if (PUBLIC_FONT_HOSTS.some(d => h === d || h.endsWith('.' + d))) return true; return h === 'cdn.jsdelivr.net' && /fontsource/i.test(url.pathname); } catch { return false; } };
const normFont = f => String(f || '').toLowerCase().replace(/["']/g, '').trim();

// ───────────────────────────────────────────── score

export async function score(specPath, pageFile, opts = {}) {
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
      await within(page.mouse.move(x, y, { steps: 6 }), 3500);
      await new Promise(r => setTimeout(r, 400));
    }
    await within(scrollThrough(page), 60000);
    await new Promise(r => setTimeout(r, 1200));
    await page.evaluate(() => window.scrollTo(0, 0)).catch(() => {});
    await within(page.mouse.move(2, 2), 2500);
    await page.evaluate(async () => {
      if (document.fonts && document.fonts.ready) await document.fonts.ready.catch(() => {});
      const imgs = [...document.images].filter(i => { const r = i.getBoundingClientRect(); return r.width > 10 && r.height > 10; });
      await Promise.race([Promise.all(imgs.map(i => i.complete ? 0 : new Promise(res => { i.onload = i.onerror = res; }))), new Promise(r => setTimeout(r, 5000))]);
    }).catch(() => {});
    await new Promise(r => setTimeout(r, 600));

    const full = path.join(shotsOut, `${base}-parity-full.png`);
    // read the build the same way the reference was read: screen by screen, scrolled
    const stitched = await scrollStitch(page);
    fs.writeFileSync(full, Buffer.from(stitched.split(',')[1], 'base64'));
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
      // only the primary face each visible element renders with; fallbacks in a stack are not credit
      const primaryFamilies = [...new Set([...document.querySelectorAll('h1,h2,h3,h4,p,li,a,button,span')].filter(vis).map(el => fam(getComputedStyle(el).fontFamily)).filter(Boolean))];
      // faces the browser really loaded, font rules we can read, and stylesheets we cannot (public hosts)
      const loadedFamilies = [...new Set([...document.fonts].filter(f => f.status === 'loaded').map(f => f.family.replace(/["']/g, '').trim()).filter(Boolean))];
      const fontRules = [], publicCss = [];
      for (const sheet of document.styleSheets) {
        try {
          for (const r of sheet.cssRules) if (r.type === CSSRule.FONT_FACE_RULE) {
            const f = r.style.getPropertyValue('font-family').replace(/["']/g, '').trim();
            const srcs = (r.style.getPropertyValue('src') || '').match(/url\(["']?([^"')]+)/g) || [];
            if (f) for (const s of srcs) fontRules.push({ f, url: s.replace(/^url\(["']?/, '').replace(/["']$/, '') });
          }
        } catch { if (sheet.href) publicCss.push(sheet.href); }
      }
      return {
        palette: [...areas].sort((a, b) => b[1] - a[1]).slice(0, 12).map(([hex, w]) => ({ hex, w })),
        maxSize: h1 ? Math.round(parseFloat(getComputedStyle(h1).fontSize)) : (heads.length ? Math.round(Math.max(...heads.map(h => parseFloat(getComputedStyle(h).fontSize)))) : 16),
        primaryFamilies, loadedFamilies, fontRules, publicCss,
        height: document.documentElement.scrollHeight,
        canvas: document.querySelectorAll('canvas').length
      };
    });

    // Family credit is earned only by a real face the build loads from a free public font host
    // (Google Fonts, Bunny, Fontshare, Fontsource …) and uses as the primary font. Generic
    // fallbacks (sans-serif …) and local files renamed to a reference family earn nothing.
    const cssFams = new Set();
    for (const href of (localSpec.publicCss || []).slice(0, 6)) {
      if (!isPublicFontUrl(href)) continue;
      try {
        const r = await fetch(href, { signal: AbortSignal.timeout(6000) });
        if (r.ok) { const t = await r.text(); for (const m of t.matchAll(/font-family\s*:\s*['"]?([^;'"}\n]+)/g)) cssFams.add(normFont(m[1])); }
      } catch {}
    }
    const publicFamilies = new Set([...cssFams, ...(localSpec.fontRules || []).filter(r => isPublicFontUrl(r.url)).map(r => normFont(r.f))]);
    const loadedFams = new Set((localSpec.loadedFamilies || []).map(normFont));
    const earned = new Set((localSpec.primaryFamilies || []).map(normFont).filter(f => !GENERIC.has(f) && loadedFams.has(f) && publicFamilies.has(f)));

    // reference artwork boxes to report on: big images, video and canvas from the capture list,
    // plus any big media boxes the box list holds (long pages capture more images than one cap room).
    const boxArt = (spec.boxes || []).filter(b => ['img', 'video', 'canvas'].includes(b.media)).map(b => ({ tag: b.media, x: b.x, y: b.y, w: b.w, h: b.h, alt: (b.text || b.cls || '').slice(0, 40) }));
    const seenArt = new Set();
    const refArtwork = [...(spec.artwork || []), ...boxArt]
      .filter(a => a.w >= 400 && a.h >= 40)
      .filter(a => { const k = [a.tag, a.x, a.y, a.w, a.h].join('|'); if (seenArt.has(k)) return false; seenArt.add(k); return true; })
      .sort((a, b) => a.y - b.y || a.x - b.x).slice(0, 40);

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
        const empty = (inkR / n * 100) < 1 && (inkB / n * 100) < 1;   // blank on both sides: says nothing about the match
        bands.push({ y: y0, h: y1 - y0, mae: +(sum / n).toFixed(1), off: +(big / n * 100).toFixed(1), refInk: +(inkR / n * 100).toFixed(1), buildInk: +(inkB / n * 100).toFixed(1), dice: +dice.toFixed(2), empty });
      }
      // artwork boxes: how much ink each side puts inside the reference's image boxes.
      // Ink is measured against the ground of the band the box sits in — the same test the bands
      // use — so a dark page does not read its own ground as artwork, and a grey or empty box
      // scores nothing. Drawn artwork (SVG/canvas type, shapes, a generated still) scores like a photo.
      const inkShare = (px, H, a, bands) => {
        const s = W / 1440;
        const x0 = Math.max(0, Math.round(a.x * s)), x1 = Math.min(W, Math.round((a.x + a.w) * s));
        const y0 = Math.max(0, Math.round(a.y * s)), y1 = Math.min(H, Math.round((a.y + a.h) * s));
        const cy = (a.y + Math.min(a.h, 300) / 2) * s;
        const prof = (bands || []).find(b => cy >= b.y && cy < b.y + 400) || (bands || [])[0];
        const g = rgb(prof && prof.ground);
        let n = 0, ink = 0;
        for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) {
          const i = (y * W + x) * 4; n++;
          if (Math.abs(px[i] - g[0]) + Math.abs(px[i + 1] - g[1]) + Math.abs(px[i + 2] - g[2]) > 42) ink++;
        }
        return n ? +(ink / n * 100).toFixed(1) : 0;
      };
      const art = (artwork || []).map(a => ({ ...a, refInk: inkShare(R, Hr, a, refBands), buildInk: inkShare(B, Hb, a, buildBands) }));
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
    // blank-on-both-sides bands are not evidence: keep them out of the pixel average so empty
    // space (an unrevealed section, a pinned scene that did not render) cannot pad the score.
    const scoredBands = weighted.filter(b => !b.empty);
    const pixelScore = scoredBands.length ? scoredBands.reduce((a, b) => a + b.score * b.h, 0) / scoredBands.reduce((a, b) => a + b.h, 0) : 0;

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
    const refFams = (spec.families || []).map(f => normFont(f.f)).filter(f => !GENERIC.has(f));
    const shared = refFams.filter(f => earned.has(f));
    const famScore = refFams.length ? Math.min(100, shared.length / Math.max(1, Math.min(refFams.length, 3)) * 100) : 0;
    const typeScore = spec.displayIsImage ? famScore : 0.55 * sizeScore + 0.45 * famScore;

    // rhythm: page length and section count against the reference
    const lenScore = Math.max(0, 100 - Math.abs(1 - localSpec.height / (spec.height || 1)) * 100);
    const rhythmScore = lenScore;

    const overall = Math.round(0.62 * pixelScore + 0.16 * palScore + 0.07 * typeScore + 0.15 * rhythmScore);

    // fix list: the worst bands, with what the reference puts there
    const pxScale = (spec.height || cmp.Hr * 2) / cmp.Hr;   // 720-wide band pixels → page pixels
    const worst = [...scoredBands].sort((a, b) => a.score - b.score).slice(0, 6).map(b => {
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
        buildFamilies: localSpec.primaryFamilies.slice(0, 4),
        earnedFamilies: [...earned],
        refPublicFonts: spec.publicFonts || [],
        bakedImages: spec.bakedImages || null,
        refSections: (spec.sections || []).length,
        bands: weighted.map(b => ({ ...b, step: Math.round(b.h) })),
        emptyBands: weighted.filter(b => b.empty).map(b => ({ y: b.y, h: b.h })),
        artwork: cmp.art
      },
      fix: worst,
      shots: { ref: `${base}-parity-ref.png`, build: `${base}-parity-full.png` }
    };
    fs.writeFileSync(path.join(pageDir, 'PARITY.json'), JSON.stringify(out, null, 2) + '\n');
    return out;
  } finally { await browser.close(); server.close(); }
}

export function printScore(o) {
  const bar = n => '█'.repeat(Math.round(n / 5)).padEnd(20, '·');
  console.log(`\nPARITY — ${o.page} against ${o.reference}`);
  console.log(`  score ${o.score}/100  target ${o.target}  ${o.pass ? 'PASS' : 'SHORT'}`);
  for (const [k, v] of Object.entries(o.axes)) console.log(`  ${k.padEnd(8)} ${String(v).padStart(3)} ${bar(v)}`);
  console.log(`  height   ref ${o.detail.refHeight}px · build ${o.detail.buildHeight}px`);
  if (o.detail.emptyBands && o.detail.emptyBands.length) console.log(`  empty bands  ${o.detail.emptyBands.length} of ${o.detail.bands.length} bands are blank on both sides — left out of pixels, so blank space cannot pad the score`);
  if (o.detail.bakedImages && o.detail.bakedImages.mostlyBaked) {
    const b = o.detail.bakedImages;
    console.log(`  baked images  the reference is mostly pictures: live text ${b.textChars} chars, images cover ${b.mediaShare}% of the page`);
    console.log(`                a rebuild with its own artwork cannot match this frame; pixels ${o.axes.pixels}/100 is the real gap — palette and rhythm only score the ground and the height`);
  }
  console.log(`  type     ref ${o.detail.refMaxNote ? '— (' + o.detail.refMaxNote + ')' : o.detail.refMax + 'px'} ${o.detail.refFamilies.join(', ')}`);
  console.log(`           build ${o.detail.buildMax}px primary ${o.detail.buildFamilies.join(', ')} · earned from public font hosts: ${(o.detail.earnedFamilies || []).join(', ') || 'none'}`);
  if (o.detail.refPublicFonts && o.detail.refPublicFonts.length) console.log(`           reference loads from a public font host: ${o.detail.refPublicFonts.join(', ')} — load the real face there to earn family credit; fallback names never count`);
  if (o.detail.refPalette) console.log(`  palette  ref ${o.detail.refPalette.join(' ')}\n           build ${(o.detail.buildPalette || []).join(' ')}`);
  if (o.detail.artwork && o.detail.artwork.length) {
    console.log('  artwork  the reference uses images or film here; drawn ink counts the same in pixels');
    for (const a of o.detail.artwork.slice(0, 10)) console.log(`           ${a.tag} ${a.x},${a.y} ${a.w}×${a.h}  ink ${a.refInk}% ref · ${a.buildInk}% build`);
  }
  console.log('\n  worst bands (fix these first, top to bottom):');
  for (const f of o.fix) {
    console.log(`   ${String(f.score).padStart(3)}  ${f.band}  ink overlap ${Math.round((f.dice ?? 0) * 100)}%  ref ink ${f.refInk ?? '?'}% · build ${f.buildInk ?? '?'}%`);
    console.log(`             ref ground ${f.refGround || '?'}  ${f.refColours.join(' ')}`);
    if (f.buildGround) console.log(`             build ground ${f.buildGround}  ${f.buildColours.join(' ')}`);
    for (const s of f.refSections) console.log(`        ${s}`);
  }
  console.log(`\n  images  ${o.shots.ref} | ${o.shots.build}`);
  const artLow = (o.detail.artwork || []).some(a => a.refInk >= 2 && a.buildInk < Math.max(2, a.refInk * 0.25));
  if (!o.pass) console.log('  Next: match the ink and where it sits, the ground colour or the band rhythm toward the rows above, then score again.');
  if (!o.pass && artLow) console.log('  An artwork box is still nearly empty: draw original art there in code (SVG/canvas type, shapes, a generated still) — never a grey or empty box.');
  if (!o.pass) console.log('  Ceiling: pixels are 62% of the score. 92 needs the reference\'s own artwork or your own drawn artwork matched to its boxes (SVG/canvas type, shapes, a generated still); grey stand-ins top out near 70–80.');
}
