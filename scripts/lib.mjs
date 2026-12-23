// lib.mjs — shared plumbing for tasty.mjs and ref.mjs.
// Local server (pages never load over file://), browser launch, and the scroll pass
// that lets reveal-on-scroll content finish before a screenshot is taken.
// MIT.

import fs from 'node:fs';
import path from 'node:path';
import http from 'node:http';

export const MIME = {
  '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8', '.js': 'text/javascript', '.mjs': 'text/javascript',
  '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.svg': 'image/svg+xml', '.webp': 'image/webp', '.gif': 'image/gif',
  '.woff2': 'font/woff2', '.woff': 'font/woff', '.json': 'application/json', '.mp4': 'video/mp4', '.webm': 'video/webm',
  '.glb': 'model/gltf-binary', '.gltf': 'model/gltf+json'
};

export function serveDir(root, onRequest) {
  // A copy keeps the headers its files arrived with: a gzipped data file served as plain
  // JSON is a parse error, and that is enough to stop a whole app from starting.
  let saved = {};
  try { saved = JSON.parse(fs.readFileSync(path.join(root, '_MIRROR_HEADERS.json'), 'utf8')); } catch {}
  return new Promise((resolve) => {
    const srv = http.createServer((req, res) => {
      let rel = decodeURIComponent(new URL(req.url, 'http://x').pathname);
      let f = path.join(root, rel);
      if (!f.startsWith(root)) { res.statusCode = 403; res.end(); return; }
      if (fs.existsSync(f) && fs.statSync(f).isDirectory()) f = path.join(f, 'index.html');
      if (!fs.existsSync(f)) { res.statusCode = 404; res.end('not found'); return; }
      if (onRequest) onRequest(rel);
      const h = saved[rel.replace(/^\/+/, '')] || {};
      res.setHeader('Content-Type', h.type || MIME[path.extname(f).toLowerCase()] || 'application/octet-stream');
      if (h.enc) res.setHeader('Content-Encoding', h.enc);
      res.setHeader('Access-Control-Allow-Origin', '*');
      // a known length keeps font loaders and media happy; piped chunks alone can read as an error
      res.setHeader('Content-Length', fs.statSync(f).size);
      fs.createReadStream(f).pipe(res);
    });
    srv.listen(0, '127.0.0.1', () => resolve({ server: srv, port: srv.address().port }));
  });
}

export async function launchBrowser() {
  const puppeteer = (await import('puppeteer')).default;
  const shell = process.env.TASTY_HEADLESS !== 'chrome';
  const gl = process.env.TASTY_GL === '1';
  const opts = {
    headless: shell ? 'shell' : true,
    args: [
      '--no-sandbox', '--disable-setuid-sandbox', '--hide-scrollbars',
      ...(gl
        ? ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader']
        : ['--disable-gpu'])
    ]
  };
  if (process.env.TASTY_CHROME) opts.executablePath = process.env.TASTY_CHROME;
  if (process.env.TASTY_LIBS) opts.env = { ...process.env, LD_LIBRARY_PATH: process.env.TASTY_LIBS };
  return puppeteer.launch(opts);
}

// Scroll the whole page so scroll-reveal observers fire, then return to the top.
// Step by step from the outside, so a page that reloads or navigates mid-scroll
// (a redirect, a service worker, a client router) does not break the capture:
// the next step waits for the new document and carries on.
export async function scrollThrough(page) {
  const sleep = ms => new Promise(r => setTimeout(r, ms));
  const race = (p, ms) => Promise.race([p, new Promise((_, rej) => setTimeout(() => rej(new Error('timeout')), ms))]);
  let y = 0, h = 0, stuck = 0;
  for (let i = 0; i < 200; i++) {
    try {
      const m = await race(page.evaluate(() => ({ h: Math.max(document.scrollingElement ? document.scrollingElement.scrollHeight : 0, document.body ? document.body.scrollHeight : 0), vh: innerHeight })), 4000);
      h = Math.min(m.h || 0, 80000);
      y += Math.round((m.vh || 900) * 0.8);
      await race(page.evaluate(v => window.scrollTo(0, v), y), 4000);
      stuck = 0;
    } catch {
      // the frame detached under us (reload or navigation) or the page stopped answering:
      // wait for it to land, then carry on; give up after a few silent tries
      if (++stuck > 5) break;
      await sleep(700);
      continue;
    }
    await sleep(70);
    if (y >= h + 900) break;
  }
  // park back at the top; after a reload the new document may need a moment
  try { await race(page.evaluate(() => window.scrollTo(0, 0)), 2500); } catch {}
  await sleep(900);
  try { await race(page.evaluate(() => window.scrollTo(0, 0)), 2500); } catch {}
}

