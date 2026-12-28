"""« Mon chat est président » 2/4 : ses lois absurdes — images 3D. Réutilise les décors et acteurs de l'épisode 1.
Usage : python film3d.py dossier largeur debut:fin:pas|i,j,k|plans[:j:n] [fils]"""
import importlib.util, os, sys, time
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path[:0] = [HERE, os.path.join(HERE, "..", "..", "stick3d")]
from temps import FPS, N, PLANS          # d'abord NOTRE minutage : l'épisode 1 le reprend au lieu du sien
from kit3d import *  # noqa: F401,F403
_s = importlib.util.spec_from_file_location("ep1", os.path.join(HERE, "..", "chat_president_1", "film3d.py")); E = importlib.util.module_from_spec(_s); _s.loader.exec_module(E)
toi, rival, chat, conf, sun, SETS, deco = E.toi, E.rival, E.chat, E.conf, E.sun, E.SETS, E.deco
CROQ = mat((.72, .38, .14), .7); CART, CIN = mat((.80, .60, .36), .8), mat((.62, .44, .25), .8)

# ------------------------------------------------------------ objets mobiles (toujours chargés, rangés loin)
new_set("acteurs2"); MOB = []


def mob(p=FAR): e = empty(None, p); MOB.append(e); return e


avo = Cat(False, (.60, .63, .70), (.40, .43, .50)); ball((0, .28, -1.55), (.78, .72, .86), BLACK, avo.root); JAB = box((0, -.60, -1.22), (.28, .10, .50), WHITE, .05, avo.root, (-.12, 0, 0)); MOB += [avo.root]
for d in (-1, 1): bpy.ops.mesh.primitive_torus_add(major_radius=.34, minor_radius=.045, location=(d * .39, -.92, .14), rotation=(PI / 2, 0, 0)); fin(GOLD, parent=avo.head)
lun = mob(); [box((d * .40, 0, 0), (.66, .10, .42), BLACK, .09, lun) for d in (-1, 1)]; box((0, 0, .10), (.4, .08, .08), BLACK, .02, lun); [box((d * .55, -.055, .08), (.16, .02, .06), GLINT, 0, lun, (0, .5, 0)) for d in (-1, 1)]
LOIS = []
for k, (a, c) in enumerate((("DODO", COLS[3]), ("CROQUETTES", COLS[4]), ("CARTONS", COLS[1]))):
    e = mob(); box((0, .02, 0), (4.0, .12, 1.75), WHITE, .08, e); box((0, -.05, .47), (3.7, .06, .62), mat(c), .04, e); text(f"LOI N°{k + 1}", .50, WHITE, e, (0, -.10, .47), depth=.02); text(a, .62 if k != 1 else .53, RED, e, (0, -.06, -.36), depth=.02)
    for d in (-1, 1): Tube(2, .04, WOOD, e, False).set([(d * 1.5, .02, .85), (d * 1.5, .02, 6)])
    LOIS.append(e)
rev = mob(); cad = empty(rev); cyl((0, 0, 0), 1.0, .62, RED, cad, (PI / 2, 0, 0)); cyl((0, -.30, 0), .86, .08, WHITE, cad, (PI / 2, 0, 0)); [box((.70 * math.sin(a * PI / 6), -.35, .70 * math.cos(a * PI / 6)), (.07, .03, .16), BLACK, 0, cad, (0, a * PI / 6, 0)) for a in range(12)]
box((0, -.37, .25), (.08, .03, .55), BLACK, 0, cad); box((-.17, -.37, -.10), (.08, .03, .42), BLACK, 0, cad, (0, .95, 0)); [ball((d * .62, 0, 1.0), (.42, .36, .34), GOLD, cad) for d in (-1, 1)]; [cyl((d * .62, 0, -1.0), .11, .45, GOLD, cad, (0, d * -.5, 0)) for d in (-1, 1)]
DEB = [(o := (cyl(FAR, .16 + .05 * (k % 3), .07, GOLD, None, n=8 + k % 5) if k % 2 else box(FAR, (.12, .08, .34), RED if k % 4 else GREY, .02)), k) for k in range(26)]; MOB += [o for o, _ in DEB]


def boite(w, d, h, mot="FRAGILE", ts=.42, haut=False):
    """Carton ouvert (haut=True : retourné, posé comme une cloche). Origine au centre du fond."""
    e = mob(); [box((x, y, h / 2), (sx, sy, h), CART, .02, e) for x, y, sx, sy in ((0, -d / 2, w, .10), (0, d / 2, w, .10), (-w / 2, 0, .10, d), (w / 2, 0, .10, d))]; box((0, 0, h if haut else .05), (w, d, .1), CART if haut else CIN, 0, e)
    if haut: box((0, -.03, h + .03), (.12 * w, d + .1, .06), mat((.90, .78, .52), .5), 0, e); box((0, -d / 2 - .07, h * .92), (.12 * w, .04, h * .18), mat((.90, .78, .52), .5), 0, e)
    else: box((0, -d / 2 - .33 * h * .7, h * .93), (w, .08, h * .5), CART, .02, e, (.9, 0, 0)); [box((s * (w / 2 + .3 * h), 0, h * .93), (.08, d, h * .5), CART, .02, e, (0, s * .9, 0)) for s in (-1, 1)]
    text(mot, ts, RED, e, (0, -d / 2 - .07, h * (.62 if haut else .36)), depth=.01); return e


