"""Original three-dimensional demo props, rendered on CPU with Blender."""

import bpy, math
from mathutils import Vector
from pathlib import Path

out = Path.cwd() / "fixtures/synthetic"
bpy.ops.object.select_all(action="SELECT")
bpy.ops.object.delete(use_global=False)


def material(name, color, metallic=0):
    m = bpy.data.materials.new(name)
    m.diffuse_color = (*color, 1)
    m.use_nodes = True
    p = m.node_tree.nodes.get("Principled BSDF")
    p.inputs["Base Color"].default_value = (*color, 1)
    p.inputs["Roughness"].default_value = 0.47
    p.inputs["Metallic"].default_value = metallic
    noise = m.node_tree.nodes.new("ShaderNodeTexNoise")
    noise.inputs["Scale"].default_value = 135
    bump = m.node_tree.nodes.new("ShaderNodeBump")
    bump.inputs["Strength"].default_value = 0.1
    bump.inputs["Distance"].default_value = 0.016
    m.node_tree.links.new(noise.outputs["Fac"], bump.inputs["Height"])
    m.node_tree.links.new(bump.outputs["Normal"], p.inputs["Normal"])
    return m


cream = material("Uncoated stock", (0.81, 0.76, 0.61))
green = material("Pine ink", (0.023, 0.19, 0.13))
orange = material("Burnt orange ink", (0.8, 0.21, 0.042))
dark = material("Counter", (0.034, 0.045, 0.04))
steel = material("Phone edge", (0.2, 0.22, 0.21), 0.75)


def box(name, pos, size, mat, bevel=0.035):
    bpy.ops.mesh.primitive_cube_add(size=1, location=pos)
    o = bpy.context.object
    o.name = name
    o.dimensions = size
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    b = o.modifiers.new("Folded edges", "BEVEL")
    b.width = bevel
    b.segments = 4
    o.modifiers.new("Normals", "WEIGHTED_NORMAL")
    o.data.materials.append(mat)
    return o


def disc(x, y, z, r, mat):
    bpy.ops.mesh.primitive_cylinder_add(
        vertices=96,
        radius=r,
        depth=0.013,
        location=(x, y, z),
        rotation=(math.pi / 2, 0, 0),
    )
    o = bpy.context.object
    o.data.materials.append(mat)
    return o


def pack(x, old):
    w, h = (1.38, 1.85) if old else (1.18, 2.3)
    m = orange if old else green
    parts = [
        box("Carton", (x, 0, h / 2), (w, 0.62, h), cream),
        box("Ink foot", (x, -0.313, 0.23), (w - 0.04, 0.009, 0.39), m, 0.005),
    ]
    if old:
        for dx in [-0.24, 0.15]:
            p = box("Twin stripe", (x + dx, -0.32, 1.05), (0.19, 0.014, 0.85), m, 0.014)
            p.rotation_euler.y = 0.24
            parts.append(p)
    else:
        parts += [disc(x, -0.319, 1.33, 0.4, m), disc(x, -0.331, 1.33, 0.22, cream)]
    return parts


a = pack(-0.95, True)
b = pack(0.78, False)
phone = [
    box("Phone", (2.12, -0.63, 0.085), (1.02, 1.96, 0.17), steel, 0.08),
    box("Glass", (2.12, -0.63, 0.18), (0.94, 1.86, 0.04), dark, 0.08),
    box("Replay screen", (2.12, -0.63, 0.21), (0.83, 1.55, 0.02), green, 0.03),
]
box("Table", (0, 0, -0.2), (200, 200, 0.4), dark)


def aim(o, target):
    o.rotation_euler = (Vector(target) - o.location).to_track_quat("-Z", "Y").to_euler()


def lamp(pos, power, size, color):
    bpy.ops.object.light_add(type="AREA", location=pos)
    o = bpy.context.object
    o.data.energy = power
    o.data.shape = "DISK"
    o.data.size = size
    o.data.color = color
    aim(o, (0, 0, 1))


lamp((-3, -4, 6), 680, 4, (1, 0.86, 0.65))
lamp((3, 3, 5), 970, 3, (0.75, 0.92, 0.84))
lamp((2, -5, 2), 220, 4, (0.95, 0.95, 1))
s = bpy.context.scene
s.render.engine = "CYCLES"
s.cycles.samples = 12
s.cycles.use_denoising = True
s.world.color = (0.17, 0.17, 0.17)
bpy.ops.object.camera_add()
cam = bpy.context.object
s.camera = cam
cam.data.type = "ORTHO"
s.render.image_settings.file_format = "JPEG"
s.render.image_settings.quality = 90


def render(name, pos, focus, scale, w, h):
    cam.location = pos
    aim(cam, focus)
    cam.data.ortho_scale = scale
    s.render.resolution_x = w
    s.render.resolution_y = h
    s.render.resolution_percentage = 100
    s.render.filepath = str(out / (name + ".jpg"))
    bpy.ops.render.render(write_still=True)


render("counter", (4, -8, 4.1), (0.42, 0, 0.99), 5.5, 1040, 760)
for name, group, x in [("old", b, -0.95), ("new", a, 0.78)]:
    for o in group + phone:
        o.hide_render = True
    render(name, (x + 2, -7, 3.2), (x, 0, 1.13), 3.15, 440, 440)
    for o in group:
        o.hide_render = False
