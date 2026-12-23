// Halyard — every mark on this page is drawn here. No image, no film, no library.
(() => {
  'use strict';

  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const calm = () => reduce.matches;

  const ink = '#f2efe9';
  const dim = '#5c5953';
  const dark = '#111110';
  const accent = '#c8452c';

  const fit = (canvas) => {
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    const box = canvas.getBoundingClientRect();
    const w = Math.max(1, Math.round(box.width * dpr));
    const h = Math.max(1, Math.round(box.height * dpr));
    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w;
      canvas.height = h;
    }
    const ctx = canvas.getContext('2d');
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, w, h);
    return { ctx, w, h, s: w / 597 };
  };

  // ── grain: the one layer over the whole page, drawn as noise ──────────
  const grain = document.createElement('canvas');
  grain.setAttribute('aria-hidden', 'true');
  grain.className = 'grain';
  grain.style.cssText = 'position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:30;opacity:.5';
  document.body.appendChild(grain);

  const tile = document.createElement('canvas');
  tile.width = tile.height = 160;
  const tctx = tile.getContext('2d');
  const repaintTile = () => {
    const img = tctx.createImageData(160, 160);
    for (let i = 0; i < img.data.length; i += 4) {
      const v = Math.random() * 255;
      img.data[i] = img.data[i + 1] = img.data[i + 2] = v;
      img.data[i + 3] = 34;
    }
    tctx.putImageData(img, 0, 0);
  };
  repaintTile();

  let grainOn = true;
  let grainTimer = 0;
  const paintGrain = () => {
    const c = grain.getContext('2d');
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    const w = Math.round(innerWidth * dpr);
    const h = Math.round(innerHeight * dpr);
    if (grain.width !== w || grain.height !== h) { grain.width = w; grain.height = h; }
    c.clearRect(0, 0, w, h);
    if (!grainOn) return;
    if (!calm()) repaintTile();
    const pat = c.createPattern(tile, 'repeat');
    c.fillStyle = pat;
    c.fillRect(0, 0, w, h);
  };
  const startGrain = () => {
    paintGrain();
    if (grainTimer || calm()) return;
    grainTimer = setInterval(paintGrain, 90);
  };
  addEventListener('resize', paintGrain, { passive: true });
  const btn = document.getElementById('grain-btn');
  if (btn) {
    btn.addEventListener('click', () => {
      grainOn = !grainOn;
      btn.setAttribute('aria-pressed', String(grainOn));
      btn.textContent = grainOn ? 'Grain on' : 'Grain off';
      paintGrain();
    });
  }

  // ── the press: a plate prints one label, once ─────────────────────────
  const press = document.getElementById('press');
  const drawPress = (t) => {
    const { ctx, w, h } = fit(press);
    const s = w / 597;
    ctx.fillStyle = dark;
    ctx.fillRect(0, 0, w, h);

    // plate texture: a faint grid, so the card is never an empty black box
    ctx.strokeStyle = 'rgba(242,239,233,.06)';
    ctx.lineWidth = Math.max(1, s);
    for (let x = 0; x < w; x += 24 * s) {
      ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, h); ctx.stroke();
    }
    for (let y = 0; y < h; y += 24 * s) {
      ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(w, y); ctx.stroke();
    }

    // the label sheet
    const lw = 300 * s, lh = 168 * s;
    const lx = (w - lw) / 2, ly = (h - lh) / 2 + 6 * s;
    ctx.fillStyle = 'rgba(242,239,233,.04)';
    ctx.fillRect(lx, ly, lw, lh);
    ctx.strokeStyle = 'rgba(242,239,233,.28)';
    ctx.lineWidth = Math.max(1, 1.4 * s);
    ctx.strokeRect(lx + .5, ly + .5, lw - 1, lh - 1);

    // what the plate prints, revealed by the sweep
    const p = Math.max(0, Math.min(1, t));
    ctx.save();
    ctx.beginPath();
    ctx.rect(lx, ly, lw * p, lh);
    ctx.clip();

    ctx.fillStyle = ink;
    ctx.font = `600 ${26 * s}px "Inter Tight", Inter, sans-serif`;
    ctx.textBaseline = 'alphabetic';
    ctx.fillText('HALYARD', lx + 22 * s, ly + 62 * s);

    ctx.strokeStyle = ink;
    ctx.lineWidth = Math.max(1, 1.2 * s);
    ctx.beginPath();
    ctx.arc(lx + lw - 46 * s, ly + 44 * s, 19 * s, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(lx + lw - 58 * s, ly + 32 * s);
    ctx.lineTo(lx + lw - 34 * s, ly + 56 * s);
    ctx.stroke();

    ctx.fillStyle = 'rgba(242,239,233,.72)';
    ctx.font = `500 ${9.5 * s}px Inter, sans-serif`;
    ctx.fillText('IDENTITY SYSTEM FOR SMALL MAKERS', lx + 22 * s, ly + 84 * s);
    ctx.fillStyle = dim;
    ctx.fillText('PLATE 01 / 650 ml / SHEFFIELD', lx + 22 * s, ly + 140 * s);
    ctx.restore();

    // the roller: a soft band that does the printing
    if (p < 1) {
      const bx = lx + lw * p;
      const g = ctx.createLinearGradient(bx - 40 * s, 0, bx + 6 * s, 0);
      g.addColorStop(0, 'rgba(242,239,233,0)');
      g.addColorStop(.8, 'rgba(242,239,233,.20)');
      g.addColorStop(1, 'rgba(242,239,233,.55)');
      ctx.fillStyle = g;
      ctx.fillRect(bx - 40 * s, ly - 10 * s, 46 * s, lh + 20 * s);
    }

    // registration marks in the corners
    ctx.strokeStyle = 'rgba(242,239,233,.5)';
    ctx.lineWidth = Math.max(1, 1.2 * s);
    const m = 18 * s, arm = 9 * s;
    for (const [x, y, dx, dy] of [[m, m, 1, 1], [w - m, m, -1, 1], [m, h - m, 1, -1], [w - m, h - m, -1, -1]]) {
      ctx.beginPath(); ctx.moveTo(x, y + dy * arm); ctx.lineTo(x, y); ctx.lineTo(x + dx * arm, y); ctx.stroke();
    }

    // a red hairline closing on itself: the studio's one accent
    ctx.fillStyle = accent;
    const tick = ((t % 1) * w);
    if (t >= 1) ctx.fillRect(w - 84 * s, h - 26 * s, 60 * s, 1.5 * s);
    else ctx.fillRect(lx, h - 26 * s, Math.min(lw, tick), 1.5 * s);
  };

  let pressT = 0;
  let pressRun = 0;
  const runPress = () => {
    if (calm()) { pressT = 1; drawPress(1); return; }
    const t0 = performance.now();
    const step = (now) => {
      const k = Math.min(1, (now - t0) / 2600);
      pressT = 1 - Math.pow(1 - k, 3);
      drawPress(pressT);
      if (k < 1) pressRun = requestAnimationFrame(step);
      else pressRun = 0;
    };
    cancelAnimationFrame(pressRun);
    pressRun = requestAnimationFrame(step);
  };

  // ── the plate: one scene per pass, redrawn as the spine moves ─────────
  const plates = [...document.querySelectorAll('.plate')];
  const plateCanvas = (el) => el.querySelector('canvas');

  const sceneShelf = (ctx, w, h, s, k) => {
    const cols = 5, rows = 3;
    const bw = w / (cols + .5), bh = h / (rows + .6);
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const x = c * bw + 14 * s, y = r * bh + 18 * s;
        const on = (r * cols + c) === 7;
        ctx.strokeStyle = on ? ink : 'rgba(242,239,233,.22)';
        ctx.lineWidth = Math.max(1, (on ? 1.8 : 1) * s);
        ctx.strokeRect(x, y, bw - 26 * s, bh - 30 * s);
        ctx.fillStyle = on ? 'rgba(242,239,233,.10)' : 'rgba(242,239,233,.03)';
        ctx.fillRect(x, y, bw - 26 * s, bh - 30 * s);
        ctx.fillStyle = on ? ink : 'rgba(242,239,233,.28)';
        ctx.fillRect(x + 10 * s, y + 12 * s, (bw - 46 * s) * .55, 3 * s);
        ctx.fillStyle = 'rgba(242,239,233,.16)';
        ctx.fillRect(x + 10 * s, y + 22 * s, (bw - 46 * s) * .3, 2 * s);
      }
    }
    // the measuring tape across the aisle
    ctx.fillStyle = accent;
    ctx.fillRect(14 * s, h - 26 * s, (w - 28 * s) * Math.min(1, k), 1.5 * s);
  };

  const sceneSystem = (ctx, w, h, s, k) => {
    const sizes = [[.42, .66], [.28, .44], [.17, .28]];
    let x = 22 * s;
    sizes.forEach(([sw, sh], i) => {
      const bw = w * sw, bh = h * sh;
      const y = 40 * s;
      ctx.strokeStyle = 'rgba(242,239,233,.28)';
      ctx.lineWidth = Math.max(1, s);
      ctx.strokeRect(x, y, bw, bh);
      if (i === 0) {
        ctx.fillStyle = ink;
        ctx.font = `600 ${34 * s}px "Inter Tight", Inter, sans-serif`;
        ctx.fillText('HALYARD', x + 14 * s, y + bh * .42);
        ctx.fillStyle = 'rgba(242,239,233,.6)';
        ctx.font = `500 ${8 * s}px Inter, sans-serif`;
        ctx.fillText('IDENTITY SYSTEM', x + 14 * s, y + 70 * s);
      } else {
        ctx.fillStyle = 'rgba(242,239,233,.4)';
        ctx.fillRect(x + 10 * s, y + 14 * s, bw - 30 * s, 3 * s);
        ctx.fillRect(x + 10 * s, y + 24 * s, (bw - 30 * s) * .6, 3 * s);
      }
      x += bw + 16 * s;
    });
    // the grid underneath
    ctx.strokeStyle = 'rgba(242,239,233,.10)';
    ctx.lineWidth = Math.max(1, s);
    const gx = 22 * s, gy = h * .58, gw = w - 44 * s, gh = h * .34;
    for (let i = 0; i <= 12; i++) {
      const xx = gx + (gw / 12) * i;
      ctx.beginPath(); ctx.moveTo(xx, gy); ctx.lineTo(xx, gy + gh); ctx.stroke();
    }
    for (let i = 0; i <= 4; i++) {
      const yy = gy + (gh / 4) * i;
      ctx.beginPath(); ctx.moveTo(gx, yy); ctx.lineTo(gx + gw, yy); ctx.stroke();
    }
    ctx.fillStyle = accent;
    ctx.fillRect(gx, gy + gh - 1, gw * Math.min(1, k), 1.5 * s);
  };

  const sceneWall = (ctx, w, h, s, k) => {
    const cols = 6, rows = 4;
    const bw = w / cols, bh = h / rows;
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const x = c * bw + 10 * s, y = r * bh + 8 * s;
        const on = (r * cols + c) === 9;
        ctx.strokeStyle = on ? 'rgba(242,239,233,.9)' : 'rgba(242,239,233,.18)';
        ctx.lineWidth = Math.max(1, s);
        ctx.strokeRect(x, y, bw - 20 * s, bh - 16 * s);
        if (on) {
          ctx.fillStyle = ink;
          ctx.fillRect(x, y, bw - 20 * s, bh - 16 * s);
          ctx.fillStyle = dark;
          ctx.font = `600 ${11 * s}px "Inter Tight", Inter, sans-serif`;
          ctx.fillText('HALYARD', x + 8 * s, y + (bh - 16 * s) / 2 + 4 * s);
        }
      }
    }
    ctx.fillStyle = accent;
    ctx.fillRect(w * .08, h - 22 * s, (w * .84) * Math.min(1, k), 1.5 * s);
  };

  const drawPlate = (el, k = 1) => {
    if (!el) return;
    const canvas = plateCanvas(el);
    if (!canvas) return;
    const chapter = Number(el.dataset.chapter) || 1;
    const { ctx, w, h } = fit(canvas);
    const s = w / 597;
    ctx.fillStyle = dark;
    ctx.fillRect(0, 0, w, h);
    if (chapter === 1) sceneShelf(ctx, w, h, s, k);
    else if (chapter === 2) sceneSystem(ctx, w, h, s, k);
    else sceneWall(ctx, w, h, s, k);
  };

  // ── the wall: a wide, drawn closing panel ────────────────────────────
  const wall = document.getElementById('wall');
  const drawWall = () => {
    if (!wall) return;
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    const box = wall.getBoundingClientRect();
    const w = Math.max(1, Math.round(box.width * dpr));
    const h = Math.max(1, Math.round(box.height * dpr));
    if (wall.width !== w || wall.height !== h) { wall.width = w; wall.height = h; }
    const ctx = wall.getContext('2d');
    const s = w / 1390;
    ctx.fillStyle = '#0b0b0a';
    ctx.fillRect(0, 0, w, h);
    ctx.save();
    ctx.translate(w / 2, h / 2);
    ctx.rotate(-0.02);
    ctx.font = `600 ${300 * s}px "Inter Tight", Inter, sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.lineWidth = Math.max(1, 1.6 * s);
    ctx.strokeStyle = 'rgba(242,239,233,.16)';
    ctx.strokeText('HALYARD', 0, 0);
    ctx.restore();

    ctx.strokeStyle = 'rgba(242,239,233,.14)';
    ctx.lineWidth = Math.max(1, s);
    for (let i = 1; i < 6; i++) {
      const y = (h / 6) * i;
      ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(w, y); ctx.stroke();
    }
    ctx.fillStyle = accent;
    ctx.fillRect(w * .08, h * .5, 60 * s, 2 * s);
  };


  // ── stills: the shelf, as found and as rebuilt, drawn side by side ────
  const paper = '#e8e4da';

  const panel = (ctx, x, y, w, h, mode, title, sub) => {
    ctx.fillStyle = mode === 'after' ? paper : '#2a2927';
    ctx.fillRect(x, y, w, h);
    ctx.strokeStyle = mode === 'after' ? 'rgba(13,13,13,.25)' : 'rgba(242,239,233,.18)';
    ctx.lineWidth = 1;
    ctx.strokeRect(x + .5, y + .5, w - 1, h - 1);

    const fg = mode === 'after' ? '#0d0d0d' : '#cfc9bd';
    const quiet = mode === 'after' ? 'rgba(13,13,13,.45)' : 'rgba(207,201,189,.4)';

    if (mode === 'before') {
      // a busy label: three type sizes, a badge, a barcode, a slogan
      ctx.fillStyle = quiet;
      for (let i = 0; i < 5; i++) ctx.fillRect(x + w * .1, y + h * (.2 + i * .07), w * (.7 - i * .08), 2);
      ctx.strokeStyle = quiet;
      ctx.beginPath(); ctx.arc(x + w * .78, y + h * .26, h * .07, 0, Math.PI * 2); ctx.stroke();
      ctx.fillStyle = quiet;
      for (let i = 0; i < 14; i++) ctx.fillRect(x + w * .1 + i * 4, y + h * .78, i % 3 ? 1 : 2, h * .12);
    } else {
      ctx.fillStyle = fg;
      ctx.font = `600 ${Math.round(h * .11)}px "Inter Tight", Inter, sans-serif`;
      ctx.textBaseline = 'alphabetic';
      ctx.fillText(title, x + w * .1, y + h * .42);
      ctx.fillStyle = accent;
      ctx.fillRect(x + w * .1, y + h * .5, w * .2, 2);
      ctx.fillStyle = quiet;
      ctx.font = `500 ${Math.round(h * .035)}px Inter, sans-serif`;
      ctx.fillText(sub, x + w * .1, y + h * .66);
      ctx.fillText('NET 250 g', x + w * .1, y + h * .82);
      ctx.strokeStyle = fg;
      ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(x + w * .8, y + h * .3, h * .09, 0, Math.PI * 2); ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(x + w * .74, y + h * .24);
      ctx.lineTo(x + w * .86, y + h * .36);
      ctx.stroke();
    }
  };

  const drawArt = (canvas) => {
    const kind = canvas.dataset.art;
    const { ctx, w, h } = fit(canvas);
    ctx.fillStyle = dark;
    ctx.fillRect(0, 0, w, h);
    const pad = w * .05;
    if (kind === 'a') {
      const pw = (w - pad * 3) / 2, ph = h - pad * 2;
      panel(ctx, pad, pad, pw, ph, 'before', '', '');
      panel(ctx, pad * 2 + pw, pad, pw, ph, 'after', 'FERROUS', 'Roasted in Sheffield, 250 g');
    } else if (kind === 'b') {
      const pw = (w - pad * 3) / 2, ph = h - pad * 2;
      panel(ctx, pad, pad, pw, ph, 'before', '', '');
      panel(ctx, pad * 2 + pw, pad, pw, ph, 'after', 'KETTLE', '& Vale, since 1974');
    } else {
      // four sizes from one grid
      const sizes = [[.46, .5], [.24, .26], [.18, .2]];
      let x = pad;
      const base = h * .7;
      sizes.forEach(([sw, sh], i) => {
        const bw = w * sw, bh = base * sh;
        panel(ctx, x, h * .16, bw, bh, 'after', i ? '' : 'MARDEN', i ? 'TOOLS' : 'Made to be repaired');
        x += bw + pad * .6;
      });
    }
  };

  // ── the spine: scroll and the rail move one number ───────────────────
  const steps = [1, 2, 3].map(n => document.getElementById('pass-' + n));
  const names = ['Read the shelf', 'Draw one system', 'Put it everywhere'];
  const spin = document.getElementById('spin');
  const readout = document.getElementById('readout');
  let active = 0;

  const setChapter = (i, { fromRail = false } = {}) => {
    i = Math.max(1, Math.min(3, i));
    if (i === active && !fromRail) return;
    active = i;
    if (spin && Number(spin.value) !== i) spin.value = String(i);
    if (readout) readout.innerHTML = `<b>0${i}</b> of 03 — ${names[i - 1]}`;
    plates.forEach((el) => {
      const on = Number(el.dataset.chapter) === i;
      el.classList.toggle('is-live', on);
      if (on) drawPlate(el, 1);
    });
  };

  const onScroll = () => {
    if (!steps[0]) return;
    const mid = innerHeight * 0.45;
    let pick = 1;
    steps.forEach((el, idx) => {
      const r = el.getBoundingClientRect();
      if (r.top <= mid) pick = idx + 1;
    });
    setChapter(pick);
  };

  if (spin) {
    spin.addEventListener('input', () => {
      const i = Number(spin.value);
      setChapter(i, { fromRail: true });
      const el = steps[i - 1];
      if (el) el.scrollIntoView({ behavior: calm() ? 'auto' : 'smooth', block: 'start' });
    });
  }

  let scrollTick = 0;
  addEventListener('scroll', () => {
    if (scrollTick) return;
    scrollTick = requestAnimationFrame(() => { scrollTick = 0; onScroll(); });
  }, { passive: true });

  // ── start ────────────────────────────────────────────────────────────
  const boot = () => {
    drawPress(calm() ? 1 : 0);
    plates.forEach((el) => drawPlate(el, 1));
    drawWall();
    document.querySelectorAll('canvas.art').forEach(drawArt);
    startGrain();
    setChapter(1, { fromRail: true });
    onScroll();
  };

  if (document.readyState === 'loading') addEventListener('DOMContentLoaded', boot, { once: true });
  else boot();

  addEventListener('resize', () => {
    drawPress(calm() ? 1 : Math.max(pressT, .999));
    plates.forEach((el) => drawPlate(el, 1));
    drawWall();
    document.querySelectorAll('canvas.art').forEach(drawArt);
  }, { passive: true });

  const io = new IntersectionObserver((entries) => {
    for (const e of entries) {
      if (!e.isIntersecting) continue;
      if (e.target === press) runPress();
      if (e.target.classList.contains('plate-c')) drawPlate(e.target.closest('.plate'), 1);
      if (e.target.matches('canvas.art')) drawArt(e.target);
    }
  }, { threshold: .25 });
  if (press) io.observe(press);
  plates.forEach((el) => {
    const c = plateCanvas(el);
    if (c) io.observe(c);
  });

  reduce.addEventListener('change', () => {
    if (calm()) { cancelAnimationFrame(pressRun); drawPress(1); }
    paintGrain();
  });
})();
