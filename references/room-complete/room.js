// Nadir — one dark room you turn through.
//
// The grammar is measured from Active Theory's room stage (activetheory.net):
//   a single fixed canvas, stations along one depth axis, a camera key per
//   station (fov 30, a little pointer parallax, a little wobble), type drawn
//   inside the scene at small world sizes, and a DOM mirror for readers.
// The art, the words and the geometry here are ours.

document.documentElement.classList.add('js');
// reduced motion reaches the scene, not only the stylesheet: no idle breath or lean
const CALM = !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
const cv = document.getElementById('room');
const gl = cv.getContext('webgl', { alpha: false, antialias: false, depth: true });
const body = document.body;

// boot runs at the end of this file, after the shader strings are live
if (!gl) body.classList.add('no-gl');

// ---------------------------------------------------------------- small math
const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
const mix = (a, b, t) => a + (b - a) * t;
const smooth = (t) => t * t * (3 - 2 * t);
const lerp3 = (a, b, t) => [mix(a[0], b[0], t), mix(a[1], b[1], t), mix(a[2], b[2], t)];

function perspective(fov, aspect, near, far) {
  const f = 1 / Math.tan((fov * Math.PI) / 360);
  return new Float32Array([
    f / aspect, 0, 0, 0,
    0, f, 0, 0,
    0, 0, (far + near) / (near - far), -1,
    0, 0, (2 * far * near) / (near - far), 0
  ]);
}

function lookAt(eye, at, up = [0, 1, 0]) {
  let zx = eye[0] - at[0], zy = eye[1] - at[1], zz = eye[2] - at[2];
  let l = Math.hypot(zx, zy, zz) || 1;
  zx /= l; zy /= l; zz /= l;
  let xx = up[1] * zz - up[2] * zy, xy = up[2] * zx - up[0] * zz, xz = up[0] * zy - up[1] * zx;
  l = Math.hypot(xx, xy, xz) || 1;
  xx /= l; xy /= l; xz /= l;
  const yx = zy * xz - zz * xy, yy = zz * xx - zx * xz, yz = zx * xy - zy * xx;
  return new Float32Array([
    xx, yx, zx, 0,
    xy, yy, zy, 0,
    xz, yz, zz, 0,
    -(xx * eye[0] + xy * eye[1] + xz * eye[2]),
    -(yx * eye[0] + yy * eye[1] + yz * eye[2]),
    -(zx * eye[0] + zy * eye[1] + zz * eye[2]), 1
  ]);
}

function mul(a, b) {
  const o = new Float32Array(16);
  for (let i = 0; i < 4; i++) {
    for (let j = 0; j < 4; j++) {
      let s = 0;
      for (let k = 0; k < 4; k++) s += a[k * 4 + j] * b[i * 4 + k];
      o[i * 4 + j] = s;
    }
  }
  return o;
}

function transM(x, y, z) {
  const m = new Float32Array(16);
  m[0] = m[5] = m[10] = m[15] = 1;
  m[12] = x; m[13] = y; m[14] = z;
  return m;
}

function scaleM(x, y, z) {
  const m = new Float32Array(16);
  m[0] = x; m[5] = y; m[10] = z; m[15] = 1;
  return m;
}

function rotX(a) {
  const c = Math.cos(a), s = Math.sin(a), m = new Float32Array(16);
  m[0] = 1; m[5] = c; m[6] = s; m[9] = -s; m[10] = c; m[15] = 1;
  return m;
}
function rotY(a) {
  const c = Math.cos(a), s = Math.sin(a), m = new Float32Array(16);
  m[0] = c; m[2] = -s; m[5] = 1; m[8] = s; m[10] = c; m[15] = 1;
  return m;
}
function rotZ(a) {
  const c = Math.cos(a), s = Math.sin(a), m = new Float32Array(16);
  m[0] = c; m[1] = s; m[4] = -s; m[5] = c; m[10] = 1; m[15] = 1;
  return m;
}

// ------------------------------------------------------------------- shaders
const VS_SOLID = `
attribute vec3 aPos;
attribute vec3 aNrm;
uniform mat4 uMVP;
uniform mat4 uModel;
varying vec3 vN;
varying vec3 vP;
varying vec3 vL;
void main() {
  vL = aPos;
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
uniform float uKind;
varying vec3 vN;
varying vec3 vP;
varying vec3 vL;
void main() {
  vec3 N = normalize(vN);
  vec3 V = normalize(uEye - vP);
  vec3 L1 = normalize(vec3(-0.4, 0.9, 0.7));
  vec3 L2 = normalize(vec3(0.8, 0.2, -0.5));
  float d = max(dot(N, L1), 0.0);
  float d2 = max(dot(N, L2), 0.0);
  float sky = 0.5 + 0.5 * N.y;
  float rim = pow(1.0 - abs(dot(N, V)), 2.4);
  vec3 col = uCol * (0.06 + 0.75 * d + 0.22 * d2 + 0.20 * sky);
  col += uEmis * (0.35 + rim * 0.9);
  if (uKind > 0.5) {
    // the ring: a glass band, lit from the inside, brightest at the outer rim
    col = uEmis * (0.06 + 0.9 * rim) + uCol * 0.4;
  }
  float dist = length(vP - uEye);
  col = mix(col, uFog, clamp(1.0 - exp(-pow(dist * uFogD, 2.0)), 0.0, 0.92));
  gl_FragColor = vec4(col, uAlpha);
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
varying vec2 vUV;
varying vec3 vP;
void main() {
  vec4 t = texture2D(uMap, vUV);
  if (t.a < 0.01) discard;
  float dist = length(vP - uEye);
  float fog = clamp(1.0 - exp(-pow(dist * uFogD, 2.0)), 0.0, 0.92);
  vec3 col = mix(t.rgb, uFog, fog);
  gl_FragColor = vec4(col, t.a * uAlpha);
}`;

const VS_GLOW = `
attribute vec2 aClip;
attribute vec2 aUV;
varying vec2 vUV;
void main() {
  vUV = aUV;
  gl_Position = vec4(aClip, 0.0, 1.0);
}`;

