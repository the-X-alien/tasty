// stage.js — the 3D stage of the one-thread page.
//
// One canvas, one flight. The camera starts in a field of boulders, drops past
// a standing body and travels on through a green grove, a hot room, a hall of
// work panels, a red threshold and a tunnel of fibres, out into the void.
//
// The scenery is generated here (world.js), the body comes from Blender
// (assets/figure.glb), and the light — thread, portals, dust, bloom, depth
// blur, grain, flash — is drawn around them. Nothing is loaded from another
// host. MIT.

import { loadGLB } from './model.js';
import {
  makeRock, makeTerrain, rockField, PANELS, PORTALS, KEYS,
  BODY_STAND, BODY_FLY, placeAt
} from './world.js';

const JOINTS = 20;

// ── shaders ──────────────────────────────────────────────────

const VS_SOLID = `
attribute vec3 aPos;
attribute vec3 aNrm;
uniform mat4 uMVP;
uniform mat4 uModel;
uniform mat3 uNrmMat;
varying vec3 vN;
varying vec3 vP;
void main() {
  vec4 world = uModel * vec4(aPos, 1.0);
  vP = world.xyz;
  vN = normalize(uNrmMat * aNrm);
  gl_Position = uMVP * vec4(aPos, 1.0);
}`;

// Stone and ground share one lit shader. The alpha channel carries the view
// distance, so the depth blur in the last pass knows what is near.
const FS_SOLID = `
precision highp float;
uniform vec3 uEye;
uniform vec3 uBase;
uniform vec3 uSky;
uniform vec3 uGround;
uniform vec3 uLight;
uniform vec3 uFog;
uniform float uFogD;
uniform float uDim;
uniform float uGroundFlag;
varying vec3 vN;
varying vec3 vP;
void main() {
  vec3 N = normalize(vN);
  vec3 V = normalize(uEye - vP);
  float sky = 0.5 + 0.5 * N.y;
  vec3 amb = mix(uGround, uSky, sky);
  vec3 L = normalize(vec3(0.35, 0.75, 0.55));
  float lit = max(dot(N, L), 0.0);
  // the light of the room is in front of the stone: it rims every edge
  float rim = pow(1.0 - abs(dot(N, V)), 2.4);
  float front = pow(max(dot(N, normalize(vec3(0.0, 0.05, 1.0))), 0.0), 1.4);
  vec3 col = uBase * (0.24 + 1.30 * lit) + uBase * amb * 2.2;
  col += uLight * rim * 0.55 * uDim;
  col += uLight * front * 0.10 * uDim;
  float d = length(vP - uEye);
  float fog = 1.0 - exp(-pow(d * uFogD, 2.0));
  col = mix(col, uFog, clamp(fog, 0.0, 1.0));
  // the ground takes more air than the stones do
  col *= mix(1.0, 0.7, uGroundFlag * 0.5);
  gl_FragColor = vec4(col, clamp(d / 260.0, 0.0, 1.0));
}`;

const VS_SKY = `
attribute vec2 aXY;
varying vec2 vUV;
void main() {
  vUV = aXY;
  gl_Position = vec4(aXY * 2.0 - 1.0, 0.0, 1.0);
}`;

const FS_SKY = `
precision highp float;
uniform vec3 uTop;
uniform vec3 uHorizon;
uniform vec3 uBottom;
uniform vec3 uNebA;
uniform vec3 uNebB;
uniform float uStars;
uniform float uTime;
varying vec2 vUV;
float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
void main() {
  float y = vUV.y;
  vec3 col = mix(uBottom, uHorizon, smoothstep(-0.05, 0.72, y));
  col = mix(col, uTop, smoothstep(0.45, 1.0, y));
  // one broad source low in the frame, the way a fire lights a room
  float core = 1.0 - smoothstep(0.0, 0.9, length((vUV - vec2(0.5, 0.46)) * vec2(0.9, 1.5)));
  col += uHorizon * pow(core, 2.6) * 0.5;
  // two wide clouds of colour, one each side of the frame
  float a = 1.0 - smoothstep(0.0, 0.85, length((vUV - vec2(0.28, 0.42)) * vec2(1.1, 1.6)));
  float b = 1.0 - smoothstep(0.0, 0.9, length((vUV - vec2(0.74, 0.5)) * vec2(1.0, 1.5)));
  col += uNebA * a * 0.16 + uNebB * b * 0.12;
  // stars, fixed, quiet
  vec2 px = floor(vUV * vec2(520.0, 700.0));
  float st = step(0.9986, hash(px)) * (0.6 + 0.4 * hash(px + 3.0));
  col += vec3(st) * uStars * 0.8;
  gl_FragColor = vec4(col, 1.0);
}`;

const VS_FIGURE = `
attribute vec3 aPos;
attribute vec3 aNrm;
attribute vec4 aJoint;
attribute vec4 aWeight;
uniform mat4 uMVP;
uniform mat4 uModel;
uniform mat4 uJoints[${JOINTS}];
varying vec3 vN;
varying vec3 vP;
varying float vH;
void main() {
  vH = aPos.y;
  mat4 skin = uJoints[int(min(aJoint.x, 19.0))] * aWeight.x
            + uJoints[int(min(aJoint.y, 19.0))] * aWeight.y
            + uJoints[int(min(aJoint.z, 19.0))] * aWeight.z
            + uJoints[int(min(aJoint.w, 19.0))] * aWeight.w;
  vec4 local = uModel * skin * vec4(aPos, 1.0);
  vP = local.xyz;
  vN = normalize((uModel * skin * vec4(aNrm, 0.0)).xyz);
  gl_Position = uMVP * skin * vec4(aPos, 1.0);
}`;

const FS_FIGURE = `
precision highp float;
uniform vec3 uEye;
uniform vec3 uBase;
uniform vec3 uSky;
uniform vec3 uLight;
uniform vec3 uFog;
uniform float uFogD;
uniform float uMix;
varying vec3 vN;
varying vec3 vP;
varying float vH;
void main() {
  vec3 N = normalize(vN);
  vec3 V = normalize(uEye - vP);
  vec3 L = normalize(vec3(-0.3, 0.85, 0.6));
  float lit = max(dot(N, L), 0.0);
  float sky = 0.5 + 0.5 * N.y;
  float back = pow(max(dot(N, normalize(vec3(0.0, 0.1, -1.0))), 0.0), 1.6);
  float rim = pow(1.0 - abs(dot(N, V)), 2.6);

  // Dressed, not a mannequin: the bind-pose height decides what a part is.
  // bone shirt above the hip, graphite trousers below, skin on head and hands.
  vec3 cloth = vec3(0.88, 0.85, 0.79);
  vec3 trouser = vec3(0.26, 0.27, 0.30);
  vec3 skin = vec3(0.58, 0.44, 0.36);
  vec3 alb = mix(trouser, cloth, smoothstep(0.80, 1.02, vH));
  float head = smoothstep(1.52, 1.60, vH);
  float hands = smoothstep(0.86, 0.92, vH) * (1.0 - smoothstep(1.02, 1.08, vH));
  alb = mix(alb, skin, max(head, hands * 0.8));

  vec3 col = alb * (0.16 + 0.95 * lit + mix(0.10, 0.30, sky));
  // crease shading: the fold under the ribs and behind the knees keeps the form readable
  float fold = 0.92 + 0.08 * sin(vH * 34.0);
  col *= fold;
  // it stands in its own shadow near the floor
  col *= mix(0.45, 1.0, smoothstep(0.0, 0.55, vH));
  col += uLight * rim * 0.55 * uMix;
  col += uLight * back * 0.20 * uMix;
  float d = length(vP - uEye);
  float fog = 1.0 - exp(-pow(d * uFogD, 2.0));
  col = mix(col, uFog, clamp(fog, 0.0, 1.0));
  gl_FragColor = vec4(col, clamp(d / 260.0, 0.0, 1.0));
}`;

const VS_PANEL = `
attribute vec3 aPos;
attribute vec2 aUV;
uniform mat4 uMVP;
varying vec2 vUV;
varying vec3 vP;
void main() {
  vUV = aUV;
  vP = aPos;
  gl_Position = uMVP * vec4(aPos, 1.0);
}`;

const FS_PANEL = `
precision highp float;
uniform sampler2D tMap;
uniform vec3 uEye;
uniform vec3 uFog;
uniform float uFogD;
uniform float uOn;
varying vec2 vUV;
varying vec3 vP;
void main() {
  vec3 c = texture2D(tMap, vUV).rgb;
  // the screen is not lit by the room: it is the light
  c *= uOn;
  float d = length(vP - uEye);
  float fog = 1.0 - exp(-pow(d * uFogD, 2.0));
  c = mix(c, uFog, clamp(fog, 0.0, 1.0));
  gl_FragColor = vec4(c, clamp(d / 260.0, 0.0, 1.0));
}`;

