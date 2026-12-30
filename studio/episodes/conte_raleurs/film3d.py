"""Conte n°1 « La ville des râleurs » — images 3D (Blender / bpy, processeur seul). Voir temps.py (minutage) et montage.py (son, sous-titres).
Usage : python film3d.py dossier largeur debut:fin:pas|i,j,k|plans[:j:n] [fils]"""
import os, sys, time
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path[:0] = [HERE, os.path.join(HERE, "..", "..", "stick3d")]
from kit3d import *  # noqa: F401,F403
from temps import FPS, N, PLANS, TEMPO
SETS, MOB = {}, []
def deco(name): SETS[name] = new_set(name)
def mob(p=FAR): e = empty(None, p); MOB.append(e); return e


S = 1 / TEMPO                                # une durée lue dans mots.json × S = une durée à l'écran
EAU, EAU2, GRIS, GRIS2 = mat((.16, .55, .98), .12, .10), mat((.62, .86, 1), .2, .15), mat((.46, .50, .60), .9), mat((.36, .39, .50), .9)
ROUGE, ROSE, SABLE, TERRE = mat((.96, .22, .16), .4), mat((.98, .62, .66), .5), mat((.95, .74, .42), .9), mat((.80, .54, .28), .9)
GRASS, PAVE, VERT, PLUME = neutre(mat((.42, .82, .34), .9)), mat((.80, .76, .70), .8), mat((.24, .62, .28), .7), mat((1, 1, 1), .8, .15)
BOUDE = lambda s, w=0: [(s * .12, .03, -1.32), (s * .98, -.35, -1.80), (-s * .22, -.80, -1.62 - .12 * s)]      # bras croisés
PRIE = lambda s, w=0: [(s * .12, .03, -1.32), (s * .78, -.55, -1.80), (s * .13, -1.12, -1.10 + .08 * w)]        # mains jointes
POING = lambda s, w=0: [(s * .12, .03, -1.32), (s * 1.05, -.35, -1.45), (s * 1.18, -.60, -.45 + .25 * w)]       # poings levés

# ------------------------------------------------------------ acteurs
new_set("acteurs"); sun, chat, conf = Light(), Cat(False), Confetti(60)
toi = Man(); maman = Man((.96, .45, .62), (.95, .80, .66), (.80, .80, .84), bun=True, skirt=True); maire = Man((.20, .24, .42), (.16, .18, .30), (.62, .62, .66), tie=(.16, .70, .60)); voisin = Man((.20, .72, .60), (.35, .25, .20), (.85, .55, .20))
TOUS = [toi, maman, maire, voisin]
for m in TOUS:
    m.rouge = ball((0, 0, 0), 1.006, ROUGE, m.head, 48); m.arc = Tube(7, .050, mat((.62, .10, .12)), m.head, True, 3); m.dents = empty(m.head)
    ball((0, -.86, -.42), (.46, .14, .26), mat((.40, .05, .08)), m.dents, 32); ball((0, -.90, -.42), (.41, .14, .20), WHITE, m.dents, 32); box((0, -1.035, -.42), (.74, .01, .022), GREY, 0, m.dents); [box((x, -1.02, -.42), (.018, .03, .30), GREY, 0, m.dents) for x in (-.21, -.07, .07, .21)]


def visage(m, sourire=0., dents=0., rouge=0.):
    """sourire 0 → 1 : la bouche devient un grand arc ; dents : sourire forcé ; rouge : tête cramoisie."""
    m.rouge.scale = (1.006,) * 3 if rouge > .5 else (.5,) * 3; m.dents.scale = (max(.001, dents),) * 3; w, h = .14 + .30 * sourire, .20 * sourire; pts = []
    for k in range(7):
        a = lerp(-1, 1, k / 6); x, z = a * w, -.36 - h * (1 - a * a); pts.append((x, -math.sqrt(max(.05, 1 - x * x - z * z)) - .015, z))
    on = sourire > .02 and not dents; m.arc.set(pts if on else [(0, 0, 0)] * 7); m.arc.ob.scale = (1 if on else .001,) * 3; [setattr(c, "scale", (.05 if on else .001,) * 3) for c in m.arc.caps]
    if on or dents: m.mouth.scale = (.001,) * 3


def protos(arms, w, genou=False, rire=True):
    out = []
    for tee, jean, hair, bun in (((.96, .35, .45), (.2, .25, .5), (.15, .10, .08), False), ((.20, .72, .60), (.35, .25, .2), (.85, .55, .2), True), ((.56, .42, .95), (.2, .3, .35), (.42, .21, .09), False), ((.98, .55, .16), (.15, .3, .6), (.75, .25, .1), True)):
        m = Man(tee, jean, hair, bun=bun, lo=True); m.pose(arms, w, (1.3, 1.3), 1.1, .05, .8 if genou else 0)
        if rire: m.arc = Tube(7, .055, mat((.62, .10, .12)), m.head, True, 2); m.rouge = m.dents = empty(m.head); visage(m, 1)
        if genou:
            for i, d in enumerate((-.22, .42)): m.legs[i].set([(d * .8, .10, -3.0), (d, -.35, -3.95), (d, .95, -4.02)]); m.shoes[i].location = (d, 1.25, -4.0); m.shoes[i].rotation_euler = (-1.3, 0, 0)
        out.append(join([o for o in kids(m.root) if max(o.scale) > .01]))
    return out


P_BAS, P_HAUT, P_GEN = protos(DOWN, 0), protos(UP, 0), protos(PRIE, 0, True, False)


class Foule:
    def __init__(s, pr, rows, n, face=0., y0=2.9, dx=2.7, dy=3.0, z=0., seed=1, x0=0., pente=0.):
        r = random.Random(seed); s.L = []
        for j in range(rows):
            for i in range(-n, n + 1):
                p = (x0 + i * dx + (j % 2) * dx / 2 + r.uniform(-.25, .25), y0 + j * dy, z + pente * j); s.L.append((inst(pr[r.randrange(4)], p, r.uniform(.92, 1.05), face + r.uniform(-.15, .15)), p, r.uniform(0, 6), r.uniform(8, 11)))
    def set(s, t, h=0., dy=0., dx=0.):
        for o, p, ph, v in s.L: q = math.sin(t * v * .6 + ph); o.location = (p[0] + dx, p[1] + dy, p[2] + h * abs(q)); o.rotation_euler[1] = .08 * q * (h > 0)
    def loin(s): [setattr(o, "location", FAR) for o, *_ in s.L]


# ------------------------------------------------------------ objets mobiles
def nuage(k=1., m=GRIS, m2=GRIS2, fache=True):
    e = mob(); [ball((x * k, y * k, z * k), r * k, m if i % 2 else m2, e, 28) for i, (x, y, z, r) in enumerate(((-1.25, 0, 0, .72), (-.45, .1, .38, .95), (.50, 0, .30, .90), (1.30, .1, -.02, .68), (0, -.15, -.12, .85)))]
    if fache:
        for d in (-1, 1): ball((d * .34 * k, -.98 * k, .02 * k), (.10 * k, .05 * k, .14 * k), BLACK, e, 16); Tube(2, .05 * k, BLACK, e).set([(d * .16 * k, -1.02 * k, .22 * k), (d * .56 * k, -.98 * k, .38 * k)])
        Tube(3, .045 * k, BLACK, e).set([(-.20 * k, -1.02 * k, -.36 * k), (0, -1.05 * k, -.27 * k), (.20 * k, -1.02 * k, -.36 * k)])
    return e


NU, GROS = nuage(.95), [nuage(2.6, fache=False) for _ in range(7)]


class Pluie:
    def __init__(s, n=150, seed=3): r = random.Random(seed); s.o = [(ball(FAR, (.045, .045, .26), EAU if k % 3 else EAU2, None, 10), r.uniform(-1, 1), r.uniform(-1, 1), r.random(), r.uniform(.85, 1.2), r.uniform(0, 6)) for k in range(n)]
    def loin(s): [setattr(o, "location", FAR) for o, *_ in s.o]
    def set(s, t, c, sx, sy, haut, bas, v=16., t0=None, g=1.):
        """t0 : la pluie commence à tomber du nuage à cet instant."""
        H = haut - bas
        for o, x, y, z, k, ph in s.o:
            q = z * H + v * k * t if t0 is None else v * k * (t - t0) - z * H * .9; h = haut - (q % H) if q > 0 else -900; o.location = (c[0] + x * sx, c[1] + y * sy, h); o.scale = (.045 * g, .045 * g, .26 * g)


pluie = Pluie(); GOUT = [(ball(FAR, .10 + .06 * (k % 4), EAU if k % 3 else EAU2, None, 14), k) for k in range(46)]; MOB += [o for o, _ in GOUT]
flaque = mob(); cyl((0, 0, 0), 1.9, .05, EAU, flaque, n=48); cyl((1.3, .4, -.01), 1.0, .05, EAU, flaque)
colonne = mob(); cyl((0, 0, 3.0), .82, 6.0, EAU, colonne, r2=1.0); [cyl((.80 * math.cos(a), .80 * math.sin(a), 3.0), .10, 6, EAU2, colonne, n=12) for a in (3.6, 4.3, 4.9, 5.6)]; ball((0, 0, 0), (1.45, 1.35, .42), EAU, colonne); [ball((1.3 * math.cos(a * .52), 1.2 * math.sin(a * .52), -.12 + .12 * (a % 2)), .30 + .10 * (a % 3), EAU2 if a % 2 else EAU, colonne, 20) for a in range(12)]


