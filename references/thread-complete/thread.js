// thread.js — the page engine.
//
// One scroll value drives everything: the counter, the chapter, the index, the
// rail, the work labels, the camera and the sound bed. The stage draws the room;
// this file draws the words, the load screen and the work card.
//
// No libraries. Nothing is loaded from another host. MIT.

import { createStage } from './stage.js';
import { createSound } from './sound.js';

const CHAPTERS = [
  {
    num: '01', title: 'One person',
    line: 'A body stands in the room. It is built in Blender, rigged to twenty bones, and the page moves it: breath, weight, a look to the side. No photographs, no stock art, no template.',
    stats: [['1', 'person, start to ship'], ['20', 'bones in the rig']]
  },
  {
    num: '02', title: 'One surface',
    line: 'Six chapters run on one canvas. Scroll flies a camera through one world: a field of stone, a green grove, a hot room, a hall of panels, a red threshold, a tunnel of fibres.',
    stats: [['7', 'places in the flight'], ['31', 'camera keys']]
  },
  {
    num: '03', title: 'A new frame of mind',
    line: 'A page is not a stack of blocks. It is one space, lit from one point, read from thirty places. The skinning runs in the shader, four bones at a time, so the body moves without a library.',
    stats: [['26k', 'triangles of ground'], ['4', 'bones per vertex']]
  },
  {
    num: '04', title: 'The work',
    line: 'Four studies. Each one is built on a single moving line. Open one to see what it is.',
    stats: [], works: true
  },
  {
    num: '05', title: 'Shipped',
    line: 'One canvas, one scroll value. The scenery is generated, the body is one small file, and the same four scripts run on a laptop and on a phone.',
    stats: [['4', 'scripts, no libraries'], ['1', 'scroll value']]
  },
  {
    num: '06', title: 'What’s next',
    line: 'Open for one project at a time. Write to hello@halyard.studio and the person who builds it answers.',
    stats: [['1', 'project at a time']]
  }
];

const WORKS = [
  {
    name: 'Kestrel', tag: 'Brand · Product · Motion', colour: '--accent',
    desc: 'A tracker for a small airline. Every plane is one line of light, and the line is its whole day: where it went, how high, how late. Built on one canvas with no map tiles.',
    cap: 'Kestrel — flight tracker, 2024'
  },
  {
    name: 'Lowlight', tag: 'Brand · Sound · Motion', colour: '--accent',
    desc: 'A record label page that hums. Each sleeve gets thirty seconds of generated room tone, and the page waits for you to ask before it plays a note.',
    cap: 'Lowlight — label page, 2025'
  },
  {
    name: 'Sable', tag: 'Type · Product · Motion', colour: '--accent',
    desc: 'A foundry where the specimen is set in light instead of ink. You drag the weight, and the letters are drawn as filaments on black.',
    cap: 'Sable — type foundry, 2025'
  },
  {
    name: 'Wickwood', tag: 'Identity · Motion · Code', colour: '--accent',
    desc: 'An identity for a small furniture workshop. One cut in the wood becomes one line, and the line becomes the letter W on every surface.',
    cap: 'Wickwood — identity, 2026'
  }
];

const root = document.documentElement;
root.classList.add('js');

const el = {
  intro: document.getElementById('intro'),
  chapter: document.getElementById('chapter'),
  title: document.getElementById('ch-title'),
  line: document.getElementById('ch-line'),
  stats: document.getElementById('ch-stats'),
  num: document.getElementById('ch-num'),
  finale: document.getElementById('finale'),
  count: document.getElementById('count-now'),
  rail: document.getElementById('rail'),
  cue: document.getElementById('cue'),
  index: document.getElementById('index'),
  list: document.getElementById('index-list'),
  indexBtn: document.getElementById('index-btn'),
  scroll: document.getElementById('scroll'),
  scrub: document.getElementById('scrub-range'),
  labels: document.getElementById('work-labels'),
  tags: document.getElementById('frame-tags'),
  sound: document.getElementById('sound-btn'),
  loader: document.getElementById('loader'),
  loadPct: document.getElementById('loader-p'),
  loadFill: document.getElementById('loader-fill'),
  enterSound: document.getElementById('enter-sound'),
  enterMute: document.getElementById('enter-mute'),
  modal: document.getElementById('work-modal'),
  wmNum: document.getElementById('wm-num'),
  wmTag: document.getElementById('wm-tag'),
  wmTitle: document.getElementById('wm-title'),
  wmDesc: document.getElementById('wm-desc'),
  wmArt: document.getElementById('wm-art'),
  wmStage: document.getElementById('wm-stage'),
  wmThumbs: document.getElementById('wm-thumbs'),
  wmPrev: document.getElementById('wm-prev'),
  wmNext: document.getElementById('wm-next'),
  cursor: document.getElementById('cursor'),
  cDot: document.querySelector('.c-dot'),
  cRing: document.querySelector('.c-ring'),
  telX: document.getElementById('tel-x'),
  telY: document.getElementById('tel-y'),
  telCh: document.getElementById('tel-ch')
};

