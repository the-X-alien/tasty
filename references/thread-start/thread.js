// thread.js — the moving part of a one-thread page.
//
// Two jobs, both small:
//   1. draw one braided filament in WebGL that answers the pointer and the scroll;
//   2. drive the chapters from one scroll value (progress 0..1).
//
// No libraries. Nothing is loaded from another host. If WebGL is missing, the page
// still works: the type, the chapters and the footer carry it.
// MIT.

const CHAPTERS = [
  { num: '01', title: 'One person', line: '[What you do, in your own words. No adjective you would not say out loud.]',
    stats: [['[figure]', '[what it counts]'], ['[figure]', '[what it counts]']] },
  { num: '02', title: 'The turn', line: '[What changed, and why the visitor should care.]',
    stats: [['[year]', '[the change]']] },
  { num: '03', title: 'The work', line: '[Three projects, named, with what you did on each.]',
    stats: [['[client]', '[what you shipped]'], ['[client]', '[what you shipped]']] },
  { num: '04', title: 'Shipped', line: '[One sentence of proof, in plain numbers.]',
    stats: [['[figure]', '[years, launches, clients]']] },
  { num: '05', title: 'What’s next', line: '[The one action: a mail address that a person reads.]',
    stats: [] }
];

const root = document.documentElement;
root.classList.add('js');

// ───────────────────────────────────────────── the thread

const canvas = document.getElementById('gl');
const gl = canvas.getContext('webgl', { antialias: false, alpha: true, premultipliedAlpha: true });
const reduced = matchMedia('(prefers-reduced-motion: reduce)');

const state = {
  p: 0,            // scroll progress 0..1
  px: 0, py: 0,    // pointer, -1..1
  tx: 0, ty: 0,    // pointer, eased
  w: 1, h: 1, dpr: 1
};

function resize() {
  state.dpr = Math.min(window.devicePixelRatio || 1, 2);
  state.w = canvas.clientWidth || window.innerWidth;
  state.h = canvas.clientHeight || window.innerHeight;
  canvas.width = Math.round(state.w * state.dpr);
  canvas.height = Math.round(state.h * state.dpr);
  if (gl) gl.viewport(0, 0, canvas.width, canvas.height);
}

let program, buffers, loc, dust;

function compile(type, src) {
  const s = gl.createShader(type);
  gl.shaderSource(s, src);
  gl.compileShader(s);
  if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s));
  return s;
}

const VS = `
attribute vec2 aPos;
attribute vec3 aColor;
attribute float aSide;
attribute float aAlong;
uniform vec2 uRes;
varying vec3 vColor;
varying float vSide;
varying float vAlong;
void main() {
  vColor = aColor;
  vSide = aSide;
  vAlong = aAlong;
  vec2 clip = aPos / uRes * 2.0 - 1.0;
  gl_Position = vec4(clip.x, -clip.y, 0.0, 1.0);
}`;

const FS = `
precision mediump float;
varying vec3 vColor;
varying float vSide;
varying float vAlong;
void main() {
  // a soft core: hot in the middle of the ribbon, gone at its edges
  float d = 1.0 - abs(vSide);
  float a = pow(d, 1.7);
  // the ends of the thread dissolve into the ground instead of stopping dead
  a *= smoothstep(0.0, 0.08, vAlong) * (1.0 - smoothstep(0.92, 1.0, vAlong));
  gl_FragColor = vec4(vColor * a, a);
}`;

const VS_DUST = `
attribute vec2 aPos;
attribute float aSize;
attribute vec3 aColor;
uniform vec2 uRes;
varying vec3 vColor;
void main() {
  vColor = aColor;
  gl_PointSize = aSize;
  vec2 clip = aPos / uRes * 2.0 - 1.0;
  gl_Position = vec4(clip.x, -clip.y, 0.0, 1.0);
}`;

const FS_DUST = `
precision mediump float;
varying vec3 vColor;
void main() {
  float d = 1.0 - length(gl_PointCoord - 0.5) * 2.0;
  float a = pow(max(d, 0.0), 2.0) * 0.5;
  gl_FragColor = vec4(vColor * a, a);
}`;

