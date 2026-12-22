// Reel — four frames on one strip, stepped with a number.
//
// Built from the skill alone (§2.5 and §2.9): a fixed stage, type drawn in the room,
// the same words in the DOM, and a control worked directly. The verb here is "step":
// a real number input moves the strip one frame at a time and the strip answers.

document.documentElement.classList.add('js');
// reduced motion reaches the scene, not only the stylesheet: no idle breath or lean
const CALM = !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
const cv = document.getElementById('strip');
const gl = cv.getContext('webgl', { alpha: false, antialias: true, depth: true });
const body = document.body;
// boot runs at the end of the file, after the shader strings exist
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
function rotZ(a) { const c = Math.cos(a), s = Math.sin(a), m = new Float32Array(16); m[0] = c; m[1] = s; m[4] = -s; m[5] = c; m[10] = 1; m[15] = 1; return m; }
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
uniform float uGlow;
varying vec2 vUV;
float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
void main() {
  vec2 uv = vUV;
  vec2 c = uv - vec2(0.5 + uPtr.x * 0.03, 0.58 + uPtr.y * 0.02);
  c.x *= uRes.x / uRes.y;
  float r = length(c);
  vec3 top = vec3(0.012, 0.010, 0.018);
  vec3 low = vec3(0.040, 0.022, 0.058);
  vec3 col = mix(low, top, smoothstep(0.1, 0.9, uv.y));
  // projector spill behind the strip, a little brighter with every step
  col += vec3(0.30, 0.20, 0.52) * exp(-r * 2.3) * (0.20 + uGlow * 0.16);
  float vig = 1.0 - smoothstep(0.30, 0.92, length(c) * 1.2);
  col *= mix(0.5, 1.0, vig);
  float g = hash(uv * uRes + fract(uTime * 0.0005) * 59.0) - 0.5;
  col += g * 0.03;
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
varying vec2 vUV;
void main() {
  vec2 p = vUV * 2.0 - 1.0;
  float r = dot(p, p);
  if (r > 1.0) discard;
  gl_FragColor = vec4(0.70, 0.55, 1.0, pow(1.0 - r, 2.4) * 0.5);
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

const FRAMES = [
  { n: 1, title: 'Salt and Paper', year: 2026, line: 'one roll, one week, a darkroom', hue: 28 },
  { n: 2, title: 'Low Water', year: 2025, line: 'an organ and a stairwell, one take', hue: 222 },
  { n: 3, title: 'North Drift', year: 2025, line: 'a winter crossing, cut to a pulse', hue: 196 },
  { n: 4, title: 'Dry Dock', year: 2024, line: 'four reels, one projector', hue: 268 }
];

function boot() {
  const skyP = program(VS_SKY, FS_SKY);
  const texP = program(VS_TEX, FS_TEX);
  const glowP = program(VS_GLOW, FS_GLOW);
  const SKY = locs(skyP, ['uRes', 'uTime', 'uPtr', 'uGlow']);
  const TEX = locs(texP, ['aPos', 'aUV', 'uMVP', 'uModel', 'uMap', 'uAlpha']);
  const GLOW = locs(glowP, ['uAlpha']);

  const fullQ = buffer([-1, -1, 1, -1, 1, 1, -1, -1, 1, 1, -1, 1]);
  const quadPos = buffer(QUAD.pos), quadUV = buffer(QUAD.uv);
  const glowBuf = gl.createBuffer();

  // the strip is painted to a 2D canvas and uploaded: a dark band with sprocket
  // holes, four frames, and the one you chose lit.
  const sheet = document.createElement('canvas');
  sheet.width = 1400;
  sheet.height = 820;
  const ctx = sheet.getContext('2d');
  const tex = gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D, tex);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);

  const input = document.getElementById('frame');
  const caption = document.getElementById('captionLine');
  let index = 0;          // zero-based frame
  let shown = 0;          // eased position, in frames

  // fit a line of type to the space it has, so a long title reads on a small frame
  function fitText(x, text, maxW, px, weight, family) {
    let s = px;
    x.font = `${weight} ${s}px ${family}`;
    while (s > 14 && x.measureText(text).width > maxW) {
      s -= 2;
      x.font = `${weight} ${s}px ${family}`;
    }
  }

  function drawFrame(x, f, X, Y, W, H, lit) {
    // a drawn still: ground, lamp, horizon, rings — one hue per reel
    const g = x.createLinearGradient(X, Y, X + W, Y + H);
    g.addColorStop(0, `hsl(${f.hue} 30% ${lit ? 10 : 7}%)`);
    g.addColorStop(0.6, `hsl(${f.hue} 44% ${lit ? 30 : 14}%)`);
    g.addColorStop(1, `hsl(${f.hue} 26% ${lit ? 7 : 5}%)`);
    x.fillStyle = g;
    x.fillRect(X, Y, W, H);
    const lamp = x.createRadialGradient(X + W * 0.36, Y + H * 0.34, 6, X + W * 0.36, Y + H * 0.34, W * 0.7);
    lamp.addColorStop(0, `hsla(${f.hue} 85% 70% / ${lit ? 0.75 : 0.25})`);
    lamp.addColorStop(1, `hsla(${f.hue} 80% 50% / 0)`);
    x.fillStyle = lamp;
    x.fillRect(X, Y, W, H);
    x.strokeStyle = `rgba(243,240,234,${lit ? 0.34 : 0.12})`;
    x.lineWidth = 2;
    x.beginPath();
    x.moveTo(X + 18, Y + H * 0.68);
    x.lineTo(X + W - 18, Y + H * 0.6);
    x.stroke();
    x.strokeStyle = `rgba(243,240,234,${lit ? 0.22 : 0.1})`;
    x.lineWidth = 1.5;
    for (let i = 1; i <= 3; i++) {
      x.beginPath();
      x.arc(X + W * 0.36, Y + H * 0.34, i * W * 0.07, 0, Math.PI * 2);
      x.stroke();
    }
    x.fillStyle = `rgba(243,240,234,${lit ? 1 : 0.42})`;
    fitText(x, f.title, W - 52, 48, 540, '"Geist", sans-serif');
    x.fillText(f.title, X + 26, Y + H - 56);
    x.fillStyle = `rgba(243,240,234,${lit ? 0.7 : 0.3})`;
    fitText(x, `${f.year} — ${f.line}`, W - 52, 22, 400, '"Geist Mono", monospace');
    x.fillText(`${f.year} — ${f.line}`, X + 26, Y + H - 22);
    x.strokeStyle = `rgba(243,240,234,${lit ? 0.5 : 0.14})`;
    x.lineWidth = lit ? 2.5 : 1;
    x.strokeRect(X + 1, Y + 1, W - 2, H - 2);
  }

  function paint() {
    const W = sheet.width, H = sheet.height;
    ctx.clearRect(0, 0, W, H);
    // the strip: rounded dark band, with a sprocket row top and bottom
    const bandX = 20, bandY = 10, bandW = W - 40, bandH = H - 20;
    ctx.fillStyle = 'rgba(14,12,20,0.92)';
    ctx.beginPath();
    ctx.roundRect(bandX, bandY, bandW, bandH, 26);
    ctx.fill();
    ctx.strokeStyle = 'rgba(243,240,234,0.16)';
    ctx.lineWidth = 1.5;
    ctx.stroke();
    const holes = 18;
    const holeW = bandW / (holes * 1.9);
    for (let i = 0; i < holes; i++) {
      const hx = bandX + (bandW / holes) * (i + 0.45);
      for (const hy of [bandY + 26, bandY + bandH - 46]) {
        ctx.fillStyle = 'rgba(243,240,234,0.15)';
        ctx.beginPath();
        ctx.roundRect(hx, hy, holeW, 20, 5);
        ctx.fill();
      }
    }
    // four frames across; three small, the chosen one larger and in front
    const fY = 96, fH = 560;
    const gap = 18;
    const smallW = 292;
    const slotW = (bandW - 80 - gap * 3) / 4;
    for (let i = 0; i < 4; i++) {
      const lit = i === index;
      const w = lit ? smallW + 46 : smallW;
      const h = lit ? fH + 18 : fH;
      const cx = bandX + 40 + slotW * i + slotW / 2;
      const X = cx - w / 2;
      const Y = fY + (fH - h) / 2;
      drawFrame(ctx, FRAMES[i], X, Y, w, h, lit);
      // the frame number sits over the corner of each still
      ctx.fillStyle = lit ? '#b48cff' : 'rgba(243,240,234,0.35)';
      ctx.font = '500 22px "Geist Mono", monospace';
      ctx.textAlign = 'center';
      ctx.fillText(String(FRAMES[i].n), cx, fY + fH + 44);
      ctx.textAlign = 'left';
    }
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, sheet);

    const f = FRAMES[index];
    caption.textContent = `Frame ${f.n} of 4 · ${f.title} · ${f.year}`;
    if (input) input.value = String(f.n);
    // the frame you chose lives in the address: #3 opens on the third frame
    const key = '#' + f.n;
    if (location.hash !== key && history.replaceState) history.replaceState(null, '', key);
  }

  function setFrame(n) {
    const v = clamp(Math.round(Number(n) || 1), 1, 4);
    index = v - 1;
    paint();
  }

  function resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    cv.width = Math.round(Math.max(320, cv.clientWidth) * dpr);
    cv.height = Math.round(Math.max(320, cv.clientHeight) * dpr);
  }
  resize();
  addEventListener('resize', resize);

  if (input) {
    input.addEventListener('input', () => {
      // while the field is being typed in, accept only a valid frame; clean up on blur
      const n = Number(input.value);
      if (n >= 1 && n <= 4) { index = Math.round(n) - 1; paint(); }
    });
    input.addEventListener('change', () => setFrame(input.value));
    input.addEventListener('blur', () => setFrame(input.value));
    input.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') { setFrame(input.value); e.preventDefault(); }
    });
  }

  // read the frame back from the address; a bad hash leaves the opening state
  function fromHash() {
    const m = /^#([1-4])$/.exec(location.hash || '');
    if (m) index = Number(m[1]) - 1;
    // repaint either way, so a bad hash is written back as the frame on screen
    paint();
  }
  fromHash();
  addEventListener('hashchange', fromHash);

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
    shown += (index - shown) * 0.12;
    if (Math.abs(index - shown) < 0.0005) shown = index;

    const fw = cv.width, fh = cv.height;
    const aspect = fw / fh;
    const portrait = aspect < 0.85;
    const fov = (portrait ? 44 : 31) + Math.sin(time * 0.00017) * 0.22;
    const eye = [state.ease[0] * 0.34, 0.24 + state.ease[1] * 0.16, portrait ? 8.4 : 6.6];
    const look = [state.ease[0] * 0.12, 0.16 + state.ease[1] * 0.05, 0];
    const vp = mul(perspective(fov, aspect, 0.1, 60), lookAt(eye, look));

    // the strip slides a little as the frame changes, so the step has weight
    const slide = (shown - index) * 0.05;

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
    gl.uniform1f(SKY.uGlow, 0.5 + 0.5 * Math.sin(time * 0.0005));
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
    gl.uniform1f(TEX.uAlpha, 1);
    gl.uniform1i(TEX.uMap, 0);
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, tex);
    const stripW = portrait ? 3.45 : 5.7;
    const stripH = stripW * (820 / 1400);
    // depth: the strip hangs in the room; it leans with the pointer, turns a little
    // toward the chosen frame, sways when idle and tilts as the step lands
    const sway = CALM ? 0 : Math.sin(now * 0.00029) * 0.024;
    const turn = state.ease[0] * 0.14 + (index - 1.5) * 0.03 + sway;
    const lean = -state.ease[1] * 0.12 + (CALM ? 0 : Math.sin(now * 0.00021) * 0.012);
    const model = mul(transM(slide, 0.02, 0), mul(rotY(turn), mul(rotX(lean), mul(rotZ(slide * 0.35), scaleM(stripW, stripH, 1)))));
    gl.uniformMatrix4fv(TEX.uModel, false, model);
    gl.drawArrays(gl.TRIANGLES, 0, 6);

    glows.length = 0;
    for (let i = 0; i < 80; i++) {
      const seed = i * 8.77;
      const x = Math.sin(seed) * 3.2;
      const y = Math.cos(seed * 1.3) * 1.8;
      const z = 0.7 + Math.sin(seed * 0.6) * 0.5;
      const px = vp[0] * x + vp[4] * y + vp[8] * z + vp[12];
      const py = vp[1] * x + vp[5] * y + vp[9] * z + vp[13];
      const pw = vp[3] * x + vp[7] * y + vp[11] * z + vp[15];
      if (pw <= 0.01) continue;
      glows.push([((px / pw) * 0.5 + 0.5) * fw, (0.5 - (py / pw) * 0.5) * fh, clamp(14 / (pw + 1.2), 0.5, 3.4) * (fw / 900)]);
    }
    if (glows.length) {
      gl.useProgram(glowP);
      gl.blendFunc(gl.SRC_ALPHA, gl.ONE);
      const gb = [];
      for (const [x, y, size] of glows) {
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

  const start = () => requestAnimationFrame(frame);
  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(() => { paint(); start(); });
    setTimeout(() => { if (!sheet._painted) { sheet._painted = true; paint(); start(); } }, 2200);
  } else {
    paint();
    start();
  }
  sheet._painted = true;

  window.__reel = { setFrame, get frame() { return index + 1; }, get hash() { return location.hash; } };
}

if (gl) boot();