const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const coarse = matchMedia('(pointer: coarse)');
const stage = createStage(document.getElementById('stage'));
const sound = createSound();

let pointer = { x: 0, y: 0 };
let shownChapter = -1;
let shownWork = -1;
let workAt = 0;
let lastFocus = null;
let started = false;
let entered = false;
let booted = false;
let raf = 0;
let loadValue = 0;

// ───────────────────────────────────────────── the load screen

function loadTo(v) {
  loadValue = Math.max(loadValue, Math.min(100, v));
  el.loadPct.textContent = String(Math.round(loadValue)).padStart(2, '0');
  el.loadFill.style.transform = `scaleX(${loadValue / 100})`;
}
loadTo(6);

function readyToEnter() {
  if (booted) return;
  booted = true;
  loadTo(100);
  el.loader.classList.add('ready');
  setTimeout(() => { if (!entered) el.enterSound.focus({ preventScroll: true }); }, 400);
  // if nobody chooses, the page opens silent after a while: never stuck
  setTimeout(() => enter(false), 9000);
}

function enter(withSound) {
  if (entered) return;
  entered = true;
  if (withSound) setSound(true);
  el.loader.classList.add('done');
  document.body.classList.add('ready');
  setTimeout(() => { el.loader.style.display = 'none'; }, 1300);
  kick();
}

el.enterSound.addEventListener('click', () => enter(true));
el.enterMute.addEventListener('click', () => enter(false));

// ───────────────────────────────────────────── the chapters

function buildTitle(title) {
  let i = 0;
  el.title.innerHTML = title.split(' ').map((word) => {
    const chars = [...word].map((ch) => `<span class="ch-char" style="--i:${i++}">${ch}</span>`).join('');
    return `<span class="ch-word">${chars}</span>`;
  }).join(' ');
}

function setChapter(i) {
  if (i === shownChapter) return;
  shownChapter = i;
  const data = CHAPTERS[i];
  el.chapter.classList.remove('on');
  el.num.textContent = data.num;
  el.count.textContent = data.num;
  el.telCh.textContent = data.num;
  buildTitle(data.title);

  el.line.hidden = !data.line;
  if (data.line) el.line.textContent = data.line;

  el.stats.hidden = !data.stats.length;
  el.stats.innerHTML = data.stats.map(([v, k], j) => `<div style="--j:${j}"><dt>${v}</dt><dd>${k}</dd></div>`).join('');

  el.chapter.style.opacity = data.works ? 0 : 1;
  labelsFor(i === 3 ? 0 : -1);
  tagsFor(i === 3);
  requestAnimationFrame(() => el.chapter.classList.add('on'));
  for (const a of el.rail.querySelectorAll('a')) a.classList.toggle('on', a.dataset.jump === String(i + 1));
  for (const a of el.list.querySelectorAll('a')) a.classList.toggle('on', a.dataset.jump === String(i + 1));
}

// ───────────────────────────────────────────── the work labels
// The work chapter is four slices: each slice brings its label up.