const FS_GLOW = `
precision highp float;
uniform vec3 uCol;
uniform float uAlpha;
varying vec2 vUV;
void main() {
  vec2 p = vUV * 2.0 - 1.0;
  float r = dot(p, p);
  if (r > 1.0) discard;
  float a = pow(1.0 - r, 2.2) * uAlpha;
  gl_FragColor = vec4(uCol, a);
}`;

const VS_FULL = `
attribute vec2 aPos;
varying vec2 vUV;
void main() {
  vUV = aPos * 0.5 + 0.5;
  gl_Position = vec4(aPos, 0.0, 1.0);
}`;

const FS_SKY = `
precision highp float;
uniform vec2 uRes;
uniform float uTime;
uniform vec2 uPtr;
varying vec2 vUV;
float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
void main() {
  vec2 uv = vUV;
  vec2 c = uv - vec2(0.5 + uPtr.x * 0.03, 0.55 + uPtr.y * 0.02);
  c.x *= uRes.x / uRes.y;
  float r = length(c);
  vec3 top = vec3(0.008, 0.019, 0.024);
  vec3 mid = vec3(0.016, 0.062, 0.072);
  vec3 low = vec3(0.004, 0.010, 0.013);
  vec3 col = mix(mid, top, smoothstep(0.1, 0.95, uv.y));
  col = mix(low, col, smoothstep(0.0, 0.45, uv.y));
  // one cool wash behind the ring, like a lamp behind frosted glass
  col += vec3(0.05, 0.24, 0.30) * exp(-r * 2.6) * 0.75;
  col += vec3(0.10, 0.32, 0.36) * exp(-abs(uv.y - 0.62) * 9.0) * 0.05;
  // dither: the grain keeps the gradient from banding on a phone
  float g = hash(uv * uRes + uTime * 0.0002) - 0.5;
  col += g * 0.012;
  gl_FragColor = vec4(col, 1.0);
}`;

const FS_POST = `
precision highp float;
uniform sampler2D uTex;
uniform sampler2D uBloom;
uniform vec2 uRes;
uniform float uTime;
uniform float uAmount;
varying vec2 vUV;
float hash(vec2 p) { return fract(sin(dot(p, vec2(269.5, 183.3))) * 43758.5453); }
void main() {
  vec2 uv = vUV;
  vec2 d = uv - 0.5;
  float r2 = dot(d, d);
  // the lens splits colour a little toward the edge, as theirs does
  float k = 0.0022 * uAmount * (0.35 + r2 * 2.2);
  vec3 col;
  col.r = texture2D(uTex, uv + d * k).r;
  col.g = texture2D(uTex, uv).g;
  col.b = texture2D(uTex, uv - d * k).b;
  // cheap bloom: six taps pulled toward the centre, weighted down
  vec3 b = vec3(0.0);
  for (int i = 0; i < 6; i++) {
    float a = float(i) * 1.047;
    vec2 o = vec2(cos(a), sin(a)) * (0.006 + 0.016 * r2);
    b += texture2D(uTex, uv + o).rgb;
  }
  b /= 6.0;
  col += max(b - 0.16, 0.0) * 0.55;
  // grade: cool shadows, bone highlights
  col = pow(col, vec3(0.96));
  col = mix(col, col * vec3(0.94, 1.01, 1.06), 0.5);
  float vig = 1.0 - smoothstep(0.24, 0.86, length(d * vec2(1.05, 1.0)) * 1.15);
  col *= mix(0.62, 1.0, vig);
  float g = hash(uv * uRes + fract(uTime * 0.0007) * 91.0) - 0.5;
  col += g * 0.035;
  // a coarse 4x4 bayer dither, so dark fields read as deliberate noise
  vec2 cell = floor(uv * uRes / 2.0);
  float bayer = mod(cell.x + cell.y * 2.0, 4.0) / 4.0;
  col += (bayer - 0.5) * 0.006;
  gl_FragColor = vec4(col, 1.0);
}`;

// -------------------------------------------------------------------- gl help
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

function locs(p, names) {
  const o = {};
  for (const n of names) o[n] = gl.getUniformLocation(p, n);
  return o;
}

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

// ------------------------------------------------------------------ geometry
function torus(radius, tube, seg = 72, ring = 12) {
  const pos = [];
  const nrm = [];
  for (let i = 0; i < seg; i++) {
    const u0 = (i / seg) * Math.PI * 2, u1 = ((i + 1) / seg) * Math.PI * 2;
    for (let j = 0; j < ring; j++) {
      const v0 = (j / ring) * Math.PI * 2, v1 = ((j + 1) / ring) * Math.PI * 2;
      const P = (u, v) => {
        const cx = Math.cos(u) * (radius + tube * Math.cos(v));
        const cy = Math.sin(u) * (radius + tube * Math.cos(v));
        const cz = tube * Math.sin(v);
        return [cx, cy, cz];
      };
      const N = (u, v) => [Math.cos(u) * Math.cos(v), Math.sin(u) * Math.cos(v), Math.sin(v)];
      const quad = [
        [P(u0, v0), N(u0, v0)], [P(u1, v0), N(u1, v0)], [P(u1, v1), N(u1, v1)],
        [P(u0, v0), N(u0, v0)], [P(u1, v1), N(u1, v1)], [P(u0, v1), N(u0, v1)]
      ];
      for (const [p, n] of quad) { pos.push(...p); nrm.push(...n); }
    }
  }
  return { pos, nrm };
}

