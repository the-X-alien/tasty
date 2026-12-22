// world.js — the places the scroll travels through.
//
// The page is one continuous flight, not six rooms. The camera starts in a
// field of boulders, drops past a standing body, and flies on through a green
// grove, a hot fire, a hall of work panels, a red threshold, a tunnel of
// fibres and out into the void. Distance and fog join the places; the thread
// runs through all of them.
//
// Everything here is measured in metres. No asset, no library. MIT.

// ── noise ────────────────────────────────────────────────────

function hash(x, y, z) {
  let h = Math.sin(x * 127.1 + y * 311.7 + z * 74.7) * 43758.5453;
  return h - Math.floor(h);
}
const fade = (t) => t * t * (3 - 2 * t);
const lerp = (a, b, t) => a + (b - a) * t;

export function noise3(x, y, z) {
  const xi = Math.floor(x), yi = Math.floor(y), zi = Math.floor(z);
  const xf = fade(x - xi), yf = fade(y - yi), zf = fade(z - zi);
  let v = 0;
  for (let i = 0; i < 8; i++) {
    const dx = i & 1, dy = (i >> 1) & 1, dz = (i >> 2) & 1;
    const w = (dx ? xf : 1 - xf) * (dy ? yf : 1 - yf) * (dz ? zf : 1 - zf);
    v += w * hash(xi + dx, yi + dy, zi + dz);
  }
  return v * 2 - 1;
}

export function fbm(x, y, z, oct = 4) {
  let a = 0.5, s = 0, f = 1;
  for (let i = 0; i < oct; i++) {
    s += a * noise3(x * f, y * f, z * f);
    f *= 2.03;
    a *= 0.5;
  }
  return s;
}

// a small deterministic generator, so every visit builds the same world
export function rng(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

// ── geometry ─────────────────────────────────────────────────

// One faceted boulder: a squashed sphere pushed by noise, flat shaded.
export function makeRock(seed = 1, rings = 14, seg = 18) {
  const r = rng(seed);
  const sx = 0.7 + r() * 0.8, sy = 0.5 + r() * 0.7, sz = 0.7 + r() * 0.8;
  const cut = r() * 0.4;
  const pts = [];
  for (let j = 0; j <= rings; j++) {
    const v = j / rings, phi = v * Math.PI;
    for (let i = 0; i <= seg; i++) {
      const u = i / seg, th = u * Math.PI * 2;
      let x = Math.sin(phi) * Math.cos(th), y = Math.cos(phi), z = Math.sin(phi) * Math.sin(th);
      const n = fbm(x * 1.7 + seed * 3.1, y * 1.7, z * 1.7, 4);
      const k = 1 + n * 0.34 + fbm(x * 5 + seed, y * 5, z * 5, 2) * 0.09;
      x *= k * sx; y *= k * sy; z *= k * sz;
      // three flat planes cut the stone the way a quarry would
      if (x > cut * 2.4) x = cut * 2.4;
      if (y < -0.55) y = -0.55 + (y + 0.55) * 0.15;
      pts.push([x, y, z]);
    }
  }
  const pos = [], nrm = [], idx = [];
  const at = (j, i) => pts[j * (seg + 1) + i];
  const edge = (a, b, c) => {
    const u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]];
    const v = [c[0] - a[0], c[1] - a[1], c[2] - a[2]];
    let nx = u[1] * v[2] - u[2] * v[1], ny = u[2] * v[0] - u[0] * v[2], nz = u[0] * v[1] - u[1] * v[0];
    const l = Math.hypot(nx, ny, nz) || 1;
    return [nx / l, ny / l, nz / l];
  };
  for (let j = 0; j < rings; j++) {
    for (let i = 0; i < seg; i++) {
      const a = at(j, i), b = at(j + 1, i), c = at(j + 1, i + 1), d = at(j, i + 1);
      for (const tri of [[a, b, c], [a, c, d]]) {
        const n = edge(tri[0], tri[1], tri[2]);
        for (const p of tri) { pos.push(p[0], p[1], p[2]); nrm.push(n[0], n[1], n[2]); }
      }
    }
  }
  return { pos: new Float32Array(pos), nrm: new Float32Array(nrm), count: pos.length / 3 };
}