function buildLabels() {
  el.labels.innerHTML = WORKS.map((w, i) => `
    <button type="button" class="wl" data-work="${i}" style="--pc: var(${w.colour})" aria-label="${w.name}, ${w.tag}. Open the work">
      <span class="wl-row mono"><span class="wl-num">0${i + 1}</span><span class="wl-rule" aria-hidden="true"></span><span class="wl-tag">${w.tag}</span></span>
      <span class="wl-name">${w.name}</span>
      <span class="wl-cta mono">View work <i aria-hidden="true">↗</i></span>
    </button>`).join('');
  el.labels.querySelectorAll('.wl').forEach((b) => {
    b.addEventListener('click', (e) => { e.currentTarget.blur(); openWork(Number(b.dataset.work), b); });
  });
}

function labelsFor(index) {
  if (index === shownWork) return;
  shownWork = index;
  el.labels.querySelectorAll('.wl').forEach((b) => b.classList.toggle('on', Number(b.dataset.work) === index));
}

// ───────────────────────────────────────────── the tags on the stage

const TAGS = [
  { x: 24, y: 30, side: 'l', word: 'Blender' },
  { x: 64, y: 22, side: 'r', word: 'WebGL' },
  { x: 60, y: 64, side: 'r', word: 'One scroll' },
  { x: 30, y: 70, side: 'l', word: 'Sound' },
  { x: 63, y: 44, side: 'r', word: 'Type & motion' },
  { x: 34, y: 50, side: 'l', word: 'Rigged body' }
];

function buildTags() {
  el.tags.innerHTML = TAGS.map((t, i) => `
    <div class="ft-tag ${t.side}" style="left:${t.x}%; top:${t.y}%; --i:${i}">
      <i class="ft-dot" aria-hidden="true"></i><i class="ft-lead" aria-hidden="true"></i>
      <span class="mono">${t.word}</span>
    </div>`).join('');
}

function tagsFor(on) {
  el.tags.querySelectorAll('.ft-tag').forEach((t, i) => {
    setTimeout(() => t.classList.toggle('on', on), on ? i * 110 : 0);
  });
}

// ───────────────────────────────────────────── progress

function progress() {
  const max = el.scroll.offsetHeight - window.innerHeight;
  return max > 0 ? Math.max(0, Math.min(1, window.scrollY / max)) : 0;
}

const INTRO_END = 0.02;
const FINALE_AT = 0.9;

function frame(now) {
  raf = 0;
  const p = progress();
  stage.setProgress(p);
  stage.setPointer(pointer.x, pointer.y);
  stage.render(now);

  const introOn = p < INTRO_END;
  el.intro.style.opacity = introOn ? 1 : 0;
  el.intro.style.filter = introOn ? 'blur(0px)' : 'blur(6px)';

  const body = (p - INTRO_END) / (FINALE_AT - INTRO_END);
  const idx = Math.max(0, Math.min(CHAPTERS.length - 1, Math.floor(body * CHAPTERS.length)));
  if (p < FINALE_AT) setChapter(idx);

  // the work chapter is four slices, one label each
  if (p < FINALE_AT && idx === 3) {
    const slice = Math.min(3, Math.floor(((body * CHAPTERS.length) % 1) * 4));
    labelsFor(slice);
  } else if (p < FINALE_AT) {
    labelsFor(-1);
  }

  if (introOn) el.count.textContent = '00';
  el.finale.classList.toggle('on', p >= FINALE_AT);
  el.chapter.style.opacity = p >= FINALE_AT || introOn ? 0 : (idx === 3 ? 0 : 1);
  if (p >= FINALE_AT) document.getElementById('count-now').textContent = '06';

  const fill = el.rail.querySelector('.rail-fill');
  if (fill) fill.style.transform = `scaleY(${p})`;
  el.cue.style.opacity = p < 0.02 ? 1 : 0;

  const nearEnd = window.scrollY > el.scroll.offsetHeight - window.innerHeight * 0.9;
  document.body.classList.toggle('footer-on', nearEnd);

  if (el.scrub && !scrubHeld()) el.scrub.value = String(Math.round(p * 1000));

  el.telX.textContent = (pointer.x * 0.5).toFixed(2);
  el.telY.textContent = (-pointer.y * 0.5).toFixed(2);

  sound.setDepth(p);
  if (!reduced.matches) raf = requestAnimationFrame(frame);
}

function kick() {
  if (!raf && !reduced.matches) raf = requestAnimationFrame(frame);
}