def eclab(t, c, v=4., g=9., n=46, haut=1.):
    """Gerbe de gouttes partie de c à t = 0."""
    for o, k in GOUT[:n]:
        a = k * 2.4; r = .5 + (k * 7 % 5) * .16; q = max(0, t); z = c[2] + haut * (2 + (k * 3 % 5)) * q - g * .5 * q * q; o.location = (c[0] + math.cos(a) * v * r * q + math.cos(a) * .8, c[1] + math.sin(a) * v * .8 * r * q - .3, z) if t >= 0 and z > -5 else FAR


eclair = mob(); _m = mat((1, .92, .25), .4, 1)
for (x0, z0), (x1, z1) in zip(((0, 5.5), (.7, 3.9), (-.35, 3.2), (.45, 1.6), (-.35, 1.0)), ((.7, 3.9), (-.35, 3.2), (.45, 1.6), (-.35, 1.0), (.05, -.6))): L_ = math.hypot(x1 - x0, z1 - z0); box(((x0 + x1) / 2, 0, (z0 + z1) / 2), (.34, .16, L_ + .2), _m, .03, eclair, (0, math.atan2(x1 - x0, z1 - z0), 0))
table = mob(); cyl((0, 0, 0), 1.7, .16, WHITE, table); cyl((0, 0, -1.2), .12, 2.4, GREY, table); cyl((0, 0, -2.35), .8, .12, GREY, table)
mug = mob(); cyl((0, 0, .32), .40, .72, mat((.95, .30, .34), .25), mug); cyl((0, 0, .66), .34, .06, mat((.30, .16, .08), .3), mug); bpy.ops.mesh.primitive_torus_add(major_radius=.22, minor_radius=.07, location=(.48, 0, .32), rotation=(PI / 2, 0, 0)); fin(mat((.95, .30, .34), .25), parent=mug); [box((dx, 0, .72 + .1 * k), (.17, .17, .17), mat((.80, .94, 1), .1), .03, mug, (.4 * k, .3, k)) for k, dx in enumerate((-.12, .13))]
bus = mob(); RB = mat((.98, .72, .10), .35); box((0, 0, 1.9), (10, 3.2, 3.9), RB, .45, bus); box((0, 0, .75), (10.06, 3.26, .45), WHITE, .1, bus); [box((-3.7 + 1.85 * k, -1.62, 2.55), (1.45, .08, 1.4), mat((.55, .82, 1), .1, .1), .05, bus) for k in range(5)]
[(cyl((x, -1.5, 0), .85, .5, BLACK, bus, (PI / 2, 0, 0)), cyl((x, -1.78, 0), .40, .06, GREY, bus, (PI / 2, 0, 0))) for x in (-3, 3)]; text("BUS", .8, RED, bus, (0, -1.66, 1.25), depth=.02)
arret = mob(); cyl((0, 0, -2.0), .09, 6.2, GREY, arret, n=16); box((0, 0, 1.6), (1.5, .12, 1.5), mat((.24, .50, .95)), .08, arret); text("BUS", .55, WHITE, arret, (0, -.09, 1.6), depth=.01)
cal = mob(); box((0, 0, 0), (3.3, .18, 2.7), WHITE, .1, cal); box((0, -.06, .95), (3.3, .18, .85), RED, .08, cal); text("LUNDI", .80, BLACK, cal, (0, -.13, -.35), depth=.02); [cyl((d * .9, -.05, 1.45), .09, .5, GREY, cal, n=16) for d in (-1, 1)]


def vague_():
    e = mob(); prof = [(6, -8), (6, 2), (4.2, 6.5), (1.6, 9.2), (-1.8, 10.2), (-4.4, 9.0), (-5.4, 6.8), (-4.0, 7.4), (-2.4, 7.0), (-1.3, 5.2), (-1.0, 2.4), (-1.6, -.5), (-3.2, -3.5), (-5, -8)]
    me = bpy.data.meshes.new('v'); bm = bmesh.new(); A = [[bm.verts.new((x, y, z)) for y, z in prof] for x in (-26, 26)]; n = len(prof)
    for i in range(n): bm.faces.new((A[0][i], A[0][(i + 1) % n], A[1][(i + 1) % n], A[1][i]))
    [bm.faces.new(a) for a in A]; bmesh.ops.recalc_face_normals(bm, faces=bm.faces); bm.to_mesh(me); bm.free(); me.materials.append(EAU); o = link(bpy.data.objects.new('v', me), e); b = o.modifiers.new('b', 'BEVEL'); b.width = 1.0; b.segments = 5; b.limit_method = 'NONE'; [setattr(f, "use_smooth", True) for f in me.polygons]
    r = random.Random(2); [ball((x * 1.5 + r.uniform(-.5, .5), -5.0 + r.uniform(-.6, .5), 7.2 + r.uniform(-.8, 1.0)), r.uniform(.7, 1.3), PLUME, e, 20) for x in range(-12, 13)]; [ball((x * 2.1, -2.2 + r.uniform(-.8, .8), 9.8 + r.uniform(-.3, .5)), r.uniform(.6, 1.1), PLUME, e, 20) for x in range(-9, 10)]; [box((x * 2.6 + 1, -1.35, 3), (.35, .3, 6), EAU2, .12, e) for x in range(-7, 8)]; return e


vague = vague_()
pot = mob(); cyl((0, 0, .1), .42, .85, mat((.85, .42, .22), .6), pot, r2=.62); cyl((0, 0, .52), .70, .22, mat((.85, .42, .22), .6), pot)


def fleur(col, parent=None, h=1.6, fane=0.):
    """Fleur debout (fane = 0) ou toute sèche (1)."""
    e = empty(parent); m, mp = mat((.24, .62, .28) if fane < .5 else (.52, .38, .20), .7), mat(col if fane < .5 else (.56, .40, .26), .6); tip = (0, 0, h) if fane < .5 else (.75, -.15, h * .42)
    Tube(3, .06, m, e, False).set([(0, 0, 0), (0, 0, h * .62), tip]); c = empty(e, tip); c.rotation_euler = (.5, 0, 0) if fane < .5 else (1.2, 2.2, 0); [ball((.30 * math.cos(a * PI / 3), .30 * math.sin(a * PI / 3), 0), (.21, .21, .08), mp, c, 16, (0, 0, 0)) for a in range(6)]; ball((0, 0, .04), .17, GOLD if fane < .5 else mp, c, 16)
    [ball((d * .28, 0, h * .28), (.28, .12, .07), m, e, 14, (0, d * -.5, 0)) for d in (-1, 1)]; return e


