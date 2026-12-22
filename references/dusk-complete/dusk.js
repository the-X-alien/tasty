// Dusk — step the hour on the roof.
//
// Built from the skill alone (§2.5 and §2.9). The verb is "turn": a round knob, dragged
// around its centre or stepped with the arrow keys, moves one rooftop through the
// seven hours. The chosen hour lives in the address (#19), so a reload or a shared link
// comes back to the same hour. Reduced motion is respected: no idle breath, no lean.

document.documentElement.classList.add('js');

const cv = document.getElementById('sky');
const gl = cv.getContext('webgl', { alpha: false, antialias: true, depth: true });
const body = document.body;
if (!gl) body.classList.add('no-gl');

const CALM = !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);

function perspective(fov, aspect, near, far) {
  const f = 1 / Math.tan((fov * Math.PI) / 360);
  return new Float32Array([
    f / aspect, 0, 0, 0, 0, f, 0, 0, 0, 0, (far + near) / (near - far), -1, 0, 0, (2 * far * near) / (near - far), 0
  ]);
}
function lookAt(eye, at, up = [0, 1, 0]) {
  let zx = eye[0] - at[0], zy = eye[1] - at[1], zz = eye[2] - at[2];
  let l = Math.hypot(zx, zy, zz) || 1; zx /= l; zy /= l; zz /= l;
  let xx = up[1] * zz - up[2] * zy, xy = up[2] * zx - up[0] * zz, xz = up[0] * zy - up[1] * zx;
  l = Math.hypot(xx, xy, xz) || 1; xx /= l; xy /= l; xz /= l;
  const yx = zy * xz - zz * xy, yy = zz * xx - zx * xz, yz = zx * xy - zy * xx;
  return new Float32Array([
    xx, yx, zx, 0, xy, yy, zy, 0, xz, yz, zz, 0,
    -(xx * eye[0] + xy * eye[1] + xz * eye[2]),
    -(yx * eye[0] + yy * eye[1] + yz * eye[2]),
    -(zx * eye[0] + zy * eye[1] + zz * eye[2]), 1
  ]);
}
function mul(a, b) {
  const o = new Float32Array(16);
  for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) {
    let s = 0;
    for (let k = 0; k < 4; k++) s += a[k * 4 + j] * b[i * 4 + k];
    o[i * 4 + j] = s;
  }
  return o;
}
function transM(x, y, z) { const m = new Float32Array(16); m[0] = m[5] = m[10] = m[15] = 1; m[12] = x; m[13] = y; m[14] = z; return m; }
function scaleM(x, y, z) { const m = new Float32Array(16); m[0] = x; m[5] = y; m[10] = z; m[15] = 1; return m; }

const VS_SKY = `
attribute vec2 aPos;
varying vec2 vUV;
void main() { vUV = aPos * 0.5 + 0.5; gl_Position = vec4(aPos, 0.0, 1.0); }`;

const FS_SKY = `
precision highp float;
uniform vec2 uRes;
uniform float uTime;
uniform vec2 uPtr;
uniform float uWind;
varying vec2 vUV;
float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
void main() {
  vec2 uv = vUV;
  vec2 c = uv - vec2(0.5 + uPtr.x * 0.025, 0.52 + uPtr.y * 0.02);
  c.x *= uRes.x / uRes.y;
  float r = length(c);
  vec3 calm = vec3(0.016, 0.028, 0.034);
  vec3 rough = vec3(0.030, 0.026, 0.036);
  vec3 col = mix(calm, rough, uWind);
  col *= mix(0.55, 1.0, 1.0 - smoothstep(0.30, 0.95, length(c) * 1.2));
  float g = hash(uv * uRes + fract(uTime * 0.0004) * 43.0) - 0.5;
  col += g * 0.02;
  gl_FragColor = vec4(col, 1.0);
}`;

const VS_TEX = `
attribute vec3 aPos;
attribute vec2 aUV;
uniform mat4 uMVP;
uniform mat4 uModel;
varying vec2 vUV;
void main() { vUV = aUV; gl_Position = uMVP * uModel * vec4(aPos, 1.0); }`;