GRANDS = [boite(7.6, 7.6, 13.5, "MAISON", 1.7, True) for _ in range(5)]; COIFFE = boite(3.0, 2.6, 3.7, "CHEZ TOI", .56, True); NID = boite(2.9, 2.3, 1.6, "CHEZ TOI", .42); LIT = boite(3.0, 2.3, 1.5, "PRÉSIDENT", .42)


class Pluie:
    """Croquettes qui tombent dans une boîte de demi-taille (sx, sy, sz) autour de c."""
    def __init__(s, n=110, seed=3): r = random.Random(seed); s.o = [(cyl(FAR, .17, .13, CROQ, None, n=10), r.uniform(-1, 1), r.uniform(-1, 1), r.random(), r.uniform(.8, 1.2), r.uniform(0, 6)) for _ in range(n)]
    def loin(s): [setattr(o, "location", FAR) for o, *_ in s.o]
    def set(s, t, c, sx, sy, sz, v=9., debut=None):
        for o, x, y, z, k, ph in s.o:
            h = c[2] + sz + (z * 2 * sz if debut is not None else 0) - v * k * (t - debut) if debut is not None else c[2] - sz + (z * sz * 2 - v * k * t) % (sz * 2)
            if debut is not None and h < c[2] - sz: h = c[2] - sz + (h - c[2] + sz) % (2 * sz)
            o.location = (c[0] + x * sx, c[1] + y * sy, h); o.rotation_euler = (5 * t * k + ph, 4 * t + ph, 0)


croq = Pluie(); tas = mob(); _r = random.Random(8)
bpy.ops.mesh.primitive_uv_sphere_add(radius=1, segments=32, ring_count=16); fin(mat((.60, .31, .11), .8), parent=tas)
for k in range(330):
    a, z = _r.uniform(0, 2 * PI), _r.uniform(.02, 1); q = math.sqrt(1 - z * z); cyl((q * math.cos(a) * 1.0, q * math.sin(a) * 1.0, z * 1.0), .072, .05, CROQ if k % 3 else mat((.84, .50, .20), .7), tas, (_r.uniform(0, 3), _r.uniform(0, 3), 0), n=9)
sacq = mob(); box((0, 0, 0), (1.35, .8, 2.0), mat((.90, .20, .24), .5), .22, sacq); box((0, -.41, .1), (1.1, .04, 1.1), WHITE, .02, sacq); text("CROQ'", .36, RED, sacq, (0, -.45, .1), depth=.01)
billets = [(e := mob(), box((0, 0, 0), (.62, .03, .34), mat((.36, .72, .40), .7), 0, e), cyl((0, -.03, 0), .10, .02, WHITE, e, (PI / 2, 0, 0)))[0] for _ in range(14)]
barres = mob(); [cyl((k * .82, 0, 0), .11, 14, GREY, barres, n=20) for k in range(-6, 7)]; [box((0, 0, z), (11, .26, .24), GREY, .04, barres) for z in (-3.6, 2.6)]
dix = mob(); box((0, 0, 0), (2.9, .14, 1.15), mat((1, .85, .14), .5), .06, dix); text("10 ANS", .78, BLACK, dix, (0, -.09, 0), depth=.02)
ZZ = [text("Z", .5 + .14 * k, WHITE, None, FAR, outline=mat((.24, .50, .95)), depth=.05) for k in range(3)]; MOB += ZZ
OUAF = text("OUAF !", .95, mat((1, .80, .10), .35, .25), None, FAR, outline=RED, depth=.12); MOB.append(OUAF)
chef, tete, gueule = dog(); MOB.append(chef)
_p = [dog(c, d) for c, d in (((.70, .48, .28), (.42, .24, .12)), ((.30, .28, .30), (.14, .13, .15)), ((.92, .84, .70), (.60, .42, .26)))]
CHIENS_P = [join(kids(r)) for r, *_ in _p]

# ------------------------------------------------------------ décors
deco("chambre")
box((0, 6, 0), (40, .3, 30), mat((.36, .52, .96), .8), 0); [box((k * 2.2, 5.8, 0), (.9, .1, 30), mat((.46, .62, 1), .8), 0) for k in range(-6, 7)]; bpy.ops.mesh.primitive_plane_add(size=70, location=(0, 0, -5.4)); fin(mat((.86, .66, .44), .7))
box((0, 5.0, -1.6), (7.0, .5, 6.0), mat((.95, .42, .36), .7), .4); box((0, 1.4, -4.2), (6.6, 7.0, 1.6), WHITE, .3); box((0, 4.1, -2.7), (4.4, 1.5, 1.3), WHITE, .5); box((0, -.1, -3.2), (6.9, 5.4, 1.9), mat((1, .78, .16), .8), .45); box((0, -4.4, -3.75), (5.6, 1.9, .3), WOOD, .1)
box((-3.6, 5.6, 2.6), (2.4, .2, 3.0), WHITE, .06); box((-3.6, 5.5, 2.6), (2.0, .2, 2.6), mat((1, .82, .50), .3, .3), .04); cat_icon(.6, None, (2.9, 5.6, 3.1), COLS[4])