function renderOnce() {
  stage.setProgress(progress());
  stage.setPointer(pointer.x, pointer.y);
  stage.render(0);
  const p = progress();
  const idx = Math.max(0, Math.min(CHAPTERS.length - 1, Math.floor(((p - INTRO_END) / (FINALE_AT - INTRO_END)) * CHAPTERS.length)));
  setChapter(idx);
  el.chapter.style.opacity = 1;
}

// ───────────────────────────────────────────── wiring

if (stage.ok) {
  stage.resize();
  window.addEventListener('resize', () => stage.resize(), { passive: true });
  window.addEventListener('pointermove', (e) => {
    pointer = { x: (e.clientX / window.innerWidth) * 2 - 1, y: (e.clientY / window.innerHeight) * 2 - 1 };
    if (coarse.matches) return;
    el.cursor.classList.remove('away');
    el.cDot.style.transform = `translate3d(${e.clientX}px, ${e.clientY}px, 0)`;
    if (!reduced.matches) el.cRing.style.transform = `translate3d(${e.clientX}px, ${e.clientY}px, 0)`;
  }, { passive: true });
  window.addEventListener('pointerleave', () => el.cursor.classList.add('away'));
  window.addEventListener('scroll', kick, { passive: true });
  loadTo(24);
} else {
  document.body.classList.add('no-gl');
  loadTo(60);
}

// a link or a button grows the ring under the cursor
for (const node of document.querySelectorAll('a, button')) {
  node.addEventListener('pointerenter', () => document.body.classList.add('hovering'));
  node.addEventListener('pointerleave', () => document.body.classList.remove('hovering'));
}

// the scrub range and the scroll are one value: the range sets it, the page reports it back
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
  el.scrub.addEventListener('blur', () => {
    const p = progress();
    el.scrub.value = String(Math.round(p * 1000));
  });
}

function goTo(i) {
  const max = el.scroll.offsetHeight - window.innerHeight;
  const p = INTRO_END + ((i + 0.5) / CHAPTERS.length) * (FINALE_AT - INTRO_END);
  window.scrollTo({ top: Math.round(p * max), behavior: reduced.matches ? 'auto' : 'smooth' });
}

buildLabels();
buildTags();

for (let i = 0; i < CHAPTERS.length; i++) {
  const a = document.createElement('a');
  a.href = '#chapter-' + (i + 1);
  a.dataset.jump = String(i + 1);
  a.style.top = (i / (CHAPTERS.length - 1)) * 100 + '%';
  a.setAttribute('aria-label', `Chapter ${i + 1}: ${CHAPTERS[i].title}`);
  a.innerHTML = `<span>${CHAPTERS[i].num} ${CHAPTERS[i].title}</span>`;
  a.addEventListener('click', (e) => { e.preventDefault(); goTo(i); });
  el.rail.appendChild(a);

  const li = document.createElement('li');
  li.innerHTML = `<a href="#chapter-${i + 1}" data-jump="${i + 1}"><small>${CHAPTERS[i].num}</small>${CHAPTERS[i].title}</a>`;
  li.querySelector('a').addEventListener('click', (e) => { e.preventDefault(); closeIndex(); goTo(i); });
  el.list.appendChild(li);
}

for (const node of document.querySelectorAll('[data-jump="0"]')) {
  node.addEventListener('click', (e) => {
    e.preventDefault();
    window.scrollTo({ top: 0, behavior: reduced.matches ? 'auto' : 'smooth' });
  });
}
for (const node of document.querySelectorAll('[data-jump="3"]')) {
  node.addEventListener('click', (e) => { e.preventDefault(); goTo(3); });
}

function openIndex() {
  el.index.classList.add('open');
  el.indexBtn.setAttribute('aria-expanded', 'true');
}
function closeIndex() {
  el.index.classList.remove('open');
  el.indexBtn.setAttribute('aria-expanded', 'false');
}
el.indexBtn.addEventListener('click', () => {
  el.index.classList.contains('open') ? closeIndex() : openIndex();
});
if (window.matchMedia('(min-width: 721px)').matches) el.indexBtn.setAttribute('aria-expanded', 'true');

// ───────────────────────────────────────────── the work card