const FS_TEX = `
precision highp float;
uniform sampler2D uMap;
varying vec2 vUV;
void main() {
  vec4 t = texture2D(uMap, vUV);
  if (t.a < 0.01) discard;
  gl_FragColor = vec4(t.rgb, t.a);
}`;

function program(vs, fs) {
  const p = gl.createProgram();
  for (const [type, src] of [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]]) {
    const s = gl.createShader(type);
    gl.shaderSource(s, src);
    gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s));
    gl.attachShader(p, s);
  }
  gl.linkProgram(p);
  if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p));
  return p;
}
function locs(p, names) { const o = {}; for (const n of names) o[n] = gl.getUniformLocation(p, n); return o; }
function buffer(data) {
  const b = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, b);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(data), gl.STATIC_DRAW);
  return b;
}

const QUAD = {
  pos: [-0.5, -0.5, 0, 0.5, -0.5, 0, 0.5, 0.5, 0, -0.5, -0.5, 0, 0.5, 0.5, 0, -0.5, 0.5, 0],
  uv: [0, 1, 1, 1, 1, 0, 0, 1, 1, 0, 0, 0]
};

const HOURS = [
  { k: '16', name: '16:00', line: 'the light is still high' },
  { k: '17', name: '17:00', line: 'the shadows stretch' },
  { k: '18', name: '18:00', line: 'the lamps come on' },
  { k: '19', name: '19:00', line: 'the sky turns' },
  { k: '20', name: '20:00', line: 'the first stars' },
  { k: '21', name: '21:00', line: 'the roof is quiet' },
  { k: '22', name: '22:00', line: 'the city is dark' }
];