deco("paye")
box((0, 6, 0), (40, .3, 30), mat((.16, .74, .62), .8), 0); [box((k * 2.6, 5.8, 0), (.25, .1, 30), mat((.30, .82, .70), .8), 0) for k in range(-6, 7)]; bpy.ops.mesh.primitive_plane_add(size=70, location=(0, 0, -5.1)); fin(mat((.95, .88, .72), .6))
cat_icon(.62, None, (3.0, 5.7, 1.2), COLS[3])

deco("couloir")
MUR = mat((1, .72, .42), .8); [box(p, s, MUR, 0) for p, s in (((-11.85, 1.0, 0), (20, .4, 30)), ((11.85, 1.0, 0), (20, .4, 30)), ((0, 1.0, 8.7), (3.8, .4, 13)))]; bpy.ops.mesh.primitive_plane_add(size=70, location=(0, 0, -5.1)); fin(mat((.60, .42, .85), .6))
[box((d * 1.98, .85, -1.45), (.30, .6, 7.4), WHITE, .05) for d in (-1, 1)]; box((0, .85, 2.35), (4.25, .6, .32), WHITE, .05); box((0, 9, 0), (30, .3, 30), mat((.98, .52, .60), .8), 0)
gond = empty(None, (-1.82, .9, 0)); box((1.80, 0, -1.48), (3.6, .22, 7.3), mat((.24, .50, .95), .5), .06, gond); [box((1.80, -.13, z), (2.4, .08, 2.3), mat((.36, .62, 1), .5), .05, gond) for z in (.5, -3.0)]; ball((3.25, -.28, -1.6), .17, GOLD, gond); cat_icon(.5, None, (-3.4, .7, 1.6), COLS[1])

deco("cellule")
BR, BR2 = mat((.46, .52, .66), .8), mat((.54, .60, .74), .8); box((0, 5, 0), (40, .3, 30), BR, 0); bpy.ops.mesh.primitive_plane_add(size=70, location=(0, 0, -5.1)); fin(mat((.40, .44, .56), .7))
[box((i * 2.5 + (j % 2) * 1.25, 4.8, j * 1.15 - 4.6), (2.36, .12, 1.02), BR2 if (i * 3 + j * 5) % 4 else mat((.60, .56, .80), .8), .04) for i in range(-4, 5) for j in range(11)]
box((2.6, 4.7, 3.2), (2.4, .12, 1.9), mat((1, .84, .40), .3, .5), .04); [cyl((2.6 + k * .5, 4.5, 3.2), .07, 1.9, GREY, None, n=12) for k in (-2, -1, 0, 1, 2)]
table = empty(); box((0, 0, -2.45), (8.0, 2.4, .30), WOOD, .1, table); box((0, .1, -4.0), (7.4, 1.7, 3.0), mat((.62, .34, .16), .6), .08, table)

deco("nuit")
SOL = mat((.20, .26, .52), .9); bpy.ops.mesh.primitive_plane_add(size=300, location=(0, 60, -5.1)); fin(SOL); [ball((k * 11 - 4, 34 + 6 * (k % 3), -7), (12, 7, 9 + 2.5 * ((k * 5) % 3)), mat((.16, .22, .50) if k % 2 else (.20, .26, .58), .9)) for k in range(-3, 4)]
ball((-6.5, 60, 23), 4.0, mat((1, .95, .72), .8, 1)); [ball((_r.uniform(-32, 32), 75, _r.uniform(6, 48)), _r.uniform(.10, .24), mat((1, 1, .9), .5, 1), None, 8) for _ in range(90)]
cyl((0, -1.4, -4.55), 2.7, 1.16, mat((.80, .10, .22), .6)); cyl((0, -1.4, -3.95), 2.78, .10, GOLD)          # estrade sous le carton
YEUX = []
for k in range(120):
    y = 5 + 30 * (k / 120) ** 1.1; x, z = _r.uniform(-1, 1) * (3 + .36 * (y + 12)), -3.6 + max(0, y - 14) * .33 + _r.uniform(0, 1.0); e = empty(None, (x, y, z)); m_ = mat((1, .90, .25), .5, 1); q = .17 + .006 * y
    [ball((d * .38, 0, 0), (q, .06, q * .85), m_, e, 14) for d in (-1, 1)]; YEUX.append((e, _r.random()))
MEUTE = []
for j in range(5):
    for i in range(-4, 5): MEUTE.append((inst(CHIENS_P[(i * 2 + j) % 3], (i * 2.9 + (j % 2) * 1.45, 6.5 + j * 4.2, -2.5 + j * 1.5), 1.05 + .03 * j, _r.uniform(-.15, .15)), _r.uniform(0, 6)))