// Each cover is drawn, not photographed: a dark field, one line of light, grain.
function drawCover(ctx, i, W, H) {
  const palettes = [
    [[0.10, 0.22, 0.60], [0.35, 0.62, 1.0]],
    [[0.03, 0.36, 0.32], [0.25, 0.88, 0.75]],
    [[0.42, 0.06, 0.13], [1.0, 0.25, 0.32]],
    [[0.22, 0.10, 0.44], [0.72, 0.44, 1.0]]
  ][i % 4];
  const [deep, hot] = palettes;

  ctx.clearRect(0, 0, W, H);
  ctx.fillStyle = '#000';
  ctx.fillRect(0, 0, W, H);

  const field = ctx.createRadialGradient(W * 0.5, H * 0.45, 0, W * 0.5, H * 0.45, W * 0.75);
  field.addColorStop(0, `rgba(${deep.map((v) => Math.round(v * 255)).join(',')}, 0.55)`);
  field.addColorStop(0.55, `rgba(${deep.map((v) => Math.round(v * 120)).join(',')}, 0.18)`);
  field.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = field;
  ctx.fillRect(0, 0, W, H);

  // one line, broken, with a hot core
  ctx.lineCap = 'round';
  const line = (w, colour, alpha, blur) => {
    ctx.lineWidth = w;
    ctx.strokeStyle = colour;
    ctx.globalAlpha = alpha;
    ctx.shadowColor = colour;
    ctx.shadowBlur = blur;
  };
  const path = (shift) => {
    ctx.beginPath();
    const sx = W * (0.5 + shift);
    ctx.moveTo(sx, -H * 0.05);
    for (let s = 0; s <= 18; s++) {
      const u = s / 18;
      ctx.lineTo(sx + Math.sin(u * 9 + i) * W * 0.018, u * H * 1.1);
    }
    ctx.stroke();
  };
  line(W * 0.03, `rgb(${deep.map((v) => Math.round(v * 255)).join(',')})`, 0.55, W * 0.08);
  path(0);
  line(W * 0.004, `rgb(${hot.map((v) => Math.round(v * 255)).join(',')})`, 0.95, W * 0.03);
  path(0);

  // a few rocks, out of focus, so the picture has depth
  for (let k = 0; k < 7; k++) {
    const x = W * (0.1 + 0.8 * ((Math.sin(i * 3.1 + k * 2.7) + 1) / 2));
    const y = H * (0.08 + 0.84 * ((Math.cos(i * 1.7 + k * 1.9) + 1) / 2));
    const r = W * (0.05 + 0.09 * ((Math.sin(k * 4.3 + i) + 1) / 2));
    const g = ctx.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, `rgba(${Math.round(deep[0] * 60 + 24)}, ${Math.round(deep[1] * 60 + 22)}, ${Math.round(deep[2] * 60 + 24)}, 0.85)`);
    g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.globalAlpha = 0.5;
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }

  // grain
  ctx.shadowBlur = 0;
  ctx.globalAlpha = 1;
  const img = ctx.getImageData(0, 0, W, H);
  const d = img.data;
  for (let n = 0; n < d.length; n += 4) {
    const g = (Math.random() - 0.5) * 22;
    d[n] = Math.max(0, Math.min(255, d[n] + g));
    d[n + 1] = Math.max(0, Math.min(255, d[n + 1] + g));
    d[n + 2] = Math.max(0, Math.min(255, d[n + 2] + g));
  }
  ctx.putImageData(img, 0, 0);
  ctx.globalAlpha = 1;
}

function paintArt() {
  const c = el.wmArt;
  const ctx = c.getContext('2d');
  drawCover(ctx, workAt, c.width, c.height);
}

function buildThumbs() {
  el.wmThumbs.innerHTML = WORKS.map((w, i) => `<button class="wm-thumb${i === workAt ? ' on' : ''}" data-thumb="${i}" aria-label="${w.name}"><canvas width="160" height="100"></canvas></button>`).join('');
  el.wmThumbs.querySelectorAll('canvas').forEach((c, i) => drawCover(c.getContext('2d'), i, c.width, c.height));
  el.wmThumbs.querySelectorAll('.wm-thumb').forEach((b, i) => {
    b.addEventListener('click', () => fillWork(i));
  });
}