function boot() {
  const skyP = program(VS_SKY, FS_SKY);
  const texP = program(VS_TEX, FS_TEX);
  const SKY = locs(skyP, ['uRes', 'uTime', 'uPtr', 'uWind']);
  const TEX = locs(texP, ['aPos', 'aUV', 'uMVP', 'uModel', 'uMap']);

  const fullQ = buffer([-1, -1, 1, -1, 1, 1, -1, -1, 1, 1, -1, 1]);
  const quadPos = buffer(QUAD.pos), quadUV = buffer(QUAD.uv);

  // the clock is painted to a 2D canvas: seven ticks, a hand to the chosen hour,
  // the reading, a row of stars that grows and two lamps that come on at 18:00.
  const sheet = document.createElement('canvas');
  sheet.width = 1024;
  sheet.height = 640;
  const ctx = sheet.getContext('2d');
  const tex = gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D, tex);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);

  let index = 0;
  let painted = -1;

  function paint(i) {
    const W = sheet.width, H = sheet.height;
    const w = HOURS[i];
    const night = i / 6;
    ctx.clearRect(0, 0, W, H);

    ctx.fillStyle = 'rgba(20,17,26,0.94)';
    ctx.beginPath();
    ctx.roundRect(40, 50, W - 80, H - 100, 26);
    ctx.fill();
    ctx.strokeStyle = 'rgba(243,237,228,0.12)';
    ctx.lineWidth = 1.5;
    ctx.stroke();

    const cx = 268, cy = 330, R = 170;
    // the clock rim and the seven ticks, 16 at the bottom-left round to 22 at the bottom-right
    ctx.strokeStyle = 'rgba(243,237,228,0.28)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(cx, cy, R, 0, Math.PI * 2);
    ctx.stroke();
    for (let s = 0; s < 7; s++) {
      const a = (s * (360 / 7) - 90) * Math.PI / 180;
      const on = s === i;
      ctx.strokeStyle = on ? '#f2a65a' : 'rgba(243,237,228,0.28)';
      ctx.lineWidth = on ? 4 : 2;
      ctx.beginPath();
      ctx.moveTo(cx + Math.cos(a) * (R - (on ? 26 : 14)), cy + Math.sin(a) * (R - (on ? 26 : 14)));
      ctx.lineTo(cx + Math.cos(a) * R, cy + Math.sin(a) * R);
      ctx.stroke();
      ctx.font = '500 18px "Geist Mono", monospace';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = on ? '#f2a65a' : 'rgba(243,237,228,0.45)';
      ctx.fillText(HOURS[s].k, cx + Math.cos(a) * (R - 46), cy + Math.sin(a) * (R - 46));
    }
    ctx.textBaseline = 'alphabetic';
    // the hand
    const na = (i * (360 / 7) - 90) * Math.PI / 180;
    ctx.strokeStyle = '#f2a65a';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.lineTo(cx + Math.cos(na) * (R - 30), cy + Math.sin(na) * (R - 30));
    ctx.stroke();
    ctx.fillStyle = '#f2a65a';
    ctx.beginPath();
    ctx.arc(cx, cy, 9, 0, Math.PI * 2);
    ctx.fill();

    // the reading: the hour, big, and the line under it
    ctx.textAlign = 'left';
    ctx.fillStyle = 'rgba(243,237,228,0.96)';
    ctx.font = '300 96px "Geist", sans-serif';
    ctx.fillText(w.name, 500, 200);
    ctx.font = '400 24px "Geist", sans-serif';
    ctx.fillStyle = 'rgba(243,237,228,0.62)';
    ctx.fillText(w.line, 502, 244);

    // stars: more of them as the night grows, drawn above a low roofline
    for (let s = 0; s < 46; s++) {
      const sx = 506 + ((s * 137.5) % 430);
      const sy = 290 + ((s * 53.3) % 110);
      if (s / 46 > night + 0.12) break;
      const tw = 1.2 + ((s * 7) % 3) * 0.6;
      ctx.fillStyle = `rgba(243,237,228,${0.35 + ((s * 13) % 5) * 0.1})`;
      ctx.beginPath();
      ctx.arc(sx, sy, tw, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.strokeStyle = 'rgba(243,237,228,0.3)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(500, 420);
    ctx.lineTo(764, 420);
    ctx.moveTo(560, 420);
    ctx.lineTo(560, 388);
    ctx.moveTo(560, 392); ctx.lineTo(580, 392);
    ctx.moveTo(700, 420);
    ctx.lineTo(700, 376);
    ctx.stroke();
    // the lamps: two small dots that come on from 18:00
    if (i >= 2) {
      ctx.fillStyle = '#f2a65a';
      ctx.beginPath(); ctx.arc(532, 400, 5, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(714, 388, 5, 0, Math.PI * 2); ctx.fill();
    }

    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, sheet);
  }

  const dial = document.getElementById('dial');
  const mark = dial && dial.querySelector('.dial-mark');
  const face = dial && dial.querySelector('.dial-face');
  const readV = document.getElementById('readV');
  const say = document.getElementById('say');
  let dragging = false;

  function announce() {
    const w = HOURS[index];
    if (dial) {
      dial.setAttribute('aria-valuenow', String(index));
      dial.setAttribute('aria-valuetext', `${w.name}, ${w.line}`);
    }
    if (mark) mark.style.transform = `rotate(${index * (360 / 7)}deg)`;
    if (face) face.textContent = w.k;
    if (readV) readV.textContent = `${w.name} · ${w.line}`;
    if (say) say.textContent = `${w.name} · ${w.line}.`;
  }

  function setIndex(i, writeHash = true) {
    index = ((i % 7) + 7) % 7;
    if (writeHash && history.replaceState) history.replaceState(null, '', '#' + HOURS[index].k);
  }

  function fromPointer(e) {
    const r = dial.getBoundingClientRect();
    const dx = e.clientX - (r.left + r.width / 2);
    const dy = e.clientY - (r.top + r.height / 2);
    if (Math.hypot(dx, dy) < 8) return;
    const deg = (Math.atan2(dx, -dy) * 180 / Math.PI + 360) % 360;
    setIndex(Math.round(deg / (360 / 7)) % 7);
  }
  if (dial) {
    dial.addEventListener('pointerdown', (e) => {
      dragging = true; dial.classList.add('down');
      if (dial.setPointerCapture) dial.setPointerCapture(e.pointerId);
      fromPointer(e);
      e.preventDefault();
    });
    dial.addEventListener('pointermove', (e) => { if (dragging) fromPointer(e); });
    const up = () => { dragging = false; dial.classList.remove('down'); };
    dial.addEventListener('pointerup', up);
    dial.addEventListener('pointercancel', up);
    dial.addEventListener('lostpointercapture', up);
    dial.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowRight' || e.key === 'ArrowDown') { setIndex(index + 1); e.preventDefault(); }
      else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') { setIndex(index - 1); e.preventDefault(); }
    });
  }

  // the hour you chose lives in the address: #19 opens on 19:00
  const fromHash = () => {
    const k = (location.hash || '').replace('#', '').toLowerCase();
    const found = HOURS.findIndex((w) => w.k === k);
    if (found >= 0) index = found;
  };
  fromHash();
  addEventListener('hashchange', fromHash);

  function resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    cv.width = Math.round(Math.max(320, cv.clientWidth) * dpr);
    cv.height = Math.round(Math.max(320, cv.clientHeight) * dpr);
  }
  resize();
  addEventListener('resize', resize);

  const state = { ptr: [0, 0], ease: [0, 0], t0: performance.now() };
  if (!CALM) addEventListener('pointermove', (e) => {
    state.ptr[0] = (e.clientX / innerWidth) * 2 - 1;
    state.ptr[1] = 1 - (e.clientY / innerHeight) * 2;
  });

  function frame(now) {
    announce();
    if (index !== painted) { paint(index); painted = index; }

    state.ease[0] += (state.ptr[0] - state.ease[0]) * 0.05;
    state.ease[1] += (state.ptr[1] - state.ease[1]) * 0.05;

    const fw = cv.width, fh = cv.height;
    const aspect = fw / fh;
    const portrait = aspect < 0.85;
    const fov = (portrait ? 42 : 30) + Math.sin((CALM ? 0 : now) * 0.00017) * 0.2;
    const eye = [state.ease[0] * 0.3, 0.2 + state.ease[1] * 0.14, portrait ? 8.2 : 6.4];
    const look = [state.ease[0] * 0.1, 0.1 + state.ease[1] * 0.05, 0];
    const vp = mul(perspective(fov, aspect, 0.1, 60), lookAt(eye, look));

    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.viewport(0, 0, fw, fh);
    gl.disable(gl.DEPTH_TEST);
    gl.disable(gl.BLEND);
    gl.useProgram(skyP);
    gl.bindBuffer(gl.ARRAY_BUFFER, fullQ);
    const sap = gl.getAttribLocation(skyP, 'aPos');
    gl.enableVertexAttribArray(sap);
    gl.vertexAttribPointer(sap, 2, gl.FLOAT, false, 0, 0);
    gl.uniform2f(SKY.uRes, fw, fh);
    gl.uniform1f(SKY.uTime, CALM ? 0 : now);
    gl.uniform2f(SKY.uPtr, state.ease[0], state.ease[1]);
    gl.uniform1f(SKY.uWind, index / 6);
    gl.drawArrays(gl.TRIANGLES, 0, 6);

    gl.useProgram(texP);
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
    const ap = gl.getAttribLocation(texP, 'aPos');
    const au = gl.getAttribLocation(texP, 'aUV');
    gl.bindBuffer(gl.ARRAY_BUFFER, quadPos);
    gl.enableVertexAttribArray(ap);
    gl.vertexAttribPointer(ap, 3, gl.FLOAT, false, 0, 0);
    gl.bindBuffer(gl.ARRAY_BUFFER, quadUV);
    gl.enableVertexAttribArray(au);
    gl.vertexAttribPointer(au, 2, gl.FLOAT, false, 0, 0);
    gl.uniformMatrix4fv(TEX.uMVP, false, vp);
    gl.uniform1i(TEX.uMap, 0);
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, tex);
    const wallW = portrait ? 3.46 : 4.6;
    const wallH = wallW * (640 / 1024);
    const model = mul(transM(0, -0.04, 0), scaleM(wallW, wallH, 1));
    gl.uniformMatrix4fv(TEX.uModel, false, model);
    gl.drawArrays(gl.TRIANGLES, 0, 6);

    requestAnimationFrame(frame);
  }

  paint(index);
  announce();
  requestAnimationFrame(frame);

  window.__dusk = {
    get index() { return index; },
    set index(v) { setIndex(v); },
    get hash() { return location.hash; },
    get calm() { return CALM; }
  };
}

if (gl) boot();
