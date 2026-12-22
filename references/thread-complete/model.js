// model.js — read a GLB and hand back plain triangles, and rigs.
//
// Enough of the glTF 2.0 format for a Blender export: nodes, meshes, the
// POSITION and NORMAL attributes, indices, the base colour and emissive colour
// of each material, and skins: JOINTS_0, WEIGHTS_0, the inverse bind matrices
// and the joint tree. No library, no CDN, about 250 lines.
// MIT.

const COMPONENT = {
  5120: Int8Array, 5121: Uint8Array, 5122: Int16Array,
  5123: Uint16Array, 5125: Uint32Array, 5126: Float32Array
};

function parseGLB(buffer) {
  const dv = new DataView(buffer);
  if (dv.getUint32(0, true) !== 0x46546c67) throw new Error('not a glb');
  const dec = new TextDecoder();
  let off = 12, json = null, bin = null;
  while (off + 8 <= buffer.byteLength) {
    const len = dv.getUint32(off, true);
    const type = dv.getUint32(off + 4, true);
    const start = off + 8;
    if (type === 0x4e4f534a) json = JSON.parse(dec.decode(new Uint8Array(buffer, start, len)));
    else if (type === 0x004e4942) bin = new Uint8Array(buffer, start, len);
    off = start + len + ((4 - (len % 4)) % 4);
  }
  if (!json) throw new Error('no json chunk');
  return { json, bin };
}

const SIZES = { SCALAR: 1, VEC2: 2, VEC3: 3, VEC4: 4, MAT4: 16 };

function readAccessor(json, bin, index) {
  const acc = json.accessors[index];
  const view = json.bufferViews[acc.bufferView];
  const Type = COMPONENT[acc.componentType];
  const size = SIZES[acc.type] || 4;
  const start = (view.byteOffset || 0) + (acc.byteOffset || 0);
  const out = new Type(acc.count * size);
  if (!view.byteStride || view.byteStride === Type.BYTES_PER_ELEMENT * size) {
    out.set(new Type(bin.buffer, bin.byteOffset + start, acc.count * size));
  } else {
    const src = new DataView(bin.buffer, bin.byteOffset + start);
    for (let i = 0; i < acc.count; i++) {
      for (let c = 0; c < size; c++) {
        const at = i * view.byteStride + c * Type.BYTES_PER_ELEMENT;
        out[i * size + c] = acc.componentType === 5126 ? src.getFloat32(at, true)
          : acc.componentType === 5123 ? src.getUint16(at, true)
            : acc.componentType === 5125 ? src.getUint32(at, true) : src.getUint8(at);
      }
    }
  }
  return { data: out, size };
}

const mul = (a, b) => {
  const o = new Float32Array(16);
  for (let c = 0; c < 4; c++) {
    for (let r = 0; r < 4; r++) {
      o[c * 4 + r] = a[r] * b[c * 4] + a[4 + r] * b[c * 4 + 1] + a[8 + r] * b[c * 4 + 2] + a[12 + r] * b[c * 4 + 3];
    }
  }
  return o;
};

function nodeMatrix(node) {
  if (node.matrix) return new Float32Array(node.matrix);
  const [tx, ty, tz] = node.translation || [0, 0, 0];
  const [qx, qy, qz, qw] = node.rotation || [0, 0, 0, 1];
  const [sx, sy, sz] = node.scale || [1, 1, 1];
  const x2 = qx + qx, y2 = qy + qy, z2 = qz + qz;
  const xx = qx * x2, xy = qx * y2, xz = qx * z2;
  const yy = qy * y2, yz = qy * z2, zz = qz * z2;
  const wx = qw * x2, wy = qw * y2, wz = qw * z2;
  return new Float32Array([
    (1 - (yy + zz)) * sx, (xy + wz) * sx, (xz - wy) * sx, 0,
    (xy - wz) * sy, (1 - (xx + zz)) * sy, (yz + wx) * sy, 0,
    (xz + wy) * sz, (yz - wx) * sz, (1 - (xx + yy)) * sz, 0,
    tx, ty, tz, 1
  ]);
}

// normals take the inverse transpose of the upper 3x3, so a non-uniform scale
// does not tilt the light on a face
function normalMatrix(m) {
  const a = m[0], b = m[4], c = m[8];
  const d = m[1], e = m[5], f = m[9];
  const g = m[2], h = m[6], i = m[10];
  const A = e * i - f * h, B = f * g - d * i, C = d * h - e * g;
  const det = a * A + b * B + c * C || 1;
  return new Float32Array([
    A / det, B / det, C / det,
    (c * h - b * i) / det, (a * i - c * g) / det, (b * g - a * h) / det,
    (b * f - c * e) / det, (c * d - a * f) / det, (a * e - b * d) / det
  ]);
}

