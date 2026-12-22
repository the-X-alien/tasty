document.documentElement.classList.add('js');

const CALM = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
if (CALM) document.documentElement.classList.add('calm');

/* ── press-room sound: the signature (audio-room) ─────────────── */
const sbtn = document.getElementById('soundBtn');
const sstate = document.getElementById('soundState');
let actx = null;
let master = null;
let noiseBuf = null;
let thumpTimer = null;
let soundOn = false;

function makeNoise(ctx) {
  const len = Math.floor(ctx.sampleRate * 2.5);
  const buf = ctx.createBuffer(1, len, ctx.sampleRate);
  const d = buf.getChannelData(0);
  let last = 0;
  for (let i = 0; i < len; i++) {
    const white = Math.random() * 2 - 1;
    last = (last + 0.02 * white) / 1.02;
    d[i] = last * 3.2;
  }
  return buf;
}

function thump() {
  if (!soundOn || !actx || !master) return;
  const t = actx.currentTime;
  const osc = actx.createOscillator();
  const og = actx.createGain();
  osc.type = 'sine';
  osc.frequency.setValueAtTime(92, t);
  osc.frequency.exponentialRampToValueAtTime(46, t + 0.16);
  og.gain.setValueAtTime(0.0001, t);
  og.gain.exponentialRampToValueAtTime(0.5, t + 0.012);
  og.gain.exponentialRampToValueAtTime(0.0001, t + 0.26);
  osc.connect(og).connect(master);
  osc.start(t);
  osc.stop(t + 0.3);

  const src = actx.createBufferSource();
  src.buffer = noiseBuf;
  const bp = actx.createBiquadFilter();
  bp.type = 'bandpass';
  bp.frequency.value = 1400;
  bp.Q.value = 0.7;
  const ng = actx.createGain();
  ng.gain.setValueAtTime(0.0001, t);
  ng.gain.exponentialRampToValueAtTime(0.16, t + 0.02);
  ng.gain.exponentialRampToValueAtTime(0.0001, t + 0.22);
  src.connect(bp).connect(ng).connect(master);
  src.start(t, Math.random() * 1.5, 0.28);
}

function startSound() {
  if (!actx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return false;
    actx = new AC();
    noiseBuf = makeNoise(actx);
    master = actx.createGain();
    master.gain.value = 0.0001;
    master.connect(actx.destination);
    const room = actx.createBufferSource();
    room.buffer = noiseBuf;
    room.loop = true;
    const lp = actx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.value = 320;
    const rg = actx.createGain();
    rg.gain.value = 0.22;
    room.connect(lp).connect(rg).connect(master);
    room.start();
  }
  if (actx.state === 'suspended' && actx.resume) actx.resume();
  master.gain.cancelScheduledValues(actx.currentTime);
  master.gain.setTargetAtTime(0.6, actx.currentTime, 0.15);
  clearInterval(thumpTimer);
  thumpTimer = setInterval(thump, 2600);
  setTimeout(thump, 350);
  return true;
}

function stopSound() {
  if (actx && master) {
    master.gain.cancelScheduledValues(actx.currentTime);
    master.gain.setTargetAtTime(0.0001, actx.currentTime, 0.08);
  }
  clearInterval(thumpTimer);
  thumpTimer = null;
}

if (sbtn) {
  sbtn.addEventListener('click', () => {
    if (!soundOn) {
      if (!startSound()) return;
      soundOn = true;
    } else {
      stopSound();
      soundOn = false;
    }
    sbtn.setAttribute('aria-pressed', String(soundOn));
    sstate.textContent = soundOn ? 'on' : 'off';
    document.body.classList.toggle('on', soundOn);
  });
}

/* ── visible index: which of the five scenes is on screen ─────── */
const links = [...document.querySelectorAll('.idx a')];
const scenes = links.map(a => document.querySelector(a.getAttribute('href')));
if ('IntersectionObserver' in window && scenes.every(Boolean)) {
  const io = new IntersectionObserver(entries => {
    for (const e of entries) {
      if (!e.isIntersecting || e.intersectionRatio < 0.5) continue;
      const i = scenes.indexOf(e.target);
      links.forEach((a, k) => {
        if (k === i) a.setAttribute('aria-current', 'true');
        else a.removeAttribute('aria-current');
      });
    }
  }, { threshold: [0.5, 0.75] });
  scenes.forEach(s => io.observe(s));
}

/* ── finder: elimination, three plain questions (step) ────────── */
const BOOKS = [
  { id: 'b1', len: 'one', form: 'lyrics', band: 'under', title: 'Lighthouse Arithmetic' },
  { id: 'b2', len: 'one', form: 'sequence', band: 'under', title: 'A Book of Hours for the Night Shift' },
  { id: 'b3', len: 'one', form: 'lyrics', band: 'mid', title: 'Harrow Field' },
  { id: 'b4', len: 'evening', form: 'translation', band: 'mid', title: 'The Salt Ledger' },
  { id: 'b5', len: 'evening', form: 'lyrics', band: 'mid', title: 'Cold Pastoral' },
  { id: 'b6', len: 'winter', form: 'translation', band: 'over', title: 'The Long Ferry' }
];