// The ground the whole flight happens over: a long valley with ridged hills on
// both sides, so every chapter has a horizon to sit against.
export function makeTerrain() {
  const NX = 110, NZ = 150;
  const X = 320, Z0 = 80, Z1 = -900;
  const H = (x, z) => {
    const valley = Math.min(1, Math.max(0, (Math.abs(x) - 40) / 120));
    const ridge = 1 - Math.abs(fbm(x * 0.012, 0, z * 0.012, 4));
    let h = (ridge * ridge * 40 - 12) * valley * valley;
    h += fbm(x * 0.05, 1.7, z * 0.05, 3) * 2.2;
    h -= 12;
    return h;
  };
  const pos = [], nrm = [];
  const P = (i, j) => {
    const x = -X + (2 * X * i) / NX;
    const z = Z0 + ((Z1 - Z0) * j) / NZ;
    return [x, H(x, z), z];
  };
  for (let j = 0; j < NZ; j++) {
    for (let i = 0; i < NX; i++) {
      const a = P(i, j), b = P(i + 1, j), c = P(i + 1, j + 1), d = P(i, j + 1);
      for (const tri of [[a, b, c], [a, c, d]]) {
        const u = [tri[1][0] - tri[0][0], tri[1][1] - tri[0][1], tri[1][2] - tri[0][2]];
        const v = [tri[2][0] - tri[0][0], tri[2][1] - tri[0][1], tri[2][2] - tri[0][2]];
        let nx = u[1] * v[2] - u[2] * v[1], ny = u[2] * v[0] - u[0] * v[2], nz = u[0] * v[1] - u[1] * v[0];
        const l = Math.hypot(nx, ny, nz) || 1;
        for (const p of tri) { pos.push(p[0], p[1], p[2]); nrm.push(nx / l, ny / l, nz / l); }
      }
    }
  }
  return { pos: new Float32Array(pos), nrm: new Float32Array(nrm), count: pos.length / 3 };
}

// ── the places ───────────────────────────────────────────────
// One row per chapter. `z` is where the camera lives; `look` drives sky, fog,
// light and the post grade, taken from the reference's own measurements.

export const PLACES = [
  {
    id: 'origin', z: 0,
    sky: ['#040101', '#6e1a0c', '#0a0202'], fog: '#1c0504', fogDensity: 0.02,
    hemi: ['#ff8a6a', '#0a0202', 0.9], base: [0.075, 0.058, 0.054],
    light: ['#ff3a1c', 1.15], exposure: 1.12, contrast: 1.06, saturation: 1.06,
    bloom: 1.05, threshold: 0.8, streak: 0.55, streakTint: '#ff4a38',
    aperture: 5, farMax: 2.2, grain: 0.075, vignette: 0.62,
    dust: '#ffb6a2', dustAmt: 0.9, stars: 0.9
  },
  {
    id: 'memory', z: -120,
    sky: ['#010302', '#10301a', '#020604'], fog: '#06170c', fogDensity: 0.032,
    hemi: ['#78c48c', '#040704', 0.85], base: [0.045, 0.085, 0.055],
    light: ['#35ff74', 0.8], exposure: 1.05, contrast: 1.08, saturation: 1.04,
    bloom: 0.9, threshold: 1.0, streak: 0.22, streakTint: '#66ff99',
    aperture: 6, farMax: 5, grain: 0.085, vignette: 0.66,
    dust: '#9fe0ab', dustAmt: 0.9, stars: 0.2
  },
  {
    id: 'refraction', z: -240,
    sky: ['#0b0102', '#9c3610', '#1c0503'], fog: '#2c0703', fogDensity: 0.02,
    hemi: ['#ffa070', '#1a0503', 0.85], base: [0.09, 0.05, 0.04],
    light: ['#ffb080', 1.0], exposure: 1.0, contrast: 1.05, saturation: 1.06,
    bloom: 0.8, threshold: 1.1, streak: 0.2, streakTint: '#ffb080',
    aperture: 5, farMax: 4, grain: 0.07, vignette: 0.55,
    dust: '#ffb070', dustAmt: 1.0, stars: 0.05
  },
  {
    id: 'work', z: -360,
    sky: ['#020101', '#241010', '#050101'], fog: '#120605', fogDensity: 0.014,
    hemi: ['#a88070', '#070202', 0.7], base: [0.07, 0.055, 0.05],
    light: ['#ff4a38', 0.7], exposure: 1.0, contrast: 1.1, saturation: 1.03,
    bloom: 0.95, threshold: 1.1, streak: 0.4, streakTint: '#ff4a38',
    aperture: 5, farMax: 3, grain: 0.065, vignette: 0.66,
    dust: '#e0a090', dustAmt: 0.85, stars: 0.85
  },
  {
    id: 'threshold', z: -480,
    sky: ['#181d21', '#3d454b', '#0e1012'], fog: '#2a3035', fogDensity: 0.008,
    hemi: ['#a2acb6', '#050505', 0.9], base: [0.070, 0.075, 0.082],
    light: ['#ff3020', 0.9], exposure: 1.0, contrast: 1.1, saturation: 1.0,
    bloom: 1.0, threshold: 1.0, streak: 0.5, streakTint: '#ff3020',
    aperture: 4, farMax: 2.5, grain: 0.08, vignette: 0.6,
    dust: '#c8ccd0', dustAmt: 0.6, stars: 0.95
  },
  {
    id: 'network', z: -600,
    sky: ['#050000', '#2e0502', '#070000'], fog: '#2e0402', fogDensity: 0.035,
    hemi: ['#ff6a50', '#000000', 0.7], base: [0.085, 0.04, 0.034],
    light: ['#ff2a18', 1.0], exposure: 1.05, contrast: 1.12, saturation: 1.1,
    bloom: 1.1, threshold: 0.8, streak: 0.35, streakTint: '#ff4030',
    aperture: 6, farMax: 6, grain: 0.09, vignette: 0.7,
    dust: '#ff6a55', dustAmt: 1.0, stars: 0
  },
  {
    id: 'finale', z: -760,
    sky: ['#010204', '#0a0d12', '#030405'], fog: '#0a0e12', fogDensity: 0.003,
    hemi: ['#6a7f8a', '#050505', 0.5], base: [0.040, 0.045, 0.052],
    light: ['#ff4a38', 1.0], exposure: 1.1, contrast: 1.06, saturation: 1.0,
    bloom: 1.2, threshold: 0.8, streak: 0.5, streakTint: '#ff4a38',
    aperture: 2.5, farMax: 1.5, grain: 0.07, vignette: 0.65,
    dust: '#a9bec8', dustAmt: 0.5, stars: 1
  }
];

