// Tasty starter script — about 120 lines, no dependencies.
// Three jobs: the scroll rule, one entrance, one live drawing.

const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const fine = matchMedia('(pointer: fine)').matches;

// 1. progress rule
const bar = document.getElementById('progress');
const onScroll = () => {
  const max = document.documentElement.scrollHeight - innerHeight;
  const p = max > 0 ? Math.min(1, scrollY / max) : 0;
  if (bar) bar.style.width = (p * 100).toFixed(2) + '%';
};
addEventListener('scroll', onScroll, { passive: true });
addEventListener('resize', onScroll, { passive: true });
onScroll();

// 2. one entrance, once per element
const rises = [];
if (!reduce) {
  const io = new IntersectionObserver((entries) => {
    for (const e of entries) {
      if (!e.isIntersecting) continue;
      e.target.classList.add('in');
      io.unobserve(e.target);
    }
  }, { rootMargin: '0px 0px -12% 0px' });
  for (const el of document.querySelectorAll('main section')) {
    el.setAttribute('data-rise', '');
    rises.push(el);
    io.observe(el);
  }
} else {
  for (const el of document.querySelectorAll('[data-rise]')) el.classList.add('in');
}

// 3. hover preview over the index list
const preview = document.querySelector('.preview');
if (preview && fine && !reduce) {
  const links = document.querySelectorAll('.index-list a');
  let x = 0, y = 0, tx = 0, ty = 0, on = false, raf = 0;
  const loop = () => {
    x += (tx - x) * 0.18;
    y += (ty - y) * 0.18;
    preview.style.left = x + 'px';
    preview.style.top = y + 'px';
    raf = on ? requestAnimationFrame(loop) : 0;
  };
  for (const a of links) {
    a.addEventListener('pointerenter', (ev) => {
      tx = x = ev.clientX; ty = y = ev.clientY;
      preview.classList.add('on');
      on = true;
      if (!raf) raf = requestAnimationFrame(loop);
    });
    a.addEventListener('pointermove', (ev) => { tx = ev.clientX; ty = ev.clientY; });
    a.addEventListener('pointerleave', () => {
      preview.classList.remove('on');
      on = false;
    });
  }
}

// 4. one live drawing, with a still fallback under it
const canvas = document.getElementById('stage');
const wrap = canvas && canvas.parentElement;
if (canvas && wrap) {
  const ctx = canvas.getContext('2d');
  if (ctx && !reduce) {
    const dpr = Math.min(2, devicePixelRatio || 1);
    let w = 0, h = 0, stars = [], t = 0, visible = true, raf = 0;
    const seed = () => {
      const r = canvas.getBoundingClientRect();
      w = Math.max(1, Math.round(r.width));
      h = Math.max(1, Math.round(r.height));
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const n = Math.round((w * h) / 5200);
      stars = Array.from({ length: n }, () => ({
        x: Math.random() * w,
        y: Math.random() * h,
        r: 0.4 + Math.random() * 1.3,
        s: 0.15 + Math.random() * 0.5,
      }));
    };
    const draw = () => {
      t += 0.006;
      ctx.clearRect(0, 0, w, h);
      for (const st of stars) {
        st.y -= st.s * 0.4;
        if (st.y < -4) { st.y = h + 4; st.x = Math.random() * w; }
        const a = 0.25 + 0.55 * Math.abs(Math.sin(t * 2 + st.x * 0.01));
        ctx.globalAlpha = a;
        ctx.fillStyle = '#f2ece4';
        ctx.beginPath();
        ctx.arc(st.x, st.y, st.r, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
      raf = visible ? requestAnimationFrame(draw) : 0;
    };
    seed();
    wrap.classList.add('ready');
    const vio = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      if (visible && !raf) raf = requestAnimationFrame(draw);
    }, { threshold: 0.01 });
    vio.observe(wrap);
    addEventListener('resize', seed, { passive: true });
    draw();
  }
}
