"""Essai 3D animé (5 s, 24 i/s) : NOTRE bonhomme éternue, traverse le toit et s'envole au-dessus de la ville.
Personnage identique à notre_style_test.py (validé par le créateur le 24/12 : ne pas le changer).
Usage : python envol.py dossier_images largeur image1,image2,...|debut:fin:pas   (pip install bpy)"""
import bpy, math, os, random, sys, time
from mathutils import Vector
FPS, N = 24, 120
T1, T2 = 1.25, 2.5          # changements de plan
bpy.ops.wm.read_factory_settings(use_empty=True)
sc = bpy.context.scene
clamp = lambda x, a=0., b=1.: max(a, min(b, x))
ease = lambda x: (lambda u: u * u * (3 - 2 * u))(clamp(x))
lerp = lambda a, b, k: a + (b - a) * k


def lin(c): return tuple(v / 12.92 if v <= .04045 else ((v + .055) / 1.055) ** 2.4 for v in c)


def mat(name, col, rough=.45, emit=0.0):
    m = bpy.data.materials.new(name); m.use_nodes = True
    b = next(n for n in m.node_tree.nodes if n.type == 'BSDF_PRINCIPLED')
    b.inputs['Base Color'].default_value = (*lin(col), 1); b.inputs['Roughness'].default_value = rough
    if emit: b.inputs['Emission Color'].default_value = (*lin(col), 1); b.inputs['Emission Strength'].default_value = emit
    return m


def fin(m, smooth=True, parent=None):
    ob = bpy.context.object
    if smooth: bpy.ops.object.shade_smooth()
    if m: ob.data.materials.append(m)
    ob.parent = parent; return ob


def ball(p, s, m, parent=None, seg=48):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=seg, ring_count=seg // 2, location=p)
    bpy.context.object.scale = s if isinstance(s, tuple) else (s,) * 3; return fin(m, parent=parent)


def box(p, s, m, bev=.12, parent=None):
    bpy.ops.mesh.primitive_cube_add(size=1, location=p); o = bpy.context.object; o.scale = s
    bpy.ops.object.transform_apply(location=False, rotation=False)
    if bev: b = o.modifiers.new('b', 'BEVEL'); b.width = bev; b.segments = 3
    return fin(m, False, parent)


def empty(p=(0, 0, 0), parent=None):
    o = bpy.data.objects.new('e', None); sc.collection.objects.link(o); o.location = p; o.parent = parent; return o


class Tube:
    """Membre fin et arrondi, dont les points bougent à chaque image."""
    def __init__(s, n, r, m, parent):
        cu = bpy.data.curves.new('tube', 'CURVE'); cu.dimensions = '3D'; cu.bevel_depth = r; cu.bevel_resolution = 6
        cu.use_fill_caps = True; s.sp = cu.splines.new('BEZIER'); s.sp.bezier_points.add(n - 1); cu.materials.append(m)
        s.ob = bpy.data.objects.new('tube', cu); sc.collection.objects.link(s.ob); s.ob.parent = parent
        s.caps = [ball((0, 0, 0), r, m, parent, 24) for _ in (0, 1)]

    def set(s, pts):
        for b, p in zip(s.sp.bezier_points, pts): b.co = p
        for b in s.sp.bezier_points: b.handle_left_type = b.handle_right_type = 'AUTO'
        s.caps[0].location, s.caps[1].location = pts[0], pts[-1]


white, black = mat('tete', (.97, .96, .94), .35), mat('noir', (.05, .05, .06), .25)
tee, jean, hair = mat('tee', (1, .74, .08)), mat('jean', (.14, .36, .86)), mat('cheveux', (.42, .21, .09), .6)
red, shoe, cloud = mat('bouche', (.62, .10, .12)), mat('chaussure', (.12, .12, .15), .3), mat('nuage', (1, 1, 1), .9, .12)
glint, tile = mat('eclat', (1, 1, 1), emit=1), mat('tuile', (.72, .22, .20))