# ------------------------------------------------------------ les plans
def lunettes(k, dz=0.):
    """k = 0 (en l'air) → 1 (sur le nez du chat)."""
    lun.matrix_world = chat.root.matrix_basis @ chat.head.matrix_basis @ Matrix.Translation((0, -.99, .16 + 3.2 * (1 - k) + dz)); return k


def reveil(t, u, d):
    """Image 0 : le chat pulvérise le réveil en pleine figure."""
    c = clamp((t + .05) / .10); X = .50; rev.location = (X, -4.4, -2.42 - .55 * c); cad.scale = (1 + .55 * c, 1, 1 - .72 * c); cad.rotation_euler = (0, .10 * math.sin(t * 60) * (1 - c), 0)
    z = lerp(.62, -.70, ease((t + .05) / .12)) + .35 * math.sin(PI * clamp((t - .12) / .22)); chat.at((X, -4.3, z), -.12, .92, .16 * (1 - c)); j = clamp((t - .30) / .25)
    chat.pose(pupil=.25, eye=.8, brow=.6, mouth=.22 * (1 - j), wide=.24, paw=(.75, -1.0, lerp(-1.9, -2.0, c)) if j < .5 else None, paw2=(-.75, -1.0, lerp(-1.9, -2.0, c)) if j < .5 else None, tail=math.sin(t * 9), squash=1 - .12 * math.sin(PI * clamp((t - .10) / .2)))
    q = t + .11
    for o, k in DEB: a = k * 2.4; v = 3.2 + (k * 7 % 5) * .9; o.location = (X + math.cos(a) * v * q, -4.9 - abs(math.sin(a)) * 3.2 * q, -2.2 + (3.5 + k % 5) * q - 6.5 * q * q); o.rotation_euler = (9 * t + k, 7 * t, k)
    toi.at((-1.35, 2.2, .75 + .9 * abs(math.sin(PI * clamp((t + .12) / .50)))), .15); toi.pose(HEAD, math.sin(t * 45) * .5, (1.6, 2.2), 1.3, .16, 1.)
    look((lerp(1.6, .9, u), lerp(-13.2, -12.0, ease(u)), .4), (0, 0, -.95), 46, .07 * math.sin(t * 55) * math.exp(-t * 6)); return "chambre"


def lit(t, u, d):
    """Le chat s'assoit sur ta tête : retour sous la couette."""
    k = ease((t - .10) / .16); b = .25 * math.sin(max(0, t - .26) * 22) * math.exp(-max(0, t - .26) * 6); z = lerp(.5, -1.25, k) + b; toi.at((0, 2.0, z), 0); toi.pose(UP if t < .2 else HEAD, 0, (1.4, 1.6 - .9 * k), 1.25 - .5 * k, .1, 1.)
    chat.at((0, 1.9, z + 3.05 + 2.2 * (1 - ease(t / .14))), .12 * math.sin(t * 5), .95); chat.pose(pupil=.2, eye=lerp(.8, .35, ease((t - .3) / .3)), brow=.4, wide=.2, tail=math.sin(t * 6), squash=1 - .10 * math.exp(-max(0, t - .14) * 7) * (t > .14))
    look((lerp(-1.0, -.4, u), lerp(-10.8, -9.6, u), 1.1), (0, 0, .1), 46, .03 * math.sin(t * 50) * math.exp(-max(0, t - .2) * 8)); return "chambre"


def loi(n, t, u, cam_):
    """Le chat écrase le bouton rouge → la loi tombe du plafond."""
    p = ease(t / .16); r = ease((t - .42) / .3); on = t > .15; E.note.location = FAR; E.dome.scale = (.52, .52, .36 * (1 - .5 * on * (1 - r))); chat.at((0, -.1, 0), 0)
    chat.pose(pupil=.3, eye=.75, brow=.5, mouth=.05 + .10 * r, wide=.22, paw=(.12, -2.15, lerp(lerp(-.9, -1.70, p), -1.2, r)), tail=math.sin(t * 6), head=(-.10 * r, .06 * math.sin(t * 9), .10 * math.sin(t * 5)))
    e = LOIS[n]; k = back((t - .16) / .26); e.location = (0, -.9, lerp(6.5, 2.05, k)); e.rotation_euler = (0, .09 * math.sin(t * 17) * math.exp(-max(0, t - .3) * 3), 0)
    toi.at((3.0, 2.2, .4 + .3 * abs(math.sin(t * 9)) * on), -.35); toi.pose(HEAD, math.sin(t * 40) * .4, (1.4, 1.8), 1.2, .14, 1.); a, b, c = cam_
    look((lerp(a, a * .6, u), lerp(b, b + 1.0, ease(u)), c), (0, 0, .15), 46, .05 * math.sin(t * 60) * math.exp(-max(0, t - .15) * 9) * on); return "bureau"


def tampon(t, u, d): return loi(0, t, u, (-2.6, -11.4, .7))
def loi2(t, u, d): return loi(1, t, u, (2.8, -11.8, 1.5))
def loi3(t, u, d): return loi(2, t, u, (-3.4, -11.2, -.6))


