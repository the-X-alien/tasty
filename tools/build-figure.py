# build-figure.py — the figure that stands in the one-thread stage, built in Blender.
#
# Run headless:
#   blender -b --factory-startup -P tools/build-figure.py -- references/thread-complete/assets/figure.glb
#
# What it makes: one body, one rig, one material. The body is a cloth mannequin,
# not a scan of a person: plain white cloth, no face, no details. Height 1.9 m,
# feet on the ground, arms down and a little out.
#
# The body is lofted from the same joints as the rig: a tube per limb, one tube
# for the trunk, one ball for the head. No third-party mesh is used.
#
# Nodes in the file:
#   Figure   the body mesh, skinned to four bones per vertex
#   Rig      twenty bones, the names a game engine expects
#
# The page moves the bones itself, so the file ships in its rest pose.

import bpy
import math
import sys
from mathutils import Vector

argv = sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else []
OUT = argv[0] if argv else "references/thread-complete/assets/figure.glb"

bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene


# ── the skeleton, as data ────────────────────────────────────────────
# (name, parent, head, tail, radius at the head, radius at the tail)

B = [
    ("hips", None, (0.0, 0.0, 0.96), (0.0, 0.0, 1.08), 0.150, 0.140),
    ("spine", "hips", (0.0, 0.0, 1.08), (0.0, 0.0, 1.20), 0.140, 0.140),
    ("spine1", "spine", (0.0, 0.0, 1.20), (0.0, 0.0, 1.33), 0.140, 0.160),
    ("chest", "spine1", (0.0, 0.0, 1.33), (0.0, 0.0, 1.47), 0.160, 0.150),
    ("neck", "chest", (0.0, 0.0, 1.47), (0.0, 0.0, 1.57), 0.055, 0.055),
    ("head", "neck", (0.0, 0.0, 1.57), (0.0, 0.0, 1.80), 0.052, 0.000),
    ("shoulder.L", "chest", (0.040, 0.0, 1.45), (0.195, 0.0, 1.43), 0.078, 0.070),
    ("upper_arm.L", "shoulder.L", (0.195, 0.0, 1.43), (0.300, 0.010, 1.16), 0.060, 0.050),
    ("forearm.L", "upper_arm.L", (0.300, 0.010, 1.16), (0.355, 0.020, 0.92), 0.047, 0.038),
    ("hand.L", "forearm.L", (0.355, 0.020, 0.92), (0.375, 0.030, 0.78), 0.034, 0.026),
    ("shoulder.R", "chest", (-0.040, 0.0, 1.45), (-0.195, 0.0, 1.43), 0.078, 0.070),
    ("upper_arm.R", "shoulder.R", (-0.195, 0.0, 1.43), (-0.300, 0.010, 1.16), 0.060, 0.050),
    ("forearm.R", "upper_arm.R", (0.0, 0.0, 0.0), (0.0, 0.0, 0.0), 0.0, 0.0),
    ("hand.R", "forearm.R", (0.0, 0.0, 0.0), (0.0, 0.0, 0.0), 0.0, 0.0),
    ("thigh.L", "hips", (0.105, 0.0, 0.93), (0.118, 0.005, 0.52), 0.086, 0.064),
    ("shin.L", "thigh.L", (0.118, 0.005, 0.52), (0.126, 0.015, 0.09), 0.064, 0.048),
    ("foot.L", "shin.L", (0.126, 0.015, 0.09), (0.130, -0.155, 0.030), 0.046, 0.032),
    ("thigh.R", "hips", (-0.105, 0.0, 0.93), (-0.118, 0.005, 0.52), 0.086, 0.064),
    ("shin.R", "thigh.R", (-0.118, 0.005, 0.52), (-0.126, 0.015, 0.09), 0.064, 0.048),
    ("foot.R", "shin.R", (-0.126, 0.015, 0.09), (-0.130, -0.155, 0.030), 0.046, 0.032),
]

# the right arm and hand, written once and mirrored
B[12] = ("forearm.R", "upper_arm.R", (-0.300, 0.010, 1.16), (-0.355, 0.020, 0.92), 0.047, 0.038)
B[13] = ("hand.R", "forearm.R", (-0.355, 0.020, 0.92), (-0.375, 0.030, 0.78), 0.034, 0.026)

JOINT = {name: (Vector(head), Vector(tail)) for name, _p, head, tail, _rh, _rt in B}
RAD = {name: (rh, rt) for name, _p, _h, _t, rh, rt in B}


# ── a small mesh kit: rings, tubes, balls ────────────────────────────

VERTS = []
FACES = []


