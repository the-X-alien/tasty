// Kiln — hold to bring the heat up.
//
// Built from the skill alone (§2.5 and §2.9). The verb is "hold": a control worked
// directly with the pointer or the space bar. Hold climbs, release cools, and the one
// lit thing in the room — the kiln mouth — answers every step. When the heat reaches
// the top the firing holds until the hand lets go.

document.documentElement.classList.add('js');
// reduced motion reaches the scene, not only the stylesheet: no idle breath or lean
const CALM = !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
const cv = document.getElementById('fire');
const gl = cv.getContext('webgl', { alpha: false, antialias: true, depth: true });
const body = document.body;
if (!gl) body.classList.add('no-gl');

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
uniform float uHeat;
varying vec2 vUV;
float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
void main() {
  vec2 uv = vUV;
  vec2 c = uv - vec2(0.5 + uPtr.x * 0.025, 0.54 + uPtr.y * 0.02);
  c.x *= uRes.x / uRes.y;
  float r = length(c);
  vec3 dark = vec3(0.020, 0.016, 0.013);
  vec3 warm = vec3(0.090, 0.040, 0.015);
  vec3 col = mix(dark, warm, uHeat * (1.0 - smoothstep(0.05, 0.9, r)));
  // spill from the mouth across the back wall
  col += vec3(1.0, 0.45, 0.14) * exp(-r * (3.2 - uHeat * 1.4)) * (0.04 + uHeat * 0.38);
  float vig = 1.0 - smoothstep(0.30, 0.95, length(c) * 1.2);
  col *= mix(0.5, 1.0, vig);
  float g = hash(uv * uRes + fract(uTime * 0.0004) * 43.0) - 0.5;
  col += g * 0.028;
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

function boot() {
  const skyP = program(VS_SKY, FS_SKY);
  const texP = program(VS_TEX, FS_TEX);
  const SKY = locs(skyP, ['uRes', 'uTime', 'uPtr', 'uHeat']);
  const TEX = locs(texP, ['aPos', 'aUV', 'uMVP', 'uModel', 'uMap']);

  const fullQ = buffer([-1, -1, 1, -1, 1, 1, -1, -1, 1, 1, -1, 1]);
  const quadPos = buffer(QUAD.pos), quadUV = buffer(QUAD.uv);

  // the kiln is painted to a 2D canvas: brick wall, arched mouth, shelf and three
  // pieces. The chamber colour and the pieces' glow follow the heat.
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

  let heat = 0.04;        // 0..1, the kiln's state
  let painted = -1;       // last painted bucket
  let pinned = false;     // opened from the address: the heat stays put until touched

  const mix = (a, b, t) => a + (b - a) * t;

  function paint(h) {
    const W = sheet.width, H = sheet.height;
    ctx.clearRect(0, 0, W, H);

    // the wall: large slabs with thin joints
    ctx.fillStyle = 'rgba(20,16,13,0.95)';
    ctx.beginPath();
    ctx.roundRect(36, 20, W - 72, H - 40, 22);
    ctx.fill();
    ctx.strokeStyle = 'rgba(244,239,230,0.10)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    for (let x = 36 + 164; x < W - 60; x += 164) { ctx.moveTo(x, 30); ctx.lineTo(x, H - 30); }
    for (let y = 20 + 150; y < H - 40; y += 150) { ctx.moveTo(46, y); ctx.lineTo(W - 46, y); }
    ctx.stroke();
    ctx.beginPath();
    ctx.roundRect(36, 20, W - 72, H - 40, 22);
    ctx.stroke();

    // the mouth: an arch cut into the middle of the wall
    const cx = W / 2, mw = 360, top = 150, bottom = H - 120;
    const arch = () => {
      ctx.beginPath();
      ctx.moveTo(cx - mw / 2, bottom);
      ctx.lineTo(cx - mw / 2, top + mw / 2);
      ctx.arc(cx, top + mw / 2, mw / 2, Math.PI, 0);
      ctx.lineTo(cx + mw / 2, bottom);
      ctx.closePath();
    };
    // frame
    arch();
    ctx.strokeStyle = `rgba(255,150,70,${0.18 + h * 0.5})`;
    ctx.lineWidth = 14;
    ctx.stroke();
    // the chamber
    arch();
    const coldR = mix(10, 255, Math.pow(h, 1.4));
    const coldG = mix(9, mix(90, 214, h), Math.pow(h, 1.7));
    const coldB = mix(8, mix(20, 120, h), Math.pow(h, 2.2));
    const chamber = ctx.createRadialGradient(cx, bottom - 60, 30, cx, (top + bottom) / 2, mw * 0.95);
    chamber.addColorStop(0, `rgb(${coldR | 0},${coldG | 0},${coldB | 0})`);
    chamber.addColorStop(0.55, `rgb(${(coldR * 0.62) | 0},${(coldG * 0.5) | 0},${(coldB * 0.55) | 0})`);
    chamber.addColorStop(1, 'rgb(8,7,7)');
    ctx.fillStyle = chamber;
    ctx.fill();

    // the shelf and three pieces: a bowl, a jug, a bowl
    const shelfY = bottom - 28;
    ctx.fillStyle = 'rgba(60,50,42,0.95)';
    ctx.fillRect(cx - mw / 2 + 22, shelfY, mw - 44, 10);
    const glow = Math.pow(h, 1.6);
    const piece = (px, pw, ph) => {
      ctx.beginPath();
      ctx.moveTo(px - pw / 2, shelfY);
      ctx.quadraticCurveTo(px - pw * 0.72, shelfY - ph, px - pw * 0.34, shelfY - ph);
      ctx.lineTo(px + pw * 0.34, shelfY - ph);
      ctx.quadraticCurveTo(px + pw * 0.72, shelfY - ph, px + pw / 2, shelfY);
      ctx.closePath();
      const g = ctx.createLinearGradient(px, shelfY - ph, px, shelfY);
      g.addColorStop(0, `rgba(${mix(52, 255, glow) | 0},${mix(46, mix(150, 236, glow), glow) | 0},${mix(40, 90, glow) | 0},0.98)`);
      g.addColorStop(1, `rgba(${mix(30, 190, glow) | 0},${mix(26, 70, glow) | 0},${mix(22, 22, glow) | 0},0.98)`);
      ctx.fillStyle = g;
      ctx.fill();
      ctx.strokeStyle = `rgba(255,220,180,${0.12 + glow * 0.5})`;
      ctx.lineWidth = 1.5;
      ctx.stroke();
    };
    piece(cx - 96, 88, 58);
    piece(cx, 54, 104);
    piece(cx + 96, 88, 58);

    // door line and hinges on the wall left and right, quiet
    ctx.strokeStyle = 'rgba(244,239,230,0.14)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(cx - 300, top + 40); ctx.lineTo(cx - 300, bottom);
    ctx.moveTo(cx + 300, top + 40); ctx.lineTo(cx + 300, bottom);
    ctx.stroke();

    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, sheet);
  }

  const pad = document.getElementById('pad');
  const padWord = document.getElementById('padWord');
  const gauge = document.getElementById('gaugeFill');
  const stateLine = document.getElementById('state');
  let holding = false;
  let fired = false;

  function word(h) {
    if (h >= 0.995) return ['Firing', 'Firing. Let go to open the door.'];
    if (h >= 0.62) return ['Glow', 'Glow. The pieces give their colour.'];
    if (h >= 0.3) return ['Warm', 'Warm. The clay is drying out.'];
    if (h >= 0.1) return ['Waking', 'Waking. A low red in the corner.'];
    return ['Cold', 'Cold. Hold to bring the kiln up.'];
  }

  function announce() {
    // the heat you chose lives in the address: #76 opens at 76 percent
    const hkey = '#' + String(Math.round(heat * 100));
    if (location.hash !== hkey && history.replaceState) history.replaceState(null, '', hkey);
    const [w, line] = word(heat);
    if (pad) {
      pad.setAttribute('aria-valuenow', String(Math.round(heat * 100)));
      pad.setAttribute('aria-valuetext', `${w}, ${Math.round(heat * 100)} percent`);
    }
    if (padWord) padWord.textContent = holding && heat < 0.995 ? 'Hold' : w;
    if (gauge) gauge.style.height = `${Math.max(4, heat * 100)}%`;
    if (stateLine && stateLine.textContent !== line) stateLine.textContent = line;
    if (heat >= 0.995 && !fired) fired = true;
    if (heat < 0.9) fired = false;
  }

  function release() {
    holding = false;
    if (pad) pad.classList.remove('on');
  }
  if (pad) {
    pad.addEventListener('pointerdown', (e) => {
      holding = true; pinned = false; pad.classList.add('on');
      if (pad.setPointerCapture) pad.setPointerCapture(e.pointerId);
      e.preventDefault();
    });
    pad.addEventListener('pointerup', release);
    pad.addEventListener('pointercancel', release);
    pad.addEventListener('lostpointercapture', release);
    pad.addEventListener('keydown', (e) => {
      if (e.key === ' ' || e.key === 'Enter') {
        if (!e.repeat) { holding = true; pinned = false; pad.classList.add('on'); }
        e.preventDefault();
      } else if (e.key === 'ArrowUp' || e.key === 'ArrowRight') {
        pinned = false; heat = clamp(heat + 0.08, 0, 1); e.preventDefault();
      } else if (e.key === 'ArrowDown' || e.key === 'ArrowLeft') {
        pinned = false; heat = clamp(heat - 0.08, 0, 1); e.preventDefault();
      }
    });
    pad.addEventListener('keyup', (e) => { if (e.key === ' ' || e.key === 'Enter') release(); });
    pad.addEventListener('blur', release);
  }

  // read the heat back from the address; a bad hash leaves the opening state
  function hFromHash() {
    const raw = (location.hash || '').replace('#', '');
    if (!/^\d{1,3}$/.test(raw)) return null;
    const v = Number(raw);
    if (v > 100) return null;
    return Math.max(0.04, v / 100);
  }
  function readHash() {
    const v = hFromHash();
    if (v === null) return;
    heat = v;
    pinned = true;      // a shared heat stays put until the visitor touches the pad
  }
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

  let last = performance.now();
  function frame(now) {
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    // hold climbs in about four seconds; let go and it cools in about seven
    if (holding) { pinned = false; heat = clamp(heat + dt * 0.26, 0, 1); }
    else if (!pinned && heat > 0.04) heat = clamp(heat - dt * 0.14, 0.04, 1);
    announce();

    const bucket = Math.round(heat * 100);
    if (bucket !== painted) { paint(heat); painted = bucket; }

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
    gl.uniform1f(SKY.uHeat, heat);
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
    // depth: the kiln wall leans with the pointer and sways a little when idle;
    // reduced motion stops the sway and the lean
    const sway = CALM ? 0 : Math.sin(now * 0.00029) * 0.024;
    const turn = state.ease[0] * 0.12 + sway;
    const lean = -state.ease[1] * 0.10 + (CALM ? 0 : Math.sin(now * 0.00021) * 0.012);
    const model = mul(transM(0, -0.02, 0), mul(rotY(turn), mul(rotX(lean), scaleM(wallW, wallH, 1))));
    gl.uniformMatrix4fv(TEX.uModel, false, model);
    gl.drawArrays(gl.TRIANGLES, 0, 6);

    requestAnimationFrame(frame);
  }

  paint(heat);
  announce();
  requestAnimationFrame(frame);

  window.__kiln = {
    hold(on) { holding = !!on; if (pad) pad.classList.toggle('on', holding); },
    get heat() { return heat; },
    set heat(v) { heat = clamp(v, 0.04, 1); },
    get pinned() { return pinned; },
    get hash() { return location.hash; }
  };
}

if (gl) boot();