function fillWork(i) {
  workAt = (i + WORKS.length) % WORKS.length;
  const w = WORKS[workAt];
  el.wmNum.textContent = '0' + (workAt + 1);
  el.wmTag.textContent = w.tag;
  el.wmTitle.textContent = w.name;
  el.wmDesc.textContent = w.desc;
  document.getElementById('wm-cap').textContent = w.cap;
  el.modal.style.setProperty('--pc', `var(${w.colour})`);
  paintArt();
  el.wmThumbs.querySelectorAll('.wm-thumb').forEach((b, k) => b.classList.toggle('on', k === workAt));
  if (!el.wmThumbs.children.length) buildThumbs();
}

function openWork(i, from) {
  lastFocus = from || document.activeElement;
  buildThumbs();
  fillWork(i);
  el.modal.classList.add('open');
  el.modal.setAttribute('aria-hidden', 'false');
  root.classList.add('modal-open');
  tagsFor(false);
  el.wmPrev.focus({ preventScroll: true });
}

function closeWork() {
  el.modal.classList.remove('open');
  el.modal.setAttribute('aria-hidden', 'true');
  root.classList.remove('modal-open');
  lastFocus?.focus?.({ preventScroll: true });
}

el.modal.addEventListener('click', (e) => {
  if (e.target.closest('[data-close]') || e.target === el.modal) closeWork();
});
el.wmPrev.addEventListener('click', () => fillWork(workAt - 1));
el.wmNext.addEventListener('click', () => fillWork(workAt + 1));
document.addEventListener('keydown', (e) => {
  const open = el.modal.classList.contains('open');
  if (!open) {
    if (e.key === 'Escape') closeIndex();
    return;
  }
  if (e.key === 'Escape') { e.preventDefault(); closeWork(); }
  if (e.key === 'ArrowRight') { e.preventDefault(); fillWork(workAt + 1); }
  if (e.key === 'ArrowLeft') { e.preventDefault(); fillWork(workAt - 1); }
});

// ───────────────────────────────────────────── sound

function setSound(on) {
  if (on) {
    if (!sound.running) sound.start();
    el.sound.classList.add('on');
    el.sound.setAttribute('aria-pressed', 'true');
    el.sound.setAttribute('aria-label', 'Sound, on');
    el.sound.innerHTML = 'Sound <span>on</span>';
  } else {
    if (sound.running) sound.stop();
    el.sound.classList.remove('on');
    el.sound.setAttribute('aria-pressed', 'false');
    el.sound.setAttribute('aria-label', 'Sound, off');
    el.sound.innerHTML = 'Sound <span>off</span>';
  }
}

el.sound.addEventListener('click', () => setSound(!sound.running));

// ───────────────────────────────────────────── boot

document.addEventListener('visibilitychange', () => {
  if (document.hidden) { if (raf) cancelAnimationFrame(raf); raf = 0; }
  else kick();
});

if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => loadTo(58));
else loadTo(58);

async function boot() {
  if (started) return;
  started = true;
  if (stage.ok) {
    try {
      await Promise.all([
        // the figure is optional: the room draws without it when the file is not there
        stage.loadFigure('assets/figure.glb').catch(() => 0),
        stage.init()
      ]);
      loadTo(82);
    } catch (e) {
      document.body.classList.add('no-gl');
    }
  }
  if (reduced.matches) {
    renderOnce();
    loadTo(100);
    readyToEnter();
  } else {
    stage.render(0);
    raf = requestAnimationFrame(frame);
    loadTo(92);
    setTimeout(readyToEnter, 300);
  }
  reduced.addEventListener('change', () => {
    if (reduced.matches) { if (raf) cancelAnimationFrame(raf); raf = 0; renderOnce(); }
    else kick();
  });
}

function bootOnce() {
  if (booted) return;
  Promise.resolve().then(boot).catch(() => { document.body.classList.add('no-gl'); readyToEnter(); });
}
requestAnimationFrame(() => requestAnimationFrame(bootOnce));
setTimeout(bootOnce, 140);
window.addEventListener('load', () => { loadTo(94); bootOnce(); });
window.addEventListener('pageshow', bootOnce);
setTimeout(bootOnce, 1600);
setTimeout(readyToEnter, 4000);   // the screen always reaches the enter buttons