def add_ring(centre, radius_a, radius_b, axis_a, axis_b, seg):
    start = len(VERTS)
    for i in range(seg):
        a = (i / seg) * math.tau
        VERTS.append(centre + axis_a * (math.cos(a) * radius_a) + axis_b * (math.sin(a) * radius_b))
    return start


def bridge(r0, r1, seg):
    for i in range(seg):
        j = (i + 1) % seg
        FACES.append((r0 + i, r0 + j, r1 + j, r1 + i))


def frame(direction):
    d = direction.normalized()
    ref = Vector((0.0, 1.0, 0.0)) if abs(d.y) < 0.9 else Vector((0.0, 0.0, 1.0))
    a = d.cross(ref).normalized()
    b = d.cross(a).normalized()
    return a, b


def tube(points, radii, seg=14, squash=1.0, cap=True):
    """A tube through the given points, one ring per point."""
    rings = []
    for i, p in enumerate(points):
        if i == 0:
            d = points[1] - points[0]
        elif i == len(points) - 1:
            d = points[-1] - points[-2]
        else:
            d = points[i + 1] - points[i - 1]
        a, b = frame(d)
        r = radii[i]
        rings.append(add_ring(p, r, r * squash, a, b, seg))
    for i in range(len(rings) - 1):
        bridge(rings[i], rings[i + 1], seg)
    if cap:
        # a flat cap hides inside the trunk at one end; the other is closed by the
        # hand or the foot
        for ring, flip in ((rings[0], True), (rings[-1], False)):
            centre = sum((VERTS[ring + i] for i in range(seg)), Vector()) / seg
            c = len(VERTS)
            VERTS.append(centre)
            for i in range(seg):
                j = (i + 1) % seg
                FACES.append((c, ring + j, ring + i) if flip else (c, ring + i, ring + j))
    return rings


def ball(centre, radii, seg=20, rows=14):
    """A closed ellipsoid: the head."""
    top = len(VERTS)
    VERTS.append(centre + Vector((0, 0, radii[2])))
    bands = []
    for r in range(1, rows):
        v = math.pi * r / rows
        z = math.cos(v)
        rr = math.sin(v)
        band = []
        for i in range(seg):
            a = (i / seg) * math.tau
            band.append(len(VERTS))
            VERTS.append(centre + Vector((math.cos(a) * rr * radii[0], math.sin(a) * rr * radii[1], z * radii[2])))
        bands.append(band)
    bottom = len(VERTS)
    VERTS.append(centre + Vector((0, 0, -radii[2])))
    for i in range(seg):
        j = (i + 1) % seg
        FACES.append((top, bands[0][i], bands[0][j]))
        FACES.append((bottom, bands[-1][j], bands[-1][i]))
    for r in range(len(bands) - 1):
        for i in range(seg):
            j = (i + 1) % seg
            FACES.append((bands[r][i], bands[r + 1][i], bands[r + 1][j], bands[r][j]))


def joint_points(*names, steps=3):
    """Walk a chain of bones, with steps rings between the joints."""
    pts, rads = [], []
    for k, name in enumerate(names):
        head, tail = JOINT[name]
        rh, rt = RAD[name]
        for s in range(steps):
            u = s / steps
            pts.append(head.lerp(tail, u))
            rads.append(rh + (rt - rh) * u)
        if k == len(names) - 1:
            pts.append(tail)
            rads.append(rt)
    return pts, rads