// ── the flight ───────────────────────────────────────────────
// Every key is a place to stand and a thing to look at. `par` is how much the
// pointer leans the camera, `flash` fires the frame white on a chapter break.

export const KEYS = [
  { t: 0, eye: [0, 2.4, 26], look: [0, 2.0, 0], fov: 30, par: 0.9 },
  { t: 0.03, eye: [2.6, 2.2, 17], look: [0, 2.0, 0], fov: 33, par: 0.8 },
  { t: 0.06, eye: [-4, 3, 10], look: [0, 1.8, 0], fov: 36, roll: -2 },
  { t: 0.09, eye: [-1.5, 4.6, 6.4], look: [0, 1.6, 0], fov: 40, roll: 1 },
  { t: 0.11, eye: [1.2, 2.2, 4.6], look: [0, 1.5, 0], fov: 46, roll: 4 },
  { t: 0.13, eye: [0.6, 1.7, 2.6], look: [0, 1.7, -2], fov: 55, roll: -3 },
  { t: 0.145, eye: [0.2, 1.6, -1.4], look: [0, 1.6, -10], fov: 60, par: 0.3 },
  { t: 0.16, eye: [0, 3.2, -16], look: [0, 2.4, -40], fov: 52, par: 0.5 },
  { t: 0.22, eye: [4, 6, -94], look: [0, 4, -124], fov: 40, par: 0.8 },
  { t: 0.245, eye: [-2, 5, -108], look: [0, 4, -127], fov: 34 },
  { t: 0.265, eye: [0.5, 4.5, -116], look: [0, 4.5, -134], fov: 32, roll: -1 },
  { t: 0.285, eye: [-5, 4, -124], look: [-4, 4, -141], fov: 34, roll: 1 },
  { t: 0.30, eye: [0, 4.2, -131], look: [0, 4, -152], fov: 50, flash: 0.06 },
  { t: 0.37, eye: [10, 6, -208], look: [0, 4, -244], fov: 36, flash: 0.1 },
  { t: 0.39, eye: [4, 4.5, -226], look: [0, 4, -246], fov: 34 },
  { t: 0.41, eye: [0, 4, -240], look: [0, 4, -262], fov: 32, roll: -1 },
  { t: 0.43, eye: [0, 4, -252], look: [0, 4, -282], fov: 46, flash: 0.08 },
  { t: 0.50, eye: [-4, 4.2, -334], look: [-11, 3.6, -348], fov: 34 },
  { t: 0.515, eye: [-9, 3.6, -348], look: [-15, 3.4, -356], fov: 33, roll: 1 },
  { t: 0.53, eye: [-6, 3.6, -352], look: [-2, 3.4, -362], fov: 33, roll: -1 },
  { t: 0.54, eye: [3, 3.8, -360], look: [8, 3.6, -370], fov: 32 },
  { t: 0.555, eye: [0, 6, -380], look: [0, 3, -414], fov: 42, flash: 0.2, flashColor: '#ff2a18' },
  { t: 0.64, eye: [0, 12, -440], look: [0, 6, -500], fov: 40, flash: 0.25, flashColor: '#ff2a18' },
  { t: 0.66, eye: [0, 6, -470], look: [0, 4, -520], fov: 44, roll: -3 },
  { t: 0.68, eye: [0, 4, -505], look: [0, 3, -545], fov: 56, flash: 0.35, flashColor: '#b01008' },
  { t: 0.75, eye: [0, 2.4, -532], look: [0, 2, -620], fov: 54 },
  { t: 0.78, eye: [0, 2.0, -562], look: [0, 1.7, -644], fov: 50 },
  { t: 0.81, eye: [0, 1.6, -600], look: [0, 1.2, -684], fov: 48 },
  { t: 0.90, eye: [0, 6, -660], look: [0, 4, -780], fov: 44 },
  { t: 0.95, eye: [0, 10, -700], look: [0, 2, -800], fov: 38 },
  { t: 0.99, eye: [0, 14, -762], look: [0, 1, -836], fov: 34 }
];
// The standing body, and the body that flies through the tunnel.
export const BODY_STAND = [1.05, 0, -0.15];
export const BODY_FLY = [0, 1.7, -592];