FP = fleur((.98, .36, .5), pot, 1.3); FP.location = (0, 0, .55)
arro = mob(); cyl((0, 0, 0), .55, .9, mat((.24, .60, .98), .3), arro); Tube(2, .09, mat((.24, .60, .98), .3), arro).set([(-.4, 0, -.2), (-1.35, 0, .55)]); ball((-1.42, 0, .60), (.14, .24, .24), mat((.24, .60, .98), .3), arro); Tube(4, .07, mat((.24, .60, .98), .3), arro).set([(.45, 0, .35), (1.0, 0, .45), (1.0, 0, -.25), (.5, 0, -.35)])
goutte = ball(FAR, (.16, .16, .22), EAU, None, 20); MOB.append(goutte)
# soleil à lunettes
sol = mob(); ball((0, 0, 0), 2.2, mat((1, .82, .14), .6, .55), sol, 48); rayons = empty(sol)
for k in range(12): a = k * PI / 6; cyl((3.05 * math.sin(a), 0, 3.05 * math.cos(a)), .38, 1.1, mat((1, .66, .10), .6, .5), rayons, (0, a, 0), .02, 20)
[box((d * .75, -2.05, .35), (1.15, .14, .72), BLACK, .14, sol) for d in (-1, 1)]; box((0, -2.08, .50), (.6, .1, .12), BLACK, .02, sol); [box((d * .95, -2.14, .48), (.26, .02, .10), GLINT, 0, sol, (0, .5, 0)) for d in (-1, 1)]; Tube(5, .10, mat((.70, .20, .10)), sol).set([(-.75, -2.0, -.55), (-.4, -2.06, -.92), (0, -2.08, -1.02), (.4, -2.06, -.92), (.75, -2.0, -.55)])
# vache
vache = mob(); ball((0, 0, 0), (2.0, 1.05, 1.15), WHITE, vache, 48); [ball(p, s, BLACK, vache, 28) for p, s in (((-.5, -.62, .45), (.62, .48, .50)), ((.85, -.70, .05), (.50, .40, .55)), ((1.2, .1, .75), (.6, .5, .35)), ((-.2, -.85, -.35), (.32, .22, .26)))]
[(Tube(2, .24, WHITE, vache).set([(x, y, -.6), (x, y, -2.0)]), cyl((x, y, -2.15), .30, .34, BLACK, vache)) for x in (-1.3, 1.3) for y in (-.5, .5)]; ball((.55, -.55, -1.05), (.50, .42, .34), ROSE, vache); [cyl((.55 + d * .2, -.75, -1.38), .08, .28, ROSE, vache) for d in (-1, 1)]; queue = Tube(3, .08, WHITE, vache); queue.set([(1.95, 0, .3), (2.5, 0, .1), (2.55, 0, -.8)]); ball((2.55, 0, -.95), .17, BLACK, vache, 16)
tv = empty(vache, (-2.35, -.35, .95)); ball((0, 0, 0), (.80, .72, .88), WHITE, tv); ball((0, -.55, -.42), (.66, .42, .40), ROSE, tv); [ball((d * .24, -.93, -.38), (.07, .04, .10), mat((.60, .25, .30)), tv, 12) for d in (-1, 1)]
for d in (-1, 1): ball((d * .32, -.62, .25), (.19, .10, .23), WHITE, tv, 20); ball((d * .30, -.70, .22), (.10, .06, .13), BLACK, tv, 16); ball((d * .98, .05, .30), (.42, .14, .22), BLACK if d > 0 else WHITE, tv, 20, (0, d * .4, 0)); cyl((d * .42, 0, .95), .13, .5, mat((.95, .88, .70)), tv, (0, d * .35, 0), .03, 16)
ball((.45, -.30, .42), (.42, .42, .42), BLACK, tv, 28)
seau = mob(); cyl((0, 0, 0), .62, 1.25, GREY, seau, r2=.80); cyl((0, 0, .60), .74, .1, WHITE, seau); ball((0, 0, .60), (.74, .74, .55), PLUME, seau); box((0, -.72, .0), (1.0, .06, .5), WHITE, .02, seau, (-.14, 0, 0)); text("LAIT", .34, mat((.24, .50, .95)), seau, (0, -.79, .0), (PI / 2 - .14, 0, 0), depth=.01)
POUF = [(ball(FAR, .3, PLUME, None, 20), k) for k in range(22)]; MOB += [o for o, _ in POUF]
# plongée
masque = empty(toi.head); [ball((d * .34, -.94, .04), (.36, .13, .30), mat((.98, .42, .16), .3), masque, 28) for d in (-1, 1)]; [ball((d * .34, -1.00, .04), (.29, .10, .235), mat((.60, .90, 1), .08, .1), masque, 28) for d in (-1, 1)]; [ball((d * .31, -1.085, .02), (.08, .03, .11), BLACK, masque, 14) for d in (-1, 1)]; Tube(4, .085, mat((.98, .42, .16), .3), masque).set([(0, -1.02, -.42), (.75, -.95, -.50), (1.20, -.45, .2), (1.22, -.35, 1.55)])
palmes = mob(); [(box((x, 0, 0), (.66, 1.5, .10), mat((.98, .34, .26), .4), .05, palmes, (0, 0, d * .12)), [box((x + k, -.1, .06), (.06, 1.2, .06), mat((.70, .14, .12), .4), 0, palmes, (0, 0, d * .12)) for k in (-.16, .16)]) for x, d in ((-.55, 1), (.55, -1))]
lit = mob(); box((0, 0, 0), (4.6, 8.4, .9), WHITE, .3, lit); box((0, 4.3, .8), (4.9, .4, 3.4), mat((.95, .42, .36), .7), .3, lit); box((0, 2.8, .65), (3.6, 1.7, .6), WHITE, .28, lit); couv = box((0, -.9, .62), (4.8, 4.9, .75), mat((1, .78, .16), .8), .35, lit)
poisson = mob(); ball((0, 0, 0), (.62, .26, .38), mat((1, .45, .16), .3), poisson, 28); cyl((.75, 0, 0), .36, .10, mat((1, .45, .16), .3), poisson, (PI / 2, 0, 0), .36, 3); ball((-.34, -.24, .10), .09, WHITE, poisson, 14); ball((-.36, -.31, .10), .05, BLACK, poisson, 12)
# pizza
pizza = mob(); CART = mat((.86, .68, .44), .8); box((0, 0, 0), (3.4, 3.0, .16), CART, .03, pizza); box((0, 2.42, 1.0), (3.4, .16, 2.7), CART, .03, pizza, (-.80, 0, 0)); text("PIZZA", .78, RED, pizza, (0, 2.34, 1.12), (PI / 2 - .80, 0, 0), depth=.01); r_ = random.Random(4); [ball((r_.uniform(-1.3, 1.3), r_.uniform(-1.2, .8), .12), r_.uniform(.05, .10), mat((.92, .68, .30), .7), pizza, 10) for _ in range(26)]; Tube(4, .20, mat((.88, .58, .24), .7), pizza).set([(-.7, -.5, .25), (-.2, -.85, .25), (.4, -.8, .25), (.8, -.4, .25)]); [cyl((x, y, .11), .22, .03, mat((.80, .22, .10), .5), pizza, n=18) for x, y in ((-.9, .3), (.3, .3), (1.0, -.9))]
sauce = [ball(p, s, mat((.86, .16, .08), .35), chat.head, 20) for p, s in (((-.44, -.93, -.38), (.13, .06, .09)), ((.45, -.94, -.34), (.10, .06, .12)), ((.10, -.97, -.60), (.15, .06, .07)))]
MERCI = []
for k in range(5): e = mob(); box((0, .1, -1.6), (.14, .14, 3.4), WOOD, .03, e); box((0, 0, .5), (2.7, .12, 1.2), WHITE, .06, e); text("MERCI", .66, (RED, mat(COLS[1]), mat(COLS[3]), mat(COLS[4]), mat(COLS[5]))[k], e, (0, -.09, .5), depth=.02); MERCI.append(e)
COEUR = []
for k in range(7): e = mob(); m = mat((.98, .24, .38), .3, .15); [ball((d * .20, 0, .10), (.27, .14, .27), m, e, 20) for d in (-1, 1)]; cyl((0, 0, -.19), .02, .52, m, e, r2=.40, n=24).scale = (1, .32, 1); COEUR.append(e)


# ------------------------------------------------------------ décors
def collines(m1, m2, z=-5.1, y=70): [ball((k * 20, y + 9 * (k % 3), z - 3), (17, 9, 13 + 5 * ((k * 5) % 3)), m1 if k % 2 else m2) for k in range(-4, 5)]
def nuages(L): [ball((cx + dx * s, cy, cz + dz * s), r * s, CLOUD, None, 28) for cx, cy, cz, s in L for dx, dz, r in ((-1.3, 0, .8), (-.4, .4, 1.1), (.8, .25, .95), (1.7, -.05, .6))]


deco("ville"); H_ = [house_proto(i) for i in range(6)]; r_ = random.Random(4)
for j in range(3):
    for i in range(-3, 4): inst(H_[(i * 2 + j * 3) % 6], (i * 8.2 + (j % 2) * 4, 15 + j * 10, -5.1), (1, 1, r_.uniform(.85, 1.2)))
bpy.ops.mesh.primitive_plane_add(size=300, location=(0, 100, -5.12)); fin(GRASS); box((0, 0, -5.13), (140, 22, .06), PAVE, 0); collines(mat((.30, .70, .34), .9), mat((.24, .60, .40), .9)); BLANCS = len(bpy.data.objects)
for x in (-6.6, 6.6): cyl((x, 7.5, -2.5), .12, 5.2, mat((.20, .22, .30)), n=16); ball((x, 7.5, .3), .5, mat((1, .92, .60), .4, .5))
F_BAS, F_HAUT = Foule(P_BAS, 3, 3, seed=6), Foule(P_HAUT, 3, 3, seed=9, y0=3.4)

deco("dent"); box((0, 6, 0), (40, .3, 30), mat((.60, .92, .86), .8), 0); [box((k * 2.4, 5.8, j * 2.4), (2.2, .1, 2.2), mat((.76, .97, .93) if (k + j) % 2 else (.68, .94, .90), .3), .04) for k in range(-4, 5) for j in range(-3, 4)]; bpy.ops.mesh.primitive_plane_add(size=70, location=(0, 0, -5.1)); fin(mat((.90, .94, .98), .4))
FAUT = mat((.98, .42, .40), .4); box((-.6, 1.1, -1.4), (2.7, .8, 5.0), FAUT, .4); box((-.6, 1.0, 1.0), (1.7, .6, 1.5), FAUT, .3); box((-.6, -.2, -3.6), (2.9, 2.8, .8), FAUT, .3); cyl((-.6, .2, -4.6), .4, 1.6, GREY); cyl((-1.2, .5, 4.6), 1.2, .5, WHITE, None, (.5, .2, 0), .8); ball((-1.2, .2, 4.35), (.9, .7, .25), mat((1, 1, .85), .4, 1)); box((3.7, 5.5, 2.2), (2.2, .2, 2.6), WHITE, .06); ball((3.7, 5.3, 2.4), (.62, .1, .70), mat((.92, .96, 1), .2)); [ball((3.7 + d * .28, 5.3, 1.75), (.24, .1, .5), mat((.92, .96, 1), .2)) for d in (-1, 1)]
fraise = mob(); Tube(2, .16, GREY, fraise).set([(0, 0, 0), (1.3, -.1, .1)]); cyl((-.42, 0, 0), .05, .8, GREY, fraise, (0, PI / 2, 0), .16, 16); ball((0, 0, 0), .22, mat((.24, .60, .98)), fraise)

