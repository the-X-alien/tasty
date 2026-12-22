#!/usr/bin/env node
// parity-bands.mjs — read a page screenshot in 400px bands: ground colour, top colours, ink, edges.
// One measure for both sides of a parity score. MIT.
import fs from 'node:fs';
import { launchBrowser } from './lib.mjs';

// Read the reference screenshot in 400px bands: dominant colours, ink coverage, edge density.
// This is what "looks like the reference" means in numbers a build can be held to.
export async function bandProfile(file) {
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
        const counts = new Map();      // 5-bit bucket → pixel count and colour sums
        let edges = 0;
        for (let y = y0; y < y1; y++) {
          for (let px = 0; px < W; px++) {
            const i = (y * W + px) * 4;
            const k = (d[i] >> 3 << 3) + ',' + (d[i + 1] >> 3 << 3) + ',' + (d[i + 2] >> 3 << 3);
            let c = counts.get(k);
            if (!c) { c = { n: 0, r: 0, g: 0, b: 0 }; counts.set(k, c); }
            c.n++; c.r += d[i]; c.g += d[i + 1]; c.b += d[i + 2];
            if (px > 0) {
              const j = (y * W + px - 1) * 4;
              const g = Math.abs(d[i] - d[j]) + Math.abs(d[i + 1] - d[j + 1]) + Math.abs(d[i + 2] - d[j + 2]);
              if (g > 60) edges++;
            }
          }
        }
        const top = [...counts.values()].sort((a, b) => b.n - a.n);
        // the real colour, not the bucket edge: a quantised #ffffff read as #f0f0f0 and was
        // 45 away from white, so the ground counted as ink (ink read 99% on a white page)
        const rgb = c => [Math.round(c.r / c.n), Math.round(c.g / c.n), Math.round(c.b / c.n)];
        const hex3 = a => '#' + a.map(v => v.toString(16).padStart(2, '0')).join('');
        const ground = rgb(top[0]);
        let ink = 0;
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
          ground: hex3(ground),
          colours: top.slice(0, 6).map(c => ({ hex: hex3(rgb(c)), share: +(c.n / n * 100).toFixed(1) })),
          ink: +(ink / n * 100).toFixed(1),
          edges: +(edges / n * 100).toFixed(1)
        });
      }
      return out;
    }, { b64, band: 400 });
  } finally { await browser.close(); }
}

// The page's palette, read from the band profiles so both sides of a score use pixels.
export function paletteFromBands(bands) {
  const acc = new Map();
  for (const b of bands || []) for (const c of b.colours || []) acc.set(c.hex, (acc.get(c.hex) || 0) + c.share * b.h);
  return [...acc].sort((a, b) => b[1] - a[1]).slice(0, 12).map(([hex, w]) => ({ hex, w: +w.toFixed(1) }));
}
