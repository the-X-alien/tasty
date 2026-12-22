// Keel — four covers on a ring you turn.
//
// Same grammar as references/room-complete (fixed canvas, no scroll, one camera,
// type in the world, DOM mirror, a control that is turned), but the mechanism is a
// ring, not an axis: one value rotates four covers past the lens.

document.documentElement.classList.add('js');
// reduced motion reaches the scene, not only the stylesheet: no idle breath or lean
const CALM = !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
const cv = document.getElementById('stage');
const gl = cv.getContext('webgl', { alpha: false, antialias: true, depth: true });
const body = document.body;
// boot runs at the end of the file, after the shader strings exist
if (!gl) body.classList.add('no-gl');

const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
const mix = (a, b, t) => a + (b - a) * t;
const smooth = (t) => t * t * (3 - 2 * t);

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

// ------------------------------------------------------------------- shaders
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
  vec2 c = uv - vec2(0.5 + uPtr.x * 0.04, 0.52 + uPtr.y * 0.03);
  c.x *= uRes.x / uRes.y;
  float r = length(c);
  vec3 top = vec3(0.012, 0.012, 0.015);
  vec3 low = vec3(0.030, 0.022, 0.016);
  vec3 col = mix(low, top, smoothstep(0.15, 0.95, uv.y));
  // one warm lamp above the ring
  col += vec3(0.30, 0.22, 0.12) * exp(-r * 2.4) * 0.30;
  col += vec3(0.45, 0.34, 0.18) * exp(-abs(uv.y - 0.30) * 11.0) * 0.03;
  float vig = 1.0 - smoothstep(0.30, 0.92, length(c) * 1.25);
  col *= mix(0.55, 1.0, vig);
  float g = hash(uv * uRes + fract(uTime * 0.0006) * 71.0) - 0.5;
  col += g * 0.03;
  gl_FragColor = vec4(col, 1.0);
}`;

const VS_TEX = `
attribute vec3 aPos;
attribute vec2 aUV;
uniform mat4 uMVP;
uniform mat4 uModel;
varying vec2 vUV;
varying vec3 vP;
void main() {
  vUV = aUV;
  vP = (uModel * vec4(aPos, 1.0)).xyz;
  gl_Position = uMVP * uModel * vec4(aPos, 1.0);
}`;

const FS_TEX = `
precision highp float;
uniform sampler2D uMap;
uniform vec3 uEye;
uniform vec3 uFog;
uniform float uFogD;
uniform float uAlpha;
uniform float uDim;
varying vec2 vUV;
varying vec3 vP;
void main() {
  vec4 t = texture2D(uMap, vUV);
  if (t.a < 0.01) discard;
  float dist = length(vP - uEye);
  float fog = clamp(1.0 - exp(-pow(dist * uFogD, 2.0)), 0.0, 0.85);
  vec3 col = mix(t.rgb * uDim, uFog, fog);
  gl_FragColor = vec4(col, t.a * uAlpha);
}`;

const VS_SOLID = `
attribute vec3 aPos;
attribute vec3 aNrm;
uniform mat4 uMVP;
uniform mat4 uModel;
varying vec3 vN;
varying vec3 vP;
void main() {
  vP = (uModel * vec4(aPos, 1.0)).xyz;
  vN = normalize((uModel * vec4(aNrm, 0.0)).xyz);
  gl_Position = uMVP * vec4(aPos, 1.0);
}`;

const FS_SOLID = `
precision highp float;
uniform vec3 uCol;
uniform vec3 uEmis;
uniform vec3 uEye;
uniform vec3 uFog;
uniform float uFogD;
uniform float uAlpha;
varying vec3 vN;
varying vec3 vP;
void main() {
  vec3 N = normalize(vN);
  vec3 V = normalize(uEye - vP);
  float rim = pow(1.0 - abs(dot(N, V)), 2.2);
  vec3 col = uCol * (0.10 + 0.55 * max(dot(N, normalize(vec3(0.1, 1.0, 0.5))), 0.0));
  col += uEmis * (0.20 + rim * 1.1);
  float dist = length(vP - uEye);
  float fog = clamp(1.0 - exp(-pow(dist * uFogD, 2.0)), 0.0, 0.85);
  gl_FragColor = vec4(mix(col, uFog, fog), uAlpha);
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
  gl_FragColor = vec4(1.0, 0.83, 0.55, pow(1.0 - r, 2.4) * uAlpha);
}`;

// -------------------------------------------------------------------- helpers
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
function makeTexture(canvas) {
  const t = gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D, t);
  gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, canvas);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  return t;
}

function torus(radius, tube, seg = 96, ring = 8) {
  const pos = [], nrm = [];
  const P = (u, v) => [Math.cos(u) * (radius + tube * Math.cos(v)), Math.sin(u) * (radius + tube * Math.cos(v)), tube * Math.sin(v)];
  const N = (u, v) => [Math.cos(u) * Math.cos(v), Math.sin(u) * Math.cos(v), Math.sin(v)];
  for (let i = 0; i < seg; i++) {
    const u0 = (i / seg) * Math.PI * 2, u1 = ((i + 1) / seg) * Math.PI * 2;
    for (let j = 0; j < ring; j++) {
      const v0 = (j / ring) * Math.PI * 2, v1 = ((j + 1) / ring) * Math.PI * 2;
      const q = [[P(u0, v0), N(u0, v0)], [P(u1, v0), N(u1, v0)], [P(u1, v1), N(u1, v1)],
        [P(u0, v0), N(u0, v0)], [P(u1, v1), N(u1, v1)], [P(u0, v1), N(u0, v1)]];
      for (const [p, n] of q) { pos.push(...p); nrm.push(...n); }
    }
  }
  return { pos, nrm };
}

const QUAD = {
  pos: [-0.5, -0.5, 0, 0.5, -0.5, 0, 0.5, 0.5, 0, -0.5, -0.5, 0, 0.5, 0.5, 0, -0.5, 0.5, 0],
  uv: [0, 1, 1, 1, 1, 0, 0, 1, 1, 0, 0, 0]
};

const COVERS = [
  { title: 'Sanding the Hull', year: '2025', line: 'six tracks, a boat shed', hue: 32 },
  { title: 'Low Water', year: '2024', line: 'organ and tape, for a stairwell', hue: 196 },
  { title: 'North Drift', year: '2023', line: 'a winter crossing, cut slow', hue: 210 },
  { title: 'Dry Dock', year: '2022', line: 'four songs, one microphone', hue: 12 }
];

const state = { dial: 0, target: 0, ptr: [0, 0], ease: [0, 0], t0: performance.now() };

function boot() {
  const skyP = program(VS_SKY, FS_SKY);
  const texP = program(VS_TEX, FS_TEX);
  const solidP = program(VS_SOLID, FS_SOLID);
  const glowP = program(VS_GLOW, FS_GLOW);

  const SKY = locs(skyP, ['uRes', 'uTime', 'uPtr']);
  const TEX = locs(texP, ['aPos', 'aUV', 'uMVP', 'uModel', 'uMap', 'uEye', 'uFog', 'uFogD', 'uAlpha', 'uDim']);
  const SOL = locs(solidP, ['aPos', 'aNrm', 'uMVP', 'uModel', 'uCol', 'uEmis', 'uEye', 'uFog', 'uFogD', 'uAlpha']);
  const GLOW = locs(glowP, ['aClip', 'uAlpha']);

  const fullQ = buffer([-1, -1, 1, -1, 1, 1, -1, -1, 1, 1, -1, 1]);
  const quadPos = buffer(QUAD.pos), quadUV = buffer(QUAD.uv);
  const ringG = torus(2.02, 0.020, 128, 8);
  const ringBuf = buffer(ringG.pos), ringN = buffer(ringG.nrm);
  const glowBuf = gl.createBuffer();

  const FOG = [0.020, 0.016, 0.012];
  const FOGD = 0.028;

  let coverTex = [];
  let labelTex = null;
  let fw = 1, fh = 1;

  function sheet(w, h, draw) {
    const c = document.createElement('canvas');
    c.width = w; c.height = h;
    const x = c.getContext('2d');
    x.clearRect(0, 0, w, h);
    draw(x, w, h);
    return makeTexture(c);
  }

  function buildContent() {
    coverTex = COVERS.map((c) => sheet(512, 512, (x, w, h) => {
      const g = x.createLinearGradient(0, 0, w, h);
      g.addColorStop(0, `hsl(${c.hue} 26% 12%)`);
      g.addColorStop(0.58, `hsl(${c.hue} 40% 34%)`);
      g.addColorStop(1, `hsl(${c.hue} 22% 8%)`);
      x.fillStyle = g;
      x.fillRect(0, 0, w, h);
      const r = x.createRadialGradient(w * 0.34, h * 0.28, 6, w * 0.34, h * 0.28, w * 0.8);
      r.addColorStop(0, `hsla(${c.hue} 80% 72% / 0.55)`);
      r.addColorStop(1, `hsla(${c.hue} 80% 50% / 0)`);
      x.fillStyle = r;
      x.fillRect(0, 0, w, h);
      // concentric cut lines: the label's mark
      x.strokeStyle = 'rgba(244,241,234,0.18)';
      x.lineWidth = 1.5;
      for (let i = 1; i <= 5; i++) {
        x.beginPath();
        x.arc(w * 0.5, h * 0.46, i * w * 0.052, 0, Math.PI * 2);
        x.stroke();
      }
      x.fillStyle = '#f4f1ea';
      x.font = '500 34px "Geist", sans-serif';
      x.textBaseline = 'alphabetic';
      x.fillText(c.title, 40, h - 74);
      x.fillStyle = 'rgba(244,241,234,0.66)';
      x.font = '400 18px "Geist Mono", monospace';
      x.fillText(`${c.year} — ${c.line}`, 40, h - 44);
      x.strokeStyle = 'rgba(244,241,234,0.22)';
      x.lineWidth = 1;
      x.strokeRect(0.5, 0.5, w - 1, h - 1);
    }));

    labelTex = sheet(1024, 256, (x, w, h) => {
      x.fillStyle = '#f4f1ea';
      x.font = '300 120px "Geist", sans-serif';
      x.textAlign = 'center';
      x.textBaseline = 'middle';
      x.fillText('Keel', w / 2, h * 0.42);
      x.fillStyle = 'rgba(244,241,234,0.5)';
      x.font = '400 30px "Geist Mono", monospace';
      x.fillText('records, since 2022', w / 2, h * 0.72);
    });
  }

  function resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    cv.width = Math.round(Math.max(320, cv.clientWidth) * dpr);
    cv.height = Math.round(Math.max(320, cv.clientHeight) * dpr);
    fw = cv.width; fh = cv.height;
  }
  resize();
  addEventListener('resize', () => { clearTimeout(resize._t); resize._t = setTimeout(resize, 120); });

  const glows = [];
  function glow(x, y, size, alpha) { glows.push([x, y, size, alpha]); }

  function project(vp, p) {
    const x = vp[0] * p[0] + vp[4] * p[1] + vp[8] * p[2] + vp[12];
    const y = vp[1] * p[0] + vp[5] * p[1] + vp[9] * p[2] + vp[13];
    const w = vp[3] * p[0] + vp[7] * p[1] + vp[11] * p[2] + vp[15];
    if (w <= 0.01) return null;
    return [((x / w) * 0.5 + 0.5) * fw, (0.5 - (y / w) * 0.5) * fh];
  }

  function frame(now) {
    const time = CALM ? 0 : now - state.t0;
    state.ease[0] += (state.ptr[0] - state.ease[0]) * 0.05;
    state.ease[1] += (state.ptr[1] - state.ease[1]) * 0.05;
    state.dial += (state.target - state.dial) * 0.08;
    if (Math.abs(state.target - state.dial) < 0.0004) state.dial = state.target;

    const aspect = fw / fh;
    const portrait = aspect < 0.85;
    const fov = (portrait ? 40 : 32) + Math.sin(time * 0.00021) * 0.3;
    const eye = [state.ease[0] * 0.36, 0.86 + state.ease[1] * 0.20, 8.0 - Math.min(1.0, Math.abs(state.target - state.dial)) * 0.2];
    const look = [state.ease[0] * 0.14, 0.18 + state.ease[1] * 0.06, 0];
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
    gl.clear(gl.DEPTH_BUFFER_BIT);

    // the ring the covers stand on
    gl.useProgram(solidP);
    gl.enable(gl.DEPTH_TEST);
    const spin = -state.dial * Math.PI / 2;
    const ringModel = mul(transM(0, -0.86, 0), rotX(Math.PI / 2));
    gl.bindBuffer(gl.ARRAY_BUFFER, ringBuf);
    const sp = gl.getAttribLocation(solidP, 'aPos');
    gl.enableVertexAttribArray(sp);
    gl.vertexAttribPointer(sp, 3, gl.FLOAT, false, 0, 0);
    const sn = gl.getAttribLocation(solidP, 'aNrm');
    gl.enableVertexAttribArray(sn);
    gl.bindBuffer(gl.ARRAY_BUFFER, ringN);
    gl.vertexAttribPointer(sn, 3, gl.FLOAT, false, 0, 0);
    gl.uniformMatrix4fv(SOL.uMVP, false, vp);
    gl.uniformMatrix4fv(SOL.uModel, false, ringModel);
    gl.uniform3fv(SOL.uCol, [0.09, 0.085, 0.075]);
    gl.uniform3fv(SOL.uEmis, [0.42, 0.30, 0.16]);
    gl.uniform3fv(SOL.uEye, eye);
    gl.uniform3fv(SOL.uFog, FOG);
    gl.uniform1f(SOL.uFogD, FOGD);
    gl.uniform1f(SOL.uAlpha, 1);
    gl.drawArrays(gl.TRIANGLES, 0, ringG.pos.length / 3);

    // the covers
    if (coverTex.length) {
      gl.useProgram(texP);
      gl.enable(gl.BLEND);
      gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
      gl.enable(gl.DEPTH_TEST);
      const ap = gl.getAttribLocation(texP, 'aPos');
      const au = gl.getAttribLocation(texP, 'aUV');
      gl.bindBuffer(gl.ARRAY_BUFFER, quadPos);
      gl.enableVertexAttribArray(ap);
      gl.vertexAttribPointer(ap, 3, gl.FLOAT, false, 0, 0);
      gl.bindBuffer(gl.ARRAY_BUFFER, quadUV);
      gl.enableVertexAttribArray(au);
      gl.vertexAttribPointer(au, 2, gl.FLOAT, false, 0, 0);
      gl.uniformMatrix4fv(TEX.uMVP, false, vp);
      gl.uniform3fv(TEX.uEye, eye);
      gl.uniform3fv(TEX.uFog, FOG);
      gl.uniform1f(TEX.uFogD, FOGD);
      gl.uniform1i(TEX.uMap, 0);
      gl.activeTexture(gl.TEXTURE0);
      for (let i = 0; i < 4; i++) {
        const a = i * Math.PI / 2 + spin;
        const x = Math.sin(a) * 2.02, z = Math.cos(a) * 2.02;
        const facing = Math.cos(a); // 1 when the cover faces the lens
        const lift = 0.18 + Math.max(0, facing) * 0.14;
        const s = 1.44 + Math.max(0, facing) * 0.16;
        // every cover faces the lens: the ring is read as a row of sleeves turning past you
        const model = mul(transM(x, lift, z), mul(rotX(-0.05 + state.ease[1] * -0.03), scaleM(s, s, 1)));
        gl.uniformMatrix4fv(TEX.uModel, false, model);
        gl.uniform1f(TEX.uAlpha, clamp(0.55 + facing * 0.45, 0.25, 1));
        gl.uniform1f(TEX.uDim, mix(0.55, 1.05, clamp((facing + 1) / 2, 0, 1)));
        gl.bindTexture(gl.TEXTURE_2D, coverTex[i]);
        gl.drawArrays(gl.TRIANGLES, 0, 6);
      }
      // the label sits low and wide, like a stamp on the ring's floor
      const lm = mul(transM(0, -1.42, -0.9), scaleM(2.4, 0.6, 1));
      gl.uniformMatrix4fv(TEX.uModel, false, lm);
      gl.uniform1f(TEX.uAlpha, 0.55);
      gl.uniform1f(TEX.uDim, 0.7);
      gl.bindTexture(gl.TEXTURE_2D, labelTex);
      gl.drawArrays(gl.TRIANGLES, 0, 6);
    }

    // dust in the lamp light
    glows.length = 0;
    for (let i = 0; i < 140; i++) {
      const seed = i * 7.13;
      const x = (Math.sin(seed) * 0.5) * 7;
      const y = (Math.cos(seed * 1.7) * 0.5) * 3.4;
      const z = -2.5 + (Math.sin(seed * 0.7) * 0.5 + 0.5) * 4.5;
      const s = project(vp, [x, y + Math.sin(time * 0.0002 + seed) * 0.12, z]);
      if (!s) continue;
      const d = Math.hypot(x - eye[0], y - eye[1], z - eye[2]);
      glow(s[0], s[1], clamp(16 / (d + 1), 0.4, 3.4) * (fw / 900), 0.32 * clamp(1 - d / 12, 0, 1));
    }
    if (glows.length) {
      gl.useProgram(glowP);
      gl.enable(gl.BLEND);
      gl.blendFunc(gl.SRC_ALPHA, gl.ONE);
      gl.disable(gl.DEPTH_TEST);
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

  // --------------------------------------------------------------------- input
  const rail = document.getElementById('rail');
  const dot = document.getElementById('railDot');
  const word = document.getElementById('wheelWord');
  const meta = document.getElementById('metaLine');

  function announce() {
    const i = Math.round(state.target);
    // the sleeve in front is kept in the address: #3 opens on the third cover
    const hkey = '#' + String(i + 1);
    if (location.hash !== hkey && history.replaceState) history.replaceState(null, '', hkey);
    const pct = state.target / 3;
    dot.style.left = `${pct * 100}%`;
    word.textContent = COVERS[i].title;
    meta.textContent = `${COVERS[i].year} — ${COVERS[i].line}`;
    rail.setAttribute('aria-valuenow', String(i));
    rail.setAttribute('aria-valuetext', `Cover ${i + 1} of 4, ${COVERS[i].title}`);
  }
  const setTarget = (v) => { state.target = clamp(v, 0, 3); announce(); };

  let dragging = false, lastX = 0;
  rail.addEventListener('pointerdown', (e) => {
    dragging = true;
    lastX = e.clientX;
    rail.setPointerCapture(e.pointerId);
  });
  rail.addEventListener('pointermove', (e) => {
    if (!dragging) return;
    const w = rail.getBoundingClientRect().width || 1;
    setTarget(state.target + ((e.clientX - lastX) / w) * 3);
    lastX = e.clientX;
  });
  rail.addEventListener('pointerup', () => { dragging = false; setTarget(Math.round(state.target)); });
  rail.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowRight' || e.key === 'ArrowDown') { setTarget(Math.round(state.target) + 1); e.preventDefault(); }
    if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') { setTarget(Math.round(state.target) - 1); e.preventDefault(); }
    if (e.key === 'Home') { setTarget(0); e.preventDefault(); }
    if (e.key === 'End') { setTarget(3); e.preventDefault(); }
  });

  let wheelTimer = null;
  addEventListener('wheel', (e) => {
    if (e.ctrlKey) return;
    setTarget(state.target + e.deltaY / 700);
    clearTimeout(wheelTimer);
    wheelTimer = setTimeout(() => setTarget(Math.round(state.target)), 220);
  }, { passive: true });

  // drag the stage too: the ring is the thing the hand reaches for
  let sx = 0, sy = 0;
  cv.addEventListener('pointerdown', (e) => { sx = e.clientX; sy = e.clientY; });
  cv.addEventListener('pointerup', (e) => {
    const dx = e.clientX - sx;
    if (Math.abs(dx) > 40) setTarget(Math.round(state.target - Math.sign(dx)));
  });

  if (!CALM) addEventListener('pointermove', (e) => {
    state.ptr[0] = (e.clientX / innerWidth) * 2 - 1;
    state.ptr[1] = 1 - (e.clientY / innerHeight) * 2;
  });

  // read the sleeve back from the address; a bad hash leaves the opening sleeve
  function coverFromHash() {
    const raw = (location.hash || '').replace('#', '');
    if (!/^[1-4]$/.test(raw)) return null;
    return Number(raw) - 1;
  }
  const params = new URLSearchParams(location.search);
  const opened = coverFromHash();
  if (opened !== null) setTarget(opened);
  else if (params.has('cover')) setTarget(Number(params.get('cover')));
  addEventListener('hashchange', () => {
    const v = coverFromHash();
    if (v !== null) setTarget(v);
    announce();   // a bad hash is written back as the sleeve on screen
  });
  announce();

  if (CALM) { state.ptr = [0, 0]; state.ease = [0, 0]; }

  const start = () => requestAnimationFrame(frame);
  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(() => { buildContent(); start(); });
    setTimeout(() => { if (!coverTex.length) { buildContent(); start(); } }, 2200);
  } else {
    buildContent();
    start();
  }

  window.__keel = { state, setTarget, get hash() { return location.hash; } };
}

if (gl) boot();
