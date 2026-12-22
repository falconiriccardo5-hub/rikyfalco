"""Oggetti 3D dei reel, in Blender (modulo bpy), con ombreggiatura "cartoon" e contorno nero.
Uso: python tools/blender/props.py [nome ...]  ->  public/props/<nome>/00.png ... 23.png (sfondo trasparente)."""
import bpy, math, os, sys
from mathutils import Vector, Euler

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..')
N, RES = 24, 480
LIGHT = Vector((-0.45, -0.7, 0.55)).normalized()

def lin(h):
    def f(c):
        c /= 255
        return c / 12.92 if c <= 0.04045 else ((c + 0.055) / 1.055) ** 2.4
    return tuple(f(int(h[i:i + 2], 16)) for i in (1, 3, 5)) + (1,)

def shade(h, k):
    return '#' + ''.join(f'{max(0, min(255, int(int(h[i:i+2], 16) * k))):02x}' for i in (1, 3, 5))

MATS = {}
def cel(col):
    if col in MATS: return MATS[col]
    m = bpy.data.materials.new(col); m.use_nodes = True
    nt = m.node_tree; nt.nodes.clear()
    geo = nt.nodes.new('ShaderNodeNewGeometry')
    dot = nt.nodes.new('ShaderNodeVectorMath'); dot.operation = 'DOT_PRODUCT'; dot.inputs[1].default_value = LIGHT
    ramp = nt.nodes.new('ShaderNodeValToRGB'); ramp.color_ramp.interpolation = 'CONSTANT'
    els = ramp.color_ramp.elements
    els[0].position = 0.0; els[0].color = lin(shade(col, 0.68))
    els[1].position = 0.18; els[1].color = lin(col)
    e = els.new(0.86); e.color = lin(shade(col, 1.18))
    em = nt.nodes.new('ShaderNodeEmission'); out = nt.nodes.new('ShaderNodeOutputMaterial')
    nt.links.new(geo.outputs['Normal'], dot.inputs[0])
    nt.links.new(dot.outputs['Value'], ramp.inputs['Fac'])
    nt.links.new(ramp.outputs['Color'], em.inputs['Color'])
    nt.links.new(em.outputs['Emission'], out.inputs['Surface'])
    MATS[col] = m
    return m

def outline_mat():
    m = bpy.data.materials.new('outline'); m.use_nodes = True
    nt = m.node_tree; nt.nodes.clear()
    geo = nt.nodes.new('ShaderNodeNewGeometry')
    black = nt.nodes.new('ShaderNodeEmission'); black.inputs['Color'].default_value = lin('#111111')
    tr = nt.nodes.new('ShaderNodeBsdfTransparent')
    mix = nt.nodes.new('ShaderNodeMixShader'); out = nt.nodes.new('ShaderNodeOutputMaterial')
    nt.links.new(geo.outputs['Backfacing'], mix.inputs['Fac'])
    nt.links.new(black.outputs['Emission'], mix.inputs[1])
    nt.links.new(tr.outputs['BSDF'], mix.inputs[2])
    nt.links.new(mix.outputs['Shader'], out.inputs['Surface'])
    return m

ROOTOBJ = None
def finish(o, col, bevel=0.0, smooth=True, line=0.035):
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    o.data.materials.clear()
    o.data.materials.append(cel(col)); o.data.materials.append(OUTLINE)
    if bevel:
        b = o.modifiers.new('bev', 'BEVEL'); b.width = bevel; b.segments = 4
    if smooth:
        for p in o.data.polygons: p.use_smooth = True
    else:
        bpy.ops.object.shade_smooth_by_angle(angle=math.radians(40))
    s = o.modifiers.new('line', 'SOLIDIFY')
    s.thickness = line; s.offset = 1; s.use_flip_normals = True; s.material_offset = 1; s.use_rim = False
    o.parent = ROOTOBJ
    return o

def box(size, loc, col, bevel=0.12, rot=(0, 0, 0)):
    bpy.ops.mesh.primitive_cube_add(location=loc, rotation=rot)
    o = bpy.context.object; o.scale = (size[0] / 2, size[1] / 2, size[2] / 2)
    return finish(o, col, bevel, smooth=False)

def cyl(r, h, loc, col, rot=(0, 0, 0), bevel=0.05, verts=48):
    bpy.ops.mesh.primitive_cylinder_add(radius=r, depth=h, location=loc, rotation=rot, vertices=verts)
    return finish(bpy.context.object, col, bevel, smooth=False)

def ball(r, loc, col, scale=(1, 1, 1)):
    bpy.ops.mesh.primitive_uv_sphere_add(radius=r, location=loc, segments=40, ring_count=20)
    o = bpy.context.object; o.scale = scale
    return finish(o, col)

def torus(R, r, loc, col, rot=(0, 0, 0)):
    bpy.ops.mesh.primitive_torus_add(major_radius=R, minor_radius=r, location=loc, rotation=rot, major_segments=48)
    return finish(bpy.context.object, col, line=0.028)

X = (0, math.radians(90), 0)
V = (math.radians(90), 0, 0)