def president(t, u, d):
    s = E.balcon(t, u, d); k = back((t - .80) / .28); chat.pose(eye=1, pupil=.6, mouth=.06 + .05 * abs(math.sin(t * 11)), wide=.22, paw=(1.15 + .10 * math.sin(t * 13), -.55, .12), tail=math.sin(t * 6), head=(-.06, .06 * math.sin(t * 9), .08 * math.sin(t * 5)), brow=.2)
    if t > .80: lunettes(k)
    look((lerp(1.2, .1, ease(u)), lerp(-13.5, -7.4, ease(t / 1.1)), lerp(-1.6, -.1, ease(u))), (0, 0, lerp(-1.6, -.85, ease(t / 1.1)))); return s


def pluie(t, u, d):
    toi.at((0, -.4, .25 * abs(math.sin(t * 10)))); h = ease((t - .5) / .2)
    toi.pose(UP, math.sin(t * 14), (1.4, 1.2 + 1.0 * h), 1.2, .12, 1., head=(-.28 * (1 - h), .08 * math.sin(t * 20), 0)); E.saute(E.FF, t, .8); croq.set(t, (0, -.6, 1), 3.4, 3.2, 6, 10, None if t > 5 else -.18)
    for k, e in enumerate(billets): a = k * 2.4; q = t * (1.0 + .1 * (k % 4)); e.location = (math.cos(a) * (.4 + 2.6 * q), -1.2 + math.sin(a) * 1.4 * q, .2 + 5.5 * q - 1.0 * q * q); e.rotation_euler = (4 * t + k, 3 * t, a)
    for k, e in enumerate(E.PANC): e.location[2] = .3 * abs(math.sin(t * 6 + k))
    look((lerp(-1.3, .6, u), lerp(-10.8, -9.4, u), lerp(-1.2, -.4, u)), (0, 0, -.55)); return "place"


def patron(t, u, d):
    k = ease(t / 1.15); toi.at((-.75, -.2, 0), .1); toi.pose(UP if k > .55 else FRONT, math.sin(t * 16), (1.2 + .3 * k, .6 + 1.4 * k), 1.15, .1, 1., head=(-.15, 0, -.25)); tas.location = (-.75, -.35, -5.1); tas.scale = (lerp(.8, 2.75, k), lerp(.8, 2.4, k), lerp(.3, 4.1, k))
    rival.at((2.0, .9, .55), .25); rival.pose((lambda s, w: [(s * .12, .03, -1.32), (s * 1.05, -.5, -.7), (s * 1.15, -.9, .75)], UP), 0, (1.5, .7), 1, .06, -.3, head=(0, .05 * math.sin(t * 12), -.3))
    sacq.location = (.55, -.45, 2.25 + .1 * math.sin(t * 25)); sacq.rotation_euler = (0, -2.05 + .08 * math.sin(t * 25), 0); r = random.Random(5)
    for o, x, y, z, v, ph in croq.o:
        q = (z + t * 1.7 * v) % 1; x0, z0 = -.35, 1.75; o.location = (x0 + x * .55 * (.3 + q) - .35 * q, -.7 + y * .6 * (.3 + q), z0 - 5.4 * q * q - .4 * q); o.rotation_euler = (9 * t + ph, 7 * t, ph)
    look((lerp(1.4, .5, u), lerp(-13.2, -11.8, u), .6), (.35, 0, -.55)); return "paye"


def cartons(t, u, d):
    for o in [E.non] + E.PASS + E.PP: o.location = FAR
    X = [(0, 13, .10), (-8.2, 13, .48), (8.2, 13, .72), (4, 23, .92), (-4.2, 23, 1.05)]; sh = 0
    for e, (x, y, t0) in zip(GRANDS, X): q = clamp((t - t0) / .24); e.location = (x, y, lerp(24, -5.1, q * q)); e.rotation_euler = (0, 0, .03 * (x > 0)); a = t - t0 - .24; sh += math.exp(-a * 8) if a > 0 else 0
    f = clamp((t - 1.36) / .18); on = f >= 1; j = .35 * abs(math.sin(t * 12)) * (not on); toi.at((-.2, -1.0, j), 0); toi.pose(HEAD if t > .3 else DOWN, math.sin(t * 40) * .4, (1.5, 2.0), 1.25, .14, 1., head=(0, 0, .5 * math.sin(t * 5)))
    a = max(0, t - 1.54); COIFFE.location = (-.2, -1.05, lerp(9, -3.1, f * f)); COIFFE.rotation_euler = (0, .10 * math.sin(a * 24) * math.exp(-a * 5) * on, .08); sh += 1.2 * math.exp(-a * 8) * on
    look((lerp(1.6, .6, u), lerp(-16.5, -14.5, u), lerp(1.4, .5, u)), (-.1, 0, .35), 42, .05 * sh * math.sin(t * 60)); return "rue"


