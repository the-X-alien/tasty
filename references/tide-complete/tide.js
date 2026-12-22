// Tide — drag the night across the harbour.
//
// Built from the skill alone (§2.5 and §2.9). The verb is "drag": one track, held and
// pulled from side to side, moves the night from 20:00 to 06:00. The harbour answers
// straight away, and the words under the track say where the night is.

document.documentElement.classList.add('js');
// reduced motion reaches the scene, not only the stylesheet: no idle breath or lean
const CALM = !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);

const cv = document.getElementById('harbour');
const gl = cv.getContext('webgl', { alpha: false, antialias: true, depth: true });
const body = document.body;
if (!gl) body.classList.add('no-gl');

const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
const mix = (a, b, t) => a + (b - a) * t;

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
function rotX(a) { const c = Math.cos(a), s = Math.sin(a), m = new Float32Array(16); m[0] = 1; m[5] = c; m[6] = s; m[9] = -s; m[10] = c; m[15] = 1; return m; }
function rotY(a) { const c = Math.cos(a), s = Math.sin(a), m = new Float32Array(16); m[0] = c; m[2] = -s; m[5] = 1; m[8] = s; m[10] = c; m[15] = 1; return m; }

const VS_SKY = `
attribute vec2 aPos;
varying vec2 vUV;
void main() { vUV = aPos * 0.5 + 0.5; gl_Position = vec4(aPos, 0.0, 1.0); }`;