# ------------------------------------------------------------ le bonhomme (mêmes formes que l'image validée)
root = empty(); head = empty(parent=root)
ball((0, 0, 0), 1.0, white, head, 64)
bpy.ops.mesh.primitive_uv_sphere_add(segments=64, ring_count=32, location=(0, .06, .08)); h = bpy.context.object; h.scale = (1.06, 1.06, 1.04)
bpy.ops.mesh.primitive_cube_add(size=4, location=(0, -.6, -1.55), rotation=(-.42, 0, 0)); c = bpy.context.object
bo = h.modifiers.new('coupe', 'BOOLEAN'); bo.operation = 'DIFFERENCE'; bo.object = c
bpy.context.view_layer.objects.active = h; bpy.ops.object.modifier_apply(modifier='coupe'); bpy.data.objects.remove(c)
h.data.materials.clear(); fin(hair, parent=head)
for f_ in h.data.polygons: f_.material_index = 0
eyes, glints, brows = [], [], []
for s in (-1, 1):
    eyes.append(ball((s * .33, -.93, .02), (.125, .07, .165), black, head))
    glints.append(ball((s * .33 - .035, -.995, .085), .035, glint, head, 16)); brows.append(Tube(3, .032, black, head))
mouth = ball((0, -.90, -.42), (.17, .08, .20), red, head)
body, arms = Tube(3, .27, tee, root), [Tube(3, .15, tee, root) for _ in (0, 1)]
hands = [ball((0, 0, 0), .22, white, root) for _ in (0, 1)]
legs, shoes = [Tube(3, .17, jean, root) for _ in (0, 1)], [ball((0, 0, 0), (.21, .36, .17), shoe, root) for _ in (0, 1)]
ARM_UP = lambda s, w=0: [(s * .12, .03, -1.32), (s * .78, -.12, -.75 + .1 * w), (s * (1.28 - .12 * w), -.25, .45 + .1 * w)]


def pose(arm, kick=0., eye=1., mth=(1, 1), brow=0., sway=0.):
    body.set([(0, .02, -.95), (.03 + sway, .05, -1.9), (.10, .12, -2.95)])
    for i, s in enumerate((-1, 1)):
        a = arm(s); arms[i].set(a); d = (Vector(a[2]) - Vector(a[1])).normalized(); hands[i].location = Vector(a[2]) + d * .27
        eyes[i].scale = (.125, .07, .165 * eye); glints[i].scale = (.035 * (eye > .5),) * 3
        brows[i].set([(s * .20, -.93, .40 + brow), (s * .34, -.89, .46 + brow), (s * .48, -.86, .41 + brow)])
    mouth.scale = (.17 * mth[0], .08, .20 * mth[1])
    k = kick
    legs[0].set([(.0, .12, -3.0), (-.35, .05 - .35 * k, -3.9), (-.22, .55 + .45 * k, -4.8)]); shoes[0].location = (-.22, .42 + .45 * k, -4.95)
    legs[1].set([(.2, .12, -3.0), (.55, -.05 + .35 * k, -3.8), (.55, .5 - .45 * k, -4.7)]); shoes[1].location = (.55, .37 - .45 * k, -4.85)


# ------------------------------------------------------------ plan 1 : la cuisine (loin de la ville, en x = 300)
X0 = 300
wall = mat('mur', (1, .84, .50), .8)
box((X0, 3.2, 0), (24, .3, 24), wall, 0)
for i in range(-6, 7):
    for j in range(-6, 7):
        if (i + j) % 2 == 0: box((X0 + i * 1.5, 3.03, j * 1.5), (1.5, .05, 1.5), mat('carreau', (.62, .84, .66), .5) if (i, j) == (-6, -6) else bpy.data.materials['carreau'], 0)
wood = mat('bois', (.95, .50, .22), .4); box((X0, -1.9, -3.6), (9, 2.6, .35), wood)
shk = empty((X0 + 1.45, -2.3, -2.55)); prd = mat('poivrier', (.88, .16, .16), .3); grey = mat('metal', (.75, .76, .80), .2)
bpy.ops.mesh.primitive_cylinder_add(radius=.42, depth=1.2, vertices=48, location=(0, 0, 0)); fin(prd, parent=shk); ball((0, 0, .62), (.43, .43, .30), grey, shk)
for k in range(5): ball((.2 * math.cos(k * 1.26), .2 * math.sin(k * 1.26) - .1, .86), .035, black, shk, 12)
bpy.ops.mesh.primitive_cylinder_add(radius=.5, depth=.85, vertices=48, location=(X0 - 1.5, -2.3, -3.0)); fin(mat('tasse', (.25, .60, .95), .25))
bpy.ops.mesh.primitive_torus_add(major_radius=.28, minor_radius=.08, location=(X0 - 2.05, -2.3, -3.0), rotation=(math.pi / 2, 0, 0)); fin(bpy.data.materials['tasse'])
rnd = random.Random(5)
grains = [(ball((0, 0, 0), .03 + .02 * rnd.random(), black, None, 10), rnd.uniform(-1.9, 1.9), rnd.uniform(-2.2, -1.1), rnd.uniform(-2.6, 1.6), rnd.random() * 6) for _ in range(30)]

