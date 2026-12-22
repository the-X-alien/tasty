// Ferry — step the hour, the board lets sailings go.
//
// Built from the skill alone (§2.5 and §2.9). The verb is "step", the structure
// "elimination": the board of the day's crossings starts full, and every hour the
// visitor steps strikes the sailings that have gone. The harbour light is the
// place layer, drawn on one canvas; the hour is kept in the address.
document.documentElement.classList.add('js');
// reduced motion reaches the scene, not only the stylesheet: no swell, no halo drift
const CALM = !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);

const cv = document.getElementById('water');
const ctx = cv.getContext('2d');
const place = document.getElementById('place');
const range = document.getElementById('hour');
const clockEl = document.getElementById('clock');
const nextEl = document.getElementById('nextLine');
const boardEl = document.getElementById('board');
const cueEl = document.getElementById('cue');

const SAILINGS = [
  ['06:40', 'Ebba'], ['07:20', 'Ebba'], ['08:00', 'Maren'], ['09:00', 'Maren'],
  ['10:00', 'Ebba'], ['11:00', 'Ebba'], ['12:00', 'Maren'], ['13:30', 'Ebba'],
  ['14:30', 'Ebba'], ['15:40', 'Maren'], ['16:30', 'Maren'], ['17:20', 'Ebba'],
  ['18:10', 'Ebba'], ['19:00', 'Maren'], ['20:00', 'Ebba'], ['21:10', 'Maren']
];
const FIRST = 6, LAST = 21;
const minsOf = (t) => Number(t.slice(0, 2)) * 60 + Number(t.slice(3));
const pad = (n) => String(n).padStart(2, '0');

const MOODS = {
  dawn: { top: '#18222e', mid: '#6b4148', low: '#f0a878', sun: '#ffd2a6', water: '#16333a', ink: '#ffe3c4' },
  day: { top: '#152c38', mid: '#3d6a7a', low: '#a9cbd2', sun: '#f4fbff', water: '#123039', ink: '#eaf7fa' },
  dusk: { top: '#1d1b2c', mid: '#7d3f3a', low: '#f28a4c', sun: '#ffb066', water: '#1a2a33', ink: '#ffd9b0' },
  night: { top: '#050b14', mid: '#0e1c2e', low: '#1c3247', sun: '#cfdcff', water: '#08131d', ink: '#dfe8ff' }
};
function moodOf(h) {
  if (h < 9) return 'dawn';
  if (h < 17) return 'day';
  if (h < 20) return 'dusk';
  return 'night';
}

let hour = FIRST;
const state = { ptr: [0, 0], ease: [0, 0], t0: performance.now() };

// the rows are built once; paint only moves their classes
const rows = SAILINGS.map(([t, b]) => {
  const li = document.createElement('li');
  li.innerHTML = `<span class="t">${t}</span><span class="b">${b}</span>`;
  boardEl.appendChild(li);
  return li;
});

function paint(h) {
  hour = Math.max(FIRST, Math.min(LAST, Math.round(h)));
  const nowMin = hour * 60;
  clockEl.textContent = `${pad(hour)}:00`;
  range.value = String(hour);
  range.setAttribute('aria-valuetext', `${pad(hour)}:00`);
  let nextIdx = -1;
  SAILINGS.forEach(([t], i) => {
    const gone = minsOf(t) < nowMin;
    const isNext = !gone && nextIdx === -1;
    if (isNext) nextIdx = i;
    rows[i].classList.toggle('gone', gone);
    rows[i].classList.toggle('on-next', isNext);
  });
  const left = SAILINGS.filter(([t]) => minsOf(t) >= nowMin).length;
  if (nextIdx >= 0) {
    const [t, b] = SAILINGS[nextIdx];
    nextEl.classList.remove('gone-next');
    nextEl.textContent = `Next crossing ${t} · ${b} · in ${minsOf(t) - nowMin} min`;
  } else {
    nextEl.classList.add('gone-next');
    nextEl.textContent = 'Last ferry has gone · first boat 06:40';
  }
  cueEl.textContent = left === 0 ? 'No sailings left today' : `${left} of ${SAILINGS.length} sailings still to come`;
  place.dataset.mood = moodOf(hour);
  // the hour is kept in the address: #15 opens on 15:00
  const key = '#' + pad(hour);
  if (location.hash !== key && history.replaceState) history.replaceState(null, '', key);
}

range.addEventListener('input', () => paint(Number(range.value)));

// read the hour back from the address; a bad hash leaves the opening hour
function hourFromHash() {
  const raw = (location.hash || '').replace('#', '');
  if (!/^(0[6-9]|1[0-9]|2[01])$/.test(raw)) return null;
  return Number(raw);
}
const opened = hourFromHash();
addEventListener('hashchange', () => {
  const v = hourFromHash();
  if (v !== null) paint(v);
  else paint(hour);   // a bad hash is written back as the hour on screen
});
paint(opened !== null ? opened : FIRST);