def canape(t, u, d):
    E.phone.location = E.mug.location = FAR; NID.location = (-.55, -1.9, -2.80); NID.scale = (.74,) * 3; k = back(t / .3); toi.at((-.55, -1.85, lerp(-2.6, -1.18, k)), .12, .62); [setattr(o, 'hide_render', True) for o in JAMBES]; toi.pose(DOWN, 0, (1, .3), E.cligne(t, .62), .03, .6, head=(.05, .10 * ease((t - .7) / .2), .25))
    chat.at((1.05, 2.0, -.70), -.15, 1.0); chat.pose(pupil=.4, eye=.55, brow=.3, wide=.2, mouth=.05, tail=math.sin(t * 6), paw=(1.05, -.5, -.05 + .15 * math.sin(t * 12))); lunettes(1)
    look((lerp(-1.3, -.7, u), lerp(-10.8, -9.7, u), .75), (.0, 0, -1.05)); return "salon"


def porte(t, u, d):
    k = ease((t - .30) / .47) ** 1.4; on = t > .77; gond.rotation_euler = (0, 0, 1.25 * (1 - k)); hx, hy = -1.82 + 3.25 * math.cos(gond.rotation_euler[2]), .9 + 3.25 * math.sin(gond.rotation_euler[2])
    toi.at((2.35, -1.0, 0), .35 - .3 * on); toi.pose((lambda s, w: [(s * .12, .03, -1.32), (s * .85, -.15 + .3 * (1 - k), -1.7), (s * 1.0, .3 + .8 * (1 - k), -1.75)], DOWN) if not on else HEAD, math.sin(t * 40) * .4 * on, (1.3, .5) if not on else (1.5, 2.1), 1 if not on else 1.25, .02 + .12 * on, .2 + .8 * on, head=(0, 0, .55 - .5 * on))
    if not on: chat.at((.15, 3.0, -2.8), .1); chat.pose(pupil=.8, eye=1, tail=math.sin(t * 5), head=(0, .18 * ease(t / .4), 0))
    else:            # il était déjà de ton côté… et il a tout vu
        q = back((t - .95) / .22); chat.at((-.75, -2.4, lerp(-7.5, -2.55, q)), .35); chat.pose(pupil=.08, eye=.6, brow=.8, wide=.26, tail=0, head=(0, 0, .45)); a = .5 + .5 * math.sin(t * 24); sun.set(sun=2.0 + 1.4 * a, col=(1, .45 + .3 * a, .40), amb=.55, acol=(1, .72, .70))
    look((lerp(-1.2, -.2, u), lerp(-15.0, -13.0, u), .1), (.85, 0, -1.15), 46, .06 * math.sin(t * 60) * math.exp(-(t - .77) * 9) * on); return "couloir"


def prison(t, u, d):
    k = clamp(t / .13); on = t > .13; table.location = FAR; barres.location = (0, -1.7, lerp(11, 0, k * k)); toi.at((0, 0, 0)); toi.pose(HEAD if t < .35 else (lambda s, w: [(s * .12, .03, -1.32), (s * .95, -.6, -1.5), (s * .82, -1.55, -.75)]), 0, (1.5, 2.0), 1.25, .14, 1.)
    look((lerp(1.0, .3, u), lerp(-10.5, -9.4, u), .4), (0, 0, -.65), 46, .10 * math.sin(t * 70) * math.exp(-max(0, t - .13) * 10) * on); return "cellule"


def dixans(t, u, d):
    table.location = FAR; barres.location = (0, -1.7, 0); toi.at((0, -.35, 0)); a = ease(t / .15); toi.pose(lambda s, w: [(s * .12, .03, -1.32), (s * .95, -.6, -1.5), (s * .82, -1.2, -.75)], 0, (1.5 + .5 * a, 1.6 + 1.3 * a), 1.35, .18, 1., head=(-.12, .06 * math.sin(t * 50), 0))
    k = back(t / .2); dix.location = (0, -2.3, lerp(4.5, 1.72, k)); dix.rotation_euler = (0, -.07 + .06 * math.sin(t * 22), 0); look((0, lerp(-8.6, -7.4, ease(u)), .4), (0, 0, .25)); return "cellule"


def attable(): table.location = (0, -.9, 0); barres.location = FAR


def avocat(t, u, d):
    attable(); toi.at((-1.35, 1.0, .35 + .12 * abs(math.sin(t * 11)))); toi.pose((DOWN, UP), math.sin(t * 16), (1.3, .6 + 1.0 * abs(math.sin(t * 13))), 1.1, .08, 1., head=(0, 0, .15 + .35 * math.sin(t * 5)))
    for k in range(1): avo.at((1.45, .1, lerp(-3.9, -3.25, ease((t - 1.0) / .4)))); avo.pose(pupil=.6)          # deux oreilles dépassent déjà
    look((lerp(1.6, .5, u), lerp(-13.0, -11.6, u), .8), (.1, 0, -.75)); return "cellule"