// The page as a visitor sees it: one screenshot per screenful, scrolled and stitched.
// A fullPage screenshot is not that page. A site with a pinned stage draws its one screen
// once and leaves the rest blank, and a build with its own sticky frame appears twice, so a
// fullPage shot scores two different lies against each other. This walks the page the way a
// person does and keeps every frame once. Returns a PNG data URL, 720px wide.
export async function scrollStitch(page, opts = {}) {
  const sleep = ms => new Promise(r => setTimeout(r, ms));
  const width = opts.width || 720;
  const shots = [];
  const m = await page.evaluate(() => ({ vh: innerHeight, total: Math.max(document.scrollingElement ? document.scrollingElement.scrollHeight : 0, document.body ? document.body.scrollHeight : 0) }));
  const vh = Math.max(320, m.vh || 900);
  const total = Math.min(m.total || vh, 60000);
  const stops = [];
  for (let y = 0; y < total; y += vh) stops.push(y);
  for (const y of stops) {
    await page.evaluate(v => window.scrollTo(0, v), y).catch(() => {});
    await sleep(opts.wait ?? 260);
    const buf = await page.screenshot({ type: 'jpeg', quality: 82 });
    shots.push(buf.toString('base64'));
  }
  await page.evaluate(() => window.scrollTo(0, 0)).catch(() => {});
  return page.evaluate(async ({ shots, width }) => {
    const imgs = [];
    for (const s of shots) {
      const img = new Image();
      await new Promise((res, rej) => { img.onload = res; img.onerror = rej; img.src = 'data:image/jpeg;base64,' + s; });
      imgs.push(img);
    }
    const first = imgs[0];
    const bandH = Math.round(width * first.height / first.width);
    const c = document.createElement('canvas');
    c.width = width; c.height = bandH * imgs.length;
    const x = c.getContext('2d');
    imgs.forEach((img, i) => x.drawImage(img, 0, i * bandH, width, bandH));
    return c.toDataURL('image/png');
  }, { shots, width });
}

// Some award sites refuse to render for a software WebGL renderer. Report a normal
// GPU string so a headless capture sees the site a visitor sees. Geometry is still
// drawn by SwiftShader; only the name changes.
export async function spoofGPU(page) {
  await page.evaluateOnNewDocument(() => {
    const patch = proto => {
      if (!proto || !proto.getParameter) return;
      const orig = proto.getParameter;
      proto.getParameter = function (p) {
        if (p === 0x9246) return 'ANGLE (NVIDIA, NVIDIA GeForce RTX 3080 Direct3D11 vs_5_0 ps_5_0, D3D11)';
        if (p === 0x9245) return 'Google Inc. (NVIDIA)';
        return orig.call(this, p);
      };
    };
    patch(window.WebGLRenderingContext && WebGLRenderingContext.prototype);
    if (window.WebGL2RenderingContext) patch(WebGL2RenderingContext.prototype);
  });
}

export async function settle(page) {
  await page.evaluate(() => document.fonts && document.fonts.ready).catch(() => {});
  await new Promise(r => setTimeout(r, 400));
}

// Halve an image with Chrome so two screenshots of different heights can be compared.
// Returns {width,height,data:Uint8ClampedArray} through the page context.
export async function decodeImage(page, url, w, h) {
  return page.evaluate(async ({ url, w, h }) => {
    const img = new Image();
    await new Promise((res, rej) => { img.onload = res; img.onerror = rej; img.src = url; });
    const c = document.createElement('canvas');
    c.width = w; c.height = h;
    const ctx = c.getContext('2d');
    ctx.drawImage(img, 0, 0, w, h);
    return { data: [...ctx.getImageData(0, 0, w, h).data], w, h };
  }, { url, w, h });
}
