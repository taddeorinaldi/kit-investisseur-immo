"""Kit 3D « Une Minute Ailleurs » (Blender / bpy, processeur seul) : bonhomme validé, chat, foule, objets, lumière, caméra.
Tout est en unités « tête » : tête du bonhomme = sphère de rayon 1 à l'origine, pieds vers z = -5 ; chat assis : pattes à z = -2.3.
Personnages tournés vers -Y (vers la caméra). Voir episodes/chat_president_1/film3d.py pour un exemple complet."""
import bpy, bmesh, math, os, random
from mathutils import Vector, Matrix
PI = math.pi
FONT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "fonts", "InterDisplay-Black.otf")
clamp = lambda x, a=0., b=1.: max(a, min(b, x))
ease = lambda x: (lambda u: u * u * (3 - 2 * u))(clamp(x))
lerp = lambda a, b, k: a + (b - a) * k
FAR = (0, 0, -900)
bpy.ops.wm.read_factory_settings(use_empty=True)
sc = bpy.context.scene
_col, _mats = [None], {}


def back(x):   # entrée « élastique » 0 → 1
    x = clamp(x); return 1 + 2.7 * (x - 1) ** 3 + 1.7 * (x - 1) ** 2


def new_set(name):
    """Tout ce qui est créé ensuite va dans ce décor (affiché seulement pendant ses plans)."""
    c = bpy.data.collections.new(name); sc.collection.children.link(c); _col[0] = c
    bpy.context.view_layer.active_layer_collection = bpy.context.view_layer.layer_collection.children[name]; return c


def lin(c): return tuple(v / 12.92 if v <= .04045 else ((v + .055) / 1.055) ** 2.4 for v in c)


def mat(col, rough=.45, emit=0.0):
    k = (tuple(round(v, 3) for v in col), rough, emit)
    if k in _mats: return _mats[k]
    m = bpy.data.materials.new('m'); m.use_nodes = True; b = next(n for n in m.node_tree.nodes if n.type == 'BSDF_PRINCIPLED')
    b.inputs['Base Color'].default_value = (*lin(col), 1); b.inputs['Roughness'].default_value = rough
    if emit: b.inputs['Emission Color'].default_value = (*lin(col), 1); b.inputs['Emission Strength'].default_value = emit
    _mats[k] = m; return m


def neutre(m, g=.62):
    """Couleur vive pour la caméra, reflets gris : l'herbe ne verdit plus les visages."""
    NT = m.node_tree; b = next(n for n in NT.nodes if n.type == 'BSDF_PRINCIPLED'); lp, mx = NT.nodes.new('ShaderNodeLightPath'), NT.nodes.new('ShaderNodeMix')
    mx.data_type = 'RGBA'; mx.inputs[6].default_value = (g, g, g, 1); mx.inputs[7].default_value = b.inputs['Base Color'].default_value[:]
    NT.links.new(lp.outputs['Is Camera Ray'], mx.inputs[0]); NT.links.new(mx.outputs[2], b.inputs['Base Color']); return m


WHITE, BLACK, CLOUD, GLINT = mat((.97, .96, .94), .35), mat((.05, .05, .06), .25), mat((1, 1, 1), .9, .12), mat((1, 1, 1), .45, 1)
GOLD, RED, WOOD, GREY = mat((1, .76, .12), .22, .06), mat((.90, .14, .16), .35), mat((.80, .46, .22), .5), mat((.72, .74, .78), .25)


def link(o, parent=None):
    if not o.users_collection: _col[0].objects.link(o)
    o.parent = parent; return o


def fin(m, smooth=True, parent=None):
    o = bpy.context.object
    if smooth: bpy.ops.object.shade_smooth()
    o.data.materials.clear(); o.data.materials.append(m); o.parent = parent; return o


_mesh = {}


def _obj(key, build, m, p, rot, parent):
    """Maillages partagés et créés sans opérateur : le décor se construit bien plus vite."""
    k = (key, m.name)
    if k not in _mesh:
        me = bpy.data.meshes.new('o'); bm = bmesh.new(); build(bm); bm.to_mesh(me); bm.free(); me.materials.append(m); _mesh[k] = me
    o = link(bpy.data.objects.new('o', _mesh[k]), parent); o.location = p; o.rotation_euler = rot; return o


