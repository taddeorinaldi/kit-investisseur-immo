"""Essai d'image « manga » en 3D (Blender/Cycles, ombrage cel-shading par émission + contours par coque inversée).
Usage : python manga_test.py sortie.png [largeur]   (pip install bpy)"""
import bpy, math, random, sys, time
from mathutils import Vector
bpy.ops.wm.read_factory_settings(use_empty=True)
sc = bpy.context.scene
LIGHT = Vector((-0.55, -0.65, 0.6)).normalized()


def lin(c):
    return tuple(v / 12.92 if v <= .04045 else ((v + .055) / 1.055) ** 2.4 for v in c)


def toon(name, col, shade=0.68, th=0.12, flat=False):
    """Deux tons francs : lumière / ombre teintée de violet."""
    m = bpy.data.materials.new(name); m.use_nodes = True
    N, L = m.node_tree.nodes, m.node_tree.links; N.clear()
    out, em = N.new('ShaderNodeOutputMaterial'), N.new('ShaderNodeEmission')
    L.new(em.outputs[0], out.inputs['Surface'])
    if flat:
        em.inputs[0].default_value = (*lin(col), 1); return m
    g, d, r = N.new('ShaderNodeNewGeometry'), N.new('ShaderNodeVectorMath'), N.new('ShaderNodeValToRGB')
    d.operation = 'DOT_PRODUCT'; d.inputs[1].default_value = LIGHT
    L.new(g.outputs['Normal'], d.inputs[0]); L.new(d.outputs['Value'], r.inputs[0]); L.new(r.outputs[0], em.inputs[0])
    r.color_ramp.interpolation = 'CONSTANT'
    e = r.color_ramp.elements
    e[0].position = 0; e[0].color = (*lin((col[0] * shade, col[1] * shade * .95, min(1, col[2] * shade + .08))), 1)
    e[1].position = th; e[1].color = (*lin(col), 1)
    return m


ink = bpy.data.materials.new('encre'); ink.use_nodes = True
N, L = ink.node_tree.nodes, ink.node_tree.links; N.clear()
o, mx, em, tr, g = (N.new(k) for k in ('ShaderNodeOutputMaterial', 'ShaderNodeMixShader', 'ShaderNodeEmission',
                                      'ShaderNodeBsdfTransparent', 'ShaderNodeNewGeometry'))
em.inputs[0].default_value = (.012, .008, .03, 1)
L.new(g.outputs['Backfacing'], mx.inputs[0]); L.new(em.outputs[0], mx.inputs[1]); L.new(tr.outputs[0], mx.inputs[2])
L.new(mx.outputs[0], o.inputs[0])


def fin(m, line=.035, smooth=True):
    ob = bpy.context.object
    if smooth: bpy.ops.object.shade_smooth()
    ob.data.materials.append(m)
    if line:
        ob.data.materials.append(ink)
        s = ob.modifiers.new('contour', 'SOLIDIFY')
        s.thickness = line; s.offset = 1; s.use_flip_normals = True; s.material_offset = 1; s.use_rim = False
    return ob


def ball(p, sc_, m, line=.035, rot=(0, 0, 0)):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=48, ring_count=24, location=p, rotation=rot)
    bpy.context.object.scale = sc_; bpy.ops.object.transform_apply(location=False, rotation=False)
    return fin(m, line)


def limb(a, b, r0, r1, m, line=.035, v=32):
    a, b = Vector(a), Vector(b); d = b - a
    bpy.ops.mesh.primitive_cone_add(vertices=v, radius1=r0, radius2=r1, depth=d.length, location=(a + b) / 2,
                                    rotation=d.to_track_quat('Z', 'Y').to_euler())
    return fin(m, line, smooth=v > 8)


skin, hair = toon('peau', (1, .86, .74), .80), toon('cheveux', (.45, .22, .10), .6, .25)
tee, jean, white = toon('tee', (1, .76, .10), .74), toon('jean', (.16, .38, .85)), toon('blanc', (1, 1, 1), .84)
black, iris, red = toon('n', (.06, .04, .10), flat=True), toon('i', (.10, .55, .85), flat=True), toon('r', (.75, .15, .18), flat=True)
ew, shine = toon('ew', (1, 1, 1), flat=True), toon('sh', (1, 1, 1), flat=True)

# tête, menton, oreilles
ball((0, 0, 0), (1.0, .95, 1.0), skin); ball((0, -.12, -.55), (.62, .66, .62), skin, 0)
for s in (-1, 1):
    ball((s * 1.0, .05, -.12), (.16, .12, .25), skin)
    # grands yeux (disques empilés vers la caméra)
    ex = s * .40
    for dx, dz, rx, rz, y, m in ((0, 0, .25, .34, -.86, black), (0, -.02, .215, .30, -.90, ew), (0, -.03, .17, .25, -.94, iris),
                                 (0, -.03, .085, .14, -.98, black), (-.06, .10, .065, .09, -1.02, shine),
                                 (.07, -.13, .035, .045, -1.02, shine)):
        ball((ex + dx, y, -.10 + dz), (rx, .05, rz), m, 0)
    limb((ex - s * .22, -1.0, .33), (ex + s * .24, -.93, .42), .035, .05, black, 0)