# ------------------------------------------------------------ la ville
cols = [(.98, .36, .34), (.16, .74, .62), (1, .76, .16), (.54, .42, .95), (.98, .52, .14), (.24, .60, .98)]
glass, door = mat('vitre', (.70, .90, 1), .1), mat('porte', (.36, .18, .10))
mur, toit = [mat(f'm{i}', c) for i, c in enumerate(cols)], [mat(f't{i}', tuple(v * .62 for v in c)) for i, c in enumerate(cols)]


def house_mesh(i, w=3.2, h=3.4, roof=True):
    obs = [box((0, 0, h / 2), (w, w, h), mur[i], .12)]
    if roof:
        bpy.ops.mesh.primitive_cone_add(vertices=4, radius1=w * .88, depth=1.9, location=(0, 0, h + .95), rotation=(0, 0, math.pi / 4)); obs.append(fin(toit[i], False))
    for s in (-1, 1):
        obs += [box((s * w * .26, -w / 2 - .02, h * .68), (.8, .1, .8), glass, .04), box((s * w * .26, -w / 2 - .01, h * .68), (.96, .08, .96), white, .04)]
    obs.append(box((0, -w / 2 - .02, .75), (.8, .1, 1.5), door, .04))
    for o in obs:
        bpy.context.view_layer.objects.active = o
        for m in list(o.modifiers): bpy.ops.object.modifier_apply(modifier=m.name)
    bpy.ops.object.select_all(action='DESELECT')
    for o in obs: o.select_set(True)
    bpy.context.view_layer.objects.active = obs[0]; bpy.ops.object.join(); o = bpy.context.object
    bpy.ops.object.transform_apply(location=True, rotation=True, scale=True); return o


def inst(o, p, s=1.0, rz=0.):
    n = bpy.data.objects.new('i', o.data); sc.collection.objects.link(n); n.location = p; n.scale = s if isinstance(s, tuple) else (s,) * 3; n.rotation_euler[2] = rz; return n


protos = [house_mesh(i) for i in range(6)]
leaf, trunk = mat('feuille', (.20, .66, .28), .8), mat('tronc', (.48, .28, .14), .8)
bpy.ops.mesh.primitive_cylinder_add(radius=.14, depth=1.2, vertices=12, location=(0, 0, .6)); tr = [fin(trunk)] + [ball(p, r, leaf, None, 20) for p, r in (((0, 0, 1.8), .85), ((.5, .1, 1.45), .55), ((-.5, -.1, 1.5), .6))]
bpy.ops.object.select_all(action='DESELECT'); [o.select_set(True) for o in tr]; bpy.context.view_layer.objects.active = tr[0]; bpy.ops.object.join(); tree = bpy.context.object
bpy.ops.object.transform_apply(location=True, rotation=True, scale=True)
rnd = random.Random(3)
for r in range(17):
    for k in range(-10, 11):
        if r == 0 and k == 0: continue
        x, y = k * 4.9 + (r % 2) * 2.4 * (r > 0), r * 6.2
        inst(protos[(k * 2 + r * 3) % 6], (x, y, 0), (1, 1, .85 + .45 * rnd.random()))
        if rnd.random() < .55: inst(tree, (x + 2.45, y - 1.9 + rnd.random(), 0), .8 + .5 * rnd.random())