def maitre(t, u, d):
    attable(); k = back(t / .24); avo.at((1.12, -.1, lerp(-3.2, 0, k)), .12); avo.pose(pupil=.35, eye=.7, brow=.3, wide=.18, mouth=.04, tail=math.sin(t * 5), head=(0, .05 * math.sin(t * 8), .15)); toi.at((-1.45, 1.0, .35), -.1)
    toi.pose(DOWN if t < .3 else HEAD, 0, (1.2, .5 + 1.2 * ease((t - .25) / .15)), 1.25, .14, 1., head=(0, 0, .55)); look((lerp(.2, .5, u), lerp(-12.0, -10.9, u), .7), (-.05, 0, -.75)); return "cellule"


def dort(t, u, d):
    attable(); k = ease((t - .10) / .20); b = .08 * math.sin(max(0, t - .3) * 30) * math.exp(-max(0, t - .3) * 9); JAB.scale = (.001,) * 3; avo.at((1.12, -.1 - .55 * k, -.62 * k), .12, 1, .62 * k + b); avo.pose(eye=lerp(.6, .10, clamp(t / .12)), pupil=.4, brow=-.3, wide=.16, mouth=.05)
    toi.at((-1.45, 1.0, .35)); toi.pose(HEAD, math.sin(t * 40) * .4, (1.6, 2.2), 1.3, .15, 1., head=(0, 0, .35))
    for i, z in enumerate(ZZ): q = clamp((t - .16 - .10 * i) / .3); z.location = (1.25 + .34 * i, -1.2, .75 + .62 * i + .25 * q); z.scale = (max(.001, back(q)),) * 3
    look((.4, lerp(-11.4, -10.8, u), .8), (.0, 0, -.40), 46, .04 * math.sin(t * 60) * math.exp(-max(0, t - .3) * 10) * (t > .3)); return "cellule"


def pire(t, u, d):
    table.location = FAR; barres.location = (0, -1.7, 0); k = ease(t / .5); toi.at((0, -.4, 0)); toi.pose(lambda s, w: [(s * .12, .03, -1.32), (s * .95, -.6, -1.5), (s * .82, -1.15, -.75)], 0, (1, .4), 1.1, .05, .8, head=(0, .10 * k, lerp(-.55, .0, k)))
    look((lerp(-1.4, -.5, u), lerp(-8.6, -7.0, ease(u)), .25), (0, 0, -.35)); return "cellule"


def heureux(t, u, d):
    s = E.delire(t, u, d); [setattr(o, "location", FAR) for o, *_ in conf.o]; croq.set(t, (0, .5, 1.5), 4.6, 4, 7, 8); lunettes(1)
    look((lerp(2.0, -1.2, u), lerp(-14.0, -11.8, u), 1.7), (0, 0, .95), 46, .05 * math.sin(t * 7)); return s


def soir(k=1.): sun.set(sky=(.07, .09, .30), sun=1.25 * k, col=(.66, .75, 1), amb=.44 * k, acol=(.45, .52, 1))


def couche(t, eveil=0., x=0.):
    LIT.location = (x, -1.4, -3.9); LIT.rotation_euler = (0, 0, .06); chat.at((x, -1.35, -1.85 + .03 * math.sin(t * 4)), .06, .95); chat.pose(eye=lerp(.07, 1, eveil), pupil=1, brow=-.3, wide=.16, mouth=.03, tail=0, head=(lerp(.10, 0, eveil), lerp(.16, 0, eveil), 0))


def nuit(t, u, d):
    soir(); couche(t); [setattr(e, "scale", (.001,) * 3) for e, _ in YEUX]; [setattr(o, "location", FAR) for o, _ in MEUTE]
    for i, z in enumerate(ZZ): q = (t * .8 + i / 3) % 1; z.location = (1.0 + .9 * q, -1.6, -.75 + 2.0 * q); z.scale = (max(.001, math.sin(PI * q)) * .8,) * 3
    look((lerp(-1.6, .2, ease(u)), lerp(-14.5, -10.8, ease(u)), lerp(2.0, .2, ease(u))), (0, 0, lerp(-.9, -1.95, ease(u)))); return "nuit"


def yeux(t, u, d):
    soir(.75); [setattr(o, "location", FAR) for o, _ in MEUTE]; w = ease((t - 1.05) / .12); couche(t, w); cl = 1 if int(t * 24) % 19 else .1
    for e, q in YEUX: t0 = .05 + 1.15 * (e.location[1] / 36) * .7 + .45 * q; k = back((t - t0) / .16); e.scale = (max(.001, k), 1, max(.001, k * (1 if (t * 1.3 + q * 7) % 1.7 > .10 else .1)))
    look((lerp(.4, 0, u), lerp(-13.0, -11.0, u), lerp(1.4, 1.9, u)), (0, 0, lerp(-1.55, -1.45, u))); return "nuit"