const VS_FLAT = `
attribute vec2 aXY;
attribute vec4 aCol;
uniform vec2 uRes;
varying vec4 vCol;
void main() {
  vCol = aCol;
  gl_Position = vec4(aXY.x / uRes.x * 2.0 - 1.0, 1.0 - aXY.y / uRes.y * 2.0, 0.0, 1.0);
}`;

const FS_FLAT = `
precision mediump float;
varying vec4 vCol;
void main() {
  gl_FragColor = vec4(vCol.rgb * vCol.a, vCol.a);
}`;

// soft disc: dust, bokeh, the bloom of a portal
const VS_GLOW = `
attribute vec2 aXY;
attribute vec2 aOff;
attribute vec3 aCol;
attribute float aSize;
uniform vec2 uRes;
varying vec2 vOff;
varying vec3 vCol;
void main() {
  vOff = aOff;
  vCol = aCol;
  vec2 p = aXY + aOff * aSize;
  gl_Position = vec4(p.x / uRes.x * 2.0 - 1.0, 1.0 - p.y / uRes.y * 2.0, 0.0, 1.0);
}`;

const FS_GLOW = `
precision mediump float;
varying vec2 vOff;
varying vec3 vCol;
void main() {
  float d = length(vOff) * 2.0;
  float a = pow(max(1.0 - d, 0.0), 2.6);
  gl_FragColor = vec4(vCol * a, a);
}`;

const VS_BRIGHT = VS_SKY;
const FS_BRIGHT = `
precision mediump float;
uniform sampler2D tSrc;
uniform vec2 uTexel;
uniform float uThresh;
uniform float uKnee;
varying vec2 vUV;
void main() {
  vec3 c = vec3(0.0);
  for (int i = 0; i < 4; i++) {
    vec2 o = i == 0 ? vec2(-1.5, -1.0) : i == 1 ? vec2(-0.5, 1.0)
           : i == 2 ? vec2(0.5, -1.0) : vec2(1.5, 1.0);
    c += texture2D(tSrc, vUV + o * uTexel).rgb;
  }
  c *= 0.25;
  float l = max(max(c.r, c.g), c.b);
  float soft = clamp(l - uThresh + uKnee, 0.0, 2.0 * uKnee);
  soft = soft * soft / (4.0 * uKnee + 1e-4);
  float w = max(soft, l - uThresh) / max(l, 1e-4);
  gl_FragColor = vec4(c * w, 1.0);
}`;

const FS_BLUR = `
precision mediump float;
uniform sampler2D tSrc;
uniform vec2 uDir;
varying vec2 vUV;
void main() {
  vec3 c = texture2D(tSrc, vUV).rgb * 0.227027;
  c += (texture2D(tSrc, vUV + uDir * 1.3846).rgb + texture2D(tSrc, vUV - uDir * 1.3846).rgb) * 0.316216;
  c += (texture2D(tSrc, vUV + uDir * 3.2308).rgb + texture2D(tSrc, vUV - uDir * 3.2308).rgb) * 0.070270;
  gl_FragColor = vec4(c, 1.0);
}`;

// the last pass: depth blur, bloom, grade, vignette, grain, flash, letterbox
const FS_POST = `
precision highp float;
uniform sampler2D tColor;
uniform sampler2D tBloom;
uniform vec2 uTexel;
uniform float uFocus;
uniform float uAperture;
uniform float uMaxBlur;
uniform float uBloom;
uniform float uExposure;
uniform float uContrast;
uniform float uSaturation;
uniform float uVignette;
uniform float uGrain;
uniform float uFlash;
uniform vec3 uFlashCol;
uniform float uLetterbox;
uniform vec3 uLift;
uniform vec3 uGain;
uniform float uTime;
uniform float uCA;
varying vec2 vUV;

float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }

vec3 tap(vec2 uv) { return texture2D(tColor, uv).rgb; }

void main() {
  vec4 centre = texture2D(tColor, vUV);
  float depth = centre.a * 260.0;

  // circle of confusion: far from the focus plane, wider blur
  float coc = clamp(abs(depth - uFocus) / max(uFocus, 1.0) * uAperture * 0.55, 0.0, 1.0);
  float radius = coc * uMaxBlur;

  vec3 c = centre.rgb;
  if (radius > 0.6) {
    vec3 sum = c;
    float wsum = 1.0;
    for (int i = 0; i < 18; i++) {
      float a = float(i) * 2.39996;
      float r = sqrt(float(i) + 0.5) / sqrt(18.0);
      vec2 o = vec2(cos(a), sin(a)) * r * radius * uTexel * 1.6;
      vec4 s = texture2D(tColor, vUV + o);
      float sd = s.a * 260.0;
      // near things do not bleed over far ones
      float w = step(sd - 1.5, depth + 2.0);
      sum += s.rgb * w;
      wsum += w;
    }
    c = sum / wsum;
  }

  // a little chromatic edge, only at the frame edge
  float ca = uCA * dot(vUV - 0.5, vUV - 0.5);
  c.r = mix(c.r, tap(vUV + (vUV - 0.5) * ca).r, 0.6);
  c.b = mix(c.b, tap(vUV - (vUV - 0.5) * ca).b, 0.6);

  c += texture2D(tBloom, vUV).rgb * uBloom;

  c *= uExposure;
  c = mix(vec3(0.5), c, uContrast);
  float l = dot(c, vec3(0.2126, 0.7152, 0.0722));
  c = mix(vec3(l), c, uSaturation);
  c = c * uGain + uLift;

  float v = smoothstep(0.34, 0.98, length((vUV - 0.5) * vec2(1.0, 0.92)));
  c *= 1.0 - v * uVignette;

  c += uFlashCol * uFlash;

  // letterbox: the film bars close in at the chapter breaks
  float bar = uLetterbox * 0.5;
  float top = smoothstep(bar, bar + 0.004, vUV.y);
  float bot = smoothstep(bar, bar + 0.004, 1.0 - vUV.y);
  c *= top * bot;

  float n = hash(vUV * vec2(1920.0, 1080.0) + fract(uTime) * 91.0) - 0.5;
  c += n * uGrain;

  gl_FragColor = vec4(max(c, 0.0), 1.0);
}`;

// ── matrix kit ───────────────────────────────────────────────

function perspective(fovy, aspect, near, far) {
  const f = 1 / Math.tan(fovy / 2), nf = 1 / (near - far);
  return new Float32Array([f / aspect, 0, 0, 0, 0, f, 0, 0, 0, 0, (far + near) * nf, -1, 0, 0, 2 * far * near * nf, 0]);
}

function lookAt(eye, center, up) {
  let zx = eye[0] - center[0], zy = eye[1] - center[1], zz = eye[2] - center[2];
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
  for (let r = 0; r < 4; r++) {
    for (let c = 0; c < 4; c++) {
      o[c * 4 + r] = a[r] * b[c * 4] + a[4 + r] * b[c * 4 + 1] + a[8 + r] * b[c * 4 + 2] + a[12 + r] * b[c * 4 + 3];
    }
  }
  return o;
}
function rotY(a) {
  const c = Math.cos(a), s = Math.sin(a);
  return new Float32Array([c, 0, -s, 0, 0, 1, 0, 0, s, 0, c, 0, 0, 0, 0, 1]);
}
function rotX(a) {
  const c = Math.cos(a), s = Math.sin(a);
  return new Float32Array([1, 0, 0, 0, 0, c, s, 0, 0, -s, c, 0, 0, 0, 0, 1]);
}
function rotZ(a) {
  const c = Math.cos(a), s = Math.sin(a);
  return new Float32Array([c, s, 0, 0, -s, c, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1]);
}
function transM(x, y, z) {
  return new Float32Array([1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, x, y, z, 1]);
}
function scaleM(x, y, z) {
  return new Float32Array([x, 0, 0, 0, 0, y, 0, 0, 0, 0, z, 0, 0, 0, 0, 1]);
}
function normalMat(m) {
  return new Float32Array([m[0], m[1], m[2], m[4], m[5], m[6], m[8], m[9], m[10]]);
}