for o in protos + [tree]: o.location = (0, 0, -60)
bpy.ops.mesh.primitive_plane_add(size=500, location=(0, 100, 0)); fin(mat('herbe', (.42, .82, .34), .9))
road = mat('route', (.62, .62, .68), .8)
for r in range(17): box((0, r * 6.2 - 3.1, .02), (110, 1.5, .05), road, 0)
hill = [mat('coll0', (.30, .70, .34), .9), mat('coll1', (.24, .60, .40), .9)]
for k in range(-6, 7): ball((k * 22 + 6 * (k % 2), 128 + 14 * (k % 3), -4), (19, 14, 15 + 6 * ((k * 5) % 3)), hill[k % 2], None, 40)
clouds = []
for cx, cy, cz, s in ((-9, 60, 21, 1.8), (10, 66, 25, 2.0), (-15, 85, 30, 2.6), (16, 95, 19, 2.2), (0, 105, 36, 2.8), (-3.5, 20, 14.5, .9), (4.2, 14, 17, 1.0), (5.5, 33, 11.0, .9), (-6, 40, 16, 1.1)):
    for dx, dz, r in ((-1.3, 0, .8), (-.4, .4, 1.1), (.8, .25, .95), (1.7, -.05, .6)): ball((cx + dx * s, cy, cz + dz * s), r * s, cloud, None, 32)

# ------------------------------------------------------------ plan 2 : sa maison, le toit qui explose
mine = house_mesh(0, 3.8, 3.8, roof=False); mine.name = 'maison'
bpy.ops.mesh.primitive_cone_add(vertices=4, radius1=3.35, depth=2.2, location=(0, 0, 4.9), rotation=(0, 0, math.pi / 4)); roof_ok = fin(toit[0], False)
bpy.ops.mesh.primitive_cone_add(vertices=4, radius1=3.35, radius2=1.75, depth=1.05, location=(0, 0, 4.325), rotation=(0, 0, math.pi / 4)); roof_ko = fin(toit[0], False)
hole = box((0, 0, 4.84), (2.1, 2.1, .06), black, 0)
rnd = random.Random(8); bits = []
for k in range(34):
    a, v = k * 2.4, rnd.uniform(2.2, 6.2)
    bits.append((box((0, 0, -50), (.52, .13, .36), tile, .03), Vector((math.cos(a) * v, math.sin(a) * v * .8 - 1.2, rnd.uniform(6, 13))), Vector([rnd.uniform(-9, 9) for _ in range(3)])))
puffs = [(ball((0, 0, -50), 1, cloud, None, 32), Vector((math.cos(k * 2.4) * (.5 + .13 * k), math.sin(k * 2.4) * (.4 + .08 * k) - .5, .35 * math.sin(k * 1.7))), .55 + .4 * rnd.random()) for k in range(16)]
cu = bpy.data.curves.new('txt', 'FONT'); cu.body = 'ATCHOUM !'; cu.align_x = 'CENTER'; cu.align_y = 'CENTER'; cu.size = .80; cu.extrude = .10; cu.bevel_depth = .025
FONT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'fonts', 'InterDisplay-Black.otf')
if os.path.exists(FONT): cu.font = bpy.data.fonts.load(FONT)
cu.materials.append(mat('txt', (.96, .16, .16), .35, .25)); txt = bpy.data.objects.new('txt', cu); sc.collection.objects.link(txt)
cu2 = cu.copy(); cu2.offset = 0; cu2.bevel_depth = .05; cu2.bevel_resolution = 3; cu2.extrude = .02; cu2.materials.clear(); cu2.materials.append(glint); txt2 = bpy.data.objects.new('txt2', cu2); sc.collection.objects.link(txt2)

# ------------------------------------------------------------ plan 3 : lignes de vitesse
lines = []
for k in range(16):
    bpy.ops.mesh.primitive_cylinder_add(radius=.013, depth=5, vertices=8, rotation=(math.pi / 2, 0, 0)); lines.append(fin(glint))

# ------------------------------------------------------------ lumière, ciel, caméra
bpy.ops.object.light_add(type='SUN', rotation=(.75, .25, .55)); L = bpy.context.object.data; L.energy = 3.0; L.angle = .12; L.color = (1, .95, .86)
w = bpy.data.worlds.new('w'); sc.world = w; w.use_nodes = True; NT = w.node_tree
b = next(n for n in NT.nodes if n.type == 'BACKGROUND'); b.inputs[0].default_value = (*lin((.36, .70, 1)), 1); b.inputs[1].default_value = 1
lp, mx, amb = NT.nodes.new('ShaderNodeLightPath'), NT.nodes.new('ShaderNodeMixShader'), NT.nodes.new('ShaderNodeBackground')
amb.inputs[0].default_value = (*lin((.93, .95, 1)), 1); amb.inputs[1].default_value = .62
o = next(n for n in NT.nodes if n.type == 'OUTPUT_WORLD')
NT.links.new(lp.outputs['Is Camera Ray'], mx.inputs[0]); NT.links.new(amb.outputs[0], mx.inputs[1]); NT.links.new(b.outputs[0], mx.inputs[2]); NT.links.new(mx.outputs[0], o.inputs[0])
bpy.ops.object.camera_add(); cam = bpy.context.object; sc.camera = cam; cam.data.clip_end = 600