def frisson(t, u, d):
    soir(.8); [setattr(o, "location", FAR) for o, _ in MEUTE]; couche(t, 1); a = .05 * math.sin(t * 70); chat.pose(eye=1.12, pupil=1, brow=-.6, wide=.22, mouth=.05 + .05 * abs(math.sin(t * 30)), head=(0, a * .6, lerp(-.45, .45, ease((t - .25) / .5)))); chat.root.location[2] = -1.55 + a * .5
    for e, q in YEUX: e.scale = (1.15, 1, 1.15 if (t * 1.3 + q * 7) % 1.7 > .10 else .1)
    look((lerp(.5, 0, u), lerp(-8.6, -6.6, ease(u)), .0), (0, 0, -1.75)); return "nuit"


def chiens(t, u, d):
    """Noir, deux yeux énormes derrière lui… lumière : l'armée des chiens."""
    TL = .62; on = t > TL; q = t - TL; hb = abs(math.sin(q * 9)) * math.exp(-max(0, q - .9) * 2) if on else 0; g = .02 + .30 * clamp(hb * 1.4) if on else .06; gueule.scale = (.38, .42, .08 + g); gueule.location = (0, -.86, -.60 - .6 * g)
    chef.location = (0, 3.4, 1.15); chef.scale = (1.75,) * 3; tete.rotation_euler = (.28 - .30 * hb, .04 * math.sin(t * 9), 0); chat.at((0, -1.35, -1.55 + (1.15 * math.sin(PI * clamp(q / .42)) if on else .03 * math.sin(t * 60))), .0, .95)
    chat.pose(eye=1.15, pupil=1, brow=-.7, wide=.26, mouth=.28 if on else .05, tail=math.sin(t * 20), paw=(1.05, -.5, .05 + .1 * math.sin(t * 40)) if on else None, paw2=(-1.05, -.5, .05 - .1 * math.sin(t * 40)) if on else None, head=(-.05, .05 * math.sin(t * 50), 0), squash=1.08); LIT.location = (0, -1.4, -3.9)
    for e, k in YEUX: e.scale = (1.15 if not on and e.location[1] > 7 else .001,) * 3
    if on:
        f = math.exp(-q * 5); sun.set(sky=(.16, .20, .52), sun=2.5 + 3 * f, col=(1, .95, .85), amb=.58 + .3 * f)
        [setattr(o, "location", (X[0], X[1], X[2] + .30 * abs(math.sin(q * 8 + ph)))) for (o, ph), X in zip(MEUTE, PM)]; k = 1.25 * back((q - .02) / .18); OUAF.location = (.15, -1.2, 3.05); OUAF.scale = (max(.001, k),) * 3; OUAF.rotation_euler = (PI / 2, -.07 + .04 * math.sin(t * 30) * f, 0)
    else: soir(.55); [setattr(o, "location", FAR) for o, _ in MEUTE]; chef.location = (0, lerp(6.5, 3.4, ease(t / TL)), 1.15)
    look((0, lerp(-13.2, -12.2, u), .5), (0, 0, -.25), 46, .06 * math.sin(t * 55) * math.exp(-max(0, q) * 6) * on); return "nuit"


JAMBES = [t.ob for t in toi.legs] + [c for t in toi.legs for c in t.caps] + toi.shoes
PM = [tuple(o.location) for o, _ in MEUTE]
F = {n: globals()[n] for n, *_ in PLANS}


def frame(i):
    t = i / FPS; n, a, b = next(p for p in reversed(PLANS) if t >= p[1] - 1e-6)
    for o in [toi, E.maman, rival, chat]: o.root.location = FAR
    for o in MOB: o.location = FAR
    for o in GRANDS + [COIFFE, NID, LIT]: o.scale = (1,) * 3
    JAB.scale = (1,) * 3; [setattr(o, 'hide_render', False) for o in JAMBES]; lun.matrix_world = Matrix.Translation(FAR); croq.loin(); conf.e.location = (0, 0, 0); [setattr(o, "location", FAR) for o, *_ in conf.o]
    E.MIAOU.location = FAR; E.phone.scale = (1,) * 3; sun.set(); s = F[n](t - a, (t - a) / (b - a), b - a)
    for k, c in SETS.items(): c.hide_render = k != s
    return n


if __name__ == '__main__':
    out, W, spec = sys.argv[1], int(sys.argv[2]), sys.argv[3]; os.makedirs(out, exist_ok=True); render_setup(W, 14, int(sys.argv[4]) if len(sys.argv) > 4 else 0)
    if spec.startswith("plans"):   # 2 images par plan ; plans:j:n = un plan sur n
        j, k = (map(int, spec.split(":")[1:]) if ":" in spec else (0, 1)); fr = [int((a + (b - a) * q) * FPS) + 1 for a, b, q in [(a, b, q) for _, a, b in PLANS for q in (.35, .85)]][j::k]
    else: fr = range(*map(int, spec.split(':'))) if ':' in spec else [int(x) for x in spec.split(',')]
    for i in fr:
        p = os.path.join(os.path.abspath(out), f'f{i:04d}.jpg')
        if os.path.exists(p): continue
        t0 = time.time(); n = frame(i); sc.render.filepath = p + '.tmp.jpg'; bpy.ops.render.render(write_still=True); os.replace(p + '.tmp.jpg', p); print(f'image {i} {n} : {time.time() - t0:.1f} s', flush=True)