deco("chambre"); box((0, 9, 0), (50, .3, 40), mat((.36, .42, .86), .8), 0); [box((k * 2.4, 8.8, 0), (1.0, .1, 40), mat((.44, .52, .95), .8), 0) for k in range(-7, 8)]; box((4.2, 8.6, 3.6), (3.0, .2, 3.4), WHITE, .08); box((4.2, 8.5, 3.6), (2.5, .2, 2.9), mat((.30, .34, .60), .1, .1), .05); cat_icon(.7, None, (-4.4, 8.5, 3.6), COLS[4])
mer = bpy.data.meshes.new('mer'); bm = bmesh.new(); bmesh.ops.create_grid(bm, x_segments=60, y_segments=60, size=22); bm.to_mesh(mer); bm.free(); mer.materials.append(EAU); [setattr(f, "use_smooth", True) for f in mer.polygons]; MER = link(bpy.data.objects.new('mer', mer)); MER.location = (0, 0, -3.3)

deco("porte"); r_ = random.Random(7); [inst(H_[(i * 2 + j * 3) % 6], (i * 8.2 + (j % 2) * 4, 24 + j * 10, -5.1), (1, 1, r_.uniform(.85, 1.2))) for j in range(2) for i in range(-3, 4)]; bpy.ops.mesh.primitive_plane_add(size=300, location=(0, 100, -5.12)); fin(GRASS); box((0, 0, -5.11), (6.4, 60, .06), PAVE, 0); collines(mat((.30, .70, .34), .9), mat((.24, .60, .40), .9))
MURV = mat((.93, .80, .62), .8); [box((d * 14.5, 11, -2.2), (20, 1.4, 6), MURV, .15) for d in (-1, 1)]; [(cyl((d * 4.4, 11, 0), 1.5, 10.4, MURV), cyl((d * 4.4, 11, 6.6), 2.0, 3.0, ROUGE, r2=.05)) for d in (-1, 1)]; box((0, 11, 4.0), (9.2, 1.2, 2.2), WHITE, .15); text("SOURIVILLE", 1.12, RED, None, (0, 10.3, 4.0), depth=.05); nuages([(-10, 60, 20, 2.6), (9, 70, 25, 2.8)]); F_PORTE = Foule(P_BAS, 1, 1, y0=12.5, dx=2.3, seed=3)

deco("desert"); bpy.ops.mesh.primitive_plane_add(size=400, location=(0, 100, -5.12)); fin(SABLE); collines(mat((.90, .62, .32), .9), mat((.84, .52, .26), .9), -4.5); r_ = random.Random(9)
for k in range(26): x, y = r_.uniform(-16, 16), r_.uniform(-4, 28); Tube(4, .055, TERRE, None, False).set([(x, y, -5.1), (x + .8, y + .5, -5.1), (x + 1.3, y - .1, -5.1), (x + 2.2, y + .5, -5.1)])
inst(H_[0], (9, 40, -5.1)); inst(H_[2], (-9, 44, -5.1)); inst(H_[3], (0, 48, -5.1)); [(cyl((x, y, -3.5), .32, 3.4, VERT), ball((x, y, -1.8), .32, VERT), Tube(3, .22, VERT).set([(x, y, -3.6), (x + s, y, -3.4), (x + s, y, -2.4)])) for x, y, s in ((-6.5, 14, 1.0), (7.5, 18, -1.0))]
FANEES, VIVES = [], []
for k in range(7): c = COLS[k % 6]; x = -3.3 + 1.1 * k; a, b = fleur(c, None, 1.9, 0), fleur(c, None, 1.9, 1); VIVES.append((a, x)); FANEES.append((b, x))

F_COURT = Foule(P_HAUT, 4, 3, y0=0, dx=2.5, dy=2.6, seed=8)

oasis = mob(); cyl((0, 0, .02), 2.7, .12, GRASS, oasis, n=48)          # au fond du désert : le seul carré vert, sous TON nuage
for k in range(9): f = fleur(COLS[k % 6], oasis, 1.5 + .3 * (k % 3)); f.location = (2.1 * math.cos(k * .7 + .3), 1.3 * math.sin(k * .7 + .3) + (.6 if k % 2 else -.3), .05)

deco("jardin"); bpy.ops.mesh.primitive_plane_add(size=400, location=(0, 100, -5.14)); fin(SABLE); collines(mat((.90, .62, .32), .9), mat((.84, .52, .26), .9), -4.5); cyl((0, 3, -5.10), 8.5, .10, GRASS, n=64); inst(H_[5], (0, 9.5, -5.1), (1.15, .9, .95))          # chez toi : le seul coin vert
r_ = random.Random(12)
for k in range(34):
    a = r_.uniform(0, 2 * PI); q = r_.uniform(3.6, 8.0); x, y = q * math.cos(a), 3 + q * math.sin(a)
    if abs(x) > 2.3 or y > 6: f = fleur(COLS[k % 6], None, r_.uniform(1.3, 2.2)); f.location = (x, y if y < 6 or abs(x) > 4 else 2, -5.1)
F_GEN = Foule(P_GEN, 3, 2, face=PI, y0=-10.4, dx=2.5, dy=2.5, z=-2.2, seed=5)
FOULES = [F_BAS, F_HAUT, F_PORTE, F_GEN, F_COURT]


# ------------------------------------------------------------ les plans
def cligne(t, a=1.1, d=.08): return 1 - .9 * max(0, 1 - abs(t - a) / d) if abs(t - a) < d else 1
def choc(t, t0=0., k=8.): return math.exp(-(t - t0) * k) if t >= t0 else 0
def gris(k, base=(.36, .70, 1)): sun.set(sky=tuple(lerp(a, b, k) for a, b in zip(base, (.42, .48, .62))), sun=lerp(3, 1.7, k), amb=lerp(.62, .56, k), acol=tuple(lerp(a, b, k) for a, b in zip((.93, .95, 1), (.78, .85, 1))))
def chaud(k): sun.set(sky=(lerp(.36, 1, k), lerp(.70, .66, k), lerp(1, .34, k)), sun=3.2 + .6 * k, col=(1, lerp(.95, .84, k), lerp(.86, .62, k)), amb=.60, acol=(1, .95, .86))
def nu(x, y, z, k=1., t=0.): NU.location = (x, y, z + .06 * math.sin(t * 7)); NU.scale = (max(.001, k),) * 3; NU.rotation_euler = (0, .05 * math.sin(t * 9), 0)


def douche(t, u, d):
    """Image 0 : une trombe d'eau s'écrase sur ta tête, au milieu des gens au soleil."""
    q = t + .10; f = clamp((t - .62) / .30); colonne.location = (0, -.05, .86 + 0 * t); colonne.scale = (lerp(1, .001, f) if f > .6 else 1 + .06 * math.sin(t * 50), 1 - .5 * f, max(.001, 1 - f)); e = .34 * choc(t, 0, 5)
    toi.at((0, 0, -.42 * choc(t, 0, 4) + .1 * math.sin(t * 40) * choc(t, 0, 4)), 0, (1 + .16 * e, 1 + .16 * e, 1 - .4 * e)); toi.pose(lambda s, w: [(s * .12, .03, -1.32), (s * 1.10, -.1, -1.55), (s * 1.75, -.25, -1.15 + .3 * math.sin(t * 30))], 0, (1.6, 2.1), .35 if t < .55 else 1.2, .05, -1.)
    eclab(q % .55, (0, -.2, .9), 5.5, 11); F_BAS.set(t); F_BAS.L[3][0].location = FAR; nu(0, .1, 4.4, 1.15, t); flaque.location = (0, -.1, -5.05); flaque.scale = (.6 + 1.0 * ease(u),) * 2 + (1,)
    if f > .3: pluie.set(t, (0, 0), .9, .7, 4.0, -5)
    look((lerp(1.2, .3, u), lerp(-10.2, -11.8, ease(u)), .5), (0, 0, lerp(.35, -.35, ease(u))), 46, .06 * math.sin(t * 60) * choc(t, 0, 6)); return "ville"


def rale(t, u, d):
    tp = (2.32 - 1.30) * S; k = back((t - tp * .45) / .25); on = t > tp; toi.at((0, 0, 0)); g = abs(math.sin(t * 16)); toi.pose(BOUDE if not on else HEAD, 0, (1.3, .5 + 1.0 * g) if not on else (1.5, 2.0), .8 if not on else 1.3, -.03 if not on else .14, -1.4 if not on else 1., head=(0, .10 * math.sin(t * 12), .12 * math.sin(t * 9))); visage(toi, 0, 0, not on)
    nu(0, -.1, 2.25, k, t); F_BAS.set(t)
    if t > tp - .12: pluie.set(t, (0, -.2), 1.15, .7, 2.0, -5, 15, tp - .12); eclab((t - tp) % .5 if on else -1, (0, -.2, .95), 2.6, 9, 24, .6)
    flaque.location = (0, -.1, -5.05); look((lerp(-1.0, -.3, u), lerp(-8.6, -9.6, ease(u)), .5), (0, 0, lerp(.15, .35, ease(u))), 46, .04 * math.sin(t * 60) * choc(t, tp)); return "ville"


