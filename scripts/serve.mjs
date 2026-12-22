#!/usr/bin/env node
// serve.mjs — serve one saved copy so it can be opened in a browser.
//
//   node scripts/serve.mjs <clone-dir> [--port 3001]
//
// Uses _MIRROR_HEADERS.json so a gzipped data file is sent as the type it arrived with.
// MIT.

import fs from 'node:fs';
import path from 'node:path';
import http from 'node:http';

const argv = process.argv.slice(2);
const dir = argv[0];
const pi = argv.indexOf('--port');
const port = pi === -1 ? 3001 : Number(argv[pi + 1]);
if (!dir) { console.error('usage: node scripts/serve.mjs <clone-dir> [--port 3001]'); process.exit(1); }
const root = fs.realpathSync(path.resolve(dir));

const MIME = {
  '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8', '.js': 'text/javascript', '.mjs': 'text/javascript',
  '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.svg': 'image/svg+xml', '.webp': 'image/webp', '.gif': 'image/gif',
  '.avif': 'image/avif', '.ico': 'image/x-icon', '.woff2': 'font/woff2', '.woff': 'font/woff', '.ttf': 'font/ttf', '.otf': 'font/otf',
  '.json': 'application/json', '.txt': 'text/plain; charset=utf-8', '.xml': 'application/xml',
  '.mp4': 'video/mp4', '.webm': 'video/webm', '.mp3': 'audio/mpeg', '.wav': 'audio/wav',
  '.glb': 'model/gltf-binary', '.gltf': 'model/gltf+json',
  '.glb': 'model/gltf-binary', '.gltf': 'model/gltf+json', '.bin': 'application/octet-stream', '.wasm': 'application/wasm'
};

let saved = {};
try { saved = JSON.parse(fs.readFileSync(path.join(root, '_MIRROR_HEADERS.json'), 'utf8')); } catch {}

http.createServer((req, res) => {
  let rel;
  try { rel = decodeURIComponent(new URL(req.url, 'http://x').pathname); }
  catch { res.statusCode = 400; res.end('bad path'); return; }
  let f = path.join(root, rel);
  if (!f.startsWith(root)) { res.statusCode = 403; res.end('forbidden'); return; }
  if (fs.existsSync(f) && fs.statSync(f).isDirectory()) f = path.join(f, 'index.html');
  if (!fs.existsSync(f)) { res.statusCode = 404; res.end('not found: ' + rel); return; }
  const h = saved[rel.replace(/^\/+/, '')] || {};
  res.setHeader('Content-Type', h.type || MIME[path.extname(f).toLowerCase()] || 'application/octet-stream');
  if (h.enc) res.setHeader('Content-Encoding', h.enc);
  res.setHeader('Cache-Control', 'no-cache');
  fs.createReadStream(f).pipe(res);
}).listen(port, '0.0.0.0', () => console.log('serving ' + root + ' on http://0.0.0.0:' + port));