def look(p, target, lens, roll=0.):
    cam.location = p; q = (Vector(target) - Vector(p)).to_track_quat('-Z', 'Y'); e = q.to_matrix().to_4x4()
    from mathutils import Matrix
    cam.matrix_world = Matrix.Translation(p) @ e @ Matrix.Rotation(roll, 4, 'Z'); cam.data.lens = lens


SC = .62   # échelle du bonhomme en ville


def frame(i):
    t = i / FPS
    for ob, *_ in bits + puffs: ob.location = (0, 0, -50)
    for ob in lines + [txt, txt2]: ob.location = (0, 0, -80)
    head.rotation_euler = (0, 0, 0); root.rotation_euler = (0, 0, 0)
    if t < T1:                       # 1. « ah… ah… » : le nez pique, la tête part en arrière
        a = ease(t / .45) * .35 + ease((t - .5) / .45) * .65; snap = ease((t - 1.09) / .12)
        root.location = (X0, 0, .15 * a - .25 * snap); root.scale = (1, 1, 1)
        head.rotation_euler = (-.52 * a + 1.0 * snap, .05 * math.sin(t * 40) * a, 0)
        up = lambda s: [(s * .12, .03, -1.32), (s * lerp(.80, 1.05, a), -.35, lerp(-2.0, -1.6, a)), (s * lerp(.62, .80, a), -1.0, lerp(-1.75, -.95, a) + .03 * math.sin(t * 50) * a)]
        pose(up, 0, eye=lerp(1, .14, ease(a * 1.15 - .1)) if snap < .1 else .12, mth=(lerp(.7, 1.15, a) + .7 * snap, lerp(.45, 1.45, a) + .3 * snap), brow=.12 * a - .1 * snap)
        for ob, x, y, z, ph in grains: ob.location = (X0 + x + .15 * math.sin(t * 3 + ph), y, z + .25 * math.sin(t * 2 + ph) + .3 * t)
        shk.rotation_euler = (0, .05 * math.sin(t * 30) * a, 0)
        k = ease(t / T1); look((X0 + lerp(1.3, .5, k), lerp(-10.5, -7.6, k), lerp(-.3, .1, k)), (X0, 0, lerp(-1.0, -.35, k)), 46, .03 * math.sin(t * 45) * a)
    elif t < T2:                     # 2. la maison gonfle, le toit explose, il décolle
        u = t - T1; go = u - .125; boom = go >= 0
        sw = 1 + (.16 * ease(u / .125) if not boom else .16 * math.exp(-go * 9) * math.cos(go * 30))
        mine.scale = (sw, sw, 2 - sw if boom else sw); roof_ok.scale = (sw,) * 3; roof_ok.location[2] = 4.9 * (sw if not boom else 1)
        g = max(go, 0); hz = 5.0 + 11.5 * g - 1.6 * g * g
        roof_ok.location[2] = roof_ok.location[2] if not boom else -50; dz = 3.8 * (1 - sw)   # le toit suit la maison qui s'écrase
        roof_ko.location[2] = 4.325 + dz if boom else -50; hole.location[2] = 4.84 + dz if boom else -50; roof_ko.scale = (sw, sw, 1)
        root.scale = (SC, SC, SC * (1 + .25 * math.exp(-g * 5))); root.location = (0, -.1, hz if boom else -50)
        root.rotation_euler = (-.12, .10 * math.sin(g * 7), .5 * math.sin(g * 2.4))
        pose(lambda s: ARM_UP(s, math.sin(g * 26 + s)), .8 * math.sin(g * 20), eye=1.15, mth=(1.25, 1.5), brow=.10, sway=.05 * math.sin(g * 14))
        if boom:
            for ob, v, rot in bits:
                ob.location = Vector((0, 0, 5.0)) + v * g + Vector((0, 0, -11 * g * g)); ob.rotation_euler = rot * g
                if ob.location[2] < .1: ob.location[2] = .1
            for ob, d, r in puffs:
                e = 1 - math.exp(-g * 7); ob.location = Vector((0, 0, 5.0 + .5 * g)) + d * (.4 + 1.3 * e); ob.scale = (max(.001, r * 1.15 * e * (1 - ease((g - .55) / .6))),) * 3
            if g < 1.0:
                p = 1.12 - .12 * ease((g - .1) / .1) if g > .1 else 1.12 * ease(g / .1)
                for ob, yy in ((txt, -3.6), (txt2, -3.52)): ob.location = (.75, yy, 4.1 + .5 * g); ob.rotation_euler = (math.pi / 2, -.10, .16); ob.scale = (max(p, .001) * (1 - .999 * ease((g - .8) / .2)),) * 3
        sh = .12 * math.exp(-g * 6) * math.sin(g * 70) if boom else 0; f = ease((g - .12) / .95)
        look((lerp(2.4, 2.8, f) + sh, lerp(-15.5, -10.0, f), lerp(3.4, hz + 1.6, f) + sh), (0, 0, lerp(5.2, hz - 1.4, f)), lerp(42, 42, f))
    else:                            # 3. il vole vers nous au-dessus de la ville
        u = t - T2; hp = Vector((1.0 * math.sin(u * 1.7), 50 - 13 * u, 13.2 + .5 * math.sin(u * 2.6)))
        root.scale = (SC,) * 3; root.location = hp; bank = .32 * math.cos(u * 1.7)
        root.rotation_euler = (1.02 + .06 * math.sin(u * 5), bank, .10 * math.sin(u * 1.7)); head.rotation_euler = (-1.12, .10 * math.sin(u * 3), 0)
        bl = 1 - .88 * max(0, 1 - abs(u - .85) / .09) if abs(u - .85) < .09 else 1
        fly = lambda s: ([(-.12, .03, -1.32), (-1.02, -.10, -.45), (-1.18 + .06 * math.sin(u * 9), -.45, 1.15 + .1 * math.sin(u * 7))] if s < 0 else   # un poing en avant,
                         [(.12, .03, -1.32), (.88, -.20, -1.85), (1.12 + .08 * math.sin(u * 10), .05, -2.75)])                                      # l'autre bras en arrière
        pose(fly, .7 * math.sin(u * 11), eye=bl, mth=(1.75, 1.0), brow=.08, sway=.08 * math.sin(u * 5))
        rl = random.Random(i // 2)
        for ob in lines:
            a = rl.uniform(0, 2 * math.pi); r = rl.uniform(2.3, 3.6); ob.location = hp + Vector((math.cos(a) * r, rl.uniform(-3, 9), math.sin(a) * r))
        k = ease(u / 2.0); look(hp + Vector((lerp(6.4, 2.6, k), lerp(-6.0, -8.0, k), lerp(3.2, 1.7, k))), hp + Vector((0, .7, -.55)), lerp(40, 44, k), lerp(.14, -.06, k))


sc.render.engine = 'CYCLES'; sc.cycles.device = 'CPU'; sc.cycles.samples = 14; sc.cycles.use_denoising = True
sc.cycles.max_bounces = 2; sc.cycles.use_adaptive_sampling = True; sc.cycles.adaptive_threshold = .05
sc.render.use_persistent_data = True; sc.view_settings.view_transform = 'Standard'
if __name__ == '__main__':
    out, W, spec = sys.argv[1], int(sys.argv[2]), sys.argv[3]
    if len(sys.argv) > 4: sc.render.threads_mode = 'FIXED'; sc.render.threads = int(sys.argv[4])
    os.makedirs(out, exist_ok=True); sc.render.resolution_x, sc.render.resolution_y = W, W * 16 // 9
    fr = range(*map(int, spec.split(':'))) if ':' in spec else [int(x) for x in spec.split(',')]
    for i in fr:
        p = os.path.join(os.path.abspath(out), f'f{i:03d}.png')
        if os.path.exists(p): continue
        t0 = time.time(); frame(i); sc.render.filepath = p; bpy.ops.render.render(write_still=True); print(f'image {i} : {time.time() - t0:.1f} s', flush=True)
