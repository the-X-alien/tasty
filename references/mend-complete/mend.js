// Mend — a demo repair café, one Saturday a month for six months.
//
// Built from the skill alone (Flow steps 0–7, card 1, combo h3qla).
// Structure: time-spine, verb scrub. The rail is a real range input; every Saturday
// hangs off the spine, and the panel shows that date. Signature: the riso ink canvas.
document.documentElement.classList.add('js');
// reduced motion reaches the script: the ink dots stop drifting
const CALM = !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);

const DAYS = [
  { date: '16 Jan', table: 'New year mending', bring: 'a lamp, a jumper, a loose chair leg', note: 'First table of the year. Tea and tools on the house.' },
  { date: '20 Feb', table: 'Fabric table', bring: 'a hem, a zip, a torn pocket', note: 'Bring one thing. We mend while you wait.' },
  { date: '20 Mar', table: 'Small electrics', bring: 'a lamp, a kettle lead, a radio', note: 'We test each plug before it goes home.' },
  { date: '17 Apr', table: 'Wood and glue', bring: 'a chair leg, a drawer, a toy', note: 'Clamps and glue for the whole morning.' },
  { date: '15 May', table: 'Bikes and wheels', bring: 'a tyre, a brake block, a bell', note: 'Pump and spanners on the table.' },
  { date: '19 Jun', table: 'Summer bring-and-mend', bring: 'anything small with a second life in it', note: 'Last table before autumn.' }
];

const bigEl = document.getElementById('big');
const tableEl = document.getElementById('table');
const noteEl = document.getElementById('note');
const bringEl = document.getElementById('bring');
const rail = document.getElementById('rail');
const panel = document.getElementById('panel');

let index = 0;      // 0..5, the chosen Saturday
let shown = 0;      // eased copy for the canvas

function paint(i) {
  index = Math.max(0, Math.min(DAYS.length - 1, Math.round(i)));
  const d = DAYS[index];
  bigEl.textContent = d.date;
  tableEl.textContent = d.table;
  noteEl.textContent = d.note;
  bringEl.textContent = d.bring;
  rail.value = String(index + 1);
  rail.setAttribute('aria-valuetext', `${d.date}: ${d.table}`);
  panel.dataset.day = String(index + 1);
  const key = '#' + (index + 1);
  if (location.hash !== key && history.replaceState) history.replaceState(null, '', key);
}

rail.addEventListener('input', () => paint(Number(rail.value) - 1));

// the Saturday lives in the address: #3 opens on 20 Mar
function dayFromHash() {
  const raw = (location.hash || '').replace('#', '');
  if (!/^[1-6]$/.test(raw)) return null;
  return Number(raw) - 1;
}
const opened = dayFromHash();
addEventListener('hashchange', () => {
  const v = dayFromHash();
  paint(v === null ? index : v);   // a bad hash is written back as the day on screen
});
paint(opened === null ? 0 : opened);

// the riso ink: two dot screens, slightly off register, drifting under the page
const cv = document.getElementById('ink');
const ctx = cv.getContext('2d');
const INK = '#e7f0ee', SIGNAL = '#31d0b0';
let w = 0, h = 0, dpr = 1;

function resize() {
  dpr = Math.min(window.devicePixelRatio || 1, 2);
  w = innerWidth; h = innerHeight;
  cv.width = Math.round(w * dpr);
  cv.height = Math.round(h * dpr);
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
}
resize();
addEventListener('resize', resize);

function dots(now) {
  const t = CALM ? 0 : now || 0;
  shown += (index - shown) * 0.08;             // the scene settles toward the chosen day
  ctx.clearRect(0, 0, w, h);
  const step = 34;
  const drift = (t * 0.012) % step;
  const shift = (shown - 2.5) * step * 0.55;
  // screen A: pale ink dots, offset up-left
  ctx.fillStyle = INK;
  for (let y = -step; y < h + step; y += step) {
    for (let x = -step; x < w + step; x += step) {
      const px = x + ((Math.round(y / step) % 2) * step) / 2;
      const r = 1.1 + 0.5 * Math.sin(px * 0.01 + y * 0.013 + t * 0.0009);
      ctx.globalAlpha = 0.13;
      ctx.beginPath();
      ctx.arc(px + (drift * 0.3) - shift * 0.06, y, r, 0, 6.2832);
      ctx.fill();
    }
  }
  // screen B: the signal dot screen, 3px off register
  ctx.fillStyle = SIGNAL;
  for (let y = -step; y < h + step; y += step) {
    for (let x = -step; x < w + step; x += step) {
      const px = x + ((Math.round(y / step) % 2) * step) / 2 + 3;
      const r = 2.2 + 0.9 * Math.sin(px * 0.008 - y * 0.011 + t * 0.0012);
      const off = Math.round(Math.abs(px + shift) / step) % 6 === index + 1 ? 1 : 0;
      ctx.globalAlpha = off ? 0.3 : 0.1;
      ctx.beginPath();
      ctx.arc(px + drift * 0.6 - shift * 0.16, y + 2, r, 0, 6.2832);
      ctx.fill();
    }
  }
  ctx.globalAlpha = 1;
}

function frame(now) {
  dots(now);
  requestAnimationFrame(frame);
}
if (CALM) dots(0);
else requestAnimationFrame(frame);

// for our own tests only; the page does not depend on it
window.__mend = { paint, get index() { return index; }, get hash() { return location.hash; } };
