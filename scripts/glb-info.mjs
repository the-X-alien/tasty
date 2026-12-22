// Print what a GLB holds: nodes, materials, triangle counts, size.
// node scripts/glb-info.mjs <file.glb>
import fs from 'node:fs';

const path = process.argv[2];
const buf = fs.readFileSync(path);
const dv = new DataView(buf.buffer, buf.byteOffset, buf.byteLength);
let off = 12, json = null;
const dec = new TextDecoder();
while (off < buf.byteLength) {
  const len = dv.getUint32(off, true);
  const type = dv.getUint32(off + 4, true);
  if (type === 0x4e4f534a) json = JSON.parse(dec.decode(new Uint8Array(buf.buffer, buf.byteOffset + off + 8, len)));
  off += 8 + len + ((4 - (len % 4)) % 4);
}
console.log('file', path, (buf.byteLength / 1048576).toFixed(2), 'MB');
console.log('meshes', json.meshes.map((m) => m.name).join(', '));
console.log('materials', json.materials.map((m) => m.name).join(', '));
console.log('nodes', json.nodes.map((n) => n.name).join(', '));
let tris = 0;
for (const m of json.meshes) {
  for (const p of m.primitives) {
    const n = json.accessors[p.indices].count;
    tris += n / 3;
    console.log(' ', m.name, 'idx', json.accessors[p.indices].componentType, n, 'verts', json.accessors[p.attributes.POSITION].count, 'mat', json.materials[p.material].name);
  }
}
console.log('triangles', tris);
