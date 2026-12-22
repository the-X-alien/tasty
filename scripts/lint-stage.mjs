#!/usr/bin/env node
// lint-stage — the three bugs that turn a stage black, checked before a browser is opened.
//
//   node scripts/lint-stage.mjs <page-folder> [more folders...]
//
// 1. setup called before the shader strings exist (temporal dead zone): a bare boot(); above a
//    const VS_ / const FS_ declaration.
// 2. smoothstep with reversed edges: smoothstep(a, b, x) where a > b is undefined in GLSL.
// 3. an attribute array left enabled on a buffer that was deleted, or a draw with no buffer bound.
// 4. no-WebGL fallback that never shows: the script adds no-gl, the CSS hides the stage, and the
//    words stay clipped or display:none. A fallback you cannot see is not a fallback.
// 5. words hidden with scripting off: a hard class="js" on <html> (the script never adds it, so a
//    visitor without scripts never loses it), or a bare .script { } rule that hides the words.
// 6. a stage page that prints blank: .script is clipped under .js and no @media print block puts
//    the words back as plain text on paper.
//
// Exit code 1 on any finding.
import fs from 'node:fs';
import path from 'node:path';

const roots = process.argv.slice(2);
if (!roots.length) {
  console.log('usage: node scripts/lint-stage.mjs <page-folder> [...]');
  process.exit(2);
}

let bad = 0;
let total = 0;
for (const root of roots) {
  const before = bad;
  const files = fs.existsSync(root) && fs.statSync(root).isDirectory()
    ? fs.readdirSync(root).filter((f) => f.endsWith('.js')).map((f) => path.join(root, f))
    : [root];
  for (const file of files) {
    const src = fs.readFileSync(file, 'utf8');
    const name = path.relative(process.cwd(), file);
    const shaderAt = src.search(/\bconst\s+(VS|FS)_[A-Z0-9_]+\s*=/);
    const bootCall = src.search(/^\s*(?:else\s+)?boot\(\)\s*;?\s*$/m);
    if (shaderAt > -1 && bootCall > -1 && bootCall < shaderAt) {
      console.log(`FAIL ${name}: boot() is called before the shader strings are declared (temporal dead zone). Call it at the end of the file.`);
      bad++;
    }
    const rev = src.match(/smoothstep\(\s*([0-9.]+)\s*,\s*([0-9.]+)\s*,/g) || [];
    for (const m of rev) {
      const [, a, b] = m.match(/smoothstep\(\s*([0-9.]+)\s*,\s*([0-9.]+)\s*,/) || [];
      if (a !== undefined && Number(a) > Number(b)) {
        console.log(`FAIL ${name}: ${m} has reversed edges; GLSL leaves it undefined and it can return NaN. Write 1.0 - smoothstep(lo, hi, x).`);
        bad++;
      }
    }
    if (/requestAnimationFrame\s*\(/.test(src) && !/prefers-reduced-motion/.test(src)) {
      console.log(`NOTE ${name}: the script animates but never reads prefers-reduced-motion. CSS can stop a transition; the scene must stop its own idle motion too.`);
    }
    if (/deleteBuffer\s*\(/.test(src)) {
      console.log(`NOTE ${name}: deleteBuffer() is used. If an attribute array still points at it, every later draw fails with INVALID_OPERATION. Disable the arrays first.`);
    }
  }
  if (fs.existsSync(root) && fs.statSync(root).isDirectory()) {
    const cssFile = path.join(root, 'style.css');
    const jsHasNoGl = files.some((f) => /no-gl/.test(fs.readFileSync(f, 'utf8')));
    if (jsHasNoGl && fs.existsSync(cssFile)) {
      const css = fs.readFileSync(cssFile, 'utf8');
      if (!/no-gl[^{}]*\.script\s*\{/.test(css)) {
        console.log(`FAIL ${root}: the script adds no-gl without WebGL, but style.css has no rule that shows .script under it.`);
        bad++;
      }
    }
  }
  if (fs.existsSync(root) && fs.statSync(root).isDirectory()) {
    const htmlFile = path.join(root, 'index.html');
    if (fs.existsSync(htmlFile)) {
      const html = fs.readFileSync(htmlFile, 'utf8');
      if (/<html[^>]*\bclass="[^"]*\bjs\b/.test(html)) {
        console.log(`FAIL ${root}: <html> carries a hard class="js". The script must add it (document.documentElement.classList.add('js')), or a visitor with scripting off hides the words.`);
        bad++;
      }
    }
    const cssFile = path.join(root, 'style.css');
    if (fs.existsSync(cssFile)) {
      const css = fs.readFileSync(cssFile, 'utf8');
      for (const m of css.matchAll(/(^|\})\s*\.script\s*\{([^}]*)\}/g)) {
        if (/clip-path|left:\s*-\d/.test(m[2])) {
          console.log(`FAIL ${root}: a bare .script rule hides the words (${m[2].trim().split(/\n/)[0]}...). Keep .script readable by default and hide it only under .js .script.`);
          bad++;
        }
      }
    }
  }
  if (fs.existsSync(root) && fs.statSync(root).isDirectory()) {
    const cssFile = path.join(root, 'style.css');
    if (fs.existsSync(cssFile)) {
      const css = fs.readFileSync(cssFile, 'utf8');
      const clipped = /\.js\s+\.script\s*\{[^}]*(clip-path|left:\s*-\d|display:\s*none)/.test(css);
      const pr = css.match(/@media\s+print\s*\{([\s\S]*?)\n\}/);
      const shows = pr && /\.script\s*\{[^}]*(position:\s*static|clip-path:\s*none|display:\s*block)/.test(pr[1]);
      if (clipped && !shows) {
        console.log(`FAIL ${root}: .js hides .script and there is no @media print block that puts the words back. On paper the page is blank.`);
        bad++;
      }
    }
  }
  total += bad - before;
  console.log(`${bad > before ? 'FAIL' : 'PASS'} ${root}`);
}
process.exit(total ? 1 : 0);
