"""Essai d'image : NOTRE bonhomme (tête ronde blanche, membres fins) en 3D et en couleurs, look « jouet ».
Usage : python notre_style_test.py sortie.png [largeur]   (pip install bpy)"""
import bpy, math, random, sys, time
from mathutils import Vector
bpy.ops.wm.read_factory_settings(use_empty=True)
sc = bpy.context.scene


def lin(c):
    return tuple(v / 12.92 if v <= .04045 else ((v + .055) / 1.055) ** 2.4 for v in c)


def mat(name, col, rough=.45, emit=0.0):
    m = bpy.data.materials.new(name); m.use_nodes = True
    b = next(n for n in m.node_tree.nodes if n.type == 'BSDF_PRINCIPLED')
    b.inputs['Base Color'].default_value = (*lin(col), 1); b.inputs['Roughness'].default_value = rough
    if emit:
        b.inputs['Emission Color'].default_value = (*lin(col), 1); b.inputs['Emission Strength'].default_value = emit
    return m


def fin(m, smooth=True):
    ob = bpy.context.object
    if smooth: bpy.ops.object.shade_smooth()
    ob.data.materials.append(m); return ob


def ball(p, s, m, rot=(0, 0, 0)):
    s = s if isinstance(s, tuple) else (s,) * 3
    bpy.ops.mesh.primitive_uv_sphere_add(segments=48, ring_count=24, location=p, rotation=rot)
    bpy.context.object.scale = s; return fin(m)


def tube(pts, r, m):
    """Membre fin et arrondi (courbe lissée), comme nos traits en 2D."""
    cu = bpy.data.curves.new('tube', 'CURVE'); cu.dimensions = '3D'; cu.bevel_depth = r; cu.bevel_resolution = 6
    cu.use_fill_caps = True; sp = cu.splines.new('BEZIER'); sp.bezier_points.add(len(pts) - 1)
    for b, p in zip(sp.bezier_points, pts):
        b.co = p; b.handle_left_type = b.handle_right_type = 'AUTO'
    ob = bpy.data.objects.new('tube', cu); sc.collection.objects.link(ob); cu.materials.append(m)
    for p in (pts[0], pts[-1]): ball(p, r, m)


def box(p, s, m, bev=.12):
    bpy.ops.mesh.primitive_cube_add(size=1, location=p); o = bpy.context.object; o.scale = s
    bpy.ops.object.transform_apply(location=False, rotation=False)
    b = o.modifiers.new('b', 'BEVEL'); b.width = bev; b.segments = 3; return fin(m, False)


white, black = mat('tete', (.97, .96, .94), .35), mat('noir', (.05, .05, .06), .25)
tee, jean, hair = mat('tee', (1, .74, .08)), mat('jean', (.14, .36, .86)), mat('cheveux', (.42, .21, .09), .6)
red, shoe = mat('bouche', (.62, .10, .12)), mat('chaussure', (.12, .12, .15), .3)
# --- le bonhomme
ball((0, 0, 0), 1.0, white)
bpy.ops.mesh.primitive_uv_sphere_add(segments=64, ring_count=32, location=(0, .06, .08)); h = bpy.context.object
h.scale = (1.06, 1.06, 1.04); fin(hair)
bpy.ops.mesh.primitive_cube_add(size=4, location=(0, -.6, -1.55), rotation=(-.42, 0, 0)); c = bpy.context.object; c.hide_render = True
bo = h.modifiers.new('coupe', 'BOOLEAN'); bo.operation = 'DIFFERENCE'; bo.object = c
for s in (-1, 1):
    ball((s * .33, -.93, .02), (.125, .07, .165), black)
    ball((s * .33 - .035, -.995, .085), .035, mat(f'eclat{s}', (1, 1, 1), emit=1))
    tube([(s * .20, -.93, .40), (s * .34, -.89, .46), (s * .48, -.86, .41)], .032, black)
ball((0, -.90, -.42), (.17, .08, .20), red)
tube([(0, .02, -.95), (.03, .05, -1.9), (.10, .12, -2.95)], .27, tee)
for s in (-1, 1):
    tube([(s * .12, .03, -1.32), (s * .78, -.12, -.75), (s * 1.28, -.25, .45)], .15, tee)
    ball((s * 1.31, -.27, .72), .22, white)
tube([(.0, .12, -3.0), (-.35, .05, -3.9), (-.22, .55, -4.8)], .17, jean)
tube([(.2, .12, -3.0), (.55, -.05, -3.8), (.55, .5, -4.7)], .17, jean)
ball((-.22, .42, -4.95), (.21, .36, .17), shoe); ball((.55, .37, -4.85), (.21, .36, .17), shoe)
# --- nuage d'éternuement + tuiles
random.seed(2); cloud = mat('nuage', (1, 1, 1), .9, .12)
for k in range(15):
    a = k * 2.4; r = .35 + .11 * k
    ball((math.cos(a) * r, .6 + math.sin(a) * .6, -6.6 + .35 * math.sin(k * 1.7)), .62 + .28 * random.random(), cloud)