def bag():
    cyl(0.62, 2.0, (0, 0, 0), '#6D3BD2', rot=X, bevel=0.22)
    for x in (-1.02, 1.02): cyl(0.4, 0.12, (x, 0, 0), '#4B2794', rot=X)
    for x in (-0.55, 0.55): torus(0.63, 0.07, (x, 0, 0), '#222230', rot=X)
    torus(0.5, 0.08, (0, 0, 0.62), '#222230', rot=V)
    box((1.2, 0.1, 0.09), (0, -0.62, 0.12), '#F5F3EE', bevel=0.03)

def pot():
    cyl(0.95, 0.9, (0, 0, -0.1), '#B9C0CA', bevel=0.12)
    cyl(1.0, 0.1, (0, 0, 0.4), '#8D96A3')
    ball(0.93, (0, 0, 0.44), '#9AA3B0', scale=(1, 1, 0.22))
    ball(0.17, (0, 0, 0.72), '#222230')
    for x in (-1.1, 1.1): box((0.34, 0.34, 0.14), (x, 0, 0.12), '#222230', bevel=0.06)

def clock():
    cyl(1.05, 0.55, (0, 0, 0), '#6D3BD2', rot=V, bevel=0.14)
    cyl(0.84, 0.06, (0, -0.3, 0), '#F5F3EE', rot=V, bevel=0.01)
    for x in (-0.68, 0.68): ball(0.3, (x, 0, 1.0), '#F59E0B', scale=(1, 0.8, 0.8))
    box((0.11, 0.05, 0.5), (-0.125, -0.36, -0.217), '#111111', bevel=0.02, rot=(0, math.radians(210), 0))        # ore 19: lancetta corta verso le 7
    box((0.06, 0.05, 0.66), (0.0, -0.37, 0.3), '#111111', bevel=0.02)
    ball(0.09, (0, -0.4, 0), '#E5484D')
    for x in (-0.55, 0.55): cyl(0.09, 0.4, (x, 0, -1.02), '#222230', rot=(0, math.radians(30 if x < 0 else -30), 0))

def dumbbell():
    cyl(0.14, 2.3, (0, 0, 0), '#C9CED6', rot=X)
    for d in (-1, 1):
        cyl(0.66, 0.36, (d * 0.92, 0, 0), '#222230', rot=X, verts=6, bevel=0.09)
        cyl(0.46, 0.14, (d * 1.16, 0, 0), '#6D3BD2', rot=X, verts=6)

def thermo():
    box((0.52, 0.28, 2.2), (0, 0, 0.2), '#F5F3EE', bevel=0.2)
    ball(0.46, (0, 0, -0.95), '#F59E0B')
    box((0.18, 0.1, 1.25), (0, -0.16, -0.25), '#F59E0B', bevel=0.05)
    for i in range(5): box((0.16, 0.06, 0.05), (0.14, -0.16, 0.5 + i * 0.16), '#222230', bevel=0.01)

def diary():
    box((2.2, 0.18, 1.6), (0, 0.04, 0), '#6D3BD2', bevel=0.06)
    for d in (-1, 1):
        box((1.0, 0.12, 1.42), (d * 0.52, -0.1, 0), '#F5F3EE', bevel=0.03)
        for i in range(5): box((0.7, 0.03, 0.055), (d * 0.52, -0.175, 0.45 - i * 0.22), '#8D96A3', bevel=0.0)
    box((0.06, 0.1, 1.45), (0, -0.14, 0), '#4B2794', bevel=0.02)

PROPS = {'bag': bag, 'pot': pot, 'clock': clock, 'dumbbell': dumbbell, 'thermo': thermo, 'diary': diary}

def render(name):
    global ROOTOBJ, OUTLINE, MATS
    bpy.ops.wm.read_factory_settings(use_empty=True)
    MATS = {}
    OUTLINE = outline_mat()
    sc = bpy.context.scene
    ROOTOBJ = bpy.data.objects.new('root', None); sc.collection.objects.link(ROOTOBJ)
    PROPS[name]()
    cam = bpy.data.cameras.new('c'); cam.type = 'ORTHO'; cam.ortho_scale = 3.5
    co = bpy.data.objects.new('c', cam); sc.collection.objects.link(co)
    co.location = (0, -8, 3.0); co.rotation_euler = (math.radians(70), 0, 0); sc.camera = co
    sc.render.engine = 'CYCLES'; sc.cycles.samples = 8; sc.cycles.device = 'CPU'
    sc.cycles.use_denoising = False; sc.cycles.transparent_max_bounces = 16
    sc.render.film_transparent = True
    sc.render.resolution_x = sc.render.resolution_y = RES
    sc.render.image_settings.file_format = 'PNG'; sc.render.image_settings.color_mode = 'RGBA'
    sc.view_settings.view_transform = 'Standard'
    out = os.path.join(ROOT, 'public', 'props', name); os.makedirs(out, exist_ok=True)
    for i in range(N):
        ROOTOBJ.rotation_euler = Euler((0, 0, math.radians(24 * math.sin(i / N * 2 * math.pi))), 'XYZ')
        sc.render.filepath = os.path.join(out, f'{i:02d}.png')
        bpy.ops.render.render(write_still=True)
    print('OK', name)

for n in (sys.argv[1:] or list(PROPS)):
    render(n)
