// Measure — a specimen wall you type into.
//
// Built from the skill alone (§2.9): a fixed stage, type drawn in the room, the
// same words in the DOM, and a control the visitor works directly. The verb here
// is "type": a real text field re-sets the wall on every keystroke.

document.documentElement.classList.add('js');
// reduced motion reaches the scene, not only the stylesheet: no idle breath or lean
const CALM = !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
const cv = document.getElementById('wall');
const gl = cv.getContext('webgl', { alpha: false, antialias: true, depth: true });
const body = document.body;
// boot runs at the end of the file, after the shader strings exist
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
varying vec2 vUV;
float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
void main() {
  vec2 uv = vUV;
  vec2 c = uv - vec2(0.5 + uPtr.x * 0.03, 0.56 + uPtr.y * 0.02);
  c.x *= uRes.x / uRes.y;
  float r = length(c);
  vec3 top = vec3(0.016, 0.013, 0.011);
  vec3 low = vec3(0.052, 0.030, 0.018);
  vec3 col = mix(low, top, smoothstep(0.1, 0.9, uv.y));
  // a warm lamp behind the wall
  col += vec3(0.34, 0.16, 0.07) * exp(-r * 2.5) * 0.34;
  float vig = 1.0 - smoothstep(0.30, 0.92, length(c) * 1.2);
  col *= mix(0.5, 1.0, vig);
  float g = hash(uv * uRes + fract(uTime * 0.0005) * 53.0) - 0.5;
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
uniform float uAlpha;
varying vec2 vUV;
void main() {
  vec4 t = texture2D(uMap, vUV);
  if (t.a < 0.01) discard;
  gl_FragColor = vec4(t.rgb, t.a * uAlpha);
}`;

const VS_GLOW = `
attribute vec2 aClip;
attribute vec2 aUV;
varying vec2 vUV;
void main() { vUV = aUV; gl_Position = vec4(aClip, 0.0, 1.0); }`;

const FS_GLOW = `
precision highp float;
uniform float uAlpha;
varying vec2 vUV;
void main() {
  vec2 p = vUV * 2.0 - 1.0;
  float r = dot(p, p);
  if (r > 1.0) discard;
  gl_FragColor = vec4(1.0, 0.62, 0.36, pow(1.0 - r, 2.3) * uAlpha);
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

const ROWS = [
  { w: 300, tag: 'Light', alpha: 0.92 },
  { w: 560, tag: 'Medium', alpha: 0.96 },
  { w: 850, tag: 'Black', alpha: 1.0 }
];

function boot() {
  const skyP = program(VS_SKY, FS_SKY);
  const texP = program(VS_TEX, FS_TEX);
  const glowP = program(VS_GLOW, FS_GLOW);
  const SKY = locs(skyP, ['uRes', 'uTime', 'uPtr']);
  const TEX = locs(texP, ['aPos', 'aUV', 'uMVP', 'uModel', 'uMap', 'uAlpha']);
  const GLOW = locs(glowP, ['uClip', 'uAlpha', 'uClip']);

  const fullQ = buffer([-1, -1, 1, -1, 1, 1, -1, -1, 1, 1, -1, 1]);
  const quadPos = buffer(QUAD.pos), quadUV = buffer(QUAD.uv);
  const glowBuf = gl.createBuffer();

  // the specimen is a 2D canvas we repaint and upload; one texture, one plane
  const sheet = document.createElement('canvas');
  sheet.width = 1400; sheet.height = 820;
  const ctx = sheet.getContext('2d');
  const tex = gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D, tex);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);

  const input = document.getElementById('word');
  const measure = document.getElementById('measureLine');
  // read the word back from the address; a bad hash leaves the opening word
  function wordFromHash() {
    const raw = (location.hash || '').replace('#', '');
    if (!raw) return null;
    try {
      const t = decodeURIComponent(raw).trim().slice(0, 24);
      return t || null;
    } catch (e) {
      return null;
    }
  }
  const opened = wordFromHash();
  let word = opened || (input && input.value) || 'Harbour';
  if (input && opened) input.value = opened;

  function paint() {
    const W = sheet.width, H = sheet.height;
    ctx.clearRect(0, 0, W, H);
    const text = (word || ' ').trim() || ' ';
    const rowH = H / ROWS.length;
    ROWS.forEach((row, i) => {
      const top = i * rowH;
      // fit the word to the sheet width, keeping all three rows at one size
      let size = 232;
      ctx.font = `${row.w} 100px "Geist", sans-serif`;
      const probe = ctx.measureText(text).width / 100;
      const room = W - 320;
      size = Math.min(232, Math.floor(room / Math.max(0.2, probe)));
      ctx.font = `${row.w} ${size}px "Geist", sans-serif`;
      ctx.fillStyle = `rgba(246,239,228,${row.alpha})`;
      ctx.textBaseline = 'middle';
      ctx.textAlign = 'left';
      ctx.fillText(text, 250, top + rowH * 0.52);
      // weight tag on the left, hairline across the row
      ctx.fillStyle = 'rgba(213,199,178,0.95)';
      ctx.font = '500 34px "Geist Mono", monospace';
      ctx.fillText(row.tag, 66, top + rowH * 0.52);
      ctx.strokeStyle = 'rgba(246,239,228,0.14)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(30, top + rowH - 1);
      ctx.lineTo(W - 30, top + rowH - 1);
      ctx.stroke();
    });
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, sheet);

    // the measured line stays in the DOM, next to the field
    ctx.font = '400 100px "Geist", sans-serif';
    const at100 = Math.round(ctx.measureText(text).width);
    const n = [...text].length;
    measure.textContent = `${n} ${n === 1 ? 'letter' : 'letters'} · ${at100} px wide at 100 px · three weights`;
    // the word you typed lives in the address: #Harbour opens on Harbour
    const clean = text.trim();
    const key = clean ? '#' + encodeURIComponent(clean) : '';
    if (key && location.hash !== key && history.replaceState) history.replaceState(null, '', key);
  }

  function resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    cv.width = Math.round(Math.max(320, cv.clientWidth) * dpr);
    cv.height = Math.round(Math.max(320, cv.clientHeight) * dpr);
  }
  resize();
  addEventListener('resize', resize);

  if (input) {
    input.addEventListener('input', () => { word = input.value; paint(); });
    input.addEventListener('keydown', (e) => { if (e.key === 'Enter') e.preventDefault(); });
  }

  addEventListener('hashchange', () => {
    const w = wordFromHash();
    if (w) { word = w; if (input) input.value = w; }
    paint();   // a bad hash is written back as the word on screen
  });

  const state = { ptr: [0, 0], ease: [0, 0], t0: performance.now() };
  if (!CALM) addEventListener('pointermove', (e) => {
    state.ptr[0] = (e.clientX / innerWidth) * 2 - 1;
    state.ptr[1] = 1 - (e.clientY / innerHeight) * 2;
  });

  const glows = [];

  function frame(now) {
    const time = CALM ? 0 : now - state.t0;
    state.ease[0] += (state.ptr[0] - state.ease[0]) * 0.05;
    state.ease[1] += (state.ptr[1] - state.ease[1]) * 0.05;
    const fw = cv.width, fh = cv.height;
    const aspect = fw / fh;
    const portrait = aspect < 0.85;
    // the wall is wider than a phone: pull back and widen a little in portrait
    const fov = (portrait ? 46 : 32) + Math.sin(time * 0.00018) * 0.25;
    const eye = [state.ease[0] * 0.34, 0.30 + state.ease[1] * 0.16, portrait ? 8.6 : 6.4];
    const look = [state.ease[0] * 0.12, 0.22 + state.ease[1] * 0.05, 0];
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
    gl.uniform1f(SKY.uTime, time);
    gl.uniform2f(SKY.uPtr, state.ease[0], state.ease[1]);
    gl.drawArrays(gl.TRIANGLES, 0, 6);

    // the specimen wall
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
    gl.uniform1f(TEX.uAlpha, 0.97);
    gl.uniform1i(TEX.uMap, 0);
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, tex);
    const wallW = portrait ? 3.4 : 5.6;
    const wallH = wallW * (820 / 1400);
    // depth: the wall leans with the pointer and sways a little when idle;
    // reduced motion stops the sway and the lean
    const sway = CALM ? 0 : Math.sin(now * 0.00029) * 0.024;
    const turn = state.ease[0] * 0.12 + sway;
    const lean = -state.ease[1] * 0.10 + (CALM ? 0 : Math.sin(now * 0.00021) * 0.012);
    gl.uniformMatrix4fv(TEX.uModel, false, mul(transM(0, 0.05, 0), mul(rotY(turn), mul(rotX(lean), scaleM(wallW, wallH, 1)))));
    gl.drawArrays(gl.TRIANGLES, 0, 6);

    // a thin rule of light: the wall's edge, and dust in the lamp
    glows.length = 0;
    for (let i = 0; i < 90; i++) {
      const seed = i * 9.31;
      const x = Math.sin(seed) * 3.4;
      const y = Math.cos(seed * 1.3) * 1.9;
      const z = 0.7 + Math.sin(seed * 0.6) * 0.5;
      const px = vp[0] * x + vp[4] * y + vp[8] * z + vp[12];
      const py = vp[1] * x + vp[5] * y + vp[9] * z + vp[13];
      const pw = vp[3] * x + vp[7] * y + vp[11] * z + vp[15];
      if (pw <= 0.01) continue;
      const sx = ((px / pw) * 0.5 + 0.5) * fw, sy = (0.5 - (py / pw) * 0.5) * fh;
      const size = clamp(14 / (pw + 1.2), 0.5, 3.6) * (fw / 900);
      glows.push([sx, sy, size, 0.26 * clamp(1 - pw / 9, 0, 1)]);
    }
    if (glows.length) {
      gl.useProgram(glowP);
      gl.blendFunc(gl.SRC_ALPHA, gl.ONE);
      const gb = [];
      for (const [x, y, size, alpha] of glows) {
        const sx = (size / fw) * 2, sy = (size / fh) * 2;
        const cx = (x / fw) * 2 - 1, cy = 1 - (y / fh) * 2;
        gb.push(cx - sx, cy - sy, 0, 1, cx + sx, cy - sy, 1, 1, cx + sx, cy + sy, 1, 0,
          cx - sx, cy - sy, 0, 1, cx + sx, cy + sy, 1, 0, cx - sx, cy + sy, 0, 0);
      }
      gl.bindBuffer(gl.ARRAY_BUFFER, glowBuf);
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(gb), gl.DYNAMIC_DRAW);
      const ac = gl.getAttribLocation(glowP, 'aClip');
      const au2 = gl.getAttribLocation(glowP, 'aUV');
      gl.enableVertexAttribArray(ac);
      gl.vertexAttribPointer(ac, 2, gl.FLOAT, false, 16, 0);
      gl.enableVertexAttribArray(au2);
      gl.vertexAttribPointer(au2, 2, gl.FLOAT, false, 16, 8);
      gl.uniform1f(GLOW.uAlpha, 1);
      gl.drawArrays(gl.TRIANGLES, 0, gb.length / 4);
      gl.disableVertexAttribArray(ac);
      gl.disableVertexAttribArray(au2);
    }

    requestAnimationFrame(frame);
  }

  // fonts first: the specimen must be drawn in the face it is selling
  const start = () => requestAnimationFrame(frame);
  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(() => { paint(); start(); });
    setTimeout(() => { if (!sheet._painted) { paint(); start(); sheet._painted = true; } }, 2200);
  } else {
    paint();
    start();
  }
  sheet._painted = true;

  window.__measure = { repaint: paint, get word() { return word; }, get hash() { return location.hash; } };
}

if (gl) boot();
