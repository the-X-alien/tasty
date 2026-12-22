// Tock — a demo clock repair docket.
//
// Built from the skill after a cold read (Flow step 2 deal, card 2, combo zpykge).
// Structure: parallel-record, verb drag. The rule between the record column and the
// plain words is dragged (or moved with the arrow keys); the reader sets the split.
// Signature: one screen-filling word that changes with the station.
(function () {
  'use strict';

  // reduced motion reaches the script as well as the stylesheet
  var CALM = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);

  // --- the divider: drag or arrow keys set --rec between 25% and 70% ----------
  var docket = document.getElementById('docket');
  var divider = document.getElementById('divider');
  var low = 25, high = 70, rec = 50;
  var dragging = false;

  function clamp(v) { return Math.max(low, Math.min(high, v)); }

  function setRec(pct, write) {
    rec = clamp(Math.round(pct));
    docket.style.setProperty('--rec', rec + '%');
    divider.setAttribute('aria-valuenow', String(rec));
    divider.setAttribute('aria-valuetext', rec + '% record, ' + (100 - rec) + '% words');
    if (write !== false) writeHash();
  }

  function fromPointer(e) {
    var r = docket.getBoundingClientRect();
    if (!r.width) return;
    setRec(((e.clientX - r.left) / r.width) * 100);
  }

  divider.addEventListener('pointerdown', function (e) {
    dragging = true;
    if (divider.setPointerCapture) divider.setPointerCapture(e.pointerId);
    divider.focus();
    fromPointer(e);
    e.preventDefault();
  });
  divider.addEventListener('pointermove', function (e) {
    if (dragging) fromPointer(e);
  });
  function endDrag(e) {
    if (!dragging) return;
    dragging = false;
    if (divider.releasePointerCapture && e && e.pointerId != null) {
      try { divider.releasePointerCapture(e.pointerId); } catch (err) {}
    }
  }
  divider.addEventListener('pointerup', endDrag);
  divider.addEventListener('pointercancel', endDrag);
  divider.addEventListener('keydown', function (e) {
    var k = e.key;
    if (k === 'ArrowLeft' || k === 'ArrowDown') setRec(rec - 4);
    else if (k === 'ArrowRight' || k === 'ArrowUp') setRec(rec + 4);
    else if (k === 'Home') setRec(low);
    else if (k === 'End') setRec(high);
    else return;
    e.preventDefault();
  });

  // the split lives in the address: #50 opens half and half
  function writeHash() {
    var key = '#' + rec;
    if (location.hash !== key && history.replaceState) history.replaceState(null, '', key);
  }
  function recFromHash() {
    var raw = (location.hash || '').replace('#', '');
    if (!/^[2-7][0-9]$/.test(raw)) return null;
    var v = Number(raw);
    return v >= low && v <= high ? v : null;
  }
  window.addEventListener('hashchange', function () {
    var v = recFromHash();
    setRec(v === null ? rec : v, false);
  });
  var opened = recFromHash();
  setRec(opened === null ? rec : opened, false);
  if (opened === null && location.hash) writeHash();

  // --- the screen word: one word per station, changed as it crosses the middle -
  var word = document.getElementById('word');
  var stations = [document.getElementById('hero')];
  var pairs = document.querySelectorAll('.pair');
  for (var i = 0; i < pairs.length; i++) stations.push(pairs[i]);

  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      for (var j = 0; j < entries.length; j++) {
        if (entries[j].isIntersecting) {
          var w = entries[j].target.getAttribute('data-word');
          if (w && word.textContent !== w) word.textContent = w;
        }
      }
    }, { rootMargin: '-45% 0px -45% 0px', threshold: 0 });
    for (var s = 0; s < stations.length; s++) io.observe(stations[s]);
  }

  // --- the floating clock: face, hands, and one moving second hand in the glow -
  var cv = document.getElementById('clock');
  var ctx = cv.getContext('2d');
  var size = 0;

  function resize() {
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    size = Math.max(180, Math.round(cv.clientWidth || 320));
    cv.width = Math.round(size * dpr);
    cv.height = Math.round(size * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function hand(cx, cy, len, angle, width, colour) {
    ctx.beginPath();
    ctx.moveTo(cx - Math.cos(angle) * len * 0.12, cy - Math.sin(angle) * len * 0.12);
    ctx.lineTo(cx + Math.cos(angle) * len, cy + Math.sin(angle) * len);
    ctx.strokeStyle = colour;
    ctx.lineWidth = width;
    ctx.lineCap = 'round';
    ctx.stroke();
  }

  function draw(now) {
    if (!size) return;
    var w = size, cx = w / 2, cy = w / 2, r = w * 0.4;
    ctx.clearRect(0, 0, w, w);
    // face
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.strokeStyle = '#f4f2ec';
    ctx.lineWidth = Math.max(2, w * 0.008);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(cx, cy, r * 0.92, 0, Math.PI * 2);
    ctx.strokeStyle = '#f4f2ec33';
    ctx.lineWidth = 1;
    ctx.stroke();
    // twelve ticks; the hours longer than the rest
    for (var t = 0; t < 60; t++) {
      var a = (t / 60) * Math.PI * 2 - Math.PI / 2;
      var major = t % 5 === 0;
      var inner = r * (major ? 0.8 : 0.88);
      ctx.beginPath();
      ctx.moveTo(cx + Math.cos(a) * inner, cy + Math.sin(a) * inner);
      ctx.lineTo(cx + Math.cos(a) * r * 0.92, cy + Math.sin(a) * r * 0.92);
      ctx.strokeStyle = major ? '#f4f2ec' : '#f4f2ec66';
      ctx.lineWidth = major ? Math.max(2, w * 0.007) : 1;
      ctx.stroke();
    }
    // ten past ten, held; the seconds sweep in the one glow colour
    var hourA = ((10 + 10 / 60) / 12) * Math.PI * 2 - Math.PI / 2;
    var minA = (10 / 60) * Math.PI * 2 - Math.PI / 2;
    hand(cx, cy, r * 0.46, hourA, Math.max(4, w * 0.02), '#f4f2ec');
    hand(cx, cy, r * 0.68, minA, Math.max(3, w * 0.014), '#f4f2ec');
    var sec = CALM ? 8 : 8 + ((now || 0) * 0.00006);
    var secA = (sec / 60) * Math.PI * 2 - Math.PI / 2;
    hand(cx, cy, r * 0.76, secA, Math.max(2, w * 0.006), '#c8ff3d');
    ctx.beginPath();
    ctx.arc(cx, cy, Math.max(4, w * 0.016), 0, Math.PI * 2);
    ctx.fillStyle = '#f4f2ec';
    ctx.fill();
  }

  resize();
  window.addEventListener('resize', function () { resize(); draw(0); });

  function frame(now) {
    draw(now);
    window.requestAnimationFrame(frame);
  }
  if (CALM) draw(0);
  else window.requestAnimationFrame(frame);

  // for our own tests only; the page does not depend on it
  window.__tock = {
    get rec() { return rec; },
    get hash() { return location.hash; },
    setRec: function (v) { setRec(v); },
    get word() { return word.textContent; }
  };
})();