ball((0, -.90, -.60), (.19, .06, .15), red, .02); ball((0, -1.02, -.36), (.03, .03, .03), toon('nez', (.85, .55, .45), flat=True), 0)
# cheveux en pointes
random.seed(4)
ball((0, .16, .22), (1.06, .98, .96), hair)
for k in range(11):
    a = math.radians(-98 + 196 * k / 10); L_ = .95 + .35 * random.random()
    d = Vector((math.sin(a), 0, math.cos(a)))
    limb(d * .72 + Vector((0, .15, .22)), d * (.95 + L_) + Vector((.22, .15, .30)), .42, .0, hair, .035, 24)
for x, l, dx in ((-.62, .50, -.12), (-.28, .62, -.08), (.08, .50, .10), (.42, .60, .06), (.72, .46, .14)):
    limb((x, -.62, .72), (x + dx, -1.02, .72 - l), .27, 0, hair, .03, 24)
# corps : poing levé vers la caméra, l'autre bras en arrière
limb((0, .1, -.95), (0, .1, -1.30), .24, .26, skin)
limb((0, .15, -1.25), (.10, .6, -2.95), .74, .52, tee)
limb((-.62, .1, -1.45), (-1.35, -.5, -.95), .30, .25, tee); limb((-1.35, -.5, -.95), (-1.62, -1.2, .30), .20, .17, skin)
ball((-1.66, -1.38, .62), (.40, .38, .38), skin)
for i in range(4):
    ball((-1.94 + .19 * i, -1.70, .66), (.115, .13, .19), skin, .025)
limb((.62, .2, -1.45), (1.35, .6, -2.05), .30, .24, tee); limb((1.35, .6, -2.05), (1.95, 1.2, -2.35), .19, .16, skin)
ball((2.1, 1.3, -2.42), (.27, .27, .27), skin)
for s in (-1, 1):
    limb((.10 + s * .26, .6, -2.85), (.25 + s * .48, 2.0, -3.75), .34, .26, jean)
    limb((.25 + s * .48, 2.0, -3.75), (.35 + s * .55, 3.4, -4.1), .25, .19, jean)
    ball((.37 + s * .56, 3.6, -4.15), (.27, .40, .25), white)
# ville et nuages
cols = [(.98, .42, .40), (.25, .78, .66), (1, .80, .25), (.58, .48, .95), (.98, .58, .22)]
for r in range(3):
    for k in range(-5, 6):
        x, y, c = k * 2.3 + r * .9, 11 + r * 4, cols[(k * 3 + r) % 5]
        h = 2 + random.random() * 1.4; z = -9.5
        bpy.ops.mesh.primitive_cube_add(size=1, location=(x, y, z + h / 2)); bpy.context.object.scale = (1.8, 1.8, h)
        bpy.ops.object.transform_apply(location=False, rotation=False); fin(toon(f'h{r}{k}', c), .06, False)
        limb((x, y, z + h), (x, y, z + h + 1.3), 1.55, 0, toon(f't{r}{k}', tuple(v * .62 for v in c)), .06, 4)
bpy.ops.mesh.primitive_plane_add(size=80, location=(0, 20, -9.5)); fin(toon('herbe', (.45, .82, .36), flat=True), 0)
cl = toon('nuage', (1, 1, 1), .88, -.1)
for cx, cy, cz, s in ((-4.6, 14, 4.6, 1.2), (4.6, 16, 6.3, 1.35), (-5.2, 18, -1.2, 1.2), (5.4, 15, -.8, 1.0)):
    for dx, dz, r in ((-1.2, 0, .8), (-.3, .45, 1.1), (.8, .2, .95), (1.6, -.1, .6)):
        ball((cx + dx * s, cy + dx * .1, cz + dz * s), (r * s,) * 3, cl, 0)
# ciel + lignes de vitesse
w = bpy.data.worlds.new('w'); sc.world = w; w.use_nodes = True
next(n for n in w.node_tree.nodes if n.type == 'BACKGROUND').inputs[0].default_value = (*lin((.28, .66, 1)), 1)
for k in range(46):
    a = 2 * math.pi * (k + random.random() * .6) / 46; r0 = 6.2 + 2.2 * random.random()
    d = Vector((math.cos(a), 0, math.sin(a) * 1.5))
    limb(d * r0 + Vector((0, 9, -.8)), d * 17 + Vector((0, 9, -.8)), .0, .16, shine, 0, 6)

bpy.ops.object.camera_add(location=(0, -11, -1.6)); cam = bpy.context.object; sc.camera = cam
cam.rotation_euler = (Vector((0, 0, -.95)) - cam.location).to_track_quat('-Z', 'Y').to_euler(); cam.rotation_euler[1] = .10
cam.data.lens = 50
sc.render.engine = 'CYCLES'; sc.cycles.device = 'CPU'; sc.cycles.samples = 16; sc.cycles.use_denoising = False
sc.cycles.max_bounces = 0; sc.cycles.transparent_max_bounces = 12
sc.view_settings.view_transform = 'Standard'
W = int(sys.argv[2]) if len(sys.argv) > 2 else 540
sc.render.resolution_x, sc.render.resolution_y = W, W * 16 // 9
sc.render.filepath = sys.argv[1]
for k in range(2):   # 2 rendus : le 2e donne le temps par image sans la préparation
    t = time.time(); bpy.ops.render.render(write_still=True); print("rendu %.1f s" % (time.time() - t))