const FS_SKY = `
precision highp float;
uniform vec2 uRes;
uniform float uTime;
uniform vec2 uPtr;
uniform float uNight;
varying vec2 vUV;
float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
void main() {
  vec2 uv = vUV;
  vec2 c = uv - vec2(0.5 + uPtr.x * 0.025, 0.52 + uPtr.y * 0.02);
  c.x *= uRes.x / uRes.y;
  float r = length(c);
  vec3 dusk = vec3(0.075, 0.045, 0.055);
  vec3 night = vec3(0.012, 0.020, 0.032);
  vec3 dawn = vec3(0.085, 0.070, 0.060);
  vec3 col = mix(dusk, night, smoothstep(0.0, 0.35, uNight));
  col = mix(col, dawn, smoothstep(0.72, 1.0, uNight));
  float vig = 1.0 - smoothstep(0.30, 0.95, length(c) * 1.2);
  col *= mix(0.55, 1.0, vig);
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

const VS_MIST = `
attribute vec3 aPos;
attribute vec2 aUV;
uniform mat4 uMVP;
uniform mat4 uModel;
varying vec2 vUV;
void main() { vUV = aUV; gl_Position = uMVP * uModel * vec4(aPos, 1.0); }`;

const FS_MIST = `
precision highp float;
uniform vec3 uCol;
uniform float uAlpha;
varying vec2 vUV;
void main() {
  float y = 1.0 - vUV.y;
  float a = smoothstep(0.08, 0.34, y) * (1.0 - smoothstep(0.42, 0.78, y));
  float x = smoothstep(0.0, 0.12, vUV.x) * (1.0 - smoothstep(0.88, 1.0, vUV.x));
  gl_FragColor = vec4(uCol, a * x * uAlpha);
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

function boot() {
  const skyP = program(VS_SKY, FS_SKY);
  const texP = program(VS_TEX, FS_TEX);
  const mistP = program(VS_MIST, FS_MIST);
  const SKY = locs(skyP, ['uRes', 'uTime', 'uPtr', 'uNight']);
  const TEX = locs(texP, ['aPos', 'aUV', 'uMVP', 'uModel', 'uMap']);
  const MIST = locs(mistP, ['aPos', 'aUV', 'uMVP', 'uModel', 'uCol', 'uAlpha']);

  const fullQ = buffer([-1, -1, 1, -1, 1, 1, -1, -1, 1, 1, -1, 1]);
  const quadPos = buffer(QUAD.pos), quadUV = buffer(QUAD.uv);

  // the harbour is painted to a 2D canvas: sky, moon, far shore, water and one ferry.
  // The sky colour, the moon's place and the moon's reflection follow the night.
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

  let night = 0;
  let painted = -1;

  function lerp3(a, b, t) { return [mix(a[0], b[0], t), mix(a[1], b[1], t), mix(a[2], b[2], t)]; }
  function rgb(c, a = 1) { return `rgba(${c[0] | 0},${c[1] | 0},${c[2] | 0},${a})`; }

  function paint(v) {
    const W = sheet.width, H = sheet.height;
    const seaY = H * 0.62;
    ctx.clearRect(0, 0, W, H);

    const duskTop = [34, 22, 34], nightTop = [7, 12, 22], dawnTop = [48, 44, 52];
    const duskLow = [196, 108, 70], nightLow = [14, 30, 48], dawnLow = [224, 150, 96];
    const toNight = clamp(v / 0.35, 0, 1);
    const toDawn = clamp((v - 0.72) / 0.28, 0, 1);
    let top = lerp3(duskTop, nightTop, toNight); top = lerp3(top, dawnTop, toDawn);
    let low = lerp3(duskLow, nightLow, toNight); low = lerp3(low, dawnLow, toDawn);

    const sky = ctx.createLinearGradient(0, 0, 0, seaY);
    sky.addColorStop(0, rgb(top));
    sky.addColorStop(1, rgb(low));
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, W, seaY);

    // stars come out with the dark and fade at dawn
    const star = Math.sin(Math.PI * clamp(v, 0, 1));
    for (let i = 0; i < 70; i++) {
      const sx = (Math.sin(i * 91.7) * 0.5 + 0.5) * W;
      const sy = (Math.cos(i * 37.3) * 0.5 + 0.5) * seaY * 0.72;
      const tw = 0.4 + 0.6 * Math.abs(Math.sin(i * 3.1 + v * 40));
      ctx.fillStyle = `rgba(238,242,240,${0.6 * star * tw})`;
      ctx.fillRect(sx, sy, 2, 2);
    }

    // the moon travels right to left as the night moves on
    const mx = mix(W * 0.8, W * 0.2, v);
    const my = seaY - Math.sin(Math.PI * (0.18 + v * 0.64)) * seaY * 0.62;
    const halo = ctx.createRadialGradient(mx, my, 4, mx, my, 120);
    halo.addColorStop(0, `rgba(238,242,240,${0.22 + 0.1 * star})`);
    halo.addColorStop(1, 'rgba(238,242,240,0)');
    ctx.fillStyle = halo;
    ctx.fillRect(mx - 130, my - 130, 260, 260);
    ctx.beginPath();
    ctx.arc(mx, my, 26, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(238,242,240,0.95)';
    ctx.fill();

    // far shore: low hills in one dark shape
    ctx.beginPath();
    ctx.moveTo(0, seaY);
    for (let x = 0; x <= W; x += 32) {
      const y = seaY - 14 - Math.sin(x * 0.006) * 10 - Math.sin(x * 0.017 + 1.3) * 7;
      ctx.lineTo(x, y);
    }
    ctx.lineTo(W, seaY);
    ctx.closePath();
    ctx.fillStyle = rgb([top[0] * 0.55, top[1] * 0.55, top[2] * 0.6]);
    ctx.fill();

    // the water: darker, with the moon's road across it
    const sea = ctx.createLinearGradient(0, seaY, 0, H);
    sea.addColorStop(0, rgb([low[0] * 0.55, low[1] * 0.55, low[2] * 0.62]));
    sea.addColorStop(1, rgb([top[0] * 0.5, top[1] * 0.55, top[2] * 0.65]));
    ctx.fillStyle = sea;
    ctx.fillRect(0, seaY, W, H - seaY);
    ctx.strokeStyle = 'rgba(238,242,240,0.10)';
    ctx.lineWidth = 1.5;
    for (let i = 0; i < 7; i++) {
      const y = seaY + 12 + i * 20;
      const w = 30 + i * 16;
      ctx.beginPath();
      ctx.moveTo(mx - w, y);
      ctx.lineTo(mx + w, y);
      ctx.stroke();
    }
    ctx.fillStyle = 'rgba(238,242,240,0.24)';
    for (let i = 0; i < 5; i++) ctx.fillRect(mx - 3 - i * 1.2, seaY + 8 + i * 23, 6 + i * 2.4, 3);

    // the ferry: a small lit boat on the water, moving with the night
    const bx = mix(W * 0.2, W * 0.8, v);
    const by = seaY + 46;
    ctx.fillStyle = 'rgba(10,12,16,0.95)';
    ctx.beginPath();
    ctx.moveTo(bx - 44, by);
    ctx.lineTo(bx + 44, by);
    ctx.lineTo(bx + 32, by + 14);
    ctx.lineTo(bx - 32, by + 14);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = 'rgba(10,12,16,0.95)';
    ctx.fillRect(bx - 22, by - 16, 44, 16);
    ctx.fillRect(bx - 8, by - 28, 16, 12);
    ctx.fillStyle = 'rgba(255,214,140,0.92)';
    for (let i = 0; i < 3; i++) ctx.fillRect(bx - 17 + i * 13, by - 11, 7, 6);
    ctx.fillStyle = 'rgba(255,214,140,0.9)';
    ctx.fillRect(bx - 3, by - 25, 6, 5);

    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, sheet);
  }

  const track = document.getElementById('track');
  const knob = document.getElementById('knob');
  const say = document.getElementById('say');
  let dragging = false;

  function clock(v) {
    // 20:00 at the left end, 06:00 at the right end
    const mins = Math.round((20 * 60 + v * 600) % 1440);
    const h = Math.floor(mins / 60), m = mins % 60;
    return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
  }
  function word(v) {
    if (v < 0.14) return ['Dusk', 'Dusk. Drag the night to the right.'];
    if (v < 0.4) return ['Night falls', 'Night falls. The water goes dark.'];
    if (v < 0.62) return ['Midnight', 'Midnight. The ferry crosses in the dark.'];
    if (v < 0.86) return ['Turning', 'Turning. The east is getting lighter.'];
    return ['Dawn', 'Dawn. The first crossing comes back.'];
  }

  function announce() {
    const t = clock(night);
    // the time you chose lives in the address: #0338 opens at 03:38
    const key = '#' + t.replace(':', '');
    if (location.hash !== key && history.replaceState) history.replaceState(null, '', key);
    const [w, line] = word(night);
    if (track) {
      track.setAttribute('aria-valuenow', String(Math.round(night * 100)));
      track.setAttribute('aria-valuetext', `${t}, ${w}`);
    }
    if (knob) knob.style.left = `calc(${(night * 100).toFixed(1)}% * 0.92 + 4%)`;
    if (say) say.textContent = `${t} · ${line}`;
  }

  function fromX(clientX) {
    const r = track.getBoundingClientRect();
    const pad = 19;
    night = clamp((clientX - r.left - pad) / (r.width - pad * 2), 0, 1);
  }
  if (track) {
    track.addEventListener('pointerdown', (e) => {
      dragging = true; track.classList.add('down');
      if (track.setPointerCapture) track.setPointerCapture(e.pointerId);
      fromX(e.clientX);
      e.preventDefault();
    });
    track.addEventListener('pointermove', (e) => { if (dragging) fromX(e.clientX); });
    const up = () => { dragging = false; track.classList.remove('down'); };
    track.addEventListener('pointerup', up);
    track.addEventListener('pointercancel', up);
    track.addEventListener('lostpointercapture', up);
    track.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') { night = clamp(night - 0.04, 0, 1); e.preventDefault(); }
      else if (e.key === 'ArrowRight' || e.key === 'ArrowUp') { night = clamp(night + 0.04, 0, 1); e.preventDefault(); }
      else if (e.key === 'Home') { night = 0; e.preventDefault(); }
      else if (e.key === 'End') { night = 1; e.preventDefault(); }
    });
  }

  // read the time back from the address; a hash outside the night window leaves the opening state
  function vFromHash() {
    const raw = (location.hash || '').replace('#', '').replace(':', '');
    if (!/^\d{1,4}$/.test(raw)) return null;
    const s = raw.padStart(4, '0');
    const h = Number(s.slice(0, 2)), m = Number(s.slice(2));
    if (h > 23 || m > 59) return null;
    const dm = (h * 60 + m - 1200 + 1440) % 1440;
    if (dm > 600) return null;
    return dm / 600;
  }
  function readHash() { const v = vFromHash(); if (v !== null) night = v; }
  readHash();
  addEventListener('hashchange', readHash);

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
    const bucket = Math.round(night * 200);
    if (bucket !== painted) { paint(night); painted = bucket; }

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
    gl.uniform1f(SKY.uNight, night);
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
    // depth: the harbour plate leans with the pointer and sways a little when idle;
    // reduced motion stops the sway and the lean
    const sway = CALM ? 0 : Math.sin(now * 0.00029) * 0.028;
    const turn = state.ease[0] * 0.14 + sway;
    const lean = -state.ease[1] * 0.12 + (CALM ? 0 : Math.sin(now * 0.00021) * 0.012);
    const model = mul(transM(0, -0.04, 0), mul(rotY(turn), mul(rotX(lean), scaleM(wallW, wallH, 1))));
    gl.uniformMatrix4fv(TEX.uModel, false, model);
    gl.drawArrays(gl.TRIANGLES, 0, 6);

    // mist off the water, on its own plane in front: it turns less, so the lean reads as depth
    gl.useProgram(mistP);
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.SRC_ALPHA, gl.ONE);
    const mp = gl.getAttribLocation(mistP, 'aPos');
    const mu = gl.getAttribLocation(mistP, 'aUV');
    gl.bindBuffer(gl.ARRAY_BUFFER, quadPos);
    gl.enableVertexAttribArray(mp);
    gl.vertexAttribPointer(mp, 3, gl.FLOAT, false, 0, 0);
    gl.bindBuffer(gl.ARRAY_BUFFER, quadUV);
    gl.enableVertexAttribArray(mu);
    gl.vertexAttribPointer(mu, 2, gl.FLOAT, false, 0, 0);
    const toN = clamp(night / 0.35, 0, 1), toD = clamp((night - 0.72) / 0.28, 0, 1);
    const lowCol = lerp3(lerp3([0.77, 0.42, 0.27], [0.05, 0.12, 0.19], toN), [0.88, 0.59, 0.38], toD);
    const mistModel = mul(transM(0, -0.04 - wallH * 0.20, 0.42), mul(rotY(turn * 0.55), mul(rotX(lean * 0.6), scaleM(wallW * 1.02, wallH * 0.46, 1))));
    gl.uniformMatrix4fv(MIST.uMVP, false, vp);
    gl.uniformMatrix4fv(MIST.uModel, false, mistModel);
    gl.uniform3fv(MIST.uCol, lowCol);
    gl.uniform1f(MIST.uAlpha, 0.22 + 0.16 * Math.sin(Math.PI * clamp(night, 0, 1)));
    gl.drawArrays(gl.TRIANGLES, 0, 6);

    requestAnimationFrame(frame);
  }

  paint(0);
  announce();
  requestAnimationFrame(frame);

  window.__tide = {
    get night() { return night; },
    set night(v) { night = clamp(v, 0, 1); },
    get hash() { return location.hash; }
  };
}

if (gl) boot();
