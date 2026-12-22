// Windrose — turn the wind.
//
// Built from the skill alone (§2.5 and §2.9). The verb is "turn": a round knob, dragged
// around its centre or stepped with the arrow keys, moves one weathervane through the
// eight winds. The chosen wind lives in the address (#nw), so a reload or a shared link
// comes back to the same wind. Reduced motion is respected: no idle breath, no lean.

document.documentElement.classList.add('js');

const cv = document.getElementById('vane');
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
uniform float uSheen;
varying vec2 vUV;
void main() {
  vec4 t = texture2D(uMap, vUV);
  if (t.a < 0.01) discard;
  // a side light on the board: it brightens the edge the lamp reaches
  vec3 col = t.rgb * (1.0 + uSheen * (vUV.x - 0.5));
  gl_FragColor = vec4(col, t.a);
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

const WINDS = [
  { k: 'n', letter: 'N', name: 'North', force: 5, line: 'the boats stay in' },
  { k: 'ne', letter: 'NE', name: 'North-east', force: 4, line: 'a cold edge' },
  { k: 'e', letter: 'E', name: 'East', force: 3, line: 'smoke leans out to sea' },
  { k: 'se', letter: 'SE', name: 'South-east', force: 3, line: 'rain by noon' },
  { k: 's', letter: 'S', name: 'South', force: 5, line: 'the gulls come inland' },
  { k: 'sw', letter: 'SW', name: 'South-west', force: 6, line: 'the rain is here' },
  { k: 'w', letter: 'W', name: 'West', force: 4, line: 'the sky clears' },
  { k: 'nw', letter: 'NW', name: 'North-west', force: 5, line: 'the boats come home' }
];

function boot() {
  const skyP = program(VS_SKY, FS_SKY);
  const texP = program(VS_TEX, FS_TEX);
  const SKY = locs(skyP, ['uRes', 'uTime', 'uPtr', 'uWind']);
  const TEX = locs(texP, ['aPos', 'aUV', 'uMVP', 'uModel', 'uMap', 'uSheen']);

  const fullQ = buffer([-1, -1, 1, -1, 1, 1, -1, -1, 1, 1, -1, 1]);
  const quadPos = buffer(QUAD.pos), quadUV = buffer(QUAD.uv);

  // the rose is painted to a 2D canvas: eight spokes, a marked rim, a needle to the
  // chosen wind and a row of streaks that lean with it.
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
  let yaw = 0;

  function paint(i) {
    const W = sheet.width, H = sheet.height;
    const w = WINDS[i];
    const rad = (w.deg = i * 45) * Math.PI / 180;
    ctx.clearRect(0, 0, W, H);

    ctx.fillStyle = 'rgba(14,22,26,0.94)';
    ctx.beginPath();
    ctx.roundRect(40, 50, W - 80, H - 100, 26);
    ctx.fill();
    ctx.strokeStyle = 'rgba(238,243,242,0.12)';
    ctx.lineWidth = 1.5;
    ctx.stroke();

    const cx = 268, cy = 330, R = 170;
    // rim and spokes
    ctx.strokeStyle = 'rgba(238,243,242,0.28)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(cx, cy, R, 0, Math.PI * 2);
    ctx.stroke();
    ctx.strokeStyle = 'rgba(238,243,242,0.14)';
    ctx.lineWidth = 1.5;
    for (let s = 0; s < 8; s++) {
      // screen angle: 0 deg is north (up), clockwise
      const a = s * Math.PI / 4 - Math.PI / 2;
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.lineTo(cx + Math.cos(a) * R, cy + Math.sin(a) * R);
      ctx.stroke();
    }
    // letters round the rim
    ctx.font = '500 22px "Geist Mono", monospace';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    for (let s = 0; s < 8; s++) {
      const a = s * Math.PI / 4 - Math.PI / 2;
      const lx = cx + Math.cos(a) * (R - 30), ly = cy + Math.sin(a) * (R - 30);
      ctx.fillStyle = s === i ? '#7fd4c4' : 'rgba(238,243,242,0.45)';
      ctx.fillText(WINDS[s].letter, lx, ly);
    }
    ctx.textBaseline = 'alphabetic';

    // needle toward the wind it comes from, and the tail opposite
    const na = rad - Math.PI / 2;
    const tipX = cx + Math.cos(na) * (R + 26), tipY = cy + Math.sin(na) * (R + 26);
    const backX = cx - Math.cos(na) * 60, backY = cy - Math.sin(na) * 60;
    ctx.strokeStyle = '#7fd4c4';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(backX, backY);
    ctx.lineTo(tipX, tipY);
    ctx.stroke();
    ctx.fillStyle = '#7fd4c4';
    ctx.beginPath();
    ctx.moveTo(tipX, tipY);
    ctx.lineTo(cx + Math.cos(na - 0.35) * (R - 4), cy + Math.sin(na - 0.35) * (R - 4));
    ctx.lineTo(cx + Math.cos(na + 0.35) * (R - 4), cy + Math.sin(na + 0.35) * (R - 4));
    ctx.closePath();
    ctx.fill();
    ctx.beginPath();
    ctx.arc(cx, cy, 9, 0, Math.PI * 2);
    ctx.fill();

    // the reading: name, force, and the line
    ctx.textAlign = 'left';
    ctx.fillStyle = 'rgba(238,243,242,0.96)';
    ctx.font = '300 68px "Geist", sans-serif';
    ctx.fillText(w.name, 500, 210);
    ctx.font = '500 26px "Geist Mono", monospace';
    ctx.fillStyle = '#7fd4c4';
    ctx.fillText(`force ${w.force}`, 502, 256);
    ctx.font = '400 24px "Geist", sans-serif';
    ctx.fillStyle = 'rgba(238,243,242,0.62)';
    ctx.fillText(w.line, 502, 300);

    // streaks on the water: horizontal rows of dashes whose lean and length follow force
    const dirSign = Math.cos(na) >= 0 ? -1 : 1;
    for (let r = 0; r < 5; r++) {
      const y = 372 + r * 26;
      const off = (r % 2) * 22;
      for (let q = 0; q < 8; q++) {
        const x = 506 + off + q * 56;
        const len = 14 + w.force * 5 + (q % 3) * 6;
        ctx.strokeStyle = `rgba(238,243,242,${0.16 + (5 - r) * 0.07})`;
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.lineTo(x + len * dirSign, y + (q % 2 ? 5 : -5) * (w.force / 5));
        ctx.stroke();
      }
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
    const w = WINDS[index];
    if (dial) {
      dial.setAttribute('aria-valuenow', String(index));
      dial.setAttribute('aria-valuetext', `${w.name}, force ${w.force}`);
    }
    if (mark) mark.style.transform = `rotate(${index * 45}deg)`;
    if (face) face.textContent = w.k.toUpperCase();
    if (readV) readV.textContent = `${w.name} · force ${w.force}`;
    if (say) say.textContent = `${w.name} · force ${w.force} · ${w.line}.`;
  }

  function setIndex(i, writeHash = true) {
    index = ((i % 8) + 8) % 8;
    if (writeHash && history.replaceState) history.replaceState(null, '', '#' + WINDS[index].k);
  }

  function fromPointer(e) {
    const r = dial.getBoundingClientRect();
    const dx = e.clientX - (r.left + r.width / 2);
    const dy = e.clientY - (r.top + r.height / 2);
    if (Math.hypot(dx, dy) < 8) return;
    const deg = (Math.atan2(dx, -dy) * 180 / Math.PI + 360) % 360;
    setIndex(Math.round(deg / 45) % 8);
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

  // the wind you chose lives in the address: #nw opens on north-west
  const fromHash = () => {
    const k = (location.hash || '').replace('#', '').toLowerCase();
    const found = WINDS.findIndex((w) => w.k === k);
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

    // the board is an object in the room: it turns its face toward the chosen wind
    const windRad = index * Math.PI / 4;
    yaw += (Math.sin(windRad) * 0.30 - yaw) * 0.07;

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
    gl.uniform1f(SKY.uWind, (WINDS[index].force - 3) / 3);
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
    const wallW = portrait ? 3.34 : 4.6;
    const wallH = wallW * (640 / 1024);
    // depth: the board turns toward the wind, leans with the pointer, drifts downwind
    // and sways a little when idle; reduced motion stops the sway and the lean
    const sway = CALM ? 0 : Math.sin(now * 0.00031) * 0.035;
    const turn = yaw + state.ease[0] * 0.16 + sway;
    const lean = -state.ease[1] * 0.13 + Math.cos(windRad) * 0.03;
    const driftX = Math.sin(windRad) * 0.12;
    const driftZ = Math.cos(windRad) * 0.16;
    const model = mul(transM(driftX, -0.04, driftZ), mul(rotY(turn), mul(rotX(lean), scaleM(wallW, wallH, 1))));
    gl.uniformMatrix4fv(TEX.uModel, false, model);
    gl.uniform1f(TEX.uSheen, -Math.sin(windRad) * 0.30 - state.ease[0] * 0.18);
    gl.drawArrays(gl.TRIANGLES, 0, 6);

    requestAnimationFrame(frame);
  }

  paint(index);
  announce();
  requestAnimationFrame(frame);

  window.__windrose = {
    get index() { return index; },
    set index(v) { setIndex(v); },
    get hash() { return location.hash; },
    get calm() { return CALM; }
  };
}

if (gl) boot();
