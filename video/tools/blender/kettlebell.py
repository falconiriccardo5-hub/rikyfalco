"""Kettlebell viola realistico per l'apertura di Regia (sfondo trasparente, mezzo giro).
Uso: python kettlebell.py <cartella> <primo> <ultimo> [lato] [campioni] [font]  -> <cartella>/00.png ...
Poi il foglio unico 6x3 per studio/kettlebell.webp: ffmpeg -i %02d.png -vf tile=6x3 -c:v libwebp -quality 82"""
import bpy, math, os, sys
from mathutils import Euler

OUT, DA, A = sys.argv[1], int(sys.argv[2]), int(sys.argv[3])
RES = int(sys.argv[4]) if len(sys.argv) > 4 else 420
CAMP = int(sys.argv[5]) if len(sys.argv) > 5 else 48
N = 18   # mezzo giro: davanti e dietro sono uguali, quindi basta per girare all'infinito
bpy.ops.wm.read_factory_settings(use_empty=True)
sc = bpy.context.scene

def mat(nome, col, met, ruv, smalto=0.0, grana=0.0):
    m = bpy.data.materials.new(nome); m.use_nodes = True
    nt = m.node_tree; b = next(n for n in nt.nodes if n.type == 'BSDF_PRINCIPLED')
    b.inputs['Base Color'].default_value = (*col, 1); b.inputs['Metallic'].default_value = met
    b.inputs['Roughness'].default_value = ruv; b.inputs['Coat Weight'].default_value = smalto
    b.inputs['Coat Roughness'].default_value = 0.08
    if grana:
        n = nt.nodes.new('ShaderNodeTexNoise'); n.inputs['Scale'].default_value = 60
        u = nt.nodes.new('ShaderNodeBump'); u.inputs['Strength'].default_value = grana; u.inputs['Distance'].default_value = 0.02
        nt.links.new(n.outputs[0], u.inputs['Height']); nt.links.new(u.outputs['Normal'], b.inputs['Normal'])
    return m
viola = mat('viola', (0.155, 0.045, 0.64), 0.0, 0.32, 0.8, 0.06)
ferro = mat('ferro', (0.03, 0.027, 0.04), 0.9, 0.34, 0.2, 0.12)
bianco = mat('bianco', (0.9, 0.88, 0.95), 0.0, 0.3, 0.5)

perno = bpy.data.objects.new('perno', None); sc.collection.objects.link(perno)
def metti(o, m):
    o.data.materials.append(m); o.parent = perno
    for p in getattr(o.data, 'polygons', []): p.use_smooth = True

bpy.ops.mesh.primitive_uv_sphere_add(segments=96, ring_count=64, radius=1, location=(0, 0, -0.35))
corpo = bpy.context.object
for v in corpo.data.vertices:                       # base piatta
    if v.co.z < -0.86: v.co.z = -0.86 - (abs(v.co.z) - 0.86) * 0.12
metti(corpo, viola)

# manico: una curva unica che esce dal corpo, si allarga e si chiude in alto
c = bpy.data.curves.new('manico', 'CURVE'); c.dimensions = '3D'; c.bevel_depth = 0.155; c.bevel_resolution = 10; c.resolution_u = 24; c.use_fill_caps = True
s = c.splines.new('BEZIER')
punti = [(-0.46, 0.30), (-0.70, 0.92), (-0.42, 1.36), (0.42, 1.36), (0.70, 0.92), (0.46, 0.30)]
s.bezier_points.add(len(punti) - 1)
for p, (x, z) in zip(s.bezier_points, punti):
    p.co = (x, 0, z); p.handle_left_type = p.handle_right_type = 'AUTO'
s.bezier_points[0].radius = s.bezier_points[-1].radius = 1.45
o = bpy.data.objects.new('manico', c); sc.collection.objects.link(o); o.data.materials.append(ferro); o.parent = perno

# disco bianco con la scritta RF, davanti e dietro
for g in (0, math.pi):
    bpy.ops.mesh.primitive_torus_add(major_radius=0.52, minor_radius=0.022, major_segments=96, location=(0.0, 0, 0))
    t = bpy.context.object
    t.rotation_euler = (math.pi / 2, 0, g); t.location = (0, (-1 if g == 0 else 1) * 0.855, -0.35); metti(t, bianco)
    f = bpy.data.curves.new('rf', 'FONT'); f.body = 'RF'; f.align_x = 'CENTER'; f.align_y = 'CENTER'; f.size = 0.62; f.extrude = 0.045; f.bevel_depth = 0.008
    f.font = bpy.data.fonts.load(sys.argv[6]) if len(sys.argv) > 6 else f.font
    to = bpy.data.objects.new('rf', f); sc.collection.objects.link(to); to.data.materials.append(bianco); to.parent = perno
    to.rotation_euler = (math.pi / 2, 0, g); to.location = (0, (-1 if g == 0 else 1) * 0.975, -0.35)

def luce(pos, energia, lato, col):
    d = bpy.data.lights.new('l', 'AREA'); d.energy = energia; d.size = lato; d.color = col
    o = bpy.data.objects.new('l', d); o.location = pos; sc.collection.objects.link(o)
    k = o.constraints.new('TRACK_TO'); k.target = perno; k.track_axis = 'TRACK_NEGATIVE_Z'; k.up_axis = 'UP_Y'
luce((-3.6, -4, 4.6), 620, 2.2, (1, .96, .92))
luce((4.6, -1.5, 1.4), 420, 1.4, (.74, .58, 1))
luce((-3.4, 3.4, 2.2), 900, 1.6, (.62, .42, 1))
luce((2.6, 3.8, 3.6), 700, 1.2, (1, .82, .95))
w = bpy.data.worlds.new('w'); sc.world = w; w.use_nodes = True
next(n for n in w.node_tree.nodes if n.type == 'BACKGROUND').inputs[0].default_value = (.05, .035, .09, 1)

cam = bpy.data.cameras.new('c'); cam.lens = 78
co = bpy.data.objects.new('c', cam); co.location = (0, -7.6, 1.15); co.rotation_euler = (math.radians(83), 0, 0)
sc.collection.objects.link(co); sc.camera = co
sc.render.engine = 'CYCLES'; sc.cycles.samples = CAMP; sc.cycles.device = 'CPU'; sc.cycles.use_denoising = False
sc.render.film_transparent = True; sc.render.resolution_x = sc.render.resolution_y = RES
sc.render.image_settings.file_format = 'PNG'; sc.render.image_settings.color_mode = 'RGBA'
sc.view_settings.view_transform = 'Standard'
try: sc.cycles.use_denoising = True; sc.cycles.denoiser = 'OPENIMAGEDENOISE'
except Exception as e: print('senza riduzione del rumore', e)
for i in range(DA, A):
    perno.rotation_euler = Euler((0, 0, i / N * math.pi), 'XYZ')
    sc.render.filepath = os.path.join(OUT, f'{i:02d}.png'); bpy.ops.render.render(write_still=True)