function initGL() {
  if (!gl) return false;
  program = gl.createProgram();
  gl.attachShader(program, compile(gl.VERTEX_SHADER, VS));
  gl.attachShader(program, compile(gl.FRAGMENT_SHADER, FS));
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(program));

  loc = {
    aPos: gl.getAttribLocation(program, 'aPos'),
    aColor: gl.getAttribLocation(program, 'aColor'),
    aSide: gl.getAttribLocation(program, 'aSide'),
    aAlong: gl.getAttribLocation(program, 'aAlong'),
    uRes: gl.getUniformLocation(program, 'uRes')
  };

  // room for 2 strands × 200 samples × 2 triangles × 3 vertices, per pass
  buffers = {
    pos: gl.createBuffer(), color: gl.createBuffer(),
    side: gl.createBuffer(), along: gl.createBuffer()
  };

  // dust: a few slow motes give the field depth without becoming a particle show
  const N = 90;
  const dp = new Float32Array(N * 2), ds = new Float32Array(N), dc = new Float32Array(N * 3);
  for (let i = 0; i < N; i++) {
    dp[i * 2] = Math.random();
    dp[i * 2 + 1] = Math.random();
    ds[i] = 0.7 + Math.random() * 1.6;
    const warm = Math.random() < 0.35;
    dc[i * 3] = warm ? 1 : 0.85;
    dc[i * 3 + 1] = warm ? 0.23 : 0.85;
    dc[i * 3 + 2] = warm ? 0.15 : 0.82;
  }
  dust = { n: N, pos: dp, size: ds, color: dc, program: null, loc: null };
  dust.program = gl.createProgram();
  gl.attachShader(dust.program, compile(gl.VERTEX_SHADER, VS_DUST));
  gl.attachShader(dust.program, compile(gl.FRAGMENT_SHADER, FS_DUST));
  gl.linkProgram(dust.program);
  dust.loc = {
    aPos: gl.getAttribLocation(dust.program, 'aPos'),
    aSize: gl.getAttribLocation(dust.program, 'aSize'),
    aColor: gl.getAttribLocation(dust.program, 'aColor'),
    uRes: gl.getUniformLocation(dust.program, 'uRes')
  };
  dust.buf = { pos: gl.createBuffer(), size: gl.createBuffer(), color: gl.createBuffer() };

  gl.disable(gl.DEPTH_TEST);
  gl.enable(gl.BLEND);
  gl.blendFunc(gl.SRC_ALPHA, gl.ONE);   // additive: light adds to light
  gl.clearColor(0, 0, 0, 0);

  const body = document.body;
  body.addEventListener('pointermove', (e) => {
    state.px = (e.clientX / state.w) * 2 - 1;
    state.py = (e.clientY / state.h) * 2 - 1;
  }, { passive: true });
  return true;
}

// Catmull-Rom through four points, so the filament bends instead of kinking.
function catmull(p0, p1, p2, p3, t) {
  const t2 = t * t, t3 = t2 * t;
  return 0.5 * ((2 * p1) + (-p0 + p2) * t + (2 * p0 - 5 * p1 + 4 * p2 - p3) * t2 + (-p0 + 3 * p1 - 3 * p2 + p3) * t3);
}

// One strand of the braid, in world units, for a given progress and pointer.
function strandPoint(t, spin, lift, strand) {
  const phase = spin;
  const env = 0.55 + 0.45 * Math.sin(Math.PI * t);           // ends tuck toward the middle
  const x = 1.05 * Math.sin(t * 6.1 + phase) * env + state.tx * 0.16 * env;
  const y = (t - 0.5) * 2.5 + Math.sin(t * 3.7 + phase * 0.7) * 0.17 + lift;
  const z = 0.75 * Math.cos(t * 4.2 + phase * 0.6) + state.ty * 0.1;
  // two strands, one helix apart: they cross, so it reads as one thread, not a wire
  const a = t * 22 + phase * 2 + strand * Math.PI;
  const r = 0.055 * env;
  return [x + Math.cos(a) * r, y + Math.sin(a) * r, z];
}

function project(p, k) {
  const persp = 2.4 / (p[2] + 3.4);
  return [
    state.w * 0.56 + p[0] * persp * k,
    state.h * 0.48 - p[1] * persp * k,
    persp
  ];
}

const N = 240;