function invert(m) {
  const a00 = m[0], a01 = m[1], a02 = m[2], a03 = m[3];
  const a10 = m[4], a11 = m[5], a12 = m[6], a13 = m[7];
  const a20 = m[8], a21 = m[9], a22 = m[10], a23 = m[11];
  const a30 = m[12], a31 = m[13], a32 = m[14], a33 = m[15];
  const b00 = a00 * a11 - a01 * a10, b01 = a00 * a12 - a02 * a10;
  const b02 = a00 * a13 - a03 * a10, b03 = a01 * a12 - a02 * a11;
  const b04 = a01 * a13 - a03 * a11, b05 = a02 * a13 - a03 * a12;
  const b06 = a20 * a31 - a21 * a30, b07 = a20 * a32 - a22 * a30;
  const b08 = a20 * a33 - a23 * a30, b09 = a21 * a32 - a22 * a31;
  const b10 = a21 * a33 - a23 * a31, b11 = a22 * a33 - a23 * a32;
  const det = b00 * b11 - b01 * b10 + b02 * b09 + b03 * b08 - b04 * b07 + b05 * b06;
  const d = det ? 1 / det : 0;
  return new Float32Array([
    (a11 * b11 - a12 * b10 + a13 * b09) * d,
    (a02 * b10 - a01 * b11 - a03 * b09) * d,
    (a31 * b05 - a32 * b04 + a33 * b03) * d,
    (a22 * b04 - a21 * b05 - a23 * b03) * d,
    (a12 * b08 - a10 * b11 - a13 * b07) * d,
    (a00 * b11 - a02 * b08 + a03 * b07) * d,
    (a32 * b02 - a30 * b05 - a33 * b01) * d,
    (a20 * b05 - a22 * b02 + a23 * b01) * d,
    (a10 * b10 - a11 * b08 + a13 * b06) * d,
    (a01 * b08 - a00 * b10 - a03 * b06) * d,
    (a30 * b04 - a31 * b02 + a33 * b00) * d,
    (a21 * b02 - a20 * b04 - a23 * b00) * d,
    (a11 * b07 - a10 * b09 - a12 * b06) * d,
    (a00 * b09 - a01 * b07 + a02 * b06) * d,
    (a31 * b01 - a30 * b03 - a32 * b00) * d,
    (a20 * b03 - a21 * b01 + a22 * b00) * d
  ]);
}

function turn(rx, ry, rz, sx = 1, sy = 1, sz = 1, tx = 0, ty = 0, tz = 0) {
  let m = mul(rotZ(rz), mul(rotY(ry), rotX(rx)));
  m[0] *= sx; m[1] *= sx; m[2] *= sx;
  m[4] *= sy; m[5] *= sy; m[6] *= sy;
  m[8] *= sz; m[9] *= sz; m[10] *= sz;
  m[12] = tx; m[13] = ty; m[14] = tz;
  return m;
}

// ── small helpers ────────────────────────────────────────────

const smooth = (t) => t * t * (3 - 2 * t);
const mix = (a, b, t) => a + (b - a) * t;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const hex = (s) => {
  const n = parseInt(s.slice(1), 16);
  return [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255];
};
const mixCol = (a, b, t, out) => {
  out[0] = mix(a[0], b[0], t); out[1] = mix(a[1], b[1], t); out[2] = mix(a[2], b[2], t);
  return out;
};

// a Catmull-Rom sample through one array of vectors
function cr(points, t, out) {
  const n = points.length;
  const f = clamp(t, 0, 1) * (n - 1);
  const i = Math.min(n - 2, Math.floor(f));
  const u = f - i;
  const p0 = points[Math.max(0, i - 1)], p1 = points[i], p2 = points[i + 1], p3 = points[Math.min(n - 1, i + 2)];
  const u2 = u * u, u3 = u2 * u;
  for (let c = 0; c < 3; c++) {
    out[c] = 0.5 * (2 * p1[c] + (-p0[c] + p2[c]) * u + (2 * p0[c] - 5 * p1[c] + 4 * p2[c] - p3[c]) * u2 + (-p0[c] + 3 * p1[c] - 3 * p2[c] + p3[c]) * u3);
  }
  return out;
}

// ── the stage ────────────────────────────────────────────────

