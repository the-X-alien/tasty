# build-stage.py — the 3D stage of the one-thread page, built in Blender.
#
# Run headless:
#   blender -b --factory-startup -P tools/build-stage.py -- references/thread-complete/assets/stage.glb
#
# The page needs one thing from Blender: a ring of faceted stones floating in the
# void. The light thread itself is drawn in the browser, so it can glow and move.
#
# Nodes in the file:
#   stones   nine large rock chunks, flat shaded, matte
#   chips    small debris, the same material
#
# Blender is the tool; this file is the recipe. Re-run it to change the scene.

import bpy
import bmesh
import math
import random
import sys
from mathutils import Vector, Matrix, noise

argv = sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else []
OUT = argv[0] if argv else "references/thread-complete/assets/stage.glb"

random.seed(11)

bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene


STONE = None


def stone_material():
    global STONE
    if STONE:
        return STONE
    m = bpy.data.materials.new("basalt")
    m.use_nodes = True
    bsdf = m.node_tree.nodes["Principled BSDF"]
    bsdf.inputs["Base Color"].default_value = (0.048, 0.046, 0.044, 1)
    bsdf.inputs["Roughness"].default_value = 0.86
    bsdf.inputs["Metallic"].default_value = 0.0
    STONE = m
    return m


def rock(name, seed, size, at, rot, cuts=2, subdiv=1):
    """A chunk cut from a cube, pushed around by noise, flat shaded."""
    random.seed(seed)
    bm = bmesh.new()
    bmesh.ops.create_cube(bm, size=1.0)
    bmesh.ops.subdivide_edges(bm, edges=bm.edges[:], cuts=cuts, use_grid_fill=True)
    for _ in range(subdiv):
        bmesh.ops.subdivide_edges(bm, edges=bm.edges[:], cuts=1, use_grid_fill=True)

    # break the surface with noise, keep the block whole
    for v in bm.verts:
        p = v.co.copy()
        n = noise.noise(Vector((p.x * 2.1 + seed, p.y * 2.3, p.z * 2.0)))
        n += noise.noise(Vector((p.x * 5.3 - seed, p.y * 4.7, p.z * 5.1))) * 0.35
        v.co = p * (1.0 + n * 0.26)

    # a few big flat cuts, like a quarry stone: clamp, do not delete
    for _ in range(3):
        normal = Vector((random.uniform(-1, 1), random.uniform(-1, 1), random.uniform(-1, 1))).normalized()
        dist = random.uniform(0.32, 0.44)
        for v in bm.verts:
            d = v.co.dot(normal)
            if d > dist:
                v.co -= normal * (d - dist)

    bmesh.ops.scale(bm, vec=Vector(size), verts=bm.verts[:])
    bmesh.ops.rotate(bm, cent=(0, 0, 0), matrix=Matrix.Rotation(rot[0], 3, 'X'), verts=bm.verts[:])
    bmesh.ops.rotate(bm, cent=(0, 0, 0), matrix=Matrix.Rotation(rot[1], 3, 'Y'), verts=bm.verts[:])
    bmesh.ops.rotate(bm, cent=(0, 0, 0), matrix=Matrix.Rotation(rot[2], 3, 'Z'), verts=bm.verts[:])
    bmesh.ops.translate(bm, vec=Vector(at), verts=bm.verts[:])
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces[:])

    me = bpy.data.meshes.new(name)
    bm.to_mesh(me)
    bm.free()
    for poly in me.polygons:
        poly.use_smooth = True
    me.materials.append(stone_material())
    obj = bpy.data.objects.new(name, me)
    scene.collection.objects.link(obj)
    return obj


# Nine stones on a broken ring around the thread. They sit at different depths,
# so the camera move reads as a space and not a picture.
big = []
ring = [
    (-2.05, 1.55, -0.9, 0.62),
    (0.55, 2.05, -2.2, 0.78),
    (2.25, 1.05, -1.4, 0.66),
    (2.5, -0.55, 0.35, 0.58),
    (1.45, -1.75, -0.8, 0.72),
    (-0.35, -2.1, 0.2, 0.86),
    (-2.1, -1.2, -1.6, 0.60),
    (-2.6, 0.25, 0.9, 0.52),
    (0.25, 0.45, 2.6, 0.44),
]
for i, (x, y, z, s) in enumerate(ring):
    big.append(rock(
        f"stone{i + 1}", 100 + i,
        (s * random.uniform(0.9, 1.25), s * random.uniform(0.95, 1.3), s * random.uniform(0.75, 1.0)),
        (x, y, z),
        (random.uniform(0, 6.28), random.uniform(0, 6.28), random.uniform(0, 6.28)),
        cuts=4,
    ))

# chips: the dust that has body
for i in range(10):
    a = random.uniform(0, math.tau)
    r = random.uniform(1.2, 3.4)
    s = random.uniform(0.03, 0.07)
    rock(f"chip{i + 1}", 300 + i, (s, s * random.uniform(0.7, 1.2), s * random.uniform(0.7, 1.2)),
         (math.cos(a) * r, random.uniform(-2.4, 2.4), math.sin(a) * r),
         (random.uniform(0, 6.28), random.uniform(0, 6.28), random.uniform(0, 6.28)),
         cuts=1)

# join each group into one mesh: one draw call per group in the page
def join(objs, name):
    bpy.ops.object.select_all(action='DESELECT')
    for o in objs:
        o.select_set(True)
    bpy.context.view_layer.objects.active = objs[0]
    bpy.ops.object.join()
    obj = bpy.context.active_object
    obj.name = name
    obj.data.name = name
    return obj


stones = join(big, "stones")
chips = join([o for o in scene.objects if o.name.startswith("chip")], "chips")

# a clean, small file: geometry only, no cameras or lights
for o in scene.objects:
    o.select_set(True)
bpy.ops.export_scene.gltf(
    filepath=OUT,
    export_format='GLB',
    export_apply=True,
    export_yup=True,
    export_normals=True,
    export_texcoords=False,
    export_tangents=False,
    export_cameras=False,
    export_lights=False,
    export_materials='EXPORT',
    export_extras=False,
)

for o in scene.objects:
    if o.type == 'MESH':
        o.data.calc_loop_triangles()
print("exported", OUT, "objects", len(scene.objects),
      "tris", sum(len(o.data.loop_triangles) for o in scene.objects if o.type == 'MESH'))