function buildPass(width, colorA, colorB, alpha) {
  const k = Math.min(state.w, state.h) * 0.8;
  const pos = [], col = [], side = [], along = [];
  const spin = state.p * 5.2;
  const lift = (state.p - 0.5) * -0.5;

  for (let s = 0; s < 2; s++) {
    // Project every sample first, then give each point one normal. Two segments that
    // share a point share its normal too, so the ribbon is watertight and evenly lit.
    const pts = [];
    for (let i = 0; i <= N; i++) {
      const t = i / N;
      pts.push({ t, p: project(strandPoint(t, spin, lift, s), k) });
    }
    for (const pt of pts) {
      pt.n = [0, 0];
    }
    for (let i = 0; i <= N; i++) {
      const a = pts[Math.max(0, i - 1)].p, b = pts[Math.min(N, i + 1)].p;
      const dx = b[0] - a[0], dy = b[1] - a[1];
      const len = Math.hypot(dx, dy) || 1;
      pts[i].n = [-dy / len, dx / len];
      pts[i].w = width * (0.55 + pts[i].p[2] * 0.55);
    }
    for (let i = 1; i <= N; i++) {
      const a = pts[i - 1], b = pts[i];
      // colour runs from the accent at the top to bone at the bottom
      const shade = (pt) => [
        colorA[0] + (colorB[0] - colorA[0]) * pt.t,
        colorA[1] + (colorB[1] - colorA[1]) * pt.t,
        colorA[2] + (colorB[2] - colorA[2]) * pt.t
      ];
      const ca = shade(a), cb = shade(b);
      const quad = [
        [a.p[0] - a.n[0] * a.w, a.p[1] - a.n[1] * a.w, -1, ca, a.t],
        [a.p[0] + a.n[0] * a.w, a.p[1] + a.n[1] * a.w, 1, ca, a.t],
        [b.p[0] - b.n[0] * b.w, b.p[1] - b.n[1] * b.w, -1, cb, b.t],
        [b.p[0] - b.n[0] * b.w, b.p[1] - b.n[1] * b.w, -1, cb, b.t],
        [a.p[0] + a.n[0] * a.w, a.p[1] + a.n[1] * a.w, 1, ca, a.t],
        [b.p[0] + b.n[0] * b.w, b.p[1] + b.n[1] * b.w, 1, cb, b.t]
      ];
      for (const v of quad) {
        pos.push(v[0], v[1]);
        col.push(v[3][0] * alpha, v[3][1] * alpha, v[3][2] * alpha);
        side.push(v[2]);
        along.push(v[4]);
      }
    }
  }
  return { pos: new Float32Array(pos), col: new Float32Array(col), side: new Float32Array(side), along: new Float32Array(along), count: pos.length / 2 };
}

function upload(pass) {
  gl.bindBuffer(gl.ARRAY_BUFFER, buffers.pos);
  gl.bufferData(gl.ARRAY_BUFFER, pass.pos, gl.DYNAMIC_DRAW);
  gl.enableVertexAttribArray(loc.aPos);
  gl.vertexAttribPointer(loc.aPos, 2, gl.FLOAT, false, 0, 0);

  gl.bindBuffer(gl.ARRAY_BUFFER, buffers.color);
  gl.bufferData(gl.ARRAY_BUFFER, pass.col, gl.DYNAMIC_DRAW);
  gl.enableVertexAttribArray(loc.aColor);
  gl.vertexAttribPointer(loc.aColor, 3, gl.FLOAT, false, 0, 0);

  gl.bindBuffer(gl.ARRAY_BUFFER, buffers.side);
  gl.bufferData(gl.ARRAY_BUFFER, pass.side, gl.DYNAMIC_DRAW);
  gl.enableVertexAttribArray(loc.aSide);
  gl.vertexAttribPointer(loc.aSide, 1, gl.FLOAT, false, 0, 0);

  gl.bindBuffer(gl.ARRAY_BUFFER, buffers.along);
  gl.bufferData(gl.ARRAY_BUFFER, pass.along, gl.DYNAMIC_DRAW);
  gl.enableVertexAttribArray(loc.aAlong);
  gl.vertexAttribPointer(loc.aAlong, 1, gl.FLOAT, false, 0, 0);
}

const ACCENT = [1.0, 0.23, 0.15];
const BONE = [0.95, 0.93, 0.9];