export function createStage(canvas) {
  const opts = { antialias: false, alpha: false, depth: true, powerPreference: 'high-performance' };
  const gl = canvas.getContext('webgl', opts) || canvas.getContext('experimental-webgl', opts);
  if (!gl) return { ok: false, render() {}, resize() {}, load: async () => 0, loadFigure: async () => 0, setProgress() {}, setPointer() {} };

  function compile(type, src) {
    const s = gl.createShader(type);
    gl.shaderSource(s, src);
    gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s) || 'shader');
    return s;
  }
  function program(vs, fs) {
    const p = gl.createProgram();
    gl.attachShader(p, compile(gl.VERTEX_SHADER, vs));
    gl.attachShader(p, compile(gl.FRAGMENT_SHADER, fs));
    gl.linkProgram(p);
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p) || 'link');
    return p;
  }
  const loc = (p, list) => {
    const o = {};
    for (const k of list) o[k] = k[0] === 'a' ? gl.getAttribLocation(p, k) : gl.getUniformLocation(p, k);
    return o;
  };

  let solidP, skyP, figP, panelP, flatP, glowP, brightP, blurP, postP;
  try {
    solidP = program(VS_SOLID, FS_SOLID);
    skyP = program(VS_SKY, FS_SKY);
    figP = program(VS_FIGURE, FS_FIGURE);
    panelP = program(VS_PANEL, FS_PANEL);
    flatP = program(VS_FLAT, FS_FLAT);
    glowP = program(VS_GLOW, FS_GLOW);
    brightP = program(VS_BRIGHT, FS_BRIGHT);
    blurP = program(VS_SKY, FS_BLUR);
    postP = program(VS_SKY, FS_POST);
  } catch (e) {
    if (window.console) console.warn('stage: shader', e);
    return { ok: false, render() {}, resize() {}, load: async () => 0, loadFigure: async () => 0, setProgress() {}, setPointer() {} };
  }

  const SOLID = loc(solidP, ['aPos', 'aNrm', 'uMVP', 'uModel', 'uNrmMat', 'uEye', 'uBase', 'uSky', 'uGround', 'uLight', 'uFog', 'uFogD', 'uDim', 'uGroundFlag']);
  const SKY = loc(skyP, ['aXY', 'uTop', 'uHorizon', 'uBottom', 'uNebA', 'uNebB', 'uStars', 'uTime']);
  const FIG = loc(figP, ['aPos', 'aNrm', 'aJoint', 'aWeight', 'uMVP', 'uModel', 'uEye', 'uBase', 'uSky', 'uLight', 'uFog', 'uFogD', 'uMix']);
  FIG.j = [];
  for (let i = 0; i < JOINTS; i++) FIG.j.push(gl.getUniformLocation(figP, `uJoints[${i}]`));
  const PAN = loc(panelP, ['aPos', 'aUV', 'uMVP', 'tMap', 'uEye', 'uFog', 'uFogD', 'uOn']);
  const FLAT = loc(flatP, ['aXY', 'aCol', 'uRes']);
  const GLOW = loc(glowP, ['aXY', 'aOff', 'aCol', 'aSize', 'uRes']);
  const BRIGHT = loc(brightP, ['aXY', 'tSrc', 'uTexel', 'uThresh', 'uKnee']);
  const BLUR = loc(blurP, ['aXY', 'tSrc', 'uDir']);
  const POST = loc(postP, ['aXY', 'tColor', 'tBloom', 'uTexel', 'uFocus', 'uAperture', 'uMaxBlur', 'uBloom', 'uExposure', 'uContrast', 'uSaturation', 'uVignette', 'uGrain', 'uFlash', 'uFlashCol', 'uLetterbox', 'uLift', 'uGain', 'uTime', 'uCA']);

  // ── state ──────────────────────────────────────────────────
  const state = { p: 0, px: 0, py: 0, tx: 0, ty: 0, w: 1, h: 1, dpr: 1, time: 0 };
  const look = {
    top: [0, 0, 0], horizon: [0, 0, 0], bottom: [0, 0, 0], nebA: [0, 0, 0], nebB: [0, 0, 0],
    fog: [0, 0, 0], fogD: 0.01, sky: [0, 0, 0], ground: [0, 0, 0], light: [1, 1, 1],
    base: [0.05, 0.05, 0.05], stars: 1, exposure: 1, contrast: 1, saturation: 1,
    bloom: 1, threshold: 1, streak: 0.4, streakTint: [1, 0.3, 0.2],
    aperture: 5, farMax: 3, nearMax: 10, grain: 0.07, vignette: 0.6,
    dust: [1, 1, 1], dustAmt: 0.8, flashCol: [1, 1, 1]
  };
  let parts = [];
  let body = null;
  let ready = false;
  let rocksGeo = [], terrainGeo = null, panelTextures = [], panelGeo = [];

  // ── framebuffers ───────────────────────────────────────────
  let scene = null, bloomA = null, bloomB = null, fw = 1, fh = 1, bw = 1, bh = 1;

  function texture(w, h) {
    const t = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, t);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    return t;
  }

  function target(w, h, withDepth) {
    const tex = texture(w, h);
    const fb = gl.createFramebuffer();
    gl.bindFramebuffer(gl.FRAMEBUFFER, fb);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tex, 0);
    let depth = null;
    if (withDepth) {
      depth = gl.createRenderbuffer();
      gl.bindRenderbuffer(gl.RENDERBUFFER, depth);
      gl.renderbufferStorage(gl.RENDERBUFFER, gl.DEPTH_COMPONENT16, w, h);
      gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, depth);
    }
    const ok = gl.checkFramebufferStatus(gl.FRAMEBUFFER) === gl.FRAMEBUFFER_COMPLETE;
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    return { fb, tex, depth, w, h, ok };
  }

  function free(t) {
    if (!t) return;
    gl.deleteFramebuffer(t.fb);
    gl.deleteTexture(t.tex);
    if (t.depth) gl.deleteRenderbuffer(t.depth);
  }

  // ── buffers ────────────────────────────────────────────────
  const quad = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, quad);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([0, 0, 1, 0, 0, 1, 0, 1, 1, 0, 1, 1]), gl.STATIC_DRAW);

  const ribbonBuf = gl.createBuffer();
  const ribbonData = new Float32Array(20000 * 6);

  const glowBuf = gl.createBuffer();
  const glowColBuf = gl.createBuffer();

  gl.enable(gl.DEPTH_TEST);
  gl.depthFunc(gl.LEQUAL);
  gl.disable(gl.CULL_FACE);

  function resize() {
    state.dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    state.w = canvas.clientWidth || window.innerWidth || 1;
    state.h = canvas.clientHeight || window.innerHeight || 1;
    canvas.width = Math.round(state.w * state.dpr);
    canvas.height = Math.round(state.h * state.dpr);
    fw = canvas.width; fh = canvas.height;
    bw = Math.max(2, Math.round(fw / 3)); bh = Math.max(2, Math.round(fh / 3));
    free(scene); free(bloomA); free(bloomB);
    scene = target(fw, fh, true);
    bloomA = target(bw, bh, false);
    bloomB = target(bw, bh, false);
    gl.viewport(0, 0, fw, fh);
  }

  // ── geometry upload ────────────────────────────────────────
  function buffer(data, target) {
    const b = gl.createBuffer();
    gl.bindBuffer(target, b);
    gl.bufferData(target, data, gl.STATIC_DRAW);
    return b;
  }
  function uploadSolid(g) {
    return { pos: buffer(g.pos, gl.ARRAY_BUFFER), nrm: buffer(g.nrm, gl.ARRAY_BUFFER), count: g.count };
  }
  function uploadPart(part) {
    const pos = buffer(part.positions, gl.ARRAY_BUFFER);
    const nrm = buffer(part.normals || part.positions, gl.ARRAY_BUFFER);
    const idx = buffer(part.indices, gl.ELEMENT_ARRAY_BUFFER);
    const big = part.indices instanceof Uint32Array;
    return { pos, nrm, idx, count: part.indices.length, type: big ? gl.UNSIGNED_INT : gl.UNSIGNED_SHORT };
  }
  function uploadSkinned(part) {
    return {
      pos: buffer(part.positions, gl.ARRAY_BUFFER),
      nrm: buffer(part.normals || part.positions, gl.ARRAY_BUFFER),
      jnt: buffer(Float32Array.from(part.joints), gl.ARRAY_BUFFER),
      wgt: buffer(part.weights, gl.ARRAY_BUFFER),
      idx: buffer(part.indices, gl.ELEMENT_ARRAY_BUFFER),
      jointType: gl.FLOAT,
      count: part.indices.length,
      type: part.indices instanceof Uint32Array ? gl.UNSIGNED_INT : gl.UNSIGNED_SHORT
    };
  }

  // ── the panels are drawn, not photographed ─────────────────
  function drawPanelArt(i) {
    const c = document.createElement('canvas');
    c.width = 640; c.height = 400;
    const x = c.getContext('2d');
    const pal = [
      [[0.10, 0.22, 0.60], [0.42, 0.68, 1.0]],
      [[0.03, 0.36, 0.32], [0.30, 0.92, 0.78]],
      [[0.44, 0.06, 0.13], [1.0, 0.28, 0.34]],
      [[0.22, 0.10, 0.44], [0.76, 0.48, 1.0]]
    ][i % 4];
    const [deep, hot] = pal.map((p) => p.map((v) => Math.round(v * 255)));
    const g = x.createLinearGradient(0, 0, 0, c.height);
    g.addColorStop(0, `rgb(${deep.map((v) => Math.round(v * 0.8)).join(',')})`);
    g.addColorStop(1, '#040405');
    x.fillStyle = g;
    x.fillRect(0, 0, c.width, c.height);

    // a dashboard of bars and a line, in the study's own light
    x.fillStyle = 'rgba(255,255,255,0.08)';
    x.fillRect(28, 24, c.width - 56, 2);
    x.fillRect(28, 56, 150, 8);
    x.fillStyle = `rgba(${hot.join(',')},0.9)`;
    for (let b = 0; b < 26; b++) {
      const h = 18 + Math.abs(Math.sin(b * 1.7 + i)) * 96;
      x.fillRect(40 + b * 21, 320 - h, 8, h);
    }
    x.strokeStyle = `rgba(${hot.join(',')},0.95)`;
    x.lineWidth = 4;
    x.beginPath();
    for (let s = 0; s <= 60; s++) {
      const u = s / 60;
      x.lineTo(320 + u * 280, 150 + Math.sin(u * 8 + i * 2) * 42 * (1 - u * 0.4));
    }
    x.stroke();
    x.fillStyle = 'rgba(255,255,255,0.75)';
    x.fillRect(40, 74, 240, 3);
    x.fillRect(40, 86, 180, 3);
    x.fillRect(40, 98, 210, 3);
    const tex = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, c);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    return tex;
  }

  // ── the body ───────────────────────────────────────────────
  async function load(url) {
    // the old stone export is no longer needed; the world is generated
    return 0;
  }

  async function loadFigure(url) {
    const raw = await loadGLB(url);
    const part = raw.find((p) => p.rig) || raw[0];
    if (!part || !part.rig) return 0;
    const rig = part.rig;
    body = {
      part,
      gpu: uploadSkinned(part),
      rig,
      index: new Map(rig.names.map((n, i) => [n, i])),
      invMesh: invert(rig.meshWorld),
      joints: new Float32Array(rig.names.length * 16),
      names: rig.names.length
    };
    return part.positions.length / 3;
  }

  function pose(t) {
    if (!body) return;
    const b = Math.sin(t * 0.0011);
    const s = Math.sin(t * 0.00037);
    const h = Math.sin(t * 0.00021 + 1.7);
    const turns = new Array(body.names).fill(null);
    const put = (name, m) => {
      const i = body.index.get(name);
      if (i !== undefined) turns[i] = m;
    };
    put('hips', turn(0, s * 0.015, 0, 1, 1, 1, 0, 0.004 * b, 0));
    put('spine', turn(b * 0.006, 0, s * 0.006));
    put('spine1', turn(b * 0.006, h * 0.02, -s * 0.006));
    put('chest', turn(-b * 0.012, s * 0.02, 0, 1 + 0.008 * b, 1, 1 + 0.010 * b));
    put('neck', turn(b * 0.004, -h * 0.03, 0));
    put('head', turn(-b * 0.01, h * 0.10, h * 0.02));
    put('shoulder.L', turn(0, 0, -b * 0.008));
    put('shoulder.R', turn(0, 0, b * 0.008));
    put('upper_arm.L', turn(b * 0.008, 0, 0.015 + s * 0.012));
    put('upper_arm.R', turn(b * 0.008, 0, -0.015 - s * 0.012));
    put('forearm.L', turn(0.02 + b * 0.006, 0, 0.01));
    put('forearm.R', turn(0.02 + b * 0.006, 0, -0.01));
    put('thigh.L', turn(0, 0, s * 0.008));
    put('thigh.R', turn(0, 0, s * 0.008));
    const rig = body.rig;
    for (let i = 0; i < body.names; i++) {
      const world = rig.world(rig.nodes[i], turns);
      const ibm = rig.ibm ? rig.ibm.subarray(i * 16, i * 16 + 16) : null;
      const skin = mul(body.invMesh, ibm ? mul(world, ibm) : world);
      body.joints.set(skin, i * 16);
    }
  }

  function drawFigure(vp, cam, model, time, lit) {
    if (!body) return;
    const g = body.gpu;
    gl.useProgram(figP);
    gl.uniformMatrix4fv(FIG.uMVP, false, mul(vp, model));
    gl.uniformMatrix4fv(FIG.uModel, false, model);
    for (let i = 0; i < body.names; i++) {
      gl.uniformMatrix4fv(FIG.j[i], false, body.joints.subarray(i * 16, i * 16 + 16));
    }
    gl.uniform3fv(FIG.uEye, cam.eye);
    gl.uniform3fv(FIG.uBase, body.part.base);
    gl.uniform3fv(FIG.uSky, lit.sky);
    gl.uniform3fv(FIG.uLight, lit.light);
    gl.uniform3fv(FIG.uFog, lit.fog);
    gl.uniform1f(FIG.uFogD, lit.fogD);
    gl.uniform1f(FIG.uMix, 0.9);
    gl.bindBuffer(gl.ARRAY_BUFFER, g.pos);
    gl.enableVertexAttribArray(FIG.aPos);
    gl.vertexAttribPointer(FIG.aPos, 3, gl.FLOAT, false, 0, 0);
    gl.bindBuffer(gl.ARRAY_BUFFER, g.nrm);
    gl.enableVertexAttribArray(FIG.aNrm);
    gl.vertexAttribPointer(FIG.aNrm, 3, gl.FLOAT, false, 0, 0);
    gl.bindBuffer(gl.ARRAY_BUFFER, g.jnt);
    gl.enableVertexAttribArray(FIG.aJoint);
    gl.vertexAttribPointer(FIG.aJoint, 4, gl.FLOAT, false, 0, 0);
    gl.bindBuffer(gl.ARRAY_BUFFER, g.wgt);
    gl.enableVertexAttribArray(FIG.aWeight);
    gl.vertexAttribPointer(FIG.aWeight, 4, gl.FLOAT, false, 0, 0);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, g.idx);
    gl.drawElements(gl.TRIANGLES, g.count, g.type, 0);
    void pose; void time;
  }

  // ── the camera ─────────────────────────────────────────────
  function camera() {
    const p = clamp(state.p, 0, 1);
    // find the two keys around this scroll value
    let i = 0;
    while (i < KEYS.length - 2 && KEYS[i + 1].t < p) i++;
    const a = KEYS[i], b = KEYS[i + 1];
    const span = Math.max(1e-4, b.t - a.t);
    const u = smooth(clamp((p - a.t) / span, 0, 1));
    const eyeNow = [mix(a.eye[0], b.eye[0], u), mix(a.eye[1], b.eye[1], u), mix(a.eye[2], b.eye[2], u)];
    const lookNow = [mix(a.look[0], b.look[0], u), mix(a.look[1], b.look[1], u), mix(a.look[2], b.look[2], u)];
    let fov = mix(a.fov, b.fov, u);
    // a narrow screen widens the lens, so the subject keeps its size
    fov *= Math.sqrt(Math.max(1, 1.5 / (fw / fh)));
    const roll = mix(a.roll || 0, b.roll || 0, u) * Math.PI / 180;
    const par = mix(a.par ?? 0.6, b.par ?? 0.6, u);

    // lean the camera into the pointer, the way a head follows a hand
    const dx = eyeNow[0] - lookNow[0], dy = eyeNow[1] - lookNow[1], dz = eyeNow[2] - lookNow[2];
    const len = Math.hypot(dx, dy, dz) || 1;
    const fx = lookNow[0] - eyeNow[0], fy = lookNow[1] - eyeNow[1], fz = lookNow[2] - eyeNow[2];
    const fl = Math.hypot(fx, fy, fz) || 1;
    const rx = (fy / fl) * 0 - (fz / fl) * 1, rz = (fx / fl) * 1 - (fy / fl) * 0;
    const rl = Math.hypot(rx, rz) || 1;
    const eye = [
      eyeNow[0] + (rx / rl) * state.tx * par * 1.6,
      eyeNow[1] + state.ty * par * 0.9,
      eyeNow[2] + (rz / rl) * state.tx * par * 1.6
    ];
    const look = lookNow.slice();
    // the frame rolls, so the horizon is never level for long
    return { eye, look, fov: (fov * Math.PI) / 180, roll, par, len };
  }

  function applyRoll(view, roll) {
    if (!roll) return view;
    return mul(view, rotZ(-roll));
  }

  // ── the light of the place ─────────────────────────────────
  const cA = [0, 0, 0], cB = [0, 0, 0];

  function grade() {
    const { i, k, a, b } = placeAt(state.p);
    const t = smooth(k);
    mixCol(hex(a.sky[0]), hex(b.sky[0]), t, look.top);
    mixCol(hex(a.sky[1]), hex(b.sky[1]), t, look.horizon);
    mixCol(hex(a.sky[2]), hex(b.sky[2]), t, look.bottom);
    mixCol(hex(a.sky[1]), hex(b.sky[1]), t, look.nebA);
    mixCol(hex(a.sky[1]), hex(b.sky[1]), t, look.nebB);
    mixCol(hex(a.fog), hex(b.fog), t, look.fog);
    look.fogD = mix(a.fogDensity, b.fogDensity, t);
    mixCol(hex(a.hemi[0]), hex(b.hemi[0]), t, look.sky);
    mixCol(hex(a.hemi[1]), hex(b.hemi[1]), t, look.ground);
    mixCol(hex(a.light[0]), hex(b.light[0]), t, look.light);
    const li = mix(a.light[1], b.light[1], t);
    look.light[0] *= li; look.light[1] *= li; look.light[2] *= li;
    look.base = mixCol(a.base, b.base, t, cA);
    const hemi = mix(a.hemi[2], b.hemi[2], t);
    look.sky[0] *= hemi; look.sky[1] *= hemi; look.sky[2] *= hemi;
    look.ground[0] *= hemi; look.ground[1] *= hemi; look.ground[2] *= hemi;
    look.stars = mix(a.stars, b.stars, t);
    look.exposure = mix(a.exposure, b.exposure, t);
    look.contrast = mix(a.contrast, b.contrast, t);
    look.saturation = mix(a.saturation, b.saturation, t);
    look.bloom = mix(a.bloom, b.bloom, t);
    look.threshold = mix(a.threshold, b.threshold, t);
    look.streak = mix(a.streak, b.streak, t);
    mixCol(hex(a.streakTint), hex(b.streakTint), k, look.streakTint);
    look.aperture = mix(a.aperture, b.aperture, t);
    look.farMax = mix(a.farMax, b.farMax, t);
    look.nearMax = mix(a.nearMax || 12, b.nearMax || 12, t);
    look.grain = mix(a.grain, b.grain, t);
    look.vignette = mix(a.vignette, b.vignette, t);
    mixCol(hex(a.dust), hex(b.dust), t, look.dust);
    look.dustAmt = mix(a.dustAmt, b.dustAmt, t);
    look.id = t < 0.5 ? a.id : b.id;
    return { i, k, a, b, t };
  }

  // flash and letterbox fire between chapters
  function beat() {
    const { i, k, a, b } = placeAt(state.p);
    const near = k < 0.06 || k > 0.94;
    const f = near ? (k < 0.06 ? 1 - k / 0.06 : (k - 0.94) / 0.06) : 0;
    const fa = a.flash || 0, fb = b.flash || 0;
    const amt = clamp(mix(fa, fb, k), 0, 1) * (near ? f : 0) * (0.6 + 0.4 * Math.sin(state.time * 0.001));
    mixCol(hex(a.flashColor || '#ffffff'), hex(b.flashColor || '#ffffff'), k, look.flashCol);
    return { flash: amt, letterbox: Math.pow(f, 2) * 0.12, i };
  }

  // ── 2D helpers ─────────────────────────────────────────────
  function beginFlat() {
    gl.useProgram(flatP);
    gl.uniform2f(FLAT.uRes, fw, fh);
    gl.bindBuffer(gl.ARRAY_BUFFER, ribbonBuf);
    gl.enableVertexAttribArray(FLAT.aXY);
    gl.vertexAttribPointer(FLAT.aXY, 2, gl.FLOAT, false, 24, 0);
    gl.enableVertexAttribArray(FLAT.aCol);
    gl.vertexAttribPointer(FLAT.aCol, 4, gl.FLOAT, false, 24, 8);
  }

  function pushV(buf, i, x, y, r, g, b, a) {
    const at = i * 6;
    buf[at] = x; buf[at + 1] = y;
    buf[at + 2] = r; buf[at + 3] = g; buf[at + 4] = b; buf[at + 5] = a;
  }

  // A ribbon in screen space, three columns wide, the outer ones at zero
  // alpha, so the light dissolves instead of ending on a seam.
  function ribbon(points, colour, width, alpha, glow = 0) {
    if (glow > 0) ribbon(points, colour, width * 7, alpha * glow);
    let v = 0;
    const dprScale = state.dpr;
    for (let i = 0; i < points.length - 1; i++) {
      const a = points[i], b = points[i + 1];
      if (!a || !b) continue;
      let dx = b[0] - a[0], dy = b[1] - a[1];
      const len = Math.hypot(dx, dy) || 1;
      const nx = -dy / len, ny = dx / len;
      const wa = width * (a[3] ?? 1) * dprScale, wb = width * (b[3] ?? 1) * dprScale;
      const aa = alpha * (a[2] ?? 1), ab = alpha * (b[2] ?? 1);
      const r = colour[0], g = colour[1], bl = colour[2];
      const ax = a[0], ay = a[1], bx = b[0], by = b[1];
      if (aa < 0.002 && ab < 0.002) continue;
      const L = (x, y, k) => pushV(ribbonData, v++, x, y, r, g, bl, k);
      L(ax + nx * wa, ay + ny * wa, 0);
      L(ax, ay, aa);
      L(bx, by, ab);
      L(ax + nx * wa, ay + ny * wa, 0);
      L(bx, by, ab);
      L(bx + nx * wb, by + ny * wb, 0);
      L(ax, ay, aa);
      L(ax - nx * wa, ay - ny * wa, 0);
      L(bx - nx * wb, by - ny * wb, 0);
      L(ax, ay, aa);
      L(bx - nx * wb, by - ny * wb, 0);
      L(bx, by, ab);
      if (v * 6 >= ribbonData.length - 120) break;
    }
    gl.bufferData(gl.ARRAY_BUFFER, ribbonData.subarray(0, v * 6), gl.DYNAMIC_DRAW);
    gl.drawArrays(gl.TRIANGLES, 0, v);
  }

  function project(mvp, p) {
    const x = p[0], y = p[1], z = p[2];
    const cx = mvp[0] * x + mvp[4] * y + mvp[8] * z + mvp[12];
    const cy = mvp[1] * x + mvp[5] * y + mvp[9] * z + mvp[13];
    const cw = mvp[3] * x + mvp[7] * y + mvp[11] * z + mvp[15];
    if (cw <= 0.02) return null;
    return [(cx / cw * 0.5 + 0.5) * fw, (1 - (cy / cw * 0.5 + 0.5)) * fh];
  }

  // A soft disc: a screen-space quad whose edges fall to zero. Used for dust,
  // bokeh and the bloom of a portal. One draw call for all of them.
  const gl_colours = [];
  function glow(x, y, size, col, alpha) {
    gl_colours.push([x, y, size, col[0], col[1], col[2], alpha]);
  }

  function drawGlowList() {
    const n = gl_colours.length;
    if (!n) return;
    const pos = new Float32Array(n * 6 * 4);
    const colr = new Float32Array(n * 6 * 5);
    const quadPts = [[-1, -1], [1, -1], [-1, 1], [-1, 1], [1, -1], [1, 1]];
    let v = 0;
    for (const [x, y, size, r, g, b, a] of gl_colours) {
      for (let i = 0; i < 6; i++) {
        pos[v * 4] = x;
        pos[v * 4 + 1] = y;
        pos[v * 4 + 2] = quadPts[i][0];
        pos[v * 4 + 3] = quadPts[i][1];
        colr[v * 5] = r;
        colr[v * 5 + 1] = g;
        colr[v * 5 + 2] = b;
        colr[v * 5 + 3] = size;
        colr[v * 5 + 4] = a;
        v++;
      }
    }
    gl.useProgram(glowP);
    gl.uniform2f(GLOW.uRes, fw, fh);
    gl.bindBuffer(gl.ARRAY_BUFFER, glowBuf);
    gl.bufferData(gl.ARRAY_BUFFER, pos, gl.DYNAMIC_DRAW);
    gl.enableVertexAttribArray(GLOW.aXY);
    gl.vertexAttribPointer(GLOW.aXY, 2, gl.FLOAT, false, 16, 0);
    gl.enableVertexAttribArray(GLOW.aOff);
    gl.vertexAttribPointer(GLOW.aOff, 2, gl.FLOAT, false, 16, 8);
    gl.bindBuffer(gl.ARRAY_BUFFER, glowColBuf);
    gl.bufferData(gl.ARRAY_BUFFER, colr, gl.DYNAMIC_DRAW);
    gl.enableVertexAttribArray(GLOW.aCol);
    gl.vertexAttribPointer(GLOW.aCol, 3, gl.FLOAT, false, 20, 0);
    gl.enableVertexAttribArray(GLOW.aSize);
    gl.vertexAttribPointer(GLOW.aSize, 1, gl.FLOAT, false, 20, 12);
    gl.drawArrays(gl.TRIANGLES, 0, v);
    gl_colours.length = 0;
  }

  // ── the thread, the portals, the tunnel ────────────────────
  const tint = [1, 0.3, 0.2];

  function drawLight(vp, cam, t, place) {
    beginFlat();
    const col = look.light;
    const hot = look.streakTint;
    const dpr = state.dpr;
    const wob = Math.sin(t * 0.0004) * 0.05;
    const pulse = 0.82 + 0.18 * Math.sin(t * 0.0012);

    // 1. the crosshair at the origin: one line up, one across, at the body
    if (state.p < 0.26) {
      const fadeX = clamp(1 - state.p / 0.26, 0, 1);
      const vert = [], horz = [];
      for (let i = 0; i <= 40; i++) {
        const u = i / 40;
        const y = -46 + u * 92;
        const s = project(vp, [Math.sin(u * 14 + wob) * 0.2, y, 0]);
        vert.push(s ? [s[0], s[1], 1, 1] : null);
      }
      for (let i = 0; i <= 40; i++) {
        const u = i / 40;
        const x = -70 + u * 140;
        const s = project(vp, [x, 1.7 + Math.sin(u * 11 + wob) * 0.1, 0]);
        horz.push(s ? [s[0], s[1], 1, 1] : null);
      }
      ribbon(vert, col, 26 * dpr, 0.08 * fadeX * pulse);
      ribbon(vert, hot, 2.2 * dpr, 0.95 * fadeX);
      ribbon(horz, col, 22 * dpr, 0.06 * fadeX * pulse);
      ribbon(horz, hot, 1.8 * dpr, 0.9 * fadeX);
      const centre = project(vp, [0, 1.7, 0]);
      if (centre) {
        glow(centre[0], centre[1], 72 * dpr, hot, 0.06 * fadeX);
        glow(centre[0], centre[1], 18 * dpr, [1, 0.85, 0.7], 0.14 * fadeX);
      }
    }

    // 2. the travelling thread: one line from the origin to the void
    const line = [];
    for (let i = 0; i <= 220; i++) {
      const u = i / 220;
      const z = 30 - u * 900;
      const a = 0.6 + 0.5 * Math.sin(u * 21 + t * 0.0002);
      const x = Math.sin(u * 9.1) * (2.5 + u * 6) + Math.sin(u * 31 + wob * 10) * 0.4;
      const y = 2.2 + Math.sin(u * 6.3 + 1.2) * (1.2 + u * 2.4) + a * 0.6;
      const s = project(vp, [x, y, z]);
      line.push(s ? [s[0], s[1], 1, 1] : null);
    }
    ribbon(line, col, 14 * dpr, 0.05);
    ribbon(line, col, 3.4 * dpr, 0.16);
    ribbon(line, hot, 1.1 * dpr, 0.9);

    // 3. the portals: four bars of light and a floor glow
    for (const q of PORTALS) {
      const s = project(vp, q.p);
      if (!s) continue;
      const w = q.w / 2, h = q.h / 2;
      const corners = [
        [q.p[0] - w, q.p[1] - h, q.p[2]], [q.p[0] + w, q.p[1] - h, q.p[2]],
        [q.p[0] + w, q.p[1] + h, q.p[2]], [q.p[0] - w, q.p[1] + h, q.p[2]]
      ].map((p) => project(vp, p));
      if (corners.some((c) => !c)) continue;
      const pcol = q.col;
      for (let i = 0; i < 4; i++) {
        const a = corners[i], b = corners[(i + 1) % 4];
        const seg = [a ? [a[0], a[1], 1, 1] : null, b ? [b[0], b[1], 1, 1] : null];
        ribbon(seg, pcol, 18 * dpr, 0.10);
        ribbon(seg, pcol, 2.4 * dpr, 0.75);
        if (a) glow(a[0], a[1], 54 * dpr, pcol, 0.05);
      }
      glow(s[0], s[1], 150 * dpr, pcol, 0.03);
      glow(s[0], s[1], 60 * dpr, pcol, 0.05);
    }

    // 4. the tunnel of fibres: strands that wrap the last flight
    if (state.p > 0.62) {
      const a = clamp((state.p - 0.62) / 0.1, 0, 1) * (1 - clamp((state.p - 0.97) / 0.03, 0, 1));
      if (a > 0.01) {
        for (let k = 0; k < 46; k++) {
          const strand = [];
          const kk = k / 46;
          for (let i = 0; i <= 26; i++) {
            const u = i / 26;
            const z = -520 - u * 280;
            const rad = 1.2 + Math.pow(u, 1.6) * 34;
            const ang = kk * 6.283 + u * 1.7 + Math.sin(u * 6 + k) * 0.22;
            const x = Math.cos(ang) * rad * (0.6 + 0.4 * Math.sin(k * 3 + u * 4));
            const y = 2.0 + Math.sin(ang) * rad * 0.75;
            const s = project(vp, [x, y, z]);
            strand.push(s ? [s[0], s[1], 1, 1] : null);
          }
          ribbon(strand, col, 7 * dpr, 0.05 * a);
          ribbon(strand, hot, 0.9 * dpr, 0.35 * a);
        }
      }
    }

    // 4b. the frames around the work panels, so a screen reads as a lit object
    for (let i = 0; i < PANELS.length; i++) {
      const q = PANELS[i];
      const m = mul(transM(q.p[0], q.p[1], q.p[2]), rotY(q.yaw));
      const w = q.w / 2, h = q.h / 2;
      const corners = [[-w, -h], [w, -h], [w, h], [-w, h]].map(([x, y]) => project(vp, [
        m[0] * x + m[4] * y + m[12], m[1] * x + m[5] * y + m[13], m[2] * x + m[6] * y + m[14]
      ]));
      if (corners.some((c) => !c)) continue;
      const near = clamp(1 - Math.abs(state.p - 0.52) / 0.09, 0, 1);
      if (near < 0.01) continue;
      const pc = [0.95, 0.55, 0.42];
      for (let k = 0; k < 4; k++) {
        const a = corners[k], b = corners[(k + 1) % 4];
        const seg = [[a[0], a[1], 1, 1], [b[0], b[1], 1, 1]];
        ribbon(seg, pc, 22 * dpr, 0.10 * near, 0.5);
        ribbon(seg, pc, 1.8 * dpr, 0.7 * near);
      }
    }

    // 4c. one sun far off in the void, so the last frame has a horizon
    if (state.p > 0.84) {
      const a = clamp((state.p - 0.84) / 0.1, 0, 1);
      const sun = project(vp, [0, 26, -980]);
      if (sun) {
        glow(sun[0], sun[1], 420 * dpr, col, 0.05 * a);
        glow(sun[0], sun[1], 170 * dpr, [1, 0.75, 0.6], 0.08 * a);
      }
    }

    // 5. beams that cut across the hot rooms
    for (const beam of [{ at: 0.28, z: -262, tilt: 2 }, { at: 0.52, z: -366, tilt: -1.4 }, { at: 0.67, z: -548, tilt: -1.2 }]) {
      const prox = clamp(1 - Math.abs(state.p - beam.at) / 0.12, 0, 1);
      if (prox < 0.01) continue;
      const pts = [];
      for (let i = 0; i <= 20; i++) {
        const u = i / 20;
        const x = -26 + u * 52;
        const s = project(vp, [x, 3.4 + u * beam.tilt, beam.z - 4 + u * 8]);
        pts.push(s ? [s[0], s[1], Math.pow(Math.sin(Math.PI * u), 0.8), 1] : null);
      }
      ribbon(pts, col, 40 * dpr, 0.08 * prox);
      ribbon(pts, hot, 2.6 * dpr, 0.8 * prox);
    }
  }

  // ── scenery ────────────────────────────────────────────────

  // the rocks that are in the air, falling very slowly
  let rocks = [];
  let dust = [];

  function build() {
    rocksGeo = [
      uploadSolid(makeRock(11)),
      uploadSolid(makeRock(29)),
      uploadSolid(makeRock(47)),
      uploadSolid(makeRock(83))
    ];
    terrainGeo = uploadSolid(makeTerrain());
    rocks = rockField();
    panelTextures = [0, 1, 2, 3].map((i) => drawPanelArt(i));
    panelGeo = PANELS.map((q) => {
      const w = q.w / 2, h = q.h / 2;
      const pos = new Float32Array([
        -w, -h, 0, w, -h, 0, -w, h, 0, -w, h, 0, w, -h, 0, w, h, 0
      ]);
      let m = transM(q.p[0], q.p[1], q.p[2]);
      m = mul(m, rotY(q.yaw));
      const world = new Float32Array(pos.length);
      for (let i = 0; i < pos.length; i += 3) {
        const x = pos[i], y = pos[i + 1], z = pos[i + 2];
        world[i] = m[0] * x + m[4] * y + m[8] * z + m[12];
        world[i + 1] = m[1] * x + m[5] * y + m[9] * z + m[13];
        world[i + 2] = m[2] * x + m[6] * y + m[10] * z + m[14];
      }
      return {
        pos: buffer(world, gl.ARRAY_BUFFER),
        uv: buffer(new Float32Array([0, 0, 1, 0, 0, 1, 0, 1, 1, 0, 1, 1]), gl.ARRAY_BUFFER),
        count: 6
      };
    });
    // dust, spread along the whole flight
    for (let i = 0; i < 520; i++) {
      dust.push({
        x: (Math.random() - 0.5) * 150,
        y: -2 + Math.random() * 46,
        z: 40 - Math.random() * 900,
        s: 1.4 + Math.random() * 5.5,
        ph: Math.random() * 6.28
      });
    }
    ready = true;
  }

  // ── frame ──────────────────────────────────────────────────

  function fullscreen(prog, loc2, setup) {
    gl.useProgram(prog);
    if (setup) setup();
    gl.bindBuffer(gl.ARRAY_BUFFER, quad);
    gl.enableVertexAttribArray(loc2.aXY);
    gl.vertexAttribPointer(loc2.aXY, 2, gl.FLOAT, false, 0, 0);
    gl.drawArrays(gl.TRIANGLES, 0, 6);
  }

  function render(now) {
    if (!scene) resize();
    state.time = now || 0;
    state.tx += (state.px - state.tx) * 0.06;
    state.ty += (state.py - state.ty) * 0.06;

    const t = state.time;
    const place = grade();
    const flash = beat();
    const cam = camera();
    const proj = perspective(cam.fov, fw / fh, 0.15, 1200);
    const view = applyRoll(lookAt(cam.eye, cam.look, [0, 1, 0]), cam.roll);
    const vp = mul(proj, view);
    const col = look.light;

    // 1. the place's air
    gl.bindFramebuffer(gl.FRAMEBUFFER, scene.fb);
    gl.viewport(0, 0, fw, fh);
    gl.clearColor(0, 0, 0, 1);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    gl.disable(gl.DEPTH_TEST);
    gl.disable(gl.BLEND);
    fullscreen(skyP, SKY, () => {
      gl.uniform3fv(SKY.uTop, look.top);
      gl.uniform3fv(SKY.uHorizon, look.horizon);
      gl.uniform3fv(SKY.uBottom, look.bottom);
      gl.uniform3fv(SKY.uNebA, look.nebA);
      gl.uniform3fv(SKY.uNebB, look.nebB);
      gl.uniform1f(SKY.uStars, look.stars);
      gl.uniform1f(SKY.uTime, t * 0.001);
    });

    // 2. the ground and the stones
    gl.enable(gl.DEPTH_TEST);
    gl.depthMask(true);
    gl.useProgram(solidP);
    gl.uniform3fv(SOLID.uEye, cam.eye);
    gl.uniform3fv(SOLID.uSky, look.sky);
    gl.uniform3fv(SOLID.uGround, look.ground);
    gl.uniform3fv(SOLID.uLight, col);
    gl.uniform3fv(SOLID.uFog, look.fog);
    gl.uniform1f(SOLID.uFogD, look.fogD);

    if (ready) {
      // ground
      gl.uniformMatrix4fv(SOLID.uMVP, false, mul(vp, new Float32Array([1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1])));
      gl.uniformMatrix4fv(SOLID.uModel, false, new Float32Array([1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1]));
      gl.uniformMatrix3fv(SOLID.uNrmMat, false, new Float32Array([1, 0, 0, 0, 1, 0, 0, 0, 1]));
      gl.uniform3fv(SOLID.uBase, [look.base[0] * 1.15, look.base[1] * 1.15, look.base[2] * 1.15]);
      gl.uniform1f(SOLID.uDim, 0.25);
      gl.uniform1f(SOLID.uGroundFlag, 1);
      gl.bindBuffer(gl.ARRAY_BUFFER, terrainGeo.pos);
      gl.enableVertexAttribArray(SOLID.aPos);
      gl.vertexAttribPointer(SOLID.aPos, 3, gl.FLOAT, false, 0, 0);
      gl.bindBuffer(gl.ARRAY_BUFFER, terrainGeo.nrm);
      gl.enableVertexAttribArray(SOLID.aNrm);
      gl.vertexAttribPointer(SOLID.aNrm, 3, gl.FLOAT, false, 0, 0);
      gl.drawArrays(gl.TRIANGLES, 0, terrainGeo.count);

      gl.uniform1f(SOLID.uGroundFlag, 0);
      for (const q of rocks) {
        const g = rocksGeo[q.kind % 4];
        const m = mul(transM(q.p[0], q.p[1] + Math.sin(t * 0.00012 + q.p[2]) * 0.25, q.p[2]), mul(rotY(q.rot + t * 0.00002), scaleM(q.s, q.s * 0.82, q.s)));
        gl.uniformMatrix4fv(SOLID.uMVP, false, mul(vp, m));
        gl.uniformMatrix4fv(SOLID.uModel, false, m);
        gl.uniformMatrix3fv(SOLID.uNrmMat, false, normalMat(m));
        const v = 0.75 + ((q.p[2] * 0.37) % 1) * 0.5;
        gl.uniform3fv(SOLID.uBase, [look.base[0] * v, look.base[1] * v, look.base[2] * v]);
        gl.uniform1f(SOLID.uDim, 1);
        gl.bindBuffer(gl.ARRAY_BUFFER, g.pos);
        gl.enableVertexAttribArray(SOLID.aPos);
        gl.vertexAttribPointer(SOLID.aPos, 3, gl.FLOAT, false, 0, 0);
        gl.bindBuffer(gl.ARRAY_BUFFER, g.nrm);
        gl.enableVertexAttribArray(SOLID.aNrm);
        gl.vertexAttribPointer(SOLID.aNrm, 3, gl.FLOAT, false, 0, 0);
        gl.drawArrays(gl.TRIANGLES, 0, g.count);
      }
    }

    // 3. the work panels
    if (ready) {
      gl.useProgram(panelP);
      gl.uniform3fv(PAN.uEye, cam.eye);
      gl.uniform3fv(PAN.uFog, look.fog);
      gl.uniform1f(PAN.uFogD, look.fogD);
      gl.uniform1f(PAN.uOn, 0.9 + 0.1 * Math.sin(t * 0.002));
      const near = clamp(1 - Math.abs(state.p - 0.55) / 0.14, 0, 1);
      for (let i = 0; i < panelGeo.length; i++) {
        const pg = panelGeo[i], q = PANELS[i];
        gl.activeTexture(gl.TEXTURE0);
        gl.bindTexture(gl.TEXTURE_2D, panelTextures[i]);
        gl.uniform1i(PAN.tMap, 0);
        gl.uniformMatrix4fv(PAN.uMVP, false, mul(vp, transM(0, 0, 0)));
        gl.uniform1f(PAN.uOn, 0.85 + 0.15 * near);
        gl.bindBuffer(gl.ARRAY_BUFFER, pg.pos);
        gl.enableVertexAttribArray(PAN.aPos);
        gl.vertexAttribPointer(PAN.aPos, 3, gl.FLOAT, false, 0, 0);
        gl.bindBuffer(gl.ARRAY_BUFFER, pg.uv);
        gl.enableVertexAttribArray(PAN.aUV);
        gl.vertexAttribPointer(PAN.aUV, 2, gl.FLOAT, false, 0, 0);
        gl.drawArrays(gl.TRIANGLES, 0, 6);
        void q;
      }
    }

    // 4. the body: one standing, one flying
    if (body && ready) {
      pose(t);
      gl.useProgram(figP);
      const stand = transM(BODY_STAND[0], BODY_STAND[1], BODY_STAND[2]);
      // it steps back as the camera passes it
      gl.uniform1f(FIG.uMix, 1);
      drawFigure(vp, cam, stand, t, look);
      if (state.p > 0.55 && state.p < 0.85) {
        const fly = mul(transM(BODY_FLY[0], BODY_FLY[1], BODY_FLY[2]), mul(rotX(1.35), rotY(0.2)));
        drawFigure(vp, cam, fly, t + 1400, look);
      }
    }

    // 5. the thread and the light
    gl.disable(gl.DEPTH_TEST);
    gl.enable(gl.BLEND);
    gl.blendFuncSeparate(gl.ONE, gl.ONE, gl.ZERO, gl.ONE);
    drawLight(vp, cam, t, place);

    // 6. dust and the blooms that hang in the air
    for (const q of dust) {
      const s = project(vp, [q.x + Math.sin(t * 0.0001 + q.ph) * 0.4, q.y + Math.sin(t * 0.00017 + q.ph) * 0.6, q.z]);
      if (!s) continue;
      const d = Math.hypot(q.x - cam.eye[0], q.y - cam.eye[1], q.z - cam.eye[2]);
      if (d < 2 || d > 130) continue;
      const size = Math.min(38, (q.s * 22) / d);
      glow(s[0], s[1], Math.max(1.2, size) * state.dpr, look.dust, look.dustAmt * Math.min(0.35, 12 / (d + 18)));
    }
    // soft bokeh in front of the lens, so the air has body
    for (let i = 0; i < 9; i++) {
      const a = i * 0.9 + t * 0.00006;
      const x = Math.cos(a) * (5 + i), z = cam.eye[2] - 4 - i * 2.2;
      const s = project(vp, [cam.eye[0] + x, cam.eye[1] + Math.sin(a * 1.7) * 3.2, z]);
      if (!s) continue;
      glow(s[0], s[1], (70 + i * 22) * state.dpr, look.dust, 0.016);
    }
    drawGlowList();
    gl.disable(gl.BLEND);

    // 7. bloom: bright pass at a third of the size, blurred twice
    gl.bindFramebuffer(gl.FRAMEBUFFER, bloomA.fb);
    gl.viewport(0, 0, bw, bh);
    gl.disable(gl.DEPTH_TEST);
    fullscreen(brightP, BRIGHT, () => {
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, scene.tex);
      gl.uniform1i(BRIGHT.tSrc, 0);
      gl.uniform2f(BRIGHT.uTexel, 1 / fw, 1 / fh);
      gl.uniform1f(BRIGHT.uThresh, look.threshold);
      gl.uniform1f(BRIGHT.uKnee, 0.6);
    });
    for (let i = 0; i < 2; i++) {
      gl.bindFramebuffer(gl.FRAMEBUFFER, bloomB.fb);
      fullscreen(blurP, BLUR, () => {
        gl.bindTexture(gl.TEXTURE_2D, bloomA.tex);
        gl.uniform1i(BLUR.tSrc, 0);
        gl.uniform2f(BLUR.uDir, 1.6 / bw, 0);
      });
      gl.bindFramebuffer(gl.FRAMEBUFFER, bloomA.fb);
      fullscreen(blurP, BLUR, () => {
        gl.bindTexture(gl.TEXTURE_2D, bloomB.tex);
        gl.uniform1i(BLUR.tSrc, 0);
        gl.uniform2f(BLUR.uDir, 0, 1.6 / bh);
      });
    }

    // 8. the lens: depth blur, grade, vignette, grain, flash
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.viewport(0, 0, fw, fh);
    gl.disable(gl.DEPTH_TEST);
    gl.disable(gl.BLEND);
    let focus = Math.hypot(cam.look[0] - cam.eye[0], cam.look[1] - cam.eye[1], cam.look[2] - cam.eye[2]);
    // while the camera passes the standing body, the lens focuses on the body
    if (state.p > 0.075 && state.p < 0.19 && body) {
      const db = Math.hypot(cam.eye[0] - BODY_STAND[0], cam.eye[1] - 1.2, cam.eye[2] - BODY_STAND[2]);
      const w = clamp(1 - Math.abs(state.p - 0.13) / 0.06, 0, 1);
      focus = mix(focus, Math.max(0.8, db), w);
    }
    fullscreen(postP, POST, () => {
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, scene.tex);
      gl.uniform1i(POST.tColor, 0);
      gl.activeTexture(gl.TEXTURE1);
      gl.bindTexture(gl.TEXTURE_2D, bloomA.tex);
      gl.uniform1i(POST.tBloom, 1);
      gl.uniform2f(POST.uTexel, 1 / fw, 1 / fh);
      gl.uniform1f(POST.uFocus, Math.max(0.6, focus));
      gl.uniform1f(POST.uAperture, look.aperture * 0.45);
      gl.uniform1f(POST.uMaxBlur, 22 * state.dpr);
      gl.uniform1f(POST.uBloom, look.bloom * 0.9);
      gl.uniform1f(POST.uExposure, look.exposure);
      gl.uniform1f(POST.uContrast, look.contrast);
      gl.uniform1f(POST.uSaturation, look.saturation);
      gl.uniform1f(POST.uVignette, look.vignette);
      gl.uniform1f(POST.uGrain, look.grain);
      gl.uniform1f(POST.uFlash, flash.flash);
      gl.uniform3fv(POST.uFlashCol, look.flashCol);
      gl.uniform1f(POST.uLetterbox, flash.letterbox);
      gl.uniform3fv(POST.uLift, [0.002, 0.002, 0.002]);
      gl.uniform3fv(POST.uGain, [1, 1, 1]);
      gl.uniform1f(POST.uTime, t * 0.001);
      gl.uniform1f(POST.uCA, 0.006);
    });
  }

  return {
    ok: true,
    load, loadFigure, resize, render,
    async init() {
      build();
      return ready;
    },
    setProgress(p) { state.p = p; },
    setPointer(x, y) { state.px = x; state.py = y; }
  };
}