function icosahedron(radius) {
  const t = (1 + Math.sqrt(5)) / 2;
  const base = [
    [-1, t, 0], [1, t, 0], [-1, -t, 0], [1, -t, 0],
    [0, -1, t], [0, 1, t], [0, -1, -t], [0, 1, -t],
    [t, 0, -1], [t, 0, 1], [-t, 0, -1], [-t, 0, 1]
  ];
  const faces = [
    [0, 11, 5], [0, 5, 1], [0, 1, 7], [0, 7, 10], [0, 10, 11],
    [1, 5, 9], [5, 11, 4], [11, 10, 2], [10, 7, 6], [7, 1, 8],
    [3, 9, 4], [3, 4, 2], [3, 2, 6], [3, 6, 8], [3, 8, 9],
    [4, 9, 5], [2, 4, 11], [6, 2, 10], [8, 6, 7], [9, 8, 1]
  ];
  const pos = [], nrm = [];
  const norm = (v) => { const l = Math.hypot(...v); return v.map((x) => x / l); };
  for (const f of faces) {
    const v = f.map((i) => norm(base[i]).map((x) => x * radius));
    for (const p of [v[0], v[1], v[2]]) { pos.push(...p); nrm.push(...norm(p)); }
  }
  return { pos, nrm };
}

function box(w, h, d) {
  const x = w / 2, y = h / 2, z = d / 2;
  // each face is four corners, counter-clockwise from outside
  const faces = [
    [[-x, -y, z], [x, -y, z], [x, y, z], [-x, y, z], [0, 0, 1]],
    [[x, -y, -z], [-x, -y, -z], [-x, y, -z], [x, y, -z], [0, 0, -1]],
    [[x, -y, z], [x, -y, -z], [x, y, -z], [x, y, z], [1, 0, 0]],
    [[-x, -y, -z], [-x, -y, z], [-x, y, z], [-x, y, -z], [-1, 0, 0]],
    [[-x, y, z], [x, y, z], [x, y, -z], [-x, y, -z], [0, 1, 0]],
    [[-x, -y, -z], [x, -y, -z], [x, -y, z], [-x, -y, z], [0, -1, 0]]
  ];
  const pos = [], nrm = [];
  for (const [a, b, c, e, n] of faces) {
    const tri = [a, b, c, a, c, e];
    for (const p of tri) { pos.push(...p); nrm.push(...n); }
  }
  return { pos, nrm };
}

function quad(w, h) {
  return {
    pos: [-w / 2, -h / 2, 0, w / 2, -h / 2, 0, w / 2, h / 2, 0, -w / 2, -h / 2, 0, w / 2, h / 2, 0, -w / 2, h / 2, 0],
    uv: [0, 1, 1, 1, 1, 0, 0, 1, 1, 0, 0, 0]
  };
}

// ---------------------------------------------------------------- the content
const STATIONS = [
  { z: 0, word: 'the ring' },
  { z: -40, word: 'the work' },
  { z: -80, word: 'the studio' },
  { z: -120, word: 'the door' }
];

const CAMERA = [
  { eye: [0, 0.22, 9.2], look: [0, 0.32, -1.0], fov: 30, par: [0.55, 0.34], wob: 0.11 },
  { eye: [0, 0.05, -30.6], look: [0, 0.10, -41.0], fov: 30, par: [0.42, 0.24], wob: 0.07 },
  { eye: [0, 0.38, -70.6], look: [0, 0.30, -81.0], fov: 30, par: [0.34, 0.20], wob: 0.06 },
  { eye: [0.25, -0.12, -109.0], look: [0, 0.25, -122.0], fov: 27, par: [0.22, 0.14], wob: 0.04, roll: -0.035 }
];

const WORK = [
  ['Aperture', '01', 'a camera that reads light'],
  ['Halden', '02', 'a harbour in four rooms'],
  ['Width', '03', 'a type foundry index'],
  ['Nightshift', '04', 'a radio that never sleeps']
];

let state = { dial: 0, target: 0, ptr: [0, 0], ptrEase: [0, 0], t0: performance.now(), reveal: false };