tile = mat('tuile', (.72, .22, .20))
for k in range(12):
    a = k * math.pi / 6
    o = box((math.cos(a) * (1.9 + random.random()), .2, -5.6 + 1.8 * random.random()), (.42, .12, .28), tile, .03)
    o.rotation_euler = (random.random() * 3, random.random() * 3, random.random() * 3)
# --- ville
cols = [(.98, .36, .34), (.16, .74, .62), (1, .76, .16), (.54, .42, .95), (.98, .52, .14), (.24, .60, .98)]
glass, door = mat('vitre', (.70, .90, 1), .1), mat('porte', (.36, .18, .10))
for r in range(4):
    for k in range(-5, 6):
        col = cols[(k * 2 + r * 3) % 6]; x, y, h_ = k * 3.0 + (r % 2) * 1.5, 3.5 + r * 4.2, 2.3 + random.random() * 1.2
        z = -12
        box((x, y, z + h_ / 2), (2.2, 2.2, h_), mat(f'm{r}{k}', col))
        bpy.ops.mesh.primitive_cone_add(vertices=4, radius1=1.95, depth=1.3, location=(x, y, z + h_ + .65), rotation=(0, 0, math.pi / 4))
        fin(mat(f't{r}{k}', tuple(v * .6 for v in col)), False)
        for s in (-1, 1): box((x + s * .58, y - 1.12, z + h_ * .68), (.5, .08, .5), glass, .03)
        box((x, y - 1.12, z + .55), (.5, .08, 1.1), door, .03)
bpy.ops.mesh.primitive_plane_add(size=160, location=(0, 40, -12)); fin(mat('herbe', (.40, .80, .32), .9))
for cx, cy, cz, s in ((-5.2, 15, 4.8, 1.3), (5.0, 17, 2.4, 1.3), (-5.8, 19, -2.2, 1.2), (4.2, 22, 9, 1.4)):
    for dx, dz, r in ((-1.3, 0, .8), (-.4, .4, 1.1), (.8, .25, .95), (1.7, -.05, .6)):
        ball((cx + dx * s, cy, cz + dz * s), r * s, cloud)
# --- lumière, caméra
bpy.ops.object.light_add(type='SUN', rotation=(.75, .25, .55)); L = bpy.context.object.data; L.energy = 3.0; L.angle = .12
L.color = (1, .95, .86)
w = bpy.data.worlds.new('w'); sc.world = w; w.use_nodes = True
b = next(n for n in w.node_tree.nodes if n.type == 'BACKGROUND'); b.inputs[0].default_value = (*lin((.36, .70, 1)), 1); b.inputs[1].default_value = 1
# la caméra voit un ciel bleu, mais la lumière ambiante est presque blanche (sinon tout vire au cyan)
NT = w.node_tree; lp, mx = NT.nodes.new('ShaderNodeLightPath'), NT.nodes.new('ShaderNodeMixShader')
amb = NT.nodes.new('ShaderNodeBackground'); amb.inputs[0].default_value = (*lin((.93, .95, 1)), 1); amb.inputs[1].default_value = .62
o = next(n for n in NT.nodes if n.type == 'OUTPUT_WORLD')
NT.links.new(lp.outputs['Is Camera Ray'], mx.inputs[0]); NT.links.new(amb.outputs[0], mx.inputs[1])
NT.links.new(b.outputs[0], mx.inputs[2]); NT.links.new(mx.outputs[0], o.inputs[0])
bpy.ops.object.camera_add(location=(1.6, -17, .2)); cam = bpy.context.object; sc.camera = cam
cam.rotation_euler = (Vector((0, 0, -3.1)) - cam.location).to_track_quat('-Z', 'Y').to_euler(); cam.data.lens = 48
sc.render.engine = 'CYCLES'; sc.cycles.device = 'CPU'; sc.cycles.samples = 12; sc.cycles.use_denoising = True
sc.cycles.max_bounces = 2; sc.cycles.use_adaptive_sampling = True; sc.cycles.adaptive_threshold = .05
sc.render.use_persistent_data = True; sc.view_settings.view_transform = 'Standard'
W = int(sys.argv[2]) if len(sys.argv) > 2 else 540
sc.render.resolution_x, sc.render.resolution_y = W, W * 16 // 9; sc.render.filepath = sys.argv[1]
for k in range(2):
    t = time.time(); bpy.ops.render.render(write_still=True); print("rendu %.1f s" % (time.time() - t))