def cafe(t, u, d):
    tp = 1.39 * S; on = t > tp; toi.at((-.2, .8, 0), .08); table.location = (.55, -1.0, -2.65); mug.location = (.55, -1.2, -2.55); mug.scale = (1.35,) * 3; g = abs(math.sin(t * 17)); F_BAS.set(t)
    toi.pose((DOWN, lambda s, w: [(s * .12, .03, -1.32), (s * .90, -.60, -1.60), (s * .78, -1.35, -1.50)]) if not on else HEAD, 0, (1.2, .4 + .9 * g) if not on else (1.6, 2.1), 1, 0 if not on else .14, -1.2 if not on else 1., head=(.12 if not on else 0, 0, .15)); nu(-.2, .7, 2.5, back((t - tp + .25) / .22), t)
    if t > tp - .1: pluie.set(t, (0, .2), 1.6, 1.1, 2.3, -5, 17, tp - .1, 1.2); eclab((t - tp) % .45, (-.2, .4, .95), 3, 9, 30, .7)
    flaque.location = (0, 0, -5.05) if on else FAR; gris(ease((t - tp + .2) / .3) * .5); look((lerp(1.3, .5, u), lerp(-10.2, -9.2, ease(u)), 1.0), (.1, 0, -.35), 46, .05 * math.sin(t * 60) * choc(t, tp)); return "ville"


def bus_(t, u, d):
    tp = (3.6 - 2.24) * S; on = t > tp; x = 1.0 + 1.5 * t + 9 * max(0, t - .35) ** 2; bus.location = (x + 1.5, 3.6, -4.25 + .05 * math.sin(t * 40)); arret.location = (-1.75, 2.2, .3); toi.at((-.3 + .9 * ease(t / .9), -.4, .18 * abs(math.sin(t * 13)) * (t < 1)), .5 if t < 1 else 0)
    if not on: toi.pose((DOWN, POING), math.sin(t * 22), (1.4, .8 + 1.2 * abs(math.sin(t * 15))), 1, 0, -1.3, step=math.sin(t * 13) * (t < 1), head=(0, 0, .3))
    else: toi.pose(lambda s, w: [(s * .12, .03, -1.32), (s * 1.2, -.1, -1.25), (s * 1.95, -.2, -.85 + .25 * math.sin(t * 60 + s))], 0, (1.8, 2.3), 1.5, .16, 1., head=(0, .06 * math.sin(t * 70), 0))
    nu(.6, -.3, 3.0, 1.25 * back((t - tp + .45) / .25), t); fl = choc(t, tp, 6) if on else 0; eclair.location = (1.40, -.8, .95) if on and (t - tp) % .16 < .10 and t - tp < .5 else FAR
    if t > tp - .1: pluie.set(t, (.6, -.3), 1.8, 1.0, 2.8, -5, 18, tp - .1, 1.2)
    gris(ease((t - tp + .4) / .3) * .9)
    if fl > .1: sun.set(sky=(.80, .84, 1), sun=3 + 4 * fl, col=(.95, .96, 1), amb=.7 + .4 * fl)
    look((lerp(-1.6, .4, u), lerp(-12.0, -10.4, u), .6), (.35, 0, -.10), 46, .10 * math.sin(t * 70) * choc(t, tp, 5)); return "ville"


def lundi(t, u, d):
    tp = (5.36 - 4.52) * S; k = ease((t - tp + .30) / .75); toi.at((-.75 if t < tp else -.2, -.6, 0), .1 * (t < tp)); cal.location = (.95, -1.6, lerp(5, 1.15, back(t / .22))) if t < tp else (.95 + 3 * (t - tp), -1.5, 1.15 - 12 * (t - tp) ** 2); cal.rotation_euler = (0, .10 * math.sin(t * 20) * math.exp(-t * 4) + 2 * max(0, t - tp), 0); cal.scale = (.62,) * 3
    toi.pose(BOUDE if t < tp else HEAD, math.sin(t * 45) * .4 * (t > tp), (1.2, .5 + abs(math.sin(t * 17))) if t < tp else (1.7, 2.4), .85 if t < tp else 1.4, 0 if t < tp else .17, -1.4 if t < tp else 1., head=(0, 0, .3 if t < tp else 0)); vague.location = (0, lerp(34, 11.5, k), lerp(-13, -4.0, k)); vague.rotation_euler = (.12 * k, 0, .32); gris(.75 * k)
    if t > tp: eclab((t - tp) % .6, (0, 3, 2), 7, 7, 46); F_HAUT.loin()
    if t < tp: F_BAS.set(t)
    look((lerp(.2, -1.2, u), lerp(-10.8, -14.5, ease((t - tp + .2) / .5)), lerp(.4, -1.8, k)), (lerp(.1, .4, k), 0, lerp(-.1, 1.9, k)), lerp(46, 38, k), .08 * math.sin(t * 50) * k); return "ville"


def sourires(t, u, d):
    F_BAS.set(t, .25); maman.at((-1.55, .2, .12 * abs(math.sin(t * 7))), .1); maire.at((1.5, .1, .12 * abs(math.sin(t * 7 + 1))), -.1); voisin.at((0, 1.6, .5), 0); sol.location = (1.2, 40, 19); sol.scale = (1.5,) * 3; rayons.rotation_euler = (0, t * 1.2, 0)
    for k, m in enumerate((maman, maire, voisin)): m.pose((DOWN, lambda s, w: [(s * .12, .03, -1.32), (s * .95, -.3, -1.0), (s * 1.15, -.5, -.05 + .25 * w)]), math.sin(t * 13 + k), eye=1 if t < .9 else (1.25 + .1 * math.sin(t * 40)), brow=.08, head=(0, .10 * math.sin(t * 7 + k), 0)); visage(m, clamp(t / .15) * (1.0 if k else .9), 1.0 if t > 1.05 else 0)
    look((lerp(-1.4, .4, u), lerp(-13.4, -10.2, ease(u)), .5), (0, 0, lerp(.4, -.2, ease(u)))); return "ville"


def pot_(t, u, d):
    tp = .24; on = t > tp; e = .3 * choc(t, tp, 9) if on else 0; voisin.at((0, 0, -.5 * e), 0, (1 + .2 * e, 1 + .2 * e, 1 - .5 * e)); voisin.pose(DOWN, 0, eye=1.25 if on else 1, brow=.12, head=(0, .12 * math.sin(t * 30) * choc(t, tp, 5), 0)); visage(voisin, 1, 1 if on else 0)
    if on: voisin.eyes[1].scale = (.125, .07, .165 * (.25 + .75 * abs(math.sin(t * 24))))
    pot.location = (0, .05, lerp(5.5, 1.02, clamp(t / tp) ** 2) - .5 * e); pot.rotation_euler = (0, .12 * on + .08 * math.sin(t * 30) * choc(t, tp, 5), 0); F_BAS.set(t, .2); maman.at((2.7, 2.4, 0), -.2); maman.pose(DOWN); visage(maman, 1)
    look((-.6, lerp(-9.6, -8.4, u), .7), (.2, 0, .55), 46, .06 * math.sin(t * 60) * choc(t, tp)); return "ville"


def dentiste(t, u, d):
    v = .03 * math.sin(t * 90); voisin.at((-.6, 0, -.3 + v * .5), .05); voisin.pose(lambda s, w: [(s * .12, .03, -1.32), (s * .95, -.2, -1.9), (s * 1.15, -.75, -2.6)], 0, eye=1.5, brow=.17, tilt=1., head=(0, v * 1.5, 0)); visage(voisin, 0, 1.25)
    maire.at((2.05, .1, .35), .1); maire.pose((lambda s, w: [(s * .12, .03, -1.32), (s * .7, -.75, -1.35), (s * 1.05, -1.25, -.75)], DOWN), 0, eye=1.1, brow=.05, head=(0, 0, -.5)); visage(maire, 1, 0); fraise.location = (.42 + v, -1.28, -.62 + v); fraise.rotation_euler = (0, -.05, .05)
    for o, k in GOUT[:10]: q = (t * 1.6 + k * .1) % 1; a = k * 2.4; o.location = (-.6 + math.cos(a) * (.9 + 1.2 * q), -.6, .6 + .9 * q - 1.6 * q * q); o.scale = (.09,) * 3
    sun.set(sky=(.7, .9, .9), sun=2.6, amb=.75); look((lerp(-1.0, -.1, u), lerp(-11.6, -9.6, ease(u)), .4), (lerp(.55, .30, u), 0, -.30), 46, .02 * math.sin(t * 80)); return "dent"