const QS = [
  { key: 'len', label: 'How long have you got?', opts: [['one', 'One sitting'], ['evening', 'An evening'], ['winter', 'A winter']],
    say: { one: 'one sitting', evening: 'an evening', winter: 'a winter' } },
  { key: 'form', label: 'What sort of poem?', opts: [['lyrics', 'Short lyric poems'], ['sequence', 'One long sequence'], ['translation', 'Poems in translation']],
    say: { lyrics: 'short lyric poems', sequence: 'one long sequence', translation: 'poems in translation' } },
  { key: 'band', label: 'What will you spend?', opts: [['under', 'Under £12'], ['mid', '£12 to £14'], ['over', 'Over £14']],
    say: { under: 'under £12', mid: '£12 to £14', over: 'over £14' } }
];

const answers = {};
const form = document.getElementById('findForm');
const qbox = document.getElementById('qbox');
const stepno = document.getElementById('stepno');
const verdict = document.getElementById('verdict');
const countEl = document.getElementById('count');
const backBtn = document.getElementById('backBtn');
const resetBtn = document.getElementById('resetBtn');
const rows = [...document.querySelectorAll('#shelf .book')];

function label(q, val) {
  return (q.say && q.say[val]) || val;
}

function remainingNow() {
  return BOOKS.filter(b => Object.keys(answers).every(k => b[k] === answers[k]));
}

function nextQuestion(rem) {
  if (rem.length <= 1) return null;
  for (const q of QS) {
    if (answers[q.key]) continue;
    if (new Set(rem.map(b => b[q.key])).size > 1) return q;
  }
  return null;
}

function render(focusNew) {
  const rem = remainingNow();
  const q = nextQuestion(rem);
  const answeredCount = Object.keys(answers).length;

  rows.forEach(li => {
    const b = BOOKS.find(x => x.id === li.dataset.id);
    const inNow = rem.includes(b);
    const why = li.querySelector('.why');
    const link = li.querySelector('.order');
    li.classList.toggle('out', !inNow);
    li.classList.toggle('match', rem.length === 1 && inNow);
    if (!inNow) {
      const k = Object.keys(answers).find(key => b[key] !== answers[key]);
      const qq = QS.find(x => x.key === k);
      why.textContent = k ? `Out — you chose ${label(qq, answers[k])}; this one is ${label(qq, b[k])}.` : '';
      why.hidden = false;
      link.hidden = true;
    } else {
      why.hidden = true;
      why.textContent = '';
      link.hidden = false;
    }
  });

  countEl.textContent = rem.length === 1
    ? '1 of 6 books left — it is your book'
    : `${rem.length} of 6 books on the shelf`;

  if (q) {
    verdict.hidden = true;
    verdict.textContent = '';
    stepno.textContent = `Question ${Math.min(answeredCount + 1, 3)} of 3`;
    const vals = q.opts.filter(([v]) => rem.some(b => b[q.key] === v));
    qbox.innerHTML = `<legend class="q" tabindex="-1">${q.label}</legend><div class="opts">` +
      vals.map(([v, t]) => `<label class="opt" for="q-${q.key}-${v}"><input type="radio" id="q-${q.key}-${v}" name="q-${q.key}" value="${v}"><span>${t}</span></label>`).join('') +
      '</div>';
  } else {
    stepno.textContent = rem.length === 1 ? 'Done — one book left' : 'Done — no single book fits';
    qbox.innerHTML = '<legend class="q" tabindex="-1">' + (rem.length === 1 ? 'One book left.' : 'No single book fits.') + '</legend>';
    if (rem.length === 1) {
      const said = QS.filter(x => answers[x.key]).map(x => label(x, answers[x.key]));
      const n = said.length;
      const countWord = n === 3 ? 'three' : n === 2 ? 'two' : 'one';
      verdict.innerHTML = `<strong>${rem[0].title}</strong> fits ${n === 1 ? 'your answer' : 'all ' + countWord + ' answers'}: ${said.join(', ')}. Order it by email, or start over.`;
    } else {
      verdict.textContent = 'Step back and change one answer, or start over.';
    }
    verdict.hidden = false;
  }

  backBtn.disabled = answeredCount === 0;
  resetBtn.disabled = answeredCount === 0;

  if (focusNew) {
    const target = qbox.querySelector('legend') || verdict;
    if (target && target.focus) target.focus({ preventScroll: true });
  }
}

if (form && qbox && rows.length) {
  form.addEventListener('change', e => {
    const input = e.target;
    if (!input || input.type !== 'radio') return;
    const key = (input.name || '').replace(/^q-/, '');
    if (!key) return;
    answers[key] = input.value;
    render(true);
  });
  backBtn.addEventListener('click', () => {
    const answered = QS.filter(q => answers[q.key]);
    const last = answered[answered.length - 1];
    if (last) delete answers[last.key];
    render(true);
  });
  resetBtn.addEventListener('click', () => {
    Object.keys(answers).forEach(k => delete answers[k]);
    render(true);
  });
  render(false);
}