function draw(now) {
  if (!gl) return;
  state.tx += (state.px - state.tx) * 0.06;
  state.ty += (state.py - state.ty) * 0.06;

  gl.clear(gl.COLOR_BUFFER_BIT);
  gl.useProgram(program);
  gl.uniform2f(loc.uRes, canvas.width / state.dpr, canvas.height / state.dpr);

  // halo, then body, then the hot core: three widths of the same curve
  const passes = [
    { w: 34, a: 0.10, c: [0.9, 0.22, 0.13], d: [0.6, 0.2, 0.12] },
    { w: 12, a: 0.28, c: ACCENT, d: [0.9, 0.7, 0.5] },
    { w: 3.4, a: 1.0, c: [1.0, 0.55, 0.42], d: BONE }
  ];
  for (const pass of passes) {
    const geo = buildPass(pass.w, pass.c, pass.d, pass.a);
    upload(geo);
    gl.drawArrays(gl.TRIANGLES, 0, geo.count);
  }

  // dust
  gl.useProgram(dust.program);
  gl.uniform2f(dust.loc.uRes, canvas.width / state.dpr, canvas.height / state.dpr);
  const pos = new Float32Array(dust.n * 2);
  for (let i = 0; i < dust.n; i++) {
    const drift = now * 0.000006;
    pos[i * 2] = ((dust.pos[i * 2] + state.tx * 0.01 + drift * (0.4 + i % 3)) % 1) * (canvas.width / state.dpr);
    pos[i * 2 + 1] = ((dust.pos[i * 2 + 1] - state.ty * 0.01) % 1) * (canvas.height / state.dpr);
  }
  gl.bindBuffer(gl.ARRAY_BUFFER, dust.buf.pos);
  gl.bufferData(gl.ARRAY_BUFFER, pos, gl.DYNAMIC_DRAW);
  gl.enableVertexAttribArray(dust.loc.aPos);
  gl.vertexAttribPointer(dust.loc.aPos, 2, gl.FLOAT, false, 0, 0);
  gl.bindBuffer(gl.ARRAY_BUFFER, dust.buf.size);
  gl.bufferData(gl.ARRAY_BUFFER, dust.size, gl.DYNAMIC_DRAW);
  gl.enableVertexAttribArray(dust.loc.aSize);
  gl.vertexAttribPointer(dust.loc.aSize, 1, gl.FLOAT, false, 0, 0);
  gl.bindBuffer(gl.ARRAY_BUFFER, dust.buf.color);
  gl.bufferData(gl.ARRAY_BUFFER, dust.color, gl.DYNAMIC_DRAW);
  gl.enableVertexAttribArray(dust.loc.aColor);
  gl.vertexAttribPointer(dust.loc.aColor, 3, gl.FLOAT, false, 0, 0);
  gl.drawArrays(gl.POINTS, 0, dust.n);
}

// ───────────────────────────────────────────── the chapters

const el = {
  intro: document.getElementById('intro'),
  chapter: document.getElementById('chapter'),
  title: document.getElementById('ch-title'),
  line: document.getElementById('ch-line'),
  stats: document.getElementById('ch-stats'),
  num: document.getElementById('ch-num'),
  rule: document.querySelector('.ch-rule'),
  finale: document.getElementById('finale'),
  count: document.getElementById('count-now'),
  rail: document.getElementById('rail'),
  cue: document.getElementById('cue'),
  index: document.getElementById('index'),
  list: document.getElementById('index-list'),
  indexBtn: document.getElementById('index-btn'),
  scroll: document.getElementById('scroll'),
  scrub: document.getElementById('scrub-range')
};

let shown = -1;

function setChapter(i) {
  if (i === shown) return;
  shown = i;
  const data = CHAPTERS[i];
  el.chapter.classList.remove('on');
  el.num.textContent = data.num;
  el.count.textContent = data.num;
  el.title.innerHTML = data.title.split(' ').map((word, wi) =>
    `<span class="ch-word">${[...word].map((ch, ci) =>
      `<span class="ch-char" style="--i:${wi * 2 + ci}">${ch === ' ' ? '&nbsp;' : ch}</span>`).join('')}</span>`
  ).join(' ');

  if (data.line) { el.line.hidden = false; el.line.textContent = data.line; } else el.line.hidden = true;
  if (data.stats.length) {
    el.stats.hidden = false;
    el.stats.innerHTML = data.stats.map(([v, k], j) =>
      `<div style="--j:${j}"><dt>${v}</dt><dd>${k}</dd></div>`).join('');
  } else el.stats.hidden = true;

  requestAnimationFrame(() => el.chapter.classList.add('on'));
  for (const a of el.rail.querySelectorAll('a')) a.classList.toggle('on', a.dataset.jump === String(i + 1));
}