def saufoi(t, u, d):
    F_BAS.set(t, .3); toi.at((0, -1.0, 0)); toi.pose(BOUDE, 0, (1.2, .5), .55, -.06, -1.6, head=(.05, .04 * math.sin(t * 9), 0)); nu(0, -1.0, 2.15, .95, t); pluie.set(t, (0, -1.1), 1.0, .6, 1.9, -5, 15); flaque.location = (0, -1.2, -5.05); look((lerp(1.2, .3, ease(u)), lerp(-11.4, -8.6, ease(t / .35)), .5), (0, 0, .15)); return "ville"


def pire(t, u, d):
    b = math.sin(t * 9); x = lerp(-1.3, .55, u); toi.at((x, -.8, .12 * abs(b)), .25); g = abs(math.sin(t * 15)); toi.pose(POING if (t % .9) < .55 else (DOWN, POING), math.sin(t * 20), (1.5, .6 + 1.5 * g), .8, -.05, -1.5, step=b, head=(0, .08 * math.sin(t * 14), .2)); visage(toi, 0, 0, t > 1.0)
    nu(x, -.8, 2.35, 1.1 + .12 * math.sin(t * 15), t); pluie.set(t, (x, -.9), 1.35, .7, 2.0, -5, 17, None, 1.15); flaque.location = (x, -.9, -5.05); gris(.35); fl = (t % .8) < .10 and t > .4; eclair.location = (x + 1.7, .4, .2) if fl else FAR
    for k, (o, p, ph, v) in enumerate(F_HAUT.L): o.location = (p[0] + (4.5 + .6 * (k % 3)) * t * (1 if p[0] > x else -1) + (1.6 if p[0] > x else -1.6), p[1], .35 * abs(math.sin(t * 12 + ph))); o.rotation_euler[1] = .1 * math.sin(t * 12 + ph)
    look((lerp(1.6, .2, u), lerp(-12.4, -10.6, u), .3), (x * .55, 0, -.15), 46, .03 * math.sin(t * 40) * g); return "ville"


def palmes_(t, u, d):
    h = lambda x, y: .28 * math.sin(.55 * x + 3.2 * t) + .22 * math.sin(.7 * y - 2.6 * t + .4 * x)
    for v in mer.vertices: v.co.z = h(v.co.x, v.co.y)
    mer.update(); z = h(0, 0) - 3.05; a, b = .05 * math.sin(3.0 * t), .07 * math.sin(2.6 * t); lit.location = (0, 0, z); lit.rotation_euler = (a, b, .05); toi.at((0, 1.7, z + 2.75), .05, 1.12, -.42 + a, b); palmes.location = (0, -3.0, z + 1.75); palmes.rotation_euler = (-1.25 + .22 * math.sin(t * 9), 0, .05); palmes.scale = (1.25,) * 3; toi.pose(lambda s, w: [(s * .12, .03, -1.32), (s * .95, -.4, -1.7), (s * .55, -.85, -2.2)], 0, (.8, .5), .5, -.04, -1.4, head=(.12, 0, .06 * math.sin(t * 6)))
    masque.scale = (1,) * 3; [setattr(e, "scale", (.001,) * 3) for e in toi.eyes + toi.glints]; nu(0, 2.0, z + 5.7, 1.35, t); pluie.set(t, (0, 1.4), 2.4, 2.0, 2.4, -3.2, 13); q = clamp((t - .35) / .75); poisson.location = (lerp(3.4, -3.0, q), -2.2, -3.6 + 4.6 * math.sin(PI * q)); poisson.rotation_euler = (0, lerp(-.9, .9, q) * -1, 0)
    sun.set(sky=(.3, .4, .8), sun=2.2, col=(.92, .95, 1), amb=.62); look((lerp(1.8, .7, u), lerp(-13.8, -12.6, u), 2.6), (0, .4, -.55), 44); return "chambre"


def dehors(t, u, d):
    """Vol plané : la ville t'expédie dehors, ton nuage court derrière."""
    k = clamp((t - .12) / (d - .12)) ** .85; y = lerp(10.4, -5.6, k); z = -.6 + 4.6 * math.sin(PI * min(1, k * .92)) - 1.0 * k; F_PORTE.set(t, .3); toi.at((lerp(0, .15, k), y, z), .25 * math.sin(t * 6), 1, lerp(-.25, .30, ease(k)), .35 * math.sin(t * 5)); toi.pose(lambda s, w: [(s * .12, .03, -1.32), (s * 1.05, -.1, -.7), (s * 1.55, -.3, .25 + .3 * math.sin(t * 28 + s))], 0, (1.7, 2.4), 1.4, .16, 1., step=math.sin(t * 22))
    maman.at((-1.7, 11.2, 0), .1); maman.pose((DOWN, UP), math.sin(t * 16)); visage(maman, 1); maire.at((1.7, 11.2, 0), -.1); maire.pose((UP, DOWN), math.sin(t * 16)); visage(maire, 1); q = clamp(k - .16); nu(lerp(-.3, -1.3, q), lerp(11.5, -2.5, q), 4.2 + 1.0 * math.sin(PI * q), .9, t)
    look((lerp(.9, .2, u), lerp(-15.5, -14.6, u), lerp(.6, 1.0, u)), (0, 6, 1.25), 44, .05 * math.sin(t * 50) * choc(t, .12, 5)); return "porte"


def soleil(t, u, d):
    tp = (2.72 - 1.80) * S; k = back((t - tp + .28) / .4); sol.location = (0, 24, lerp(2, 12.6, k)); sol.scale = (1.7,) * 3; rayons.rotation_euler = (0, t * 1.5, 0); chaud(.15); F_HAUT.set(t, 1.6 * clamp((t - tp + .2) / .3)); conf.set(t, (0, 1, 2), 5, 4, 7, 4) if t > tp else None
    j = abs(math.sin(t * 8)) * clamp((t - tp + .2) / .2); maman.at((-1.5, .3, .8 * j)); voisin.at((1.4, .2, .8 * abs(math.sin(t * 8 + 1)) * clamp((t - tp + .2) / .2)))
    for m in (maman, voisin): m.pose(UP if t > tp - .2 else DOWN, math.sin(t * 14), eye=1.1, brow=.08, head=(-.18 * (t < tp), 0, 0)); visage(m, 1)
    look((lerp(1.4, -.4, u), lerp(-12.0, -13.8, ease(u)), .2), (0, 0, lerp(-.2, 1.4, ease((t - tp + .3) / .4)))); return "ville"