def ball(p, s, m, parent=None, seg=40, rot=(0, 0, 0)):
    def b(bm):
        bmesh.ops.create_uvsphere(bm, u_segments=seg, v_segments=max(6, seg // 2), radius=1)
        for f in bm.faces: f.smooth = True
    o = _obj(('ball', seg), b, m, p, rot, parent); o.scale = s if isinstance(s, tuple) else (s,) * 3; return o


def box(p, s, m, bev=.08, parent=None, rot=(0, 0, 0)):
    def b(bm):
        bmesh.ops.create_cube(bm, size=1); bmesh.ops.scale(bm, vec=s, verts=bm.verts)
        if bev: bmesh.ops.bevel(bm, geom=bm.edges[:], offset=min(bev, min(s) * .45), segments=3, profile=.5, affect='EDGES')
    return _obj(('box', tuple(s), bev), b, m, p, rot, parent)


def cyl(p, r, h, m, parent=None, rot=(0, 0, 0), r2=None, n=40, smooth=True):
    def b(bm):
        bmesh.ops.create_cone(bm, cap_ends=True, segments=n, radius1=r, radius2=r if r2 is None else r2, depth=h)
        for f in bm.faces:
            f.smooth = smooth and len(f.verts) <= 4 and n > 4
        for e in bm.edges: e.smooth = all(f.smooth for f in e.link_faces)
    return _obj(('cyl', r, h, r2, n, smooth), b, m, p, rot, parent)


def empty(parent=None, p=(0, 0, 0)):
    o = bpy.data.objects.new('e', None); link(o, parent); o.location = p; return o


class Tube:
    def __init__(s, n, r, m, parent=None, caps=True, res=5):
        cu = bpy.data.curves.new('tube', 'CURVE'); cu.dimensions = '3D'; cu.bevel_depth = r; cu.bevel_resolution = res; cu.resolution_u = 10
        cu.use_fill_caps = True; s.sp = cu.splines.new('BEZIER'); s.sp.bezier_points.add(n - 1); cu.materials.append(m)
        s.ob = link(bpy.data.objects.new('tube', cu), parent); s.caps = [ball((0, 0, 0), r, m, parent, 20) for _ in (0, 1)] if caps else []

    def set(s, pts):
        for b, p in zip(s.sp.bezier_points, pts): b.co = p
        for b in s.sp.bezier_points: b.handle_left_type = b.handle_right_type = 'AUTO'
        if s.caps: s.caps[0].location, s.caps[1].location = pts[0], pts[-1]
        return s


def text(body, size, m, parent=None, p=(0, 0, 0), rot=(PI / 2, 0, 0), outline=None, depth=.06):
    e = empty(parent, p); e.rotation_euler = rot
    for k, mm in enumerate((m, outline) if outline else (m,)):
        cu = bpy.data.curves.new('t', 'FONT'); cu.body = body; cu.align_x = cu.align_y = 'CENTER'; cu.size = size; cu.font = bpy.data.fonts.load(FONT, check_existing=True)
        cu.extrude = depth * (1 if k == 0 else .4); cu.bevel_depth = .012 * size if k == 0 else .06 * size; cu.bevel_resolution = 2; cu.space_line = .9
        cu.materials.append(mm); o = link(bpy.data.objects.new('t', cu), e); o.location = (0, 0, 0 if k == 0 else -.03)
    return e


def join(obs):
    """Fusionne des objets en un seul maillage (pour les copies : foule, maisons)."""
    bpy.context.view_layer.update(); bpy.ops.object.select_all(action='DESELECT')
    obs = [o for o in obs if o.type in ('MESH', 'CURVE', 'FONT')]
    for o in obs: o.select_set(True)
    bpy.ops.object.make_single_user(object=True, obdata=True); bpy.context.view_layer.objects.active = obs[0]; bpy.ops.object.parent_clear(type='CLEAR_KEEP_TRANSFORM'); bpy.ops.object.convert(target='MESH')
    bpy.ops.object.join(); o = bpy.context.object; bpy.ops.object.transform_apply(location=True, rotation=True, scale=True); o.location = FAR; return o


def inst(o, p, s=1.0, rz=0.):
    n = bpy.data.objects.new('i', o.data); link(n); n.location = p; n.scale = s if isinstance(s, tuple) else (s,) * 3; n.rotation_euler[2] = rz; return n


def kids(o): return [o] + [x for c in o.children for x in kids(c)]


# ------------------------------------------------------------ le bonhomme (formes validées le 24/12 : ne pas les changer)
DOWN = lambda s, w=0: [(s * .12, .03, -1.32), (s * .72, -.05, -1.95), (s * (.86 + .05 * w), -.18, -2.7)]
UP = lambda s, w=0: [(s * .12, .03, -1.32), (s * .78, -.12, -.75 + .1 * w), (s * (1.28 - .12 * w), -.25, .45 + .1 * w)]
HEAD = lambda s, w=0: [(s * .12, .03, -1.32), (s * 1.25, -.25, -.95), (s * 1.02, -.45, .05 + .03 * w)]     # mains sur les joues
FRONT = lambda s, w=0: [(s * .12, .03, -1.32), (s * .80, -.45, -1.75), (s * .50, -1.15, -1.55 + .1 * w)]   # tient un objet devant lui


class Man:
    def __init__(s, tee=(1, .74, .08), jean=(.14, .36, .86), hair=(.42, .21, .09), bun=False, tie=None, skirt=False, lo=False):
        tm, jm, hm, sh, seg = mat(tee), mat(jean), mat(hair, .6), mat((.12, .12, .15), .3), 20 if lo else 40
        r = s.root = empty(); h = s.head = empty(r); s.items = []
        ball((0, 0, 0), 1.0, WHITE, h, 28 if lo else 64)
        o = ball((0, .06, .08), (1.06, 1.06, 1.04), hm, None, 28 if lo else 64); o.data = o.data.copy()
        bpy.ops.mesh.primitive_cube_add(size=4, location=(0, -.6, -1.55), rotation=(-.42, 0, 0)); c = bpy.context.object
        b = o.modifiers.new('c', 'BOOLEAN'); b.operation = 'DIFFERENCE'; b.object = c; bpy.context.view_layer.objects.active = o
        bpy.ops.object.modifier_apply(modifier='c'); bpy.data.objects.remove(c); o.data.materials.clear(); o.data.materials.append(hm); o.parent = h
        for f in o.data.polygons: f.material_index = 0
        if bun: ball((0, .25, 1.25), .42, hm, h, seg)
        s.eyes, s.glints, s.brows = [], [], []
        for d in (-1, 1):
            s.eyes.append(ball((d * .33, -.93, .02), (.125, .07, .165), BLACK, h, seg)); s.glints.append(ball((d * .33 - .035, -.995, .085), .035, GLINT, h, 12))
            s.brows.append(Tube(3, .032, hm if bun else BLACK, h, True, 3))
        s.mouth = ball((0, -.90, -.42), (.17, .08, .20), mat((.62, .10, .12)), h, seg)
        s.body = Tube(3, .27, tm, r); s.arms = [Tube(3, .15, tm, r) for _ in (0, 1)]; s.hands = [ball((0, 0, 0), .22, WHITE, r, seg) for _ in (0, 1)]
        s.legs = [Tube(3, .17, jm, r) for _ in (0, 1)]; s.shoes = [ball((0, 0, 0), (.21, .36, .17), sh, r, seg) for _ in (0, 1)]
        if tie:
            t = mat(tie); s.items += [ball((0, -.27, -1.22), (.10, .06, .08), t, r, 16), box((.02, -.28, -1.75), (.17, .06, .85), t, .05, r)]
        if skirt: cyl((.05, .08, -2.9), .85, 1.5, tm, r, r2=.28)
        s.pose()

    def pose(s, arms=DOWN, w=0., mouth=(1, 1), eye=1., brow=0., tilt=0., sway=0., step=0., head=(0, 0, 0)):
        """tilt > 0 : sourcils inquiets ; < 0 : fâchés. step : marche (sinus)."""
        s.body.set([(0, .02, -.95), (.03 + sway, .05, -1.9), (.10, .12, -2.95)])
        fa = arms if isinstance(arms, (tuple, list)) else (arms, arms)
        for i, d in enumerate((-1, 1)):
            a = fa[i](d, w); s.arms[i].set(a); s.hands[i].location = Vector(a[2]) + (Vector(a[2]) - Vector(a[1])).normalized() * .27
            s.eyes[i].scale = (.125, .07, .165 * eye); s.glints[i].scale = (.035 * (eye > .5),) * 3
            s.brows[i].set([(d * .20, -.93, .40 + brow + tilt * .12), (d * .34, -.89, .46 + brow), (d * .48, -.86, .41 + brow - tilt * .10)])
        s.mouth.scale = (.17 * mouth[0], .08, .20 * mouth[1]); s.head.rotation_euler = head; k = step
        s.legs[0].set([(.0, .12, -3.0), (-.22, .05 - .35 * k, -3.9), (-.22, .25 + .45 * k, -4.8 + .15 * abs(k))]); s.shoes[0].location = (-.22, .12 + .45 * k, -4.95 + .15 * abs(k))
        s.legs[1].set([(.2, .12, -3.0), (.44, -.05 + .35 * k, -3.8), (.45, .25 - .45 * k, -4.8 + .15 * abs(k))]); s.shoes[1].location = (.45, .12 - .45 * k, -4.95 + .15 * abs(k))

    def at(s, p, rz=0., sc_=1., rx=0., ry=0.):
        s.root.location = p; s.root.rotation_euler = (rx, ry, rz); s.root.scale = sc_ if isinstance(sc_, tuple) else (sc_,) * 3; return s


# ------------------------------------------------------------ le chat
class Cat:
    def __init__(s, sash=True, poil=(1, .56, .14), raies=(.86, .38, .08)):
        o_, d_, w_, pk = mat(poil, .55), mat(raies, .55), mat((1, .95, .88), .55), mat((.98, .52, .58), .5)
        r = s.root = empty(); h = s.head = empty(r)
        ball((0, 0, 0), (1.02, .90, .88), o_, h, 56)
        for d in (-1, 1):
            cyl((d * .62, .05, .84), .36, .72, o_, h, (0, d * .38, 0), .04); cyl((d * .62, -.10, .82), .22, .50, pk, h, (.10, d * .38, 0), .03)
            ball((d * .20, -.80, -.30), (.27, .20, .20), w_, h)
        ball((0, -.95, -.18), (.10, .07, .07), pk, h, 20)
        s.stripes = [Tube(2, .055, d_, h).set([(x, -.40 - .1 * (x == 0), .80 - .04 * (x != 0)), (x * .9, -.72, .52)]) for x in (-.24, 0, .24)]
        s.whisk = [Tube(2, .014, BLACK, h, False, 2).set([(d * .38, -.90, -.28 + k * .06), (d * 1.35, -1.0, -.24 + k * .20)]) for d in (-1, 1) for k in (-1, 0, 1)]
        s.eyes = [ball((d * .37, -.77, .14), (.23, .11, .27), mat((.80, .93, .36), .2), h) for d in (-1, 1)]
        s.pup = [ball((d * .36, -.865, .14), (.12, .05, .22), BLACK, h) for d in (-1, 1)]
        s.gl = [ball((d * .36 - .05, -.92, .24), .042, GLINT, h, 12) for d in (-1, 1)]
        s.brows = [Tube(2, .045, d_, h) for _ in (0, 1)]; s.mouth = ball((0, -.86, -.50), (.12, .08, .04), mat((.55, .08, .12)), h)
        s.body = ball((0, 0, 0), 1, o_, r, 48); s.belly = ball((0, 0, 0), 1, w_, r, 40)
        s.legs = [Tube(3, .19, o_, r) for _ in range(4)]; s.paws = [ball((0, 0, 0), (.25, .30, .20), w_, r, 28) for _ in range(4)]
        s.tail = Tube(5, .15, o_, r); s.tip = ball((0, 0, 0), .165, d_, r, 24)
        s.sash = [Tube(7, .075, m, r, False) for m in (mat((.10, .25, .80)), WHITE, RED)] if sash else []
        s.pose()

    def pose(s, walk=None, eye=1., pupil=.7, brow=0., mouth=.04, wide=.12, paw=None, paw2=None, tail=0., head=(0, 0, 0), squash=1.):
        """walk = phase de marche (None : assis). paw / paw2 = position de la patte avant droite / gauche (repère du chat). pupil .15 = fente, 1 = rond."""
        sit = walk is None; s.head.rotation_euler = head
        if sit:
            s.body.location, s.body.scale = (0, .30, -1.45), (.68, .62, .92 * squash); s.belly.location, s.belly.scale = (0, .02, -1.45), (.46, .38, .70 * squash)
            leg = [[(d * .34, .02, -1.10), (d * .40, -.28, -1.6), (d * .30, -.32, -2.12)] for d in (-1, 1)] + [[(d * .45, .5, -1.7), (d * .75, .15, -1.9), (d * .62, -.20, -2.14)] for d in (-1, 1)]
            y0 = .85; tl = [(0, .85, -1.9), (.7, 1.3, -2.1), (1.2, 1.4, -1.8 + .1 * tail), (1.35 + .1 * tail, 1.45, -1.2), (1.2 + .3 * tail, 1.45, -.6)]
        else:
            s.body.location, s.body.scale = (0, 1.15, -.85), (.58, 1.15, .58); s.belly.location, s.belly.scale = (0, 1.05, -.97), (.48, 1.0, .50)
            leg = []
            for (x, y, ph) in ((-.32, .35, 0), (.32, .35, PI), (-.32, 1.95, PI), (.32, 1.95, 0)):
                q = math.sin(walk + ph); up = max(0, math.cos(walk + ph)); leg.append([(x, y, -.95), (x, y - .15 - .15 * q, -1.45), (x, y - .38 * q, -1.80 + .30 * up)])
            tl = [(0, 2.2, -.7), (0, 2.7, -.35), (.05, 2.85, .3), (.15 + .15 * tail, 2.65, .85), (.25 + .35 * tail, 2.45, 1.2)]
        if paw: leg[1] = [leg[1][0], tuple((a + b) / 2 + c for a, b, c in zip(leg[1][0], paw, (.12, 0, -.12))), paw]
        if paw2: leg[0] = [leg[0][0], tuple((a + b) / 2 + c for a, b, c in zip(leg[0][0], paw2, (-.12, 0, -.12))), paw2]
        for t, p, l in zip(s.legs, s.paws, leg): t.set(l); p.location = (l[2][0], l[2][1] - .08, l[2][2])
        s.tail.set(tl); s.tip.location = tl[-1]
        for i, d in enumerate((-1, 1)):
            s.eyes[i].scale = (.23, .11, .27 * eye); s.pup[i].scale = (.03 + .13 * pupil, .05, .23 * eye); s.gl[i].scale = (.042 * (eye > .45),) * 3
            s.gl[i].location[2] = .14 + .10 * eye; s.brows[i].set([(d * .16, -.80, .50 - .14 * brow), (d * .52, -.70, .54 + .08 * brow)])
        s.mouth.scale = (wide, .08, max(.012, mouth)); s.mouth.location = (0, -.86 + .05 * clamp(mouth * 3), -.47 - .6 * mouth)
        for j, t in enumerate(s.sash):   # écharpe : suit le ventre, de l'épaule à la hanche
            pts = []
            for k in range(7):
                a = lerp(-.95, .95, k / 6); x = .66 * math.sin(a) * 1.02; z = -1.02 - .85 * (k / 6) - .14 * (j - 1); y = .26 - .70 * math.sqrt(max(.02, 1 - (x / .78) ** 2 - ((z + 1.45) / 1.15) ** 2))
                pts.append((x, y, z) if sit else FAR)
            t.set(pts)

    def at(s, p, rz=0., sc_=1., rx=0., ry=0.):
        s.root.location = p; s.root.rotation_euler = (rx, ry, rz); s.root.scale = sc_ if isinstance(sc_, tuple) else (sc_,) * 3; return s


def dog(col=(.62, .40, .22), dark=(.36, .20, .10), parent=None):
    """Chien assis (pattes à z = -2.6, face vers -Y). Renvoie (racine, tête, mâchoire)."""
    c, k, w = mat(col, .6), mat(dark, .6), mat((.96, .88, .76), .6); r = empty(parent); h = empty(r)
    ball((0, 0, 0), (1.0, .95, .95), c, h); ball((0, -.85, -.25), (.52, .58, .38), w, h); ball((0, -1.40, -.05), (.20, .15, .15), BLACK, h, 20)
    j = ball((0, -.86, -.62), (.38, .42, .10), mat((.55, .08, .12)), h, 24)
    for d in (-1, 1):
        ball((d * 1.0, .05, -.02), (.22, .42, .74), k, h, 28, (0, d * -.28, 0)); ball((d * .38, -.80, .26), (.21, .12, .23), WHITE, h, 24); ball((d * .36, -.90, .25), (.10, .06, .12), BLACK, h, 16)
        Tube(2, .06, k, h).set([(d * .16, -.90, .46), (d * .56, -.74, .64)]); cyl((d * .20, -1.22, -.50), .07, .22, WHITE, h, (PI, 0, 0), .01, 10)
        Tube(3, .22, c, r).set([(d * .36, .0, -1.3), (d * .42, -.30, -1.9), (d * .38, -.36, -2.4)]); ball((d * .38, -.46, -2.45), (.28, .36, .20), w, r, 20); ball((d * .66, -.05, -2.35), (.34, .52, .28), c, r, 24)
    ball((0, .35, -1.65), (.78, .70, 1.0), c, r); ball((0, .0, -1.55), (.48, .42, .70), w, r, 28); cyl((0, .10, -.86), .66, .20, RED, r); ball((0, -.58, -.98), .15, GOLD, r, 16)
    Tube(3, .13, c, r).set([(0, .9, -2.0), (.7, 1.3, -1.7), (.9, 1.3, -.9)]); return r, h, j


def cat_icon(size, parent=None, p=(0, 0, 0), bg=(.25, .60, .98)):
    """Affiche plate « portrait du chat » (face vers -Y)."""
    e = empty(parent, p); e.scale = (size,) * 3; o_ = mat((1, .56, .14), .55); R = (PI / 2, 0, 0)
    box((0, .03, 0), (2.5, .06, 3.0), WHITE, .02, e); box((0, 0, .18), (2.25, .06, 2.35), mat(bg), .02, e)
    cyl((0, -.05, 0), .80, .06, o_, e, R)
    for d in (-1, 1):
        cyl((d * .50, -.05, .72), .38, .06, o_, e, (PI / 2, d * .35 + PI / 2, 0), n=3, smooth=False)
        cyl((d * .30, -.09, .12), .19, .05, mat((.80, .93, .36), .2), e, R); cyl((d * .30, -.12, .12), .10, .05, BLACK, e, R)
        ball((d * .16, -.09, -.26), (.20, .06, .15), WHITE, e, 20)
    ball((0, -.14, -.15), (.09, .04, .06), mat((.98, .52, .58)), e, 16); return e


# ------------------------------------------------------------ décor : maisons, foule, confettis
COLS = [(.98, .36, .34), (.16, .74, .62), (1, .76, .16), (.54, .42, .95), (.98, .52, .14), (.24, .60, .98)]


def house_proto(i, w=6.4, h=8.5):
    c = COLS[i % 6]; m = mat(c); g = mat((.70, .90, 1), .1); obs = [box((0, 0, h / 2), (w, w, h), m, .12)]
    bpy.ops.mesh.primitive_cone_add(vertices=4, radius1=w * .86, depth=3.4, location=(0, 0, h + 1.7), rotation=(0, 0, PI / 4)); obs.append(fin(mat(tuple(v * .62 for v in c)), False))
    for x in (-1, 1):
        for z in (.40, .74): obs += [box((x * w * .26, -w / 2 - .02, h * z), (1.5, .16, 1.6), g, .04), box((x * w * .26, -w / 2, h * z), (1.8, .12, 1.9), WHITE, .04)]
    obs.append(box((0, -w / 2 - .02, 1.4), (1.5, .16, 2.8), mat((.36, .18, .10)), .04)); return join(obs)


def crowd_protos():
    out = []
    for tee, jean, hair, bun in (((.96, .35, .45), (.2, .25, .5), (.15, .10, .08), False), ((.20, .72, .60), (.35, .25, .2), (.85, .55, .2), True),
                                 ((.56, .42, .95), (.2, .3, .35), (.42, .21, .09), False), ((.98, .55, .16), (.15, .3, .6), (.75, .25, .1), True), ((.25, .62, .98), (.3, .3, .34), (.1, .1, .12), False)):
        m = Man(tee, jean, hair, bun=bun, lo=True); m.pose(UP, mouth=(1.5, 1.2), brow=.05); obs = [o for o in kids(m.root)]; out.append(join(obs))
    return out


class Confetti:
    def __init__(s, n=70, seed=1):
        r = s.r = random.Random(seed); s.e = empty(); s.o = [(box((0, 0, 0), (.16, .02, .10), mat(COLS[k % 6], .5, .15), 0, s.e), r.uniform(-1, 1), r.uniform(-1, 1), r.random(), r.uniform(.6, 1.3), r.uniform(0, 6)) for k in range(n)]

    def set(s, t, c, sx, sy, sz, speed=3.):
        for o, x, y, z, v, ph in s.o:
            q = (z * sz * 2 - speed * v * t) % (sz * 2); o.location = (c[0] + x * sx + .3 * math.sin(3 * t + ph), c[1] + y * sy, c[2] - sz + q); o.rotation_euler = (5 * t * v + ph, 4 * t + ph, 3 * t * v)


# ------------------------------------------------------------ lumière, caméra, rendu
class Light:
    def __init__(s):
        sc.collection.objects.link(o := bpy.data.objects.new('sun', bpy.data.lights.new('sun', 'SUN'))); o.rotation_euler = (.75, .25, .55); s.L = o.data; s.L.angle = .12
        w = bpy.data.worlds.new('w'); sc.world = w; w.use_nodes = True; NT = w.node_tree; s.sky = next(n for n in NT.nodes if n.type == 'BACKGROUND')
        lp, mx, s.amb = NT.nodes.new('ShaderNodeLightPath'), NT.nodes.new('ShaderNodeMixShader'), NT.nodes.new('ShaderNodeBackground')
        o = next(n for n in NT.nodes if n.type == 'OUTPUT_WORLD'); NT.links.new(lp.outputs['Is Camera Ray'], mx.inputs[0]); NT.links.new(s.amb.outputs[0], mx.inputs[1])
        NT.links.new(s.sky.outputs[0], mx.inputs[2]); NT.links.new(mx.outputs[0], o.inputs[0]); s.set()

    def set(s, sky=(.36, .70, 1), sun=3.0, col=(1, .95, .86), amb=.62, acol=(.93, .95, 1)):
        s.sky.inputs[0].default_value = (*lin(sky), 1); s.sky.inputs[1].default_value = 1; s.L.energy = sun; s.L.color = col
        s.amb.inputs[0].default_value = (*lin(acol), 1); s.amb.inputs[1].default_value = amb


cam = bpy.data.objects.new('cam', bpy.data.cameras.new('cam')); sc.collection.objects.link(cam); sc.camera = cam; cam.data.clip_end = 700


def look(p, target, lens=46, roll=0.):
    q = (Vector(target) - Vector(p)).to_track_quat('-Z', 'Y').to_matrix().to_4x4(); cam.matrix_world = Matrix.Translation(p) @ q @ Matrix.Rotation(roll, 4, 'Z'); cam.data.lens = lens


def render_setup(w, samples=14, threads=0):
    sc.render.engine = 'CYCLES'; c = sc.cycles; c.device = 'CPU'; c.samples = samples; c.use_denoising = True; c.max_bounces = 2; c.use_adaptive_sampling = True; c.adaptive_threshold = .05
    c.caustics_reflective = c.caustics_refractive = False
    sc.render.use_persistent_data = True; sc.view_settings.view_transform = 'Standard'; sc.render.resolution_x, sc.render.resolution_y = w, w * 16 // 9
    sc.render.image_settings.file_format = 'JPEG'; sc.render.image_settings.quality = 96
    if threads: sc.render.threads_mode = 'FIXED'; sc.render.threads = threads