def make_body():
    # trunk: below the hips to the shoulders, a little wider front to back at
    # the chest. The first ring sits under the hip joint, so the legs meet cloth
    # and not a cut.
    pts, rads = joint_points("hips", "spine", "spine1", "chest", steps=3)
    pts = [Vector((0.0, 0.0, 0.88))] + pts
    rads = [0.135] + rads
    tube(pts, rads, seg=18, squash=0.70)

    # neck: from the chest to the head
    pts, rads = joint_points("neck", steps=2)
    tube(pts, rads, seg=12, squash=0.9)

    # head: a plain ball, chin to crown
    ball(Vector((0.0, 0.008, 1.665)), (0.088, 0.100, 0.122))

    # arms, both sides. The shoulder ring starts inside the trunk, so the sleeve
    # grows out of the body.
    for side in ("L", "R"):
        pts, rads = joint_points(f"shoulder.{side}", f"upper_arm.{side}", f"forearm.{side}", steps=3)
        inward = 1 if side == "L" else -1
        pts.insert(0, Vector((inward * 0.015, 0.0, 1.455)))
        rads.insert(0, 0.088)
        tube(pts, rads, seg=12, squash=0.95)
        pts, rads = joint_points(f"hand.{side}", steps=2)
        tube(pts, [r * 1.1 for r in rads], seg=10, squash=0.62)

    # legs and feet. The top ring is fat and sits high, inside the trunk.
    for side in ("L", "R"):
        pts, rads = joint_points(f"thigh.{side}", f"shin.{side}", steps=4)
        pts.insert(0, Vector((pts[0].x * 0.55, 0.0, 1.02)))
        rads.insert(0, 0.098)
        tube(pts, rads, seg=14, squash=0.9)
        pts, rads = joint_points(f"foot.{side}", steps=2)
        tube(pts, [r * 1.05 for r in rads], seg=10, squash=0.7)

    me = bpy.data.meshes.new("Figure")
    me.from_pydata([tuple(v) for v in VERTS], [], FACES)
    me.validate()
    me.update()
    obj = bpy.data.objects.new("Figure", me)
    scene.collection.objects.link(obj)

    # the tubes are only a sketch. Remesh welds them into one skin, smooth takes
    # the corners off, and decimate brings the count back down to something a
    # phone can draw. This is what makes the shoulders shoulders.
    bpy.context.view_layer.objects.active = obj
    rem = obj.modifiers.new("remesh", 'REMESH')
    rem.mode = 'VOXEL'
    rem.voxel_size = 0.011
    rem.adaptivity = 0.0
    bpy.ops.object.modifier_apply(modifier=rem.name)

    smooth = obj.modifiers.new("smooth", 'SMOOTH')
    smooth.factor = 0.5
    smooth.iterations = 6
    bpy.ops.object.modifier_apply(modifier=smooth.name)

    tri = len(obj.data.polygons)
    dec = obj.modifiers.new("dec", 'DECIMATE')
    dec.decimate_type = 'COLLAPSE'
    dec.ratio = min(1.0, 9000.0 / max(tri, 1))
    bpy.ops.object.modifier_apply(modifier=dec.name)

    for poly in obj.data.polygons:
        poly.use_smooth = True
    return obj


def make_rig():
    arm = bpy.data.armatures.new("Rig")
    rig = bpy.data.objects.new("Rig", arm)
    scene.collection.objects.link(rig)
    bpy.context.view_layer.objects.active = rig
    bpy.ops.object.mode_set(mode='EDIT')
    made = {}
    for name, parent, head, tail, _rh, _rt in B:
        b = arm.edit_bones.new(name)
        b.head = Vector(head)
        b.tail = Vector(tail)
        b.use_deform = True
        if parent:
            b.parent = made[parent]
        made[name] = b
    bpy.ops.object.mode_set(mode='OBJECT')
    return rig


def cloth_material():
    m = bpy.data.materials.new("plaster")
    m.use_nodes = True
    bsdf = m.node_tree.nodes["Principled BSDF"]
    bsdf.inputs["Base Color"].default_value = (0.80, 0.78, 0.74, 1)
    bsdf.inputs["Roughness"].default_value = 0.78
    bsdf.inputs["Metallic"].default_value = 0.0
    return m


def seg_distance(p, a, b):
    ab = b - a
    t = max(0.0, min(1.0, (p - a).dot(ab) / max(ab.length_squared, 1e-9)))
    return (p - (a + ab * t)).length


def skin_weights(body, rig):
    """Four bones per vertex, chosen by distance to the bone.

    Blender's bone-heat solver gives up on a body with arms close to the trunk.
    Distance weights are duller, but they never fail, and the page only leans the
    figure a little, so the creases do not show.
    """
    bones = [(b.name, b.head_local.copy(), b.tail_local.copy()) for b in rig.data.bones]
    groups = {name: body.vertex_groups.new(name=name) for name, _h, _t in bones}
    for v in body.data.vertices:
        p = v.co
        d = sorted((seg_distance(p, h, t), name) for name, h, t in bones)
        w = [(math.exp(-((dist / 0.14) ** 2)) + 1e-4, name) for dist, name in d[:4]]
        total = sum(x for x, _ in w)
        for x, name in w:
            groups[name].add([v.index], x / total, 'REPLACE')
    mod = body.modifiers.new("armature", 'ARMATURE')
    mod.object = rig
    body.parent = rig


body = make_body()
rig = make_rig()
body.data.materials.append(cloth_material())
skin_weights(body, rig)

bpy.ops.object.select_all(action='SELECT')
bpy.ops.export_scene.gltf(
    filepath=OUT,
    export_format='GLB',
    export_apply=False,
    export_yup=True,
    export_normals=True,
    export_texcoords=False,
    export_tangents=False,
    export_cameras=False,
    export_lights=False,
    export_skins=True,
    export_materials='EXPORT',
    export_extras=False,
)

body.data.calc_loop_triangles()
print("exported", OUT, "verts", len(body.data.vertices),
      "tris", len(body.data.loop_triangles),
      "bones", len(rig.data.bones),
      "groups", len(body.vertex_groups))