def jours(t, u, d):
    a, b = .42 * S, 1.12 * S; n = (t > a) + (t > b); t0 = (0, a, b)[n]; z = .12 * choc(t, t0, 9); chaud((.2, .6, 1.0)[n]); sol.location = (0, 24, (11.6, 10.6, 9.0)[n]); sol.scale = ((1.5, 2.0, 2.6)[n] * (1 + z),) * 3; rayons.rotation_euler = (0, t * 2, 0); F_BAS.set(t)
    for m, x, ph in ((maman, -1.45, 0), (voisin, 1.35, 1)):
        m.at((x, -.2, -.12 * n), 0, (1, 1, 1 - .03 * n)); m.pose((DOWN, DOWN, lambda s, w: [(s * .12, .03, -1.32), (s * .62, .0, -2.05), (s * .66, .02, -2.85)])[n], 0, (1.1, 1.6), (1.1, .8, .38)[n], (.06, .02, -.02)[n], (0, .5, 1.)[n], sway=.1 * (n == 2) * math.sin(t * 5 + ph), head=((0, .05, .22)[n], .16 * (n == 2) * math.sin(t * 4 + ph), 0)); visage(m, (1, .8, 0)[n], 0, n > 0)
        if n == 2: m.mouth.scale = (.17, .10, .30)
    if n:
        for o, k in GOUT[:12]: q = (t * 1.8 + k * .13) % 1; s = -1 if k % 2 else 1; o.location = ((-1.45, 1.35)[k // 2 % 2] + s * (.95 + .3 * q), -.7, .5 - 1.6 * q * q + .5 * q); o.scale = (.08, .08, .13)
    look((.2 * (1 - n), (-13.6, -12.8, -12.0)[n] + .5 * t, .6), (0, 0, .62), 46, .06 * math.sin(t * 70) * choc(t, t0, 9)); return "ville"


def au_fond(t, x, y):
    """Le héros, seul au loin, sous sa pluie, sur l'herbe verte."""
    oasis.location = (x, y, -5.1); toi.at((x, y, 0)); toi.pose(BOUDE, 0, (1, .45), .8, -.05, -1.2, head=(.05, .08 * math.sin(t * 4), 0)); nu(x, y, 2.2, .95, t); pluie.set(t, (x, y - .3), 1.0, .6, 1.9, -5, 15)


def fleurs(t, u, d):
    chaud(1); au_fond(t, -2.7, 8.5); maman.at((.35, .6, -.05), .1); k = ease((t - .35) / .5); s = 5.6 * max(0, t - 1.25)
    maman.pose((lambda s, w: [(s * .12, .03, -1.32), (s * .9, -.6, -1.5), (s * .35, -1.35, -1.25)], lambda s, w: [(s * .12, .03, -1.32), (s * 1.0, -.6, -1.5), (s * .75, -1.35, -1.35)]), 0, (1.1, .5 + .9 * k), 1.2, .10, 1., head=(.20, 0, .3)); visage(maman, 1 if t < .7 else 0); arro.location = (.55, -1.75, -1.35 + .06 * math.sin(t * 30)); arro.rotation_euler = (0, -.75 * k, 0)
    q = t - .95; goutte.location = (-.80, -1.75, -1.62 - 6 * q * q) if 0 < q < .75 else ((-.80, -1.75, -1.60) if .6 < t <= .95 else FAR)
    for i, ((a, x), (b, _)) in enumerate(zip(VIVES, FANEES)):
        w = clamp((t - .45 - .16 * i) / .16); y = -2.0 - .5 * (i % 2); a.location = (x - .1, y, -5.1) if w < .5 else FAR; b.location = (x - .1, y, -5.1) if w >= .5 else FAR; a.scale = (1, 1, 1 - .5 * w); b.scale = (1, 1, .7 + .3 * back((w - .5) * 2)); a.rotation_euler = (0, .1 * math.sin(3 * t + i), 0)
    look((lerp(-1.4, -.2, u), lerp(-12.0, -10.8, u), .4), (0, 0, lerp(-1.6, -1.35, u))); return "desert"


def vache_(t, u, d):
    chaud(1); au_fond(t, -1.0, 13); tp = (5.28 - 4.30) * S; vache.location = (.35, .6, -2.35); vache.scale = (1.18,) * 3; vache.rotation_euler = (0, 0, .05); tv.rotation_euler = (.05 * math.sin(t * 5), .12 * math.sin(t * 3.5), .1); queue.set([(1.95, 0, .3), (2.5, 0, .1 + .3 * math.sin(t * 7)), (2.55, 0, -.8 + .5 * math.sin(t * 7))])
    voisin.at((2.0, 1.9, .55), -.1); on = t > tp; voisin.pose(HEAD if on else DOWN, math.sin(t * 40) * .4 * on, (1.3, 1.9 if on else .5), 1.3 if on else 1, .12 * on, 1., head=(.15, 0, -.3)); visage(voisin, 0 if on else 1); seau.location = (.95, -1.35, -4.45); seau.rotation_euler = (0, .05 * math.sin(t * 40) * on, 0)
    for o, k in POUF:
        q = t - tp - .012 * k; a = k * 2.4; r = 2.6 * (1 - math.exp(-3.2 * max(0, q))) * (.4 + .6 * (k % 5) / 4); o.location = (.95 + math.cos(a) * r, -1.5 + math.sin(a) * r * .5, -3.7 + 1.7 * r * (.4 + .5 * (k % 3) / 2)) if q > 0 else FAR; o.scale = (max(.02, (.20 + .32 * clamp(q * 3)) * (1 - .4 * clamp(q - .5))),) * 3
    look((lerp(-1.6, .0, u), lerp(-13.4, -11.6, u), .5), (.05, 0, -1.55), 46, .04 * math.sin(t * 60) * choc(t, tp, 6)); return "desert"


def cherche(t, u, d):
    """Toute la ville court vers nous, poussiéreuse et rouge de chaleur."""
    chaud(1); F_COURT.set(t * 1.5, .7, lerp(9, -1.6, ease(u) * .5 + u * .5) + 3.6); j = lambda p: .45 * abs(math.sin(t * 13 + p)); y = lerp(9, -1.6, ease(u) * .5 + u * .5)
    for m, x, ph, r in ((maire, 0, 0, 0), (maman, -2.3, 1, 1), (voisin, 2.2, 2, 1)): m.at((x, y + ph * .9, j(ph)), .08 * math.sin(t * 9 + ph)); m.pose(UP if ph != 1 else HEAD, math.sin(t * 16 + ph), (1.6, 1.4 + .8 * abs(math.sin(t * 14 + ph))), 1.25, .12, 1., step=math.sin(t * 13 + ph)); visage(m, 0, 0, r)
    for o, k in POUF: q = (t * 1.3 + k * .09) % 1; o.location = ((k % 7 - 3) * 1.3, y + 1.5 + 2 * q, -4.9 + 1.2 * q); o.scale = (.25 + .5 * q,) * 3
    look((lerp(1.6, .2, u), -13.5, lerp(-1.4, .3, u)), (0, 0, -.35), 46, .05 * math.sin(t * 30) * u); return "desert"


def chez_toi(t, x=0.): chaud(.55); toi.at((x, 0, 0)); nu(x, .1, 2.3, .8, t)


def genoux(t, u, d):
    chez_toi(t); k = ease(t / .28); pluie.set(t, (0, 0), .9, .6, 2.0, -5, 13); toi.pose(BOUDE, 0, (1, .4), 1.2, .10, .2, head=(.16, 0, 0)); F_GEN.set(t); b = lerp(1.1, 0, k)
    for o, p, ph, v in F_GEN.L: o.location[2] = p[2] + b + .10 * math.sin(max(0, t - .28) * 30) * choc(t, .28, 6)
    look((lerp(.8, .2, u), lerp(-20.5, -19.0, u), 4.6), (0, 0, -1.7), 46, .05 * math.sin(t * 60) * choc(t, .28, 7)); return "jardin"


def pitie(t, u, d):
    """Le maire supplie, au premier plan ; toi derrière, bras croisés."""
    tp = (4.48 - 3.32) * S; chez_toi(t, 0); toi.at((1.0, 1.6, .75), 0); NU.location = (1.0, 1.7, 3.1); pluie.set(t, (1.0, 1.7), .8, .5, 2.8, -5, 13); toi.pose(BOUDE, 0, (1, .4), 1 if t < tp else 1.25, .06, .3, head=(.10, 0, -.2)); g = abs(math.sin(t * 13))
    maire.at((-1.25, -1.2, -1.45 + .05 * math.sin(t * 30)), .15); maire.pose(PRIE, math.sin(t * 22), (1.3, .7 + (1.0 if t < tp else 2.0) * g), 1.35, .16, 1.2, head=(-.18, .05 * math.sin(t * 20), .15)); visage(maire, 0, 0, t > tp)
    for o, k in GOUT[:8]: q = (t * 1.5 + k * .13) % 1; o.location = (-1.25 + (-1) ** k * (.55 + .25 * q), -2.3, -1.45 + .0 - 2.0 * q); o.scale = (.10, .10, .15)
    look((lerp(-.6, -.2, u), lerp(-10.8, -8.9, ease(u)), .4), (-.1, 0, -.45), 46, .05 * math.sin(t * 60) * choc(t, tp, 5)); return "jardin"


def besoin(t, u, d):
    chez_toi(t); w = ease((t - .9) / .5); pluie.set(t, (0, 0), .9, .6, 2.0, -5, 13) if w < .9 else None; NU.scale = (lerp(.8, .55, w),) * 3; toi.pose(BOUDE if t < .85 else (lambda s, q: [(s * .12, .03, -1.32), (s * .8, -.45, -1.7), (s * .30, -.95, -1.05)]), 0, (.8, .5), 1 + .45 * w, .05 + .09 * w, .4 + .8 * w, head=(.05, .08 * w * math.sin(t * 4), 0)); [setattr(g, "scale", (.035 + .035 * w,) * 3) for g in toi.glints]
    for k, e in enumerate(COEUR): q = (t * .7 + k / 7) % 1; e.location = ((-1) ** k * (1.08 + .14 * (k % 3)), -.6, -1.4 + 3.2 * q); e.scale = (max(.001, w * math.sin(PI * q) * .9),) * 3
    look((lerp(-.8, 0, u), lerp(-9.4, -6.6, ease(u)), .3), (0, 0, lerp(-.45, .1, ease(u)))); return "jardin"


def souris(t, u, d):
    tp = (3.92 - 2.60) * S; k = ease((t - tp + .45) / .55); chez_toi(t); chaud(.55 + .3 * k); toi.pose(DOWN if t < tp else (DOWN, DOWN), 0, (.7, .3), lerp(1.1, 1.25, k), .04 + .06 * k, .5 * (1 - k), head=(0, .10 * k * math.sin(t * 6), 0)); visage(toi, k); c = clamp((t - tp - .12) / .18); NU.scale = (max(.001, .55 * (1 - back(c))),) * 3
    for o, i in POUF[:10]: q = t - tp - .28; a = i * .63; o.location = (math.cos(a) * 3 * q, .1, 2.3 + math.sin(a) * 2.2 * q) if q > 0 else FAR; o.scale = (max(.001, .28 * (1 - 2.6 * max(0, q))),) * 3
    look((lerp(.7, .1, u), lerp(-7.6, -6.2, ease(u)), .2), (0, 0, lerp(.1, .55, ease((t - tp) / .3)))); return "jardin"


def zut(t, u, d):
    chaud(1); e = ease(t / .2)
    for m, x, y, ph in ((maire, 0, 0, 0), (maman, -2.0, 1.3, 1), (voisin, 2.0, 1.2, 2)): m.at((x, y, -.9 - .2 * e)); m.pose(HEAD, math.sin(t * 40) * .3, (1.6, 1 + 1.6 * e), 1.35, .16, 1.2, head=(.05, .05 * math.sin(t * 30 + ph), 0)); visage(m, 0, 0, ph == 2)
    look((.3, lerp(-10.6, -8.6, ease(u)), .4), (0, 0, -.75), 46, .05 * math.sin(t * 60) * choc(t, 0, 7)); return "desert"


def pizza_(t, u, d):
    """Le coupable : le chat, la moustache pleine de sauce."""
    tp = (2.08 - .94) * S; chaud(.55); table.location = (.2, -1.4, -2.65); table.scale = (1.75, 1.35, 1); pizza.location = (.05, -2.1, -2.45); pizza.scale = (.80,) * 3; toi.at((-1.35, 1.5, .95), .1); s = ease((t - tp) / .2); toi.pose(UP if t < tp else (DOWN, DOWN), math.sin(t * 9), (1.2, .5 + 1.2 * s), 1.1 + .35 * s, .06 + .1 * s, .6 * s, head=(.24, 0, .35)); visage(toi, 1 if t < tp else 0)
    k = back((t - tp) / .24); chat.at((1.75, .3, lerp(-5.4, .10, k)), -.12, .95, 0, 0); chat.pose(pupil=.9, eye=1 if t < tp + .75 else .7, wide=.18, mouth=.03 + .20 * clamp((t - tp - .62) / .1) * (1 - clamp((t - tp - .9) / .15)), tail=math.sin(t * 7), paw=(.35, -.85, -1.25 + .06 * math.sin(t * 14)), head=(0, .06 * math.sin(t * 6), .10)); [setattr(q, "scale", c) for q, c in zip(sauce, SAUCE)]
    look((lerp(.5, .2, u), lerp(-13.0, -11.4, u), 4.0), (.15, 0, -.75), 46, .04 * math.sin(t * 60) * choc(t, tp, 7)); return "jardin"


def colere(t, u, d):
    k = ease(u); s = .05 * k * math.sin(t * 90); chaud(.55); gris(.6 * k, (.85, .68, .5)); toi.at((s, 0, 0)); toi.pose(POING, math.sin(t * 40) * .3 * k, (.9 + .3 * k, .25), lerp(1, .7, k), -.05, -.6 - 1.4 * k, head=(.10 * k, s * 1.5, 0)); visage(toi, 0, 0, t > .22)
    for i, g in enumerate(GROS[:4]): g.location = ((-3.4, 3.2, -1.3, 1.6)[i] * lerp(3, 1, k), 3.5, 4.2 + .5 * (i % 2)); g.scale = (.8,) * 3
    look((0, lerp(-7.4, -4.9, k), .1), (0, 0, .12), 46, .05 * k * math.sin(t * 80)); return "jardin"


def ciel(t): [(setattr(g, "location", ((i - 3) * 4.4, 9 + 3 * (i % 2), 8.6 + 1.0 * (i % 3) + .15 * math.sin(t * 3 + i))), setattr(g, "scale", (1.35,) * 3)) for i, g in enumerate(GROS)]


def deluge(t, u, d):
    """Tu exploses : il pleut enfin sur toute la ville."""
    gris(.55); ciel(t); o_ = clamp(t / .08); toi.at((0, -1.2, .10 * math.sin(t * 50))); toi.pose(UP, math.sin(t * 30), (1.6 + .5 * o_, 1.4 + 1.9 * o_), .6, -.05, -1.8, head=(-.22, .06 * math.sin(t * 60), 0)); visage(toi, 0, 0, True); pluie.set(t, (0, -.5), 4.2, 3.5, 7, -5, 21, -.35, 1.5); F_HAUT.set(t, 1.6); fl = t < .12 or .6 < t < .70; eclair.location = (-2.7, 2, 2.6) if fl else FAR
    if fl: sun.set(sky=(.75, .80, 1), sun=5, col=(.95, .96, 1), amb=.95)
    eclab(t % .5, (0, -1.2, 1.0), 4, 9, 46); flaque.location = (0, -1, -5.05); flaque.scale = (3, 2, 1); look((lerp(-.8, .3, u), lerp(-8.4, -13.0, ease(u)), .4), (0, 0, lerp(.1, .3, ease(u))), 46, .10 * math.sin(t * 70) * choc(t, 0, 2.2)); return "ville"


def merci(t, u, d):
    gris(.30); ciel(t); [setattr(g, "location", g.location + Vector((0, 4, 2.5))) for g in GROS]; pluie.set(t, (0, .5), 4.8, 4.5, 8, -5, 17, None, 1.2); F_HAUT.set(t, 1.0); toi.at((0, -1.1, 0)); toi.pose(BOUDE, 0, (1, .45), .7, -.05, -1.4, head=(.05, 0, .10 * math.sin(t * 5)))
    for k, (e, x) in enumerate(zip(MERCI, (-2.0, 2.05, -.95, 1.15, 0))): z = back((t - .07 * k) / .25); e.location = (x, .9 + .9 * (k // 2), lerp(-6, (1.9, 1.8, 3.5, 3.6, 5)[k], z) + .2 * math.sin(t * 9 + k)); e.rotation_euler = (0, .10 * math.sin(t * 8 + k), 0); e.scale = (.8,) * 3 if k < 4 else (.001,) * 3
    for m, x, ph in ((maman, -2.2, 0), (voisin, 2.25, 1)): m.at((x, 1.3, .45 * abs(math.sin(t * 8 + ph)))); m.pose(UP, math.sin(t * 14 + ph), eye=1.1, brow=.1); visage(m, 1)
    flaque.location = (0, -1, -5.05); flaque.scale = (3, 2, 1); look((lerp(1.0, .1, u), lerp(-14.0, -12.2, ease(u)), .8), (0, 0, .55)); return "ville"


def grmbl(t, u, d):
    """Tu boudes… un sourire t'échappe, le soleil perce… vite, tu râles."""
    a, b = .55, 1.35; k = ease((t - a) / .3) * (1 - ease((t - b) / .08)); gris(.35 * (1 - k)); F_HAUT.set(t, .5); toi.at((0, -1.0, 0)); toi.pose(BOUDE, 0, (1.1, .5 + (1.0 * abs(math.sin(t * 17)) if t > b else 0)), lerp(.7, 1.05, k), -.05 + .10 * k, -1.5 * (1 - k), head=(.04, 0, .28 * k)); visage(toi, .75 * k if k > .05 else 0, 0, 0)
    nu(0, -1.0, 2.2, .95 - .5 * k + .25 * choc(t, b, 5), t); pluie.set(t, (0, -1.1), 1.0, .6, 1.95, -5, 15) if k < .5 else None; sol.location = (3.3, 22, lerp(4, 11.4, k)); sol.scale = (1.15,) * 3; rayons.rotation_euler = (0, t, 0)
    if k > .5: sun.set(sun=3.3)
    flaque.location = (0, -1.1, -5.05); look((0, lerp(-9.6, -8.6, ease(u)), .4), (0, 0, .15), 46, .05 * math.sin(t * 60) * choc(t, b, 8)); return "ville"


SAUCE = [tuple(o.scale) for o in sauce]
F = {n: globals().get(n + "_") or globals()[n] for n, *_ in PLANS}
F["pire"], F["lundi"] = pire, lundi


def frame(i):
    t = i / FPS; n, a, b = next(p for p in reversed(PLANS) if t >= p[1] - 1e-6)
    for m in TOUS: m.at(FAR); visage(m)
    chat.at(FAR); [o.scale.__setitem__(slice(None), (.001,) * 3) for o in sauce]; masque.scale = (.001,) * 3
    for o in MOB: o.location = FAR
    for o in GROS + MERCI + [NU, sol, pot, table, mug, cal, vache, pizza, flaque, colonne]: o.scale = (1,) * 3
    for o, k in GOUT: o.scale = (.10 + .06 * (k % 4),) * 3
    for f in FOULES: f.loin()
    pluie.loin(); conf.e.location = (0, 0, 0); [setattr(o, "location", FAR) for o, *_ in conf.o]
    for L in (VIVES, FANEES): [setattr(o, "location", FAR) for o, _ in L]
    sun.set(); s = F[n](t - a, (t - a) / (b - a), b - a)
    for k, c in SETS.items(): c.hide_render = k != s
    return n


if __name__ == '__main__':
    out, W, spec = sys.argv[1], int(sys.argv[2]), sys.argv[3]; os.makedirs(out, exist_ok=True); render_setup(W, 14, int(sys.argv[4]) if len(sys.argv) > 4 else 0)
    if spec.startswith("plans"):   # 2 images par plan ; plans:j:n = un plan sur n
        j, k = (map(int, spec.split(":")[1:]) if ":" in spec else (0, 1)); fr = [int((a + (b - a) * q) * FPS) + 1 for a, b, q in [(a, b, q) for _, a, b in PLANS for q in (.30, .85)]][j::k]
    else: fr = range(*map(int, spec.split(':'))) if ':' in spec else [int(x) for x in spec.split(',')]
    for i in fr:
        p = os.path.join(os.path.abspath(out), f'f{i:04d}.jpg')
        if os.path.exists(p): continue
        t0 = time.time(); n = frame(i); sc.render.filepath = p + '.tmp.jpg'; bpy.ops.render.render(write_still=True); os.replace(p + '.tmp.jpg', p); print(f'image {i} {n} : {time.time() - t0:.1f} s', flush=True)