// a rig is built once per skin: the joint order, what each joint hangs from,
// its rest matrix, and the inverse bind matrix that puts the mesh back in place
function buildRig(json, bin, skinIndex, meshWorld) {
  const skin = json.skins[skinIndex];
  const nodes = json.nodes || [];
  const ibm = skin.inverseBindMatrices !== undefined
    ? readAccessor(json, bin, skin.inverseBindMatrices).data
    : null;

  // every node's local matrix and parent, so an animation can walk the tree
  const parent = new Array(nodes.length).fill(-1);
  nodes.forEach((node, i) => {
    for (const child of node.children || []) parent[child] = i;
  });
  const local = nodes.map(nodeMatrix);
  const jointAt = new Map();
  skin.joints.forEach((id, i) => jointAt.set(id, i));

  return {
    names: skin.joints.map((id) => nodes[id].name || `joint-${id}`),
    nodes: skin.joints.slice(),
    ibm: ibm || null,
    local, parent, jointAt, meshWorld,
    // the world matrix of one joint, with an optional turn added after its own
    // rest matrix: world = parent * local * turn
    world(id, turns) {
      const chain = [];
      for (let n = id; n !== -1; n = parent[n]) chain.unshift(n);
      let m = new Float32Array(16);
      m[0] = m[5] = m[10] = m[15] = 1;
      for (const n of chain) {
        m = mul(m, local[n]);
        const turn = turns && jointAt.has(n) ? turns[jointAt.get(n)] : null;
        if (turn) m = mul(m, turn);
      }
      return m;
    }
  };
}

export async function loadGLB(url) {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`glb ${res.status}`);
  const { json, bin } = parseGLB(await res.arrayBuffer());
  const meshes = json.meshes || [];
  const nodes = json.nodes || [];
  const scene = json.scenes ? json.scenes[json.scene || 0] : { nodes: nodes.map((_, i) => i) };
  const out = [];

  function walk(index, parent) {
    const node = nodes[index];
    const world = mul(parent, nodeMatrix(node));
    if (node.mesh !== undefined) {
      for (const prim of meshes[node.mesh].primitives) {
        const pos = readAccessor(json, bin, prim.attributes.POSITION).data;
        const nrm = prim.attributes.NORMAL !== undefined ? readAccessor(json, bin, prim.attributes.NORMAL).data : null;
        const idx = prim.indices !== undefined ? readAccessor(json, bin, prim.indices).data : null;
        const nm = normalMatrix(world);
        const p = new Float32Array(pos.length);
        for (let i = 0; i < pos.length; i += 3) {
          const x = pos[i], y = pos[i + 1], z = pos[i + 2];
          p[i] = world[0] * x + world[4] * y + world[8] * z + world[12];
          p[i + 1] = world[1] * x + world[5] * y + world[9] * z + world[13];
          p[i + 2] = world[2] * x + world[6] * y + world[10] * z + world[14];
        }
        let n = nrm;
        if (n) {
          n = new Float32Array(nrm.length);
          for (let i = 0; i < nrm.length; i += 3) {
            const x = nrm[i], y = nrm[i + 1], z = nrm[i + 2];
            let nx = nm[0] * x + nm[3] * y + nm[6] * z;
            let ny = nm[1] * x + nm[4] * y + nm[7] * z;
            let nz = nm[2] * x + nm[5] * y + nm[8] * z;
            const l = Math.hypot(nx, ny, nz) || 1;
            n[i] = nx / l; n[i + 1] = ny / l; n[i + 2] = nz / l;
          }
        }
        const mat = json.materials[prim.material] || {};
        const pbr = mat.pbrMetallicRoughness || {};

        // a skinned part keeps its vertices where Blender left them, and hands
        // the page a rig instead: the same joint names a game engine uses
        let joints = null, weights = null, rig = null;
        if (node.skin !== undefined && prim.attributes.JOINTS_0 !== undefined) {
          joints = readAccessor(json, bin, prim.attributes.JOINTS_0).data;
          weights = prim.attributes.WEIGHTS_0 !== undefined
            ? readAccessor(json, bin, prim.attributes.WEIGHTS_0).data : null;
          rig = buildRig(json, bin, node.skin, world);
          out.push({
            node: node.name || `node-${index}`,
            material: mat.name || 'material',
            positions: pos,
            normals: nrm,
            indices: idx,
            joints, weights, rig,
            base: pbr.baseColorFactor ? pbr.baseColorFactor.slice(0, 3) : [0.8, 0.8, 0.8],
            roughness: pbr.roughnessFactor ?? 0.85,
            emissive: mat.emissiveFactor ? mat.emissiveFactor.slice(0, 3) : [0, 0, 0],
            emissiveStrength: mat.extensions?.KHR_materials_emissive_strength?.emissiveStrength ?? 1
          });
          continue;
        }

        out.push({
          node: node.name || `node-${index}`,
          material: mat.name || 'material',
          positions: p,
          normals: n,
          indices: idx,
          base: pbr.baseColorFactor ? pbr.baseColorFactor.slice(0, 3) : [0.8, 0.8, 0.8],
          roughness: pbr.roughnessFactor ?? 0.85,
          emissive: mat.emissiveFactor ? mat.emissiveFactor.slice(0, 3) : [0, 0, 0],
          emissiveStrength: mat.extensions?.KHR_materials_emissive_strength?.emissiveStrength ?? 1
        });
      }
    }
    for (const child of node.children || []) walk(child, world);
  }

  const I = new Float32Array(16);
  I[0] = I[5] = I[10] = I[15] = 1;
  for (const index of scene.nodes || []) walk(index, I);
  return out;
}
