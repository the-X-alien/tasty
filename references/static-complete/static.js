// Static — scrub the dial and find the five voices on the band.
//
// Built from the skill alone (§2.5 and §2.9). The verb is "scrub": a real range input,
// 88 to 108, moves the needle of one drawn tuner. Near a station the wave clears and
// the name appears; between stations there is only hiss. Reduced motion is respected:
// the frame is composed and still, and only the visitor's own scrubbing changes it.

document.documentElement.classList.add('js');

const cv = document.getElementById('dials');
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
varying vec2 vUV;
float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
void main() {
  vec2 uv = vUV;
  vec2 c = uv - vec2(0.5 + uPtr.x * 0.025, 0.52 + uPtr.y * 0.02);
  c.x *= uRes.x / uRes.y;
  float r = length(c);
  vec3 top = vec3(0.018, 0.012, 0.014);
  vec3 low = vec3(0.070, 0.030, 0.036);
  vec3 col = mix(low, top, smoothstep(0.1, 0.9, uv.y));
  col += vec3(0.55, 0.20, 0.24) * exp(-r * 3.0) * 0.10;
  float vig = 1.0 - smoothstep(0.30, 0.95, length(c) * 1.2);
  col *= mix(0.5, 1.0, vig);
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

const STATIONS = [
  { mhz: 89.4, name: 'Low Tide Radio', kind: 'talk' },
  { mhz: 94.2, name: 'Harbour FM', kind: 'music' },
  { mhz: 98.8, name: 'Night Bus', kind: 'ambient' },
  { mhz: 103.5, name: 'Dry Dock', kind: 'news' },
  { mhz: 107.9, name: 'North Light', kind: 'classical' }
];

function boot() {
  const skyP = program(VS_SKY, FS_SKY);
  const texP = program(VS_TEX, FS_TEX);
  const SKY = locs(skyP, ['uRes', 'uTime', 'uPtr']);
  const TEX = locs(texP, ['aPos', 'aUV', 'uMVP', 'uModel', 'uMap']);

  const fullQ = buffer([-1, -1, 1, -1, 1, 1, -1, -1, 1, 1, -1, 1]);
  const quadPos = buffer(QUAD.pos), quadUV = buffer(QUAD.uv);

  // the tuner is painted to a 2D canvas: scale, needle, station name, and a wave that
  // is clean on a station and pure hiss between them.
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

  let freq = 94.2;
  let painted = -1;
  let lastPaint = -1e9;

  function nearest(f) {
    let best = STATIONS[0], d = 99;
    for (const s of STATIONS) { const dd = Math.abs(s.mhz - f); if (dd < d) { d = dd; best = s; } }
    return { s: best, d };
  }
  function signal(f) {
    const { s, d } = nearest(f);
    const clear = clamp(1 - d / 0.9, 0, 1);
    const tune = clamp(1 - d / 0.25, 0, 1);
    return { s, d, clear, tune };
  }

  function paint(f, t = 0) {
    const W = sheet.width, H = sheet.height;
    const sig = signal(f);
    ctx.clearRect(0, 0, W, H);

    // the panel
    ctx.fillStyle = 'rgba(22,16,18,0.94)';
    ctx.beginPath();
    ctx.roundRect(40, 60, W - 80, H - 120, 26);
    ctx.fill();
    ctx.strokeStyle = 'rgba(244,239,238,0.12)';
    ctx.lineWidth = 1.5;
    ctx.stroke();

    // the dial: a row of ticks from 88 to 108, long every 2 MHz
    const x0 = 100, x1 = W - 100, y = 250;
    ctx.strokeStyle = 'rgba(244,239,238,0.28)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(x0, y);
    ctx.lineTo(x1, y);
    ctx.stroke();
    ctx.font = '400 22px "Geist Mono", monospace';
    ctx.textAlign = 'center';
    for (let m = 88; m <= 108; m++) {
      const x = x0 + ((m - 88) / 20) * (x1 - x0);
      const big = m % 2 === 0;
      ctx.strokeStyle = `rgba(244,239,238,${big ? 0.6 : 0.28})`;
      ctx.lineWidth = big ? 2 : 1.5;
      ctx.beginPath();
      ctx.moveTo(x, y - (big ? 22 : 11));
      ctx.lineTo(x, y);
      ctx.stroke();
      if (big) {
        ctx.fillStyle = 'rgba(244,239,238,0.55)';
        ctx.fillText(String(m), x, y + 38);
      }
    }
    // call signs above the dial
    for (const s of STATIONS) {
      const x = x0 + ((s.mhz - 88) / 20) * (x1 - x0);
      const on = sig.s === s && sig.clear > 0.05;
      ctx.fillStyle = on ? 'rgba(255,91,91,0.95)' : 'rgba(244,239,238,0.3)';
      ctx.beginPath();
      ctx.arc(x, y - 46, on ? 7 : 4, 0, Math.PI * 2);
      ctx.fill();
    }

    // needle
    const nx = x0 + ((clamp(f, 88, 108) - 88) / 20) * (x1 - x0);
    ctx.strokeStyle = '#ff5b5b';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(nx, y - 62);
    ctx.lineTo(nx, y + 18);
    ctx.stroke();
    ctx.fillStyle = '#ff5b5b';
    ctx.beginPath();
    ctx.moveTo(nx - 12, y - 78);
    ctx.lineTo(nx + 12, y - 78);
    ctx.lineTo(nx, y - 60);
    ctx.closePath();
    ctx.fill();

    // the frequency, big, and the name under it
    ctx.textAlign = 'left';
    ctx.fillStyle = 'rgba(244,239,238,0.96)';
    ctx.font = '300 96px "Geist", sans-serif';
    ctx.fillText(f.toFixed(1), 96, 160);
    ctx.font = '400 22px "Geist Mono", monospace';
    ctx.fillStyle = 'rgba(244,239,238,0.5)';
    ctx.fillText('MHz', 396, 158);

    const label = sig.d <= 0.25 ? sig.s.name : sig.d <= 0.9 ? `${sig.s.name}…` : 'static';
    ctx.font = '500 30px "Geist", sans-serif';
    ctx.fillStyle = sig.d <= 0.25 ? 'rgba(255,91,91,0.95)' : 'rgba(244,239,238,0.6)';
    ctx.fillText(label, 100, 340);

    // the wave: 64 bars. Clean on a station, noise off it.
    const bars = 64, bw = (x1 - x0) / bars, base = 470;
    for (let i = 0; i < bars; i++) {
      const n1 = Math.abs(Math.sin(i * 12.9898 + f * 78.233 + t * 17.0) * 43758.5453) % 1;
      const n2 = Math.abs(Math.sin(i * 4.1414 + f * 13.7 + t * 9.5) * 9631.17) % 1;
      let tone = 0;
      if (sig.s.kind === 'talk') tone = (i % 9 < 5 ? 0.55 : 0.2) * (0.6 + Math.sin(i * 0.7) * 0.4);
      else if (sig.s.kind === 'music') tone = 0.35 + 0.4 * Math.abs(Math.sin(i * 0.5));
      else if (sig.s.kind === 'ambient') tone = 0.3 + 0.18 * Math.sin(i * 0.22);
      else if (sig.s.kind === 'news') tone = (i % 6 < 3 ? 0.5 : 0.22);
      else tone = 0.3 + 0.45 * Math.abs(Math.sin(i * 0.33) * Math.sin(i * 0.11));
      const hiss = 0.18 + (n1 + n2) * 0.32;
      // the wave is alive: hiss jitters with time, a station breathes at its own pace
      const beat = 0.72 + 0.28 * Math.sin(t * (sig.s.kind === 'ambient' ? 1.7 : sig.s.kind === 'talk' ? 3.4 : 5.6) + i * 0.35);
      const h = ((tone * beat) * sig.tune + hiss * (1 - sig.tune)) * 96 + 4;
      ctx.fillStyle = sig.d <= 0.25 ? 'rgba(255,91,91,0.9)' : `rgba(244,239,238,${0.25 + sig.tune * 0.35})`;
      ctx.fillRect(x0 + i * bw + 2, base - h, bw - 4, h);
    }
    ctx.strokeStyle = 'rgba(244,239,238,0.14)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(x0, base);
    ctx.lineTo(x1, base);
    ctx.stroke();

    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, sheet);
  }

  const range = document.getElementById('tune');
  const say = document.getElementById('say');

  function announce() {
    // the frequency you chose lives in the address: #942 opens at 94.2
    const hkey = '#' + String(Math.round(freq * 10));
    if (location.hash !== hkey && history.replaceState) history.replaceState(null, '', hkey);
    const sig = signal(freq);
    const line = sig.d <= 0.25
      ? `${freq.toFixed(1)} MHz · ${sig.s.name} · ${sig.s.kind}, clear.`
      : sig.d <= 0.9
        ? `${freq.toFixed(1)} MHz · ${sig.s.name} drifting in.`
        : `${freq.toFixed(1)} MHz · static.`;
    if (say) say.textContent = line;
    if (range) {
      range.setAttribute('aria-valuetext', sig.d <= 0.25 ? `${freq.toFixed(1)} megahertz, ${sig.s.name}, ${sig.s.kind}` : `${freq.toFixed(1)} megahertz, ${sig.d <= 0.9 ? sig.s.name + ' fading' : 'static'}`);
    }
  }

  if (range) {
    range.addEventListener('input', () => {
      freq = clamp(Number(range.value) / 10, 88, 108);
    });
  }

  // read the frequency back from the address; a bad hash leaves the opening state
  function fFromHash() {
    const raw = (location.hash || '').replace('#', '');
    if (!/^\d{3,4}$/.test(raw)) return null;
    const v = Number(raw);
    if (v < 880 || v > 1080) return null;
    return v / 10;
  }
  function readHash() {
    const v = fFromHash();
    if (v === null) return;
    freq = v;
    if (range) range.value = String(Math.round(v * 10));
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

  function frame(now) {
    announce();
    const bucket = Math.round(freq * 100);
    const due = !CALM && now - lastPaint > 90;
    if (bucket !== painted || due) { paint(freq, CALM ? 0 : now * 0.001); painted = bucket; lastPaint = now; }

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
    // depth: the tuner panel leans with the pointer and sways a little when idle;
    // reduced motion stops the sway and the lean
    const sway = CALM ? 0 : Math.sin(now * 0.00029) * 0.026;
    const turn = state.ease[0] * 0.13 + sway;
    const lean = -state.ease[1] * 0.11 + (CALM ? 0 : Math.sin(now * 0.00021) * 0.012);
    const model = mul(transM(0, -0.04, 0), mul(rotY(turn), mul(rotX(lean), scaleM(wallW, wallH, 1))));
    gl.uniformMatrix4fv(TEX.uModel, false, model);
    gl.drawArrays(gl.TRIANGLES, 0, 6);

    requestAnimationFrame(frame);
  }

  paint(freq, 0);
  announce();
  requestAnimationFrame(frame);

  window.__static = {
    get freq() { return freq; },
    set freq(v) { freq = clamp(v, 88, 108); },
    get calm() { return CALM; },
    get hash() { return location.hash; }
  };
}

if (gl) boot();