if (!CALM) addEventListener('pointermove', (e) => {
  state.ptr[0] = (e.clientX / innerWidth) * 2 - 1;
  state.ptr[1] = 1 - (e.clientY / innerHeight) * 2;
});

// the harbour: sky, sun, and the water line that moves with the hour
function resize() {
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  cv.width = Math.round(Math.max(320, cv.clientWidth) * dpr);
  cv.height = Math.round(Math.max(320, cv.clientHeight) * dpr);
}
resize();
addEventListener('resize', resize);

function draw(now) {
  const t = CALM ? 0 : now - state.t0;
  state.ease[0] += (state.ptr[0] - state.ease[0]) * 0.05;
  state.ease[1] += (state.ptr[1] - state.ease[1]) * 0.05;
  const w = cv.width, h = cv.height;
  if (!w || !h) return;
  const m = MOODS[moodOf(hour)];
  const horizon = h * 0.58 + state.ease[1] * h * 0.012;
  // the sun climbs from six and falls to the water by twenty-one
  const day = (hour - FIRST) / (LAST - FIRST);
  const sunX = w * (0.12 + 0.76 * day) - state.ease[0] * w * 0.02;
  const sunY = horizon - Math.sin(Math.PI * Math.min(1, day * 1.15)) * h * 0.34 - h * 0.03;
  const sky = ctx.createLinearGradient(0, 0, 0, horizon);
  sky.addColorStop(0, m.top);
  sky.addColorStop(0.62, m.mid);
  sky.addColorStop(1, m.low);
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, w, horizon + 2);
  // the sun's halo, wider as it nears the water
  const halo = ctx.createRadialGradient(sunX, sunY, 1, sunX, sunY, w * 0.42);
  halo.addColorStop(0, m.ink + 'cc');
  halo.addColorStop(0.18, m.sun + '66');
  halo.addColorStop(1, m.sun + '00');
  ctx.fillStyle = halo;
  ctx.fillRect(0, 0, w, horizon);
  ctx.beginPath();
  ctx.arc(sunX, sunY, Math.max(10, w * 0.035), 0, Math.PI * 2);
  ctx.fillStyle = m.sun;
  ctx.fill();
  // stars at night, each one twinkling on its own clock
  if (moodOf(hour) === 'night') {
    ctx.fillStyle = m.ink;
    for (let i = 0; i < 70; i++) {
      const sx = (Math.sin(i * 12.9898) * 0.5 + 0.5) * w;
      const sy = (Math.cos(i * 7.233) * 0.5 + 0.5) * horizon * 0.9;
      ctx.globalAlpha = 0.25 + 0.4 * (0.5 + 0.5 * Math.sin(t * 0.0012 + i));
      ctx.fillRect(sx, sy, 1.5, 1.5);
    }
    ctx.globalAlpha = 1;
  }
  // the water: a dark ground, the sun's road, then the swell lines
  const sea = ctx.createLinearGradient(0, horizon, 0, h);
  sea.addColorStop(0, m.mid);
  sea.addColorStop(0.12, m.water);
  sea.addColorStop(1, '#04090c');
  ctx.fillStyle = sea;
  ctx.fillRect(0, horizon, w, h - horizon);
  for (let i = 0; i < 16; i++) {
    const u = i / 15;
    const y = horizon + 6 + u * u * (h - horizon) * 0.8;
    const half = (8 + u * 70) * (w / 480);
    const sway = Math.sin(t * 0.0008 + i * 1.9) * (4 + u * 22);
    ctx.globalAlpha = (1 - u) * 0.35;
    ctx.fillStyle = m.sun;
    ctx.fillRect(sunX - half + sway, y, half * 2, 2 + u * 3);
  }
  ctx.globalAlpha = 1;
  for (let b = 0; b < 5; b++) {
    const u = (b + 1) / 6;
    const base = horizon + Math.pow(u, 1.4) * (h - horizon);
    const amp = (2 + u * 10) * (w / 900);
    const k = 0.012 + u * 0.008;
    ctx.beginPath();
    for (let x = 0; x <= w; x += 12) {
      const y = base + Math.sin(x * k + t * (0.0006 + b * 0.00012) + b * 1.7) * amp;
      if (x === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
    }
    const a = Math.round((0.26 - u * 0.12) * 255).toString(16).padStart(2, '0');
    ctx.strokeStyle = m.ink + a;
    ctx.lineWidth = 1.5;
    ctx.stroke();
  }
}

function frame(now) {
  draw(now);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

// for our own tests only; the page does not depend on it
window.__ferry = { paint, get hour() { return hour; }, get hash() { return location.hash; } };