let scrubActive = false;
function scrubHeld() { return scrubActive || document.activeElement === el.scrub; }
if (el.scrub) {
  el.scrub.addEventListener('pointerdown', () => { scrubActive = true; });
  el.scrub.addEventListener('pointerup', () => { scrubActive = false; });
  el.scrub.addEventListener('pointercancel', () => { scrubActive = false; });
  el.scrub.addEventListener('input', () => {
    const max = el.scroll.offsetHeight - window.innerHeight;
    window.scrollTo({ top: Math.round((Number(el.scrub.value) / 1000) * max), behavior: 'auto' });
  });
  el.scrub.addEventListener('blur', () => { el.scrub.value = String(Math.round(progress() * 1000)); });
}

function progress() {
  const max = el.scroll.offsetHeight - window.innerHeight;
  return Math.max(0, Math.min(1, max > 0 ? window.scrollY / max : 0));
}

function frame(now) {
  state.p = progress();
  const p = state.p;

  if (p < 0.07) {
    el.intro.style.opacity = 1; el.intro.style.filter = 'blur(0px)';
    el.chapter.style.opacity = 0;
  } else {
    el.intro.style.opacity = 0; el.intro.style.filter = 'blur(6px)';
    el.chapter.style.opacity = 1;
  }
  el.finale.classList.toggle('on', p > 0.94);
  el.rule.style.setProperty('--p', p);

  // chapters share the scroll evenly between the intro and the finale
  const span = (p - 0.07) / 0.87;
  const i = Math.max(0, Math.min(CHAPTERS.length - 1, Math.floor(span * CHAPTERS.length)));
  setChapter(i);

  el.rail.querySelector('.rail-fill').style.transform = `scaleY(${p})`;
  el.cue.style.opacity = p < 0.03 ? 1 : 0;
  if (el.scrub && !scrubHeld()) el.scrub.value = String(Math.round(p * 1000));
  document.body.classList.toggle('foot-on', window.scrollY > el.scroll.offsetHeight - window.innerHeight * 0.55);

  draw(now);
  if (!reduced.matches) requestAnimationFrame(frame);
}

// ───────────────────────────────────────────── wiring

if (initGL()) {
  resize();
  window.addEventListener('resize', resize);
} else {
  document.body.classList.add('no-gl');
}

// the rail and the index are built from the same list, so they never drift apart
for (let i = 0; i < CHAPTERS.length; i++) {
  const a = document.createElement('a');
  a.href = '#chapter-' + (i + 1);
  a.dataset.jump = String(i + 1);
  a.style.top = (i / Math.max(1, CHAPTERS.length - 1)) * 100 + '%';
  a.setAttribute('aria-label', `Chapter ${i + 1}: ${CHAPTERS[i].title}`);
  a.innerHTML = `<span>${CHAPTERS[i].num} ${CHAPTERS[i].title}</span>`;
  a.addEventListener('click', (e) => { e.preventDefault(); goTo(i); });
  el.rail.appendChild(a);

  const li = document.createElement('li');
  li.innerHTML = `<a href="#chapter-${i + 1}"><small>${CHAPTERS[i].num}</small>${CHAPTERS[i].title}</a>`;
  li.querySelector('a').addEventListener('click', (e) => { e.preventDefault(); closeIndex(); goTo(i); });
  el.list.appendChild(li);
}

for (const link of document.querySelectorAll('[data-jump]')) {
  if (link.classList.contains('rail-fill')) continue;
  link.addEventListener('click', (e) => {
    const n = Number(link.dataset.jump || 0);
    if (!Number.isFinite(n)) return;
    e.preventDefault();
    goTo(n);
  });
}

function goTo(i) {
  const max = el.scroll.offsetHeight - window.innerHeight;
  const p = 0.07 + (i / CHAPTERS.length) * 0.86 + 0.005;
  window.scrollTo({ top: Math.round(p * max), behavior: reduced.matches ? 'auto' : 'smooth' });
}

function openIndex() {
  el.index.hidden = false;
  el.indexBtn.setAttribute('aria-expanded', 'true');
  el.index.querySelector('a')?.focus();
}
function closeIndex() {
  el.index.hidden = true;
  el.indexBtn.setAttribute('aria-expanded', 'false');
}
el.indexBtn.addEventListener('click', () => el.index.hidden ? openIndex() : closeIndex());
el.index.addEventListener('click', (e) => { if (e.target === el.index) closeIndex(); });
document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && !el.index.hidden) closeIndex(); });

resize();
if (reduced.matches) frame(0);
else requestAnimationFrame(frame);
reduced.addEventListener('change', () => { if (reduced.matches) frame(0); else requestAnimationFrame(frame); });
