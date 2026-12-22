#!/usr/bin/env node
// parity-mirror.mjs — keep the real page at its own paths so its imports, fonts, photos and motion resolve.
// MIT.
import fs from 'node:fs';
import path from 'node:path';
import { launchBrowser, scrollThrough, settle } from './lib.mjs';

const slugify = u => String(u).replace(/^https?:\/\//, '').replace(/^www\./, '').replace(/[^a-z0-9]+/gi, '-').replace(/^-|-$/g, '').toLowerCase();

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

export async function mirror(url, opts = {}, clonesDir) {
  const slug = opts.id || slugify(url);
  const dir = path.join(clonesDir, slug);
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