// ── rocks ────────────────────────────────────────────────────
// Placed by hand where the shot needs mass, then scattered by rule.

export function rockField() {
  const r = rng(20261214);
  const out = [];
  // the ring the first shot looks through
  for (let i = 0; i < 11; i++) {
    const a = (i / 11) * Math.PI * 2 + 0.2;
    const rad = 9.4 + r() * 5.2;
    out.push({
      p: [Math.cos(a) * rad, -1.4 + r() * 1.8, Math.sin(a) * rad - 1],
      s: 2.0 + r() * 2.4, rot: r() * 6.28, kind: i % 3
    });
  }
  // boulder rain: the same stones fall again through every chapter, far off
  for (let i = 0; i < 170; i++) {
    const z = 60 - r() * 880;
    const side = r() < 0.5 ? -1 : 1;
    const x = side * (12 + r() * 190);
    const y = -8 + r() * r() * 74;
    const s = 1.0 + Math.pow(r(), 2.6) * 9;
    out.push({ p: [x, y, z], s, rot: r() * 6.28, kind: i % 4 });
  }
  // dressing around the work hall: stones behind and beside the panels
  for (let i = 0; i < 22; i++) {
    const side = i % 2 ? -1 : 1;
    out.push({
      p: [side * (9 + r() * 26), -2 + r() * 6, -326 - r() * 74],
      s: 1.1 + r() * 3.6, rot: r() * 6.28, kind: i % 3
    });
  }
  // close stones for the green grove and the hot room, so the flight passes them
  for (let i = 0; i < 34; i++) {
    const which = i % 2 ? -120 : -240;
    const a = r() * 6.28, rad = 7 + r() * 26;
    out.push({
      p: [Math.cos(a) * rad, -2 + r() * 9, which + Math.sin(a) * rad - 10],
      s: 1.4 + r() * 4.2, rot: r() * 6.28, kind: i % 3
    });
  }
  return out;
}

// Four work panels standing in the dark, slightly turned, each one a screen.
export const PANELS = [
  { p: [-11, 3.6, -348], yaw: 0.6, w: 8.2, h: 5.0, i: 0 },
  { p: [-15, 3.4, -356], yaw: 0.95, w: 7.0, h: 4.4, i: 1 },
  { p: [-2, 3.4, -362], yaw: -0.25, w: 7.6, h: 4.6, i: 2 },
  { p: [8, 3.6, -370], yaw: -0.75, w: 8.6, h: 5.2, i: 3 }
];

// The portal frames: one in the green grove, one in the fire, one on the ridge.
export const PORTALS = [
  { p: [0, 4.4, -148], w: 6.2, h: 9, col: [0.35, 1.0, 0.6] },
  { p: [0, 4.2, -262], w: 8.4, h: 10.5, col: [1.0, 0.45, 0.22] },
  { p: [0, 4.5, -548], w: 7.2, h: 11, col: [1.0, 0.12, 0.06] }
];

// ── the chapter a scroll value sits in ───────────────────────

export function placeAt(p) {
  // each place owns an equal slice of the scroll
  const n = PLACES.length - 1;
  const f = Math.max(0, Math.min(1, p)) * n;
  const i = Math.min(n - 1, Math.floor(f));
  const k = i === n - 1 ? 1 : f - i;
  return { i, k, a: PLACES[i], b: PLACES[i + 1], f };
}

export const mixArr = (a, b, t, out) => {
  for (let c = 0; c < a.length; c++) out[c] = lerp(a[c], b[c], t);
  return out;
};