// ------------------------------------------------------------------- drawing
function boot() {
  const skyP = program(VS_FULL, FS_SKY);
  const solidP = program(VS_SOLID, FS_SOLID);
  const texP = program(VS_TEX, FS_TEX);
  const glowP = program(VS_GLOW, FS_GLOW);
  const postP = program(VS_FULL, FS_POST);

  const SKY = locs(skyP, ['uRes', 'uTime', 'uPtr']);
  const SOLID = locs(solidP, ['aPos', 'aNrm', 'uMVP', 'uModel', 'uCol', 'uEmis', 'uEye', 'uFog', 'uFogD', 'uAlpha', 'uKind']);
  const TEX = locs(texP, ['aPos', 'aUV', 'uMVP', 'uModel', 'uMap', 'uEye', 'uFog', 'uFogD', 'uAlpha']);
  const GLOW = locs(glowP, ['aClip', 'aUV', 'uCol', 'uAlpha']);
  const POST = locs(postP, ['uTex', 'uBloom', 'uRes', 'uTime', 'uAmount']);

  const fullQ = buffer([-1, -1, 1, -1, 1, 1, -1, -1, 1, 1, -1, 1]);
  const glowQ = buffer([-1, -1, 0, 1, 1, -1, 1, 1, 1, 1, 1, 0, -1, -1, 0, 1, 1, 1, 1, 0, -1, 1, 0, 0]);
  const glowBuf = gl.createBuffer();

  const ringG = torus(1.15, 0.055, 128, 18);
  const ringBuf = buffer(ringG.pos), ringN = buffer(ringG.nrm);
  const thinG = torus(1.52, 0.014, 120, 8);
  const thinBuf = buffer(thinG.pos), thinN = buffer(thinG.nrm);
  const boxG = box(1, 1, 1);
  const boxBuf = buffer(boxG.pos), boxN = buffer(boxG.nrm);
  const icoG = icosahedron(0.42);
  const icoBuf = buffer(icoG.pos), icoN = buffer(icoG.nrm);
  const qG = quad(1, 1);
  const quadBuf = buffer(qG.pos), quadUV = buffer(qG.uv);

  // ------------------------------------------------------------ post targets
  let fw = 1, fh = 1, bw = 1, bh = 1;
  let scene = null, bloomA = null, bloomB = null;

  function target(w, h) {
    const tex = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    const fb = gl.createFramebuffer();
    gl.bindFramebuffer(gl.FRAMEBUFFER, fb);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tex, 0);
    const depth = gl.createRenderbuffer();
    gl.bindRenderbuffer(gl.RENDERBUFFER, depth);
    gl.renderbufferStorage(gl.RENDERBUFFER, gl.DEPTH_COMPONENT16, w, h);
    gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, depth);
    const st = gl.checkFramebufferStatus(gl.FRAMEBUFFER);
    if (st !== gl.FRAMEBUFFER_COMPLETE) console.warn('framebuffer incomplete', st, w, h);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    return { tex, fb, depth };
  }

  // --------------------------------------------------------------- text art
  function sheet(w, h, draw) {
    const c = document.createElement('canvas');
    c.width = w; c.height = h;
    const x = c.getContext('2d');
    x.clearRect(0, 0, w, h);
    draw(x, w, h);
    return makeTexture(c);
  }

  function pixelType(x, text, size, colour, weight = 500, align = 'center') {
    x.fillStyle = colour;
    x.font = `${weight} ${size}px "Geist Mono", monospace`;
    x.textAlign = align;
    x.textBaseline = 'middle';
    x.fillText(text, 0, 0);
  }

  let doorLight = null;
  const panels = [];
  const words = [];

  function buildContent() {
    doorLight = sheet(256, 512, (x, w, h) => {
      const g = x.createLinearGradient(0, 0, 0, h);
      g.addColorStop(0, 'rgba(120, 200, 230, 0.42)');
      g.addColorStop(0.45, 'rgba(96, 180, 214, 0.30)');
      g.addColorStop(1, 'rgba(70, 140, 180, 0)');
      x.fillStyle = g;
      x.fillRect(0, 0, w, h);
      // a bright seam at the top, like a lamp above the door
      const s2 = x.createRadialGradient(w / 2, h * 0.18, 4, w / 2, h * 0.18, w * 0.9);
      s2.addColorStop(0, 'rgba(190, 235, 255, 0.45)');
      s2.addColorStop(1, 'rgba(120, 200, 230, 0)');
      x.fillStyle = s2;
      x.fillRect(0, 0, w, h);
    });

    // the four work panels: a drawn still, a number, a name
    WORK.forEach(([name, num, line], i) => {
      const hue = [188, 172, 205, 158][i];
      const tex = sheet(768, 480, (x, w, h) => {
        const g = x.createLinearGradient(0, 0, w, h);
        g.addColorStop(0, `hsl(${hue} 34% 9%)`);
        g.addColorStop(0.55, `hsl(${hue} 46% 26%)`);
        g.addColorStop(1, `hsl(${hue} 30% 6%)`);
        x.fillStyle = g;
        x.fillRect(0, 0, w, h);
        // a soft lamp
        const r = x.createRadialGradient(w * 0.6, h * 0.32, 8, w * 0.6, h * 0.32, w * 0.7);
        r.addColorStop(0, `hsla(${hue} 80% 62% / 0.85)`);
        r.addColorStop(1, `hsla(${hue} 80% 40% / 0)`);
        x.fillStyle = r;
        x.fillRect(0, 0, w, h);
        // a horizon line and a thin frame, so the panel reads as a still
        x.strokeStyle = `hsla(${hue} 70% 80% / 0.35)`;
        x.lineWidth = 2;
        x.beginPath();
        x.moveTo(0, h * 0.72);
        x.lineTo(w, h * 0.62);
        x.stroke();
        x.strokeStyle = `hsla(${hue} 60% 90% / 0.18)`;
        x.strokeRect(18, 18, w - 36, h - 36);
        x.save();
        x.translate(56, h - 74);
        x.textAlign = 'left';
        pixelType(x, name.toUpperCase(), 40, '#eef4f4', 600, 'left');
        x.restore();
        x.save();
        x.translate(56, h - 38);
        x.textAlign = 'left';
        pixelType(x, line, 22, 'rgba(238,244,244,0.62)', 400, 'left');
        x.restore();
        x.save();
        x.translate(w - 52, 62);
        x.textAlign = 'right';
        pixelType(x, num, 30, 'rgba(238,244,244,0.7)', 400, 'right');
        x.restore();
      });
      // a 2x2 wall: four across is wide on a desk and cropped on a phone
      panels.push({ tex, x: [-0.78, 0.78, -0.80, 0.80][i], y: [0.66, 0.66, -0.66, -0.66][i], z: STATIONS[1].z - (i > 1 ? 1.2 : 0), w: 1.44, h: 0.90 });
    });

    // station words, small type in depth like theirs
    const add = (text, opts) => {
      const { z, y, size = 0.3, colour = '#eef4f4', weight = 500, mono = true, w = 6 } = opts;
      const px = 1024, py = 256;
      const tex = sheet(px, py, (x) => {
        const lines = String(text).split('\n');
        const gap = 56;
        lines.forEach((line, i) => {
          x.save();
          x.translate(px / 2, py / 2 + (i - (lines.length - 1) / 2) * gap);
          if (mono) {
            pixelType(x, line, 40, colour, weight);
          } else {
            x.fillStyle = colour;
            x.font = `${weight} 76px "Geist", sans-serif`;
            x.textAlign = 'center';
            x.textBaseline = 'middle';
            x.fillText(line, 0, 0);
          }
          x.restore();
        });
      });
      words.push({ tex, x: 0, y, z, w, h: (w * py) / px, size });
    };

    add('What are you looking for?', { z: -41.4, y: 2.05, w: 3.4, colour: '#9fb2b6', weight: 400 });
    add('Websites', { z: -38.4, y: -1.32, w: 1.9 });
    add('Installations', { z: -38.4, y: -1.70, w: 1.9 });
    add('XR / VR / AI', { z: -38.4, y: -2.08, w: 1.9 });
    add('Games', { z: -38.4, y: -2.46, w: 1.9 });

    add('Two people, one machine.', { z: -81.2, y: 1.5, w: 3.4, weight: 500 });
    add('We build one site at a time,\nin the same room, and we keep it.', { z: -80.4, y: 0.45, w: 3.2, colour: '#9fb2b6', weight: 400 });
    add('Nadir, since 2019. Rotterdam.', { z: -80.4, y: -0.45, w: 2.8, colour: '#56686d', weight: 400 });

    add('Ask me anything', { z: -119.2, y: 1.0, w: 3.0 });
    add('hello@nadir.studio', { z: -119.2, y: 0.1, w: 2.8, colour: '#7dc2f0', weight: 400 });
    add('Open for one project at a time.', { z: -119.2, y: -0.6, w: 3.0, colour: '#9fb2b6', weight: 400 });
  }

  // ------------------------------------------------------------------ resize
  function resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = Math.max(320, cv.clientWidth), h = Math.max(320, cv.clientHeight);
    cv.width = Math.round(w * dpr);
    cv.height = Math.round(h * dpr);
    fw = cv.width; fh = cv.height;
    bw = Math.max(2, Math.round(fw / 3));
    bh = Math.max(2, Math.round(fh / 3));
    scene = target(fw, fh);
    bloomA = target(bw, bh);
    bloomB = target(bw, bh);
  }
  resize();
  addEventListener('resize', () => { clearTimeout(resize._t); resize._t = setTimeout(resize, 120); });

  // ------------------------------------------------------------------ camera
  function cameraAt(dial, time) {
    const i = clamp(Math.floor(dial), 0, CAMERA.length - 1);
    const j = clamp(i + 1, 0, CAMERA.length - 1);
    const f = smooth(clamp(dial - i, 0, 1));
    const a = CAMERA[i], b = CAMERA[j];
    const eye = lerp3(a.eye, b.eye, f);
    const look = lerp3(a.look, b.look, f);
    const par = lerp3(a.par, b.par, f);
    const wob = mix(a.wob, b.wob, f);
    const px = state.ptrEase[0], py = state.ptrEase[1];
    eye[0] += px * par[0] + Math.sin(time * 0.00031) * wob * 0.35;
    eye[1] += py * par[1] + Math.cos(time * 0.00027) * wob * 0.25;
    look[0] += px * par[0] * 0.5;
    look[1] += py * par[1] * 0.5;
    return { eye, look, fov: mix(a.fov, b.fov, f), par, roll: mix(a.roll || 0, b.roll || 0, f) };
  }

  // ------------------------------------------------------------------ render
  function drawMesh(p, L, buf, nbuf, model, mvp, colour, emis, alpha, kind = 0, eye, fog, fogD) {
    gl.useProgram(p);
    gl.disable(gl.BLEND);
    gl.enable(gl.DEPTH_TEST);
    gl.depthMask(true);
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    const ap = gl.getAttribLocation(p, 'aPos');
    gl.enableVertexAttribArray(ap);
    gl.vertexAttribPointer(ap, 3, gl.FLOAT, false, 0, 0);
    const an = gl.getAttribLocation(p, 'aNrm');
    gl.enableVertexAttribArray(an);
    gl.bindBuffer(gl.ARRAY_BUFFER, nbuf);
    gl.vertexAttribPointer(an, 3, gl.FLOAT, false, 0, 0);
    gl.uniformMatrix4fv(L.uMVP, false, mvp);
    gl.uniformMatrix4fv(L.uModel, false, model);
    gl.uniform3fv(L.uCol, colour);
    gl.uniform3fv(L.uEmis, emis);
    gl.uniform3fv(L.uEye, eye);
    gl.uniform3fv(L.uFog, fog);
    gl.uniform1f(L.uFogD, fogD);
    gl.uniform1f(L.uAlpha, alpha);
    gl.uniform1f(L.uKind, kind);
    gl.drawArrays(gl.TRIANGLES, 0, buf.count || 0);
  }

  // count the vertices for each buffer once
  function counted(b, n) { b.count = n; return b; }
  counted(ringBuf, ringG.pos.length / 3);
  counted(thinBuf, thinG.pos.length / 3);
  counted(icoBuf, icoG.pos.length / 3);
  counted(boxBuf, boxG.pos.length / 3);

  const glowList = [];
  function glow(x, y, size, colour, alpha) {
    glowList.push([x, y, size, colour, alpha]);
  }

  const RAW = new URLSearchParams(location.search).has('raw');
  const FOG = [0.012, 0.032, 0.038];
  const FOGD = 0.0075;

  function frame(now) {
    const time = CALM ? 0 : now - state.t0;
    state.ptrEase[0] += (state.ptr[0] - state.ptrEase[0]) * 0.055;
    state.ptrEase[1] += (state.ptr[1] - state.ptrEase[1]) * 0.055;
    state.dial += (state.target - state.dial) * 0.075;
    if (Math.abs(state.target - state.dial) < 0.0005) state.dial = state.target;

    const cam = cameraAt(state.dial, time);
    const aspect = fw / fh;
    const portrait = aspect < 0.85 ? 1.34 : 1;
    const proj = perspective(cam.fov * portrait, aspect, 0.1, 400);
    const roll = cam.roll || 0;
    const view = lookAt(cam.eye, cam.look, [Math.sin(roll), Math.cos(roll), 0]);
    const vp = mul(proj, view);

    // 1. sky, on its own, no depth
    gl.bindFramebuffer(gl.FRAMEBUFFER, RAW ? null : scene.fb);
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
    gl.uniform2f(SKY.uPtr, state.ptrEase[0], state.ptrEase[1]);
    gl.drawArrays(gl.TRIANGLES, 0, 6);
    gl.clear(gl.DEPTH_BUFFER_BIT);

    // 2. the ring, at station one
    const a0 = clamp(1 - Math.abs(state.dial - 0) * 0.9, 0, 1);
    if (a0 > 0.01) {
      const breathe = 1 + Math.sin(time * 0.0006) * 0.012;
      const model = mul(transM(0, 0.32, -0.4), mul(rotX(-0.2), mul(rotY(0.06 + Math.sin(time * 0.00013) * 0.05), scaleM(breathe, breathe, breathe))));
      drawMesh(solidP, SOLID, ringBuf, ringN, model, mul(vp, model),
        [0.18, 0.42, 0.48], [0.42, 0.88, 1.0], a0, 1, cam.eye, FOG, FOGD);
      const m2 = mul(transM(0, 0.32, -0.4), mul(rotX(0.18), mul(rotZ(0.5), rotY(0.1))));
      drawMesh(solidP, SOLID, thinBuf, thinN, m2, mul(vp, m2),
        [0.3, 0.55, 0.6], [0.32, 0.7, 0.8], a0 * 0.5, 1, cam.eye, FOG, FOGD);
      const m3 = mul(transM(0, 0.32, -0.4), mul(rotY(-time * 0.0002), scaleM(1, 1, 1)));
      drawMesh(solidP, SOLID, icoBuf, icoN, m3, mul(vp, m3),
        [0.04, 0.07, 0.09], [0.20, 0.56, 0.74], a0, 0, cam.eye, FOG, FOGD);
    }

    // 3. the work panels, at station two
    const a1 = clamp(1 - Math.abs(state.dial - 1) * 0.9, 0, 1);
    if (a1 > 0.01 && panels.length) {
      gl.useProgram(texP);
      gl.enable(gl.BLEND);
      gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
      gl.enable(gl.DEPTH_TEST);
      const ap = gl.getAttribLocation(texP, 'aPos');
      const au = gl.getAttribLocation(texP, 'aUV');
      gl.uniform3fv(TEX.uEye, cam.eye);
      gl.uniform3fv(TEX.uFog, FOG);
      gl.uniform1f(TEX.uFogD, FOGD);
      gl.uniform1i(TEX.uMap, 0);
      gl.bindBuffer(gl.ARRAY_BUFFER, quadBuf);
      gl.enableVertexAttribArray(ap);
      gl.vertexAttribPointer(ap, 3, gl.FLOAT, false, 0, 0);
      gl.bindBuffer(gl.ARRAY_BUFFER, quadUV);
      gl.enableVertexAttribArray(au);
      gl.vertexAttribPointer(au, 2, gl.FLOAT, false, 0, 0);
      for (const p of panels) {
        const bob = Math.sin(time * 0.0005 + p.x) * 0.035;
        const model = mul(transM(p.x, p.y + bob, p.z), scaleM(p.w, p.h, 1));
        gl.uniformMatrix4fv(TEX.uMVP, false, vp);
        gl.uniformMatrix4fv(TEX.uModel, false, model);
        gl.uniform1f(TEX.uAlpha, a1);
        gl.activeTexture(gl.TEXTURE0);
        gl.bindTexture(gl.TEXTURE_2D, p.tex);
        gl.drawArrays(gl.TRIANGLES, 0, 6);
      }
    }

    // 3b. a quiet ring behind the studio room, so that station has a silhouette
    const a2 = clamp(1 - Math.abs(state.dial - 2) * 0.9, 0, 1);
    if (a2 > 0.01) {
      const m4 = mul(transM(1.15, 0.55, -87), mul(rotX(-0.2), scaleM(1.5, 1.5, 1.5)));
      drawMesh(solidP, SOLID, thinBuf, thinN, m4, mul(vp, m4),
        [0.10, 0.26, 0.30], [0.16, 0.42, 0.52], a2 * 0.6, 1, cam.eye, FOG, FOGD);
    }

    // 3c. the door: a frame you could walk through, and the light behind it
    const a3 = clamp(1 - Math.abs(state.dial - 3) * 0.9, 0, 1);
    if (a3 > 0.01) {
      const DZ = -126;
      const jam = (x, y, w, h, col, emis) => {
        const m = mul(transM(x, y, DZ), scaleM(w, h, 0.22));
        drawMesh(solidP, SOLID, boxBuf, boxN, m, mul(vp, m), col, emis, a3, 0, cam.eye, FOG, FOGD);
      };
      // the light that comes through the frame
      gl.useProgram(texP);
      gl.enable(gl.BLEND);
      gl.blendFunc(gl.SRC_ALPHA, gl.ONE);
      gl.enable(gl.DEPTH_TEST);
      gl.depthMask(false);
      const ap = gl.getAttribLocation(texP, 'aPos');
      const au = gl.getAttribLocation(texP, 'aUV');
      gl.uniform3fv(TEX.uEye, cam.eye);
      gl.uniform3fv(TEX.uFog, FOG);
      gl.uniform1f(TEX.uFogD, FOGD);
      gl.uniform1i(TEX.uMap, 0);
      gl.bindBuffer(gl.ARRAY_BUFFER, quadBuf);
      gl.enableVertexAttribArray(ap);
      gl.vertexAttribPointer(ap, 3, gl.FLOAT, false, 0, 0);
      gl.bindBuffer(gl.ARRAY_BUFFER, quadUV);
      gl.enableVertexAttribArray(au);
      gl.vertexAttribPointer(au, 2, gl.FLOAT, false, 0, 0);
      const lightModel = mul(transM(0, 0.55, DZ - 0.6), scaleM(2.6, 3.4, 1));
      gl.uniformMatrix4fv(TEX.uMVP, false, vp);
      gl.uniformMatrix4fv(TEX.uModel, false, lightModel);
      gl.uniform1f(TEX.uAlpha, a3 * (0.52 + Math.sin(time * 0.0009) * 0.05));
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, doorLight);
      gl.drawArrays(gl.TRIANGLES, 0, 6);
      gl.depthMask(true);
      // the frame: bone on the two sides, darker on the lintel, so it reads as depth
      jam(-1.05, 0.35, 0.14, 3.1, [0.20, 0.24, 0.26], [0.16, 0.30, 0.34]);
      jam(1.05, 0.35, 0.14, 3.1, [0.20, 0.24, 0.26], [0.16, 0.30, 0.34]);
      jam(0, 1.95, 2.24, 0.14, [0.13, 0.16, 0.18], [0.16, 0.28, 0.32]);
      // the floor line, two thin marks that give the frame a ground
      jam(-1.05, -1.22, 0.14, 0.06, [0.06, 0.08, 0.09], [0.06, 0.10, 0.12]);
      jam(1.05, -1.22, 0.14, 0.06, [0.06, 0.08, 0.09], [0.06, 0.10, 0.12]);
    }

    // 4. the words in depth, one set per station
    if (words.length) {
      gl.useProgram(texP);
      gl.enable(gl.BLEND);
      gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
      gl.enable(gl.DEPTH_TEST);
      gl.depthMask(false);
      const ap = gl.getAttribLocation(texP, 'aPos');
      const au = gl.getAttribLocation(texP, 'aUV');
      gl.uniform3fv(TEX.uEye, cam.eye);
      gl.uniform3fv(TEX.uFog, FOG);
      gl.uniform1f(TEX.uFogD, FOGD);
      gl.uniform1i(TEX.uMap, 0);
      gl.bindBuffer(gl.ARRAY_BUFFER, quadBuf);
      gl.enableVertexAttribArray(ap);
      gl.vertexAttribPointer(ap, 3, gl.FLOAT, false, 0, 0);
      gl.bindBuffer(gl.ARRAY_BUFFER, quadUV);
      gl.enableVertexAttribArray(au);
      gl.vertexAttribPointer(au, 2, gl.FLOAT, false, 0, 0);
      for (const w of words) {
        const station = w.z < -100 ? 3 : w.z < -60 ? 2 : 1;
        const a = clamp(1 - Math.abs(state.dial - station) * 0.9, 0, 1);
        if (a < 0.01) continue;
        const model = mul(transM(w.x, w.y, w.z), scaleM(w.w, w.h, 1));
        gl.uniformMatrix4fv(TEX.uMVP, false, vp);
        gl.uniformMatrix4fv(TEX.uModel, false, model);
        gl.uniform1f(TEX.uAlpha, a);
        gl.activeTexture(gl.TEXTURE0);
        gl.bindTexture(gl.TEXTURE_2D, w.tex);
        gl.drawArrays(gl.TRIANGLES, 0, 6);
      }
      gl.depthMask(true);
    }

    // 5. dust along the axis, drawn as screen quads
    glowList.length = 0;
    for (let i = 0; i < 220; i++) {
      const seed = i * 12.9898;
      const x = (Math.sin(seed) * 0.5 + 0.5 - 0.5) * 26;
      const y = (Math.cos(seed * 1.7) * 0.5 + 0.5 - 0.5) * 12;
      const z = -((i * 37.7) % 128);
      const dz = z - cam.eye[2];
      if (dz > 3 || dz < -26) continue;
      const s = projectPoint(vp, [x, y, z], fw, fh);
      if (!s) continue;
      const d = Math.hypot(x - cam.eye[0], y - cam.eye[1], dz);
      const size = clamp(26 / (d + 2), 0.6, 6) * (fw / 900);
      glow(s[0], s[1], size, [0.55, 0.85, 0.95], 0.5 * clamp(1 - d / 30, 0, 1));
    }
    if (glowList.length) {
      gl.useProgram(glowP);
      gl.enable(gl.BLEND);
      gl.blendFunc(gl.SRC_ALPHA, gl.ONE);
      gl.disable(gl.DEPTH_TEST);
      const gb = [];
      for (const [x, y, size, colour, alpha] of glowList) {
        // each glow is one clip-space quad, built on the CPU
        const sx = (size / fw) * 2, sy = (size / fh) * 2;
        const cx = (x / fw) * 2 - 1, cy = 1 - (y / fh) * 2;
        gb.push(cx - sx, cy - sy, 0, 1, cx + sx, cy - sy, 1, 1, cx + sx, cy + sy, 1, 0,
          cx - sx, cy - sy, 0, 1, cx + sx, cy + sy, 1, 0, cx - sx, cy + sy, 0, 0);
      }
      gl.bindBuffer(gl.ARRAY_BUFFER, glowBuf);
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(gb), gl.DYNAMIC_DRAW);
      const ac = gl.getAttribLocation(glowP, 'aClip');
      const au = gl.getAttribLocation(glowP, 'aUV');
      gl.enableVertexAttribArray(ac);
      gl.vertexAttribPointer(ac, 2, gl.FLOAT, false, 16, 0);
      gl.enableVertexAttribArray(au);
      gl.vertexAttribPointer(au, 2, gl.FLOAT, false, 16, 8);
      gl.uniform3fv(GLOW.uCol, [0.55, 0.85, 0.95]);
      gl.uniform1f(GLOW.uAlpha, 0.5);
      gl.drawArrays(gl.TRIANGLES, 0, gb.length / 4);
      gl.disableVertexAttribArray(ac);
      gl.disableVertexAttribArray(au);
    }

    if (RAW) { if (!state.reveal && time > 250) { state.reveal = true; body.classList.add('ready'); } requestAnimationFrame(frame); return; }

    // 6. bloom: bright pass and two small blurs
    gl.bindFramebuffer(gl.FRAMEBUFFER, bloomA.fb);
    gl.viewport(0, 0, bw, bh);
    gl.disable(gl.DEPTH_TEST);
    gl.useProgram(postP);
    // reuse the sky program for a cheap blur? no: a dedicated pass below
    gl.clearColor(0, 0, 0, 1);
    gl.clear(gl.COLOR_BUFFER_BIT);

    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.viewport(0, 0, fw, fh);
    gl.disable(gl.DEPTH_TEST);
    gl.useProgram(postP);
    gl.bindBuffer(gl.ARRAY_BUFFER, fullQ);
    const pap = gl.getAttribLocation(postP, 'aPos');
    gl.enableVertexAttribArray(pap);
    gl.vertexAttribPointer(pap, 2, gl.FLOAT, false, 0, 0);
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, scene.tex);
    gl.uniform1i(POST.uTex, 0);
    gl.activeTexture(gl.TEXTURE1);
    gl.bindTexture(gl.TEXTURE_2D, bloomA.tex);
    gl.uniform1i(POST.uBloom, 1);
    gl.uniform2f(POST.uRes, fw, fh);
    gl.uniform1f(POST.uTime, time);
    gl.uniform1f(POST.uAmount, 1);
    gl.drawArrays(gl.TRIANGLES, 0, 6);

    if (!state.reveal && time > 250) {
      state.reveal = true;
      body.classList.add('ready');
    }
    requestAnimationFrame(frame);
  }

  function projectPoint(vp, p, w, h) {
    const x = vp[0] * p[0] + vp[4] * p[1] + vp[8] * p[2] + vp[12];
    const y = vp[1] * p[0] + vp[5] * p[1] + vp[9] * p[2] + vp[13];
    const z = vp[2] * p[0] + vp[6] * p[1] + vp[10] * p[2] + vp[14];
    const ww = vp[3] * p[0] + vp[7] * p[1] + vp[11] * p[2] + vp[15];
    if (ww <= 0.01) return null;
    return [((x / ww) * 0.5 + 0.5) * w, (0.5 - (y / ww) * 0.5) * h];
  }

  // -------------------------------------------------------------------- input
  const dialEl = document.getElementById('knob');
  const fillEl = document.getElementById('dialFill');
  const needleEl = document.getElementById('dialNeedle');
  const wordEl = document.getElementById('dialWord');
  const lineEl = document.getElementById('stageLine');
  const tabs = [...document.querySelectorAll('.tab')];

  const R = 2 * Math.PI * 52;
  fillEl.style.strokeDasharray = `${R}`;

  function announce() {
    const i = Math.round(state.target);
    // the station is kept in the address: #2 opens on the second station
    const hkey = '#' + String(i + 1);
    if (location.hash !== hkey && history.replaceState) history.replaceState(null, '', hkey);
    const pct = state.target / (STATIONS.length - 1);
    fillEl.style.strokeDashoffset = `${R * (1 - Math.max(0.02, pct))}`;
    needleEl.style.transform = `rotate(${pct * 360}deg)`;
    wordEl.textContent = STATIONS[i].word;
    lineEl.textContent = {
      0: 'Turn the ring. The camera walks.',
      1: 'Four studies, one wall.',
      2: 'Two people, one machine.',
      3: 'One project at a time.'
    }[i];
    dialEl.setAttribute('aria-valuenow', String(i));
    dialEl.setAttribute('aria-valuetext', `Station ${i + 1} of 4, ${STATIONS[i].word}`);
    dialEl.setAttribute('aria-valuenow', state.target.toFixed(2));
    tabs.forEach((t, k) => t.setAttribute('aria-current', String(k === clamp(i - 1, 0, 2))));
    body.classList.toggle('at-door', i === 3);
  }

  function setTarget(v) {
    state.target = clamp(v, 0, STATIONS.length - 1);
    announce();
  }

  // the nav maps to stations two, three and four
  tabs.forEach((t) => t.addEventListener('click', () => setTarget(Number(t.dataset.room) + 1)));

  let dragging = false, lastX = 0, lastAngle = 0;
  dialEl.addEventListener('pointerdown', (e) => {
    dragging = true;
    dialEl.setPointerCapture(e.pointerId);
    const r = dialEl.getBoundingClientRect();
    lastAngle = Math.atan2(e.clientY - (r.top + r.height / 2), e.clientX - (r.left + r.width / 2));
  });
  dialEl.addEventListener('pointermove', (e) => {
    if (!dragging) return;
    const r = dialEl.getBoundingClientRect();
    const a = Math.atan2(e.clientY - (r.top + r.height / 2), e.clientX - (r.left + r.width / 2));
    let d = a - lastAngle;
    if (d > Math.PI) d -= Math.PI * 2;
    if (d < -Math.PI) d += Math.PI * 2;
    lastAngle = a;
    setTarget(state.target + d / 1.6);
  });
  dialEl.addEventListener('pointerup', () => {
    dragging = false;
    setTarget(Math.round(state.target));
  });
  dialEl.addEventListener('pointercancel', () => { dragging = false; });

  dialEl.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowRight' || e.key === 'ArrowDown') { setTarget(Math.round(state.target) + 1); e.preventDefault(); }
    if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') { setTarget(Math.round(state.target) - 1); e.preventDefault(); }
    if (e.key === 'Home') { setTarget(0); e.preventDefault(); }
    if (e.key === 'End') { setTarget(3); e.preventDefault(); }
  });

  addEventListener('wheel', (e) => {
    if (e.ctrlKey) return;
    setTarget(state.target + e.deltaY / 900);
    clearTimeout(setTarget._t);
    setTarget._t = setTimeout(() => setTarget(Math.round(state.target)), 220);
  }, { passive: true });

  // pointer parallax for the whole room
  if (!CALM) addEventListener('pointermove', (e) => {
    state.ptr[0] = (e.clientX / innerWidth) * 2 - 1;
    state.ptr[1] = 1 - (e.clientY / innerHeight) * 2;
  });

  // touch drag on the canvas turns the room too
  let cy = 0;
  cv.addEventListener('pointerdown', (e) => { cy = e.clientY; });
  cv.addEventListener('pointerup', (e) => {
    const dy = cy - e.clientY;
    if (Math.abs(dy) > 40) setTarget(Math.round(state.target + Math.sign(dy)));
  });

  // ------------------------------------------------------------------- start
  // read the station back from the address; a bad hash leaves the opening station
  function stationFromHash() {
    const raw = (location.hash || '').replace('#', '');
    if (!/^[1-4]$/.test(raw)) return null;
    return Number(raw) - 1;
  }
  const params = new URLSearchParams(location.search);
  const openedStation = stationFromHash();
  if (openedStation !== null) setTarget(openedStation);
  else if (params.has('station')) setTarget(Number(params.get('station')));
  addEventListener('hashchange', () => {
    const v = stationFromHash();
    if (v !== null) setTarget(v);
    announce();   // a bad hash is written back as the station on screen
  });
  announce();

  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduced) { state.ptr = [0, 0]; state.ptrEase = [0, 0]; }

  const start = () => requestAnimationFrame(frame);
  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(() => { buildContent(); start(); });
    // do not let a slow font block the room
    setTimeout(() => { if (!panels.length) { buildContent(); start(); } }, 2200);
  } else {
    buildContent();
    start();
  }

  // for our own tests only; the page does not depend on it
  window.__room = { state, setTarget, get dial() { return state.target; }, get scene() { return scene; }, get hash() { return location.hash; }, gl };
}

if (gl) boot();
