"""« Mon chat est président » 1/4 — images 3D (Blender / bpy, processeur seul). Voir temps.py (minutage) et montage.py (son, sous-titres).
Usage : python film3d.py dossier largeur debut:fin:pas|i,j,k|plans [fils]     (« plans » = 2 images par plan, pour vérifier)"""
import os, sys, time
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path[:0] = [HERE, os.path.join(HERE, "..", "..", "stick3d")]
from kit3d import *  # noqa: F401,F403
import kit3d as K
from temps import FPS, N, PLANS
SETS = {}
def deco(name): SETS[name] = new_set(name)


# ------------------------------------------------------------ acteurs (toujours chargés, rangés loin quand ils ne jouent pas)
new_set("acteurs")
toi, maman, rival = Man(), Man((.96, .45, .62), (.95, .80, .66), (.80, .80, .84), bun=True, skirt=True), Man((.20, .24, .42), (.16, .18, .30), (.62, .62, .66), tie=(.16, .70, .60))
chat, conf, sun = Cat(), Confetti(), Light()
main_ = empty(); tel_card = empty()
sac = box((0, 0, 0), (.01, .01, .01), WHITE, 0)
protos_foule = crowd_protos(); protos_maison = [house_proto(i) for i in range(6)]
GRASS, PAVE, CREAM, NAVY = neutre(mat((.42, .82, .34), .9)), mat((.80, .76, .70), .8), mat((1, .93, .78), .7), mat((.16, .20, .48), .7)
CARPET, VEL = mat((.86, .12, .20), .8), mat((.80, .10, .22), .6)


def foule(rows, face, z, dx=2.7, dy=3.2, x0=0, n=4, seed=1, skip=()):
    r = random.Random(seed); L = []
    for j in range(rows):
        for i in range(-n, n + 1):
            if (j, i) in skip: continue
            L.append((inst(protos_foule[r.randrange(5)], (x0 + i * dx + (j % 2) * dx / 2 + r.uniform(-.3, .3), j * dy, z), r.uniform(.92, 1.05), face + r.uniform(-.2, .2)), z, r.uniform(0, 6), r.uniform(8, 11)))
    return L


def saute(L, t, h=1.0):
    for o, z, ph, v in L: o.location[2] = z + h * abs(math.sin(t * v * .6 + ph)); o.rotation_euler[1] = .08 * math.sin(t * v * .6 + ph)


def rue(z, y0=14, rows=3, n=3, icons=False):
    r = random.Random(4)
    for j in range(rows):
        for i in range(-n, n + 1): inst(protos_maison[(i * 2 + j * 3) % 6], (i * 8.2 + (j % 2) * 4, y0 + j * 10, z), (1, 1, r.uniform(.85, 1.25)))
    bpy.ops.mesh.primitive_plane_add(size=300, location=(0, 100, z - .02)); fin(GRASS)
    box((0, y0 - 11, z), (120, 13, .06), PAVE, 0)
    for k in range(-4, 5): ball((k * 20, 90 + 9 * (k % 3), z - 3), (17, 9, 13 + 5 * ((k * 5) % 3)), mat((.30, .70, .34) if k % 2 else (.24, .60, .40), .9))


def nuages(L):
    for cx, cy, cz, s in L:
        for dx, dz, r in ((-1.3, 0, .8), (-.4, .4, 1.1), (.8, .25, .95), (1.7, -.05, .6)): ball((cx + dx * s, cy, cz + dz * s), r * s, CLOUD, None, 28)


# --- 1. palais + balcon + foule de dos (chat à l'origine, pattes à z = -2.3)
deco("palais")
box((0, 3.6, -2), (34, .8, 26), CREAM, 0); box((0, 3.1, .6), (4.6, .3, 6.6), mat((.45, .25, .16)), .1); box((0, 2.95, .4), (3.7, .2, 5.9), mat((.70, .90, 1), .1), .05)
for d in (-1, 1):
    cyl((d * 2.25, 2.55, .9), .75, 6.6, VEL, r2=.42); ball((d * 1.8, 2.5, -.6), (.62, .3, .28), GOLD)
    for k in range(3): cyl((d * (5.0 + 4.2 * k), 2.6, -1), .7, 24, WHITE); box((d * (7.1 + 4.2 * k), 3.1, 1), (1.8, .3, 4.2), mat((.70, .90, 1), .1), .05)
    cat_icon(1.35, None, (d * 3.4, 1.0, -8.0), COLS[1] if d < 0 else COLS[3])
box((0, 3.0, 5.4), (30, 1.4, .7), WHITE, .1); box((0, .6, -2.75), (13, 3.6, .8), WHITE, .12); box((0, -1.25, -1.35), (13, .35, .28), WHITE, .08)
for k in range(-9, 10): cyl((k * .68, -1.25, -1.95), .15, 1.1, WHITE, r2=.10, n=16)
text("LE CHAT PRÉSIDENT", 1.0, RED, None, (0, -1.0, -4.6), outline=WHITE)
FD = foule(6, PI, -8.6, dy=3.0); [setattr(o[0], "location", (o[0].location[0], o[0].location[1] - 22, -8.6)) for o in FD]
bpy.ops.mesh.primitive_plane_add(size=120, location=(0, -20, -13.6)); fin(PAVE)

# --- 2. foule de face, devant la ville (toi à l'origine)
deco("place"); rue(-5.1, 22); FF = foule(3, 0, -.15, dy=2.9, n=3, seed=6); [setattr(o[0], "location", (o[0].location[0], o[0].location[1] + 2.9, 0)) for o in FF]
FF = [(o, 0 if abs(o.location[0]) > .1 else 0, p, v) for o, _, p, v in FF]; nuages([(-9, 60, 18, 2.4), (9, 70, 22, 2.8)])
PANC = []
for x, y, c in ((-2.9, 1.9, COLS[1]), (3.0, 2.2, COLS[5]), (.6, 5.2, COLS[2])):
    e = empty(None, (x, y, 0)); box((0, 0, -.5), (.14, .14, 4.6), WOOD, .03, e); cat_icon(.72, e, (0, -.1, 2.3), c); PANC.append(e)

# --- 3. salon
deco("salon")
box((0, 5.5, 0), (30, .4, 26), mat((.40, .78, .74), .8), 0); box((0, 5.2, -4.6), (30, .3, .5), WHITE, .05)
for k in range(-5, 6): box((k * 2.4, 5.28, 0), (.35, .05, 26), mat((.48, .84, .79), .8), 0)
box((3.3, 5.1, 2.6), (3.0, .2, 3.4), WHITE, .08); box((3.3, 5.0, 2.6), (2.5, .2, 2.9), mat((.62, .86, 1), .1), .05); cat_icon(.55, None, (-3.0, 5.1, 2.4), COLS[4])
box((0, 3.0, -2.6), (7.6, 1.4, 3.4), mat((.95, .42, .36), .8), .5); box((0, 2.0, -3.8), (7.6, 2.4, 1.6), mat((.98, .50, .42), .8), .4)
box((0, -1.6, -2.95), (9, 3.0, .30), WOOD, .1); bpy.ops.mesh.primitive_plane_add(size=60, location=(0, 0, -5.1)); fin(mat((.86, .66, .44), .7))
mug = empty(); cyl((0, 0, 0), .34, .62, mat((.25, .60, .95), .25), mug); cyl((0, 0, .27), .28, .10, mat((.30, .16, .08), .3), mug)
bpy.ops.mesh.primitive_torus_add(major_radius=.20, minor_radius=.06, location=(.42, 0, 0), rotation=(PI / 2, 0, 0)); fin(mat((.25, .60, .95), .25), parent=mug)
phone = empty(); box((0, 0, 0), (1.25, .14, 2.3), BLACK, .06, phone); box((0, -.075, 0), (1.12, .02, 2.12), mat((.80, .93, 1), .3, .5), 0, phone)
ui = empty(phone, (0, -.10, 0)); text("ÉLECTIONS", .17, mat((.15, .25, .55)), ui, (0, 0, .82), depth=.01); photo = cat_icon(.26, ui, (0, 0, .25), COLS[5]); inconnu = empty(ui, (0, 0, .25)); box((0, 0, 0), (.62, .03, .76), mat((.74, .80, .88)), .02, inconnu); text('?', .5, WHITE, inconnu, (0, -.03, 0), depth=.01)
btn = empty(ui, (0, 0, -.62)); box((0, 0, 0), (.95, .06, .36), mat((.16, .74, .42), .4, .2), .03, btn); text("CANDIDAT", .14, WHITE, btn, (0, -.05, 0), depth=.01)
ok = text("INSCRIT !", .30, RED, phone, (0, -.30, .02), (PI / 2, -.22, 0), WHITE, .03)

# --- 4. presse
deco("presse")
box((0, 4, 0), (30, .3, 26), mat((.24, .42, .92), .8), 0)
for i in range(-4, 5):
    for j in range(-3, 5):
        x, z = i * 2.7 + (j % 2) * 1.35, j * 2.3; w_ = mat((.36, .54, .98), .8)
        cyl((x, 3.82, z), .42, .06, w_, None, (PI / 2, 0, 0)); [cyl((x + .5 * math.sin(a), 3.82, z + .56 * math.cos(a)), .16, .06, w_, None, (PI / 2, 0, 0), n=20) for a in (-.9, -.3, .3, .9)]
box((0, -.6, -2.7), (3.6, 2.6, .8), mat((.95, .80, .30), .5), .12); MICS = []
for k, c in enumerate((COLS[0], COLS[1], COLS[3], COLS[4], COLS[5])):
    a = (k - 2) * .55; e = empty(None, (0, 0, 0)); T = Vector((1.05 * math.sin(a) * 1.5, -1.9, -1.15 - .1 * abs(k - 2)))
    Tube(2, .10, mat((.15, .15, .18), .3), e).set([T, T + Vector((math.sin(a) * 1.6, -2.4, -2.2))]); ball(T, .30, GREY, e); q = box(T + Vector((math.sin(a) * .25, -.40, -.36)), (.5, .5, .42), mat(c), .06, e); MICS.append(e)
MIAOU = text("MIAOU !", .74, mat((1, .80, .10), .35, .25), None, FAR, outline=RED, depth=.12)

# --- 5. grand débat : long bureau (dessus à z = -2.3), chat assis dessus à gauche, rival debout derrière à droite
deco("debat")
box((0, 6, 0), (40, .3, 40), mat((.34, .22, .72), .8), 0)
for k in range(-6, 7): box((k * 2.3, 5.8, 0), (.5, .12, 40), mat((.46, .32, .88), .7, .1), 0)
box((0, 5.4, 4.7), (9.0, .3, 1.9), mat((1, .78, .16), .4, .15), .12); text("LE GRAND DÉBAT", .86, WHITE, None, (0, 5.1, 4.7), outline=mat((.80, .14, .30)))
for k in range(18): ball((-4.35 + .512 * k, 5.2, 5.75), .13, mat((1, 1, .8), .4, 1), None, 12); ball((-4.35 + .512 * k, 5.2, 3.65), .13, mat((1, 1, .8), .4, 1), None, 12)
box((0, -.1, -2.45), (9.4, 3.6, .30), WHITE, .1); box((0, .1, -5.2), (9.0, 3.0, 5.4), mat((.20, .72, .86), .5), .12)
bpy.ops.mesh.primitive_plane_add(size=80, location=(0, 0, -8)); fin(mat((.24, .15, .50), .4))
mic = empty(); cyl((0, 0, .06), .34, .12, BLACK, mic); Tube(2, .06, BLACK, mic).set([(0, 0, .1), (0, -.05, .95)]); ball((0, -.05, 1.15), (.25, .25, .32), GREY, mic); box((0, -.05, .85), (.34, .34, .16), RED, .04, mic)
gl_ = empty(); cyl((0, 0, .42), .30, .84, mat((.75, .92, 1), .08), gl_, r2=.36); cyl((0, 0, .80), .33, .06, mat((.30, .66, .98), .1), gl_)
drops = [(ball(FAR, .07 + .05 * (k % 3), mat((.35, .72, 1), .1), None, 14), k) for k in range(16)]

# --- 6. rue de campagne : affiches du chat partout
deco("rue"); rue(-5.1, 13, 3); nuages([(-9, 60, 17, 2.4), (8, 70, 21, 2.8), (-2, 80, 27, 2.6)])
for i, x in enumerate((-9.2, -2.5, 2.9, 9.4)):
    e = empty(None, (x, 7.4, 0)); box((0, .15, -2.6), (.25, .25, 5), WOOD, .04, e); cat_icon(1.05, e, (0, 0, 1.0), COLS[(i * 2 + 1) % 6])
non = empty(); box((0, .12, -1.4), (.15, .15, 3.6), WOOD, .03, non); box((0, 0, 1.0), (3.5, .12, 1.9), WHITE, .05, non)
text("NON", .82, RED, non, (0, -.09, 1.42), depth=.02); text("AU CHAT !", .52, BLACK, non, (0, -.09, .62), depth=.02)
PASS = [inst(protos_foule[k % 5], (0, 3.6 + .4 * (k % 2), 0), .95, -1.1) for k in range(3)]
PP = []
for k in range(3): e = empty(); box((0, .1, 0), (.12, .12, 2.4), WOOD, .03, e); cat_icon(.62, e, (0, 0, 1.7), COLS[(k * 2 + 1) % 6]); PP.append(e)

# --- 7. bureau de vote
deco("vote")
box((0, 6, 0), (40, .3, 30), mat((1, .86, .52), .8), 0); bpy.ops.mesh.primitive_plane_add(size=60, location=(0, 0, -5.1)); fin(mat((.72, .52, .36), .6))
for k in range(-3, 4): cyl((k * 1.15 - 5.2, 4.6, .2), .55, 9.5, mat((.30, .50, .95) if k % 2 else WHITE.node_tree.nodes[0].inputs[0].default_value[:3], .8) if k % 2 else WHITE, n=20)
text("BUREAU DE VOTE", .58, RED, None, (1.6, 5.7, 3.4), outline=WHITE); box((0, -1.5, -3.2), (6.5, 2.2, .28), WOOD, .08)
urne = empty(None, (.35, -1.6, -2.1)); box((0, 0, 0), (2.0, 1.5, 1.9), mat((.70, .88, 1), .1), .08, urne); box((0, 0, 1.0), (2.2, 1.7, .22), mat((.24, .60, .98)), .06, urne); box((0, 0, 1.12), (1.1, .16, .03), BLACK, 0, urne)
text("VOTE", .55, WHITE, urne, (0, -.80, .28), outline=mat((.24, .60, .98)), depth=.02); bul = empty(); cat_icon(.36, bul, (0, 0, 0), COLS[5])

# --- 8. résultats : deux barres
deco("scores")
box((0, 9, 10), (60, .3, 70), mat((.30, .72, .98), .8), 0); bpy.ops.mesh.primitive_plane_add(size=90, location=(0, 0, 0)); fin(mat((.98, .95, .88), .6))
for k in range(1, 9): box((0, 8.8, k * 3), (60, .06, .10), mat((.52, .84, 1), .7), 0)
bar = empty(None, (-1.7, 0, 0)); BB = box((0, 0, .5), (3.2, 3.2, 1), mat((1, .56, .14), .4), 0, bar); mini = box((2.6, 0, .25), (3.0, 3.2, .5), mat((.24, .50, .95), .4), .06)
p99 = text("99 %", 1.35, WHITE, None, FAR, outline=mat((.80, .32, .04)), depth=.10); p1 = text("1 %", 1.0, WHITE, None, FAR, outline=mat((.10, .26, .62)), depth=.08)

# --- 9. trône
deco("trone")
box((0, 6, 0), (40, .3, 30), mat((.62, .20, .38), .8), 0); bpy.ops.mesh.primitive_plane_add(size=60, location=(0, 0, -5.1)); fin(mat((.96, .88, .74), .4)); box((0, -4, -5.07), (4.4, 24, .06), CARPET, 0)
for d in (-1, 1):
    for k in range(2): cyl((d * (4.9 + 4 * k), 4.6, 0), .75, 26, WHITE)
    cyl((d * 2.6, 5.4, 2.5), .9, 9, mat((.98, .76, .20), .6), r2=.4)
tr = empty(None, (0, 1.6, 0)); box((0, 0, -4.7), (5.0, 3.6, .7), WHITE, .1, tr); box((0, 0, -3.4), (3.4, 2.6, 1.4), GOLD, .2, tr); box((0, -.1, -2.6), (2.7, 2.3, .4), VEL, .18, tr)
box((0, 1.1, -.4), (3.4, .6, 5.2), GOLD, .25, tr); box((0, .75, -.6), (2.5, .2, 3.8), VEL, .1, tr)
for d in (-1, 1): box((d * 1.65, -.1, -1.9), (.55, 2.5, .5), GOLD, .16, tr); ball((d * 1.65, -1.35, -1.8), .36, GOLD, tr); ball((d * 1.6, 1.1, 2.5), .38, GOLD, tr)
for k in range(5): cyl(((k - 2) * .62, 1.1, 2.6 + .35 * (2 - abs(k - 2))), .26, .9, GOLD, tr, r2=.02, n=20)
CART, CIN = mat((.80, .60, .36), .8), mat((.62, .44, .25), .8); carton = empty(None, (1.9, -2.6, -5.05))
for x, y, sx, sy in ((0, -1.1, 2.9, .10), (0, 1.1, 2.9, .10), (-1.45, 0, .10, 2.3), (1.45, 0, .10, 2.3)): box((x, y, .8), (sx, sy, 1.6), CART, .02, carton)
box((0, 0, .06), (2.8, 2.1, .1), CIN, 0, carton); box((0, -1.45, 1.45), (2.9, .08, .8), CART, .02, carton, (.9, 0, 0)); box((-1.8, 0, 1.45), (.08, 2.3, .8), CART, .02, carton, (0, -.9, 0)); box((1.8, 0, 1.45), (.08, 2.3, .8), CART, .02, carton, (0, .9, 0))
text("FRAGILE", .42, RED, carton, (0, -1.17, .62), depth=.01)

# --- 10. bureau présidentiel (dessus à z = -2.3), bouton rouge devant le chat
deco("bureau")
box((0, 6, 0), (40, .3, 30), mat((.98, .90, .72), .8), 0); bpy.ops.mesh.primitive_plane_add(size=60, location=(0, 0, -6.6)); fin(mat((.24, .46, .78), .8))
box((0, 5.7, 1.2), (5.6, .3, 7.4), WHITE, .1); box((0, 5.55, 1.2), (4.9, .2, 6.7), mat((.55, .82, 1), .1, .25), .05); box((0, 5.4, 1.2), (.22, .2, 6.7), WHITE, .03); box((0, 5.4, 1.6), (4.9, .2, .22), WHITE, .03)
for d in (-1, 1):
    cyl((d * 3.3, 5.0, 1.2), .85, 9, VEL, r2=.55); cyl((d * 4.6, 3.6, -1), .08, 11, GOLD, n=16)
    for k, c in enumerate((mat((.10, .25, .80)), WHITE, RED)): box((d * 4.6 + (k - 1) * .42, 3.5, 2.6 - .1 * k), (.42, .12, 3.2), c, .02, None, (0, .06, 0))
box((0, .9, -.6), (3.4, .7, 5.2), mat((.50, .20, .14), .5), .4)
box((0, -1.6, -2.5), (9.2, 3.6, .4), mat((.58, .30, .16), .35), .12); box((0, -1.4, -4.8), (8.6, 3.0, 4.4), mat((.50, .25, .13), .4), .1); [box((x, -2.95, -4.6), (2.4, .1, 3.2), mat((.62, .34, .18), .4), .04) for x in (-2.8, 0, 2.8)]
bt = empty(None, (0, -2.35, -2.3)); cyl((0, 0, .12), .78, .24, mat((1, .80, .10), .4), bt); cyl((0, 0, .26), .62, .08, BLACK, bt); dome = ball((0, 0, .30), (.52, .52, .36), mat((.96, .06, .08), .15, .25), bt)
note = empty(None, (0, -3.0, -1.55)); box((0, 0, 0), (3.3, .10, 1.30), mat((1, .85, .14), .5), .05, note); text("NE PAS\nTOUCHER", .50, BLACK, note, (0, -.07, 0), depth=.01)
ALARM = [ball((d * 3.2, 5.0, 5.6), .5, mat((1, .1, .1), .3, 1), None) for d in (-1, 1)]
for s, x in ((-1, -3.6), (1, 3.7)): box((x, -1.7, -2.15), (1.3, .9, .12), mat((.24, .60, .98)), .03); box((x + .1, -1.65, -2.03), (1.2, .85, .12), mat((.98, .36, .34)), .03)


# ------------------------------------------------------------ les plans
def cligne(t, a=1.1, d=.08): return 1 - .9 * max(0, 1 - abs(t - a) / d) if abs(t - a) < d else 1


def balcon(t, u, d):
    w = math.sin(t * 13); chat.at((0, 0, 0)); chat.pose(eye=1, pupil=.9, mouth=.10 + .05 * abs(math.sin(t * 11)), wide=.20, paw=(1.15 + .12 * w, -.55, .10 + .1 * abs(w)), tail=math.sin(t * 6), head=(0, .08 * w, .10 * math.sin(t * 5)), brow=-.3)
    conf.set(t, (0, -1.5, 0), 4, 2.6, 5); look((lerp(1.5, .5, ease(u)), lerp(-9.4, -8.0, ease(u)), lerp(-.9, -.3, u)), (0, 0, -1.05)); return "palais"


def place(t, u, d):
    w = math.sin(t * 13); chat.at((0, 0, 0)); chat.pose(mouth=.12, wide=.2, paw=(1.15 + .12 * w, -.55, .15), tail=w); saute(FD, t, 1.3)
    conf.set(t, (0, -9, 0), 8, 8, 9); look((lerp(2.6, 1.2, u), lerp(-30, -26, ease(u)), lerp(-3.6, -2.4, u)), (0, 0, -3.0), 54); return "palais"


def choc(t, u, d):
    toi.at((0, -.4, 0)); a = ease(t / .18); toi.pose(HEAD, math.sin(t * 40) * .4, (1.3 + .5 * a, 1 + 1.5 * a), 1.2, .14, 1.0, head=(-.05, .05 * math.sin(t * 25), 0)); saute(FF, t, 1.0)
    for k, e in enumerate(PANC): e.location[2] = .5 * abs(math.sin(t * 6 + k)); e.rotation_euler[1] = .12 * math.sin(t * 8 + k)
    conf.set(t, (0, 1, 1), 4, 3, 5); look((.5, lerp(-11.5, -7.6, ease(u)), .35), (0, 0, lerp(-1.1, -.75, u)), 46, .05 * math.sin(t * 9)); return "place"


def salon(t, u, d):
    toi.at((-1.0, 1.0, 0)); s = clamp((t - .35) / .45)
    toi.pose((DOWN, lambda q, w: [(.12, .03, -1.32), (.95, -.45, -1.7), (.62, -1.0, -.75)]), 0, (.8, .5), cligne(t, .25) if t < .62 else 1.15, .0 if t < .62 else .12, head=(0, 0, lerp(-.1, .55, ease((t - .58) / .2)))); mug.location = (-.50, -.25, -.60)
    k = ease(s); chat.at((lerp(5.6, 2.2, k), -1.5, -.86 + 2.2 * math.sin(PI * s) * (s < 1) + (.0 if s else -2.2)), -PI / 2 - .25, .82); chat.pose(walk=t * 14 if s >= 1 else 1.2, pupil=.6, tail=math.sin(t * 9), head=(0, 0, .7))
    phone.location = (-.2, -2.45, -2.72); phone.rotation_euler = (-PI / 2 + .02, 0, .25); ui.location = (0, -.10, 0); ok.scale = (.001,) * 3
    look((lerp(1.6, 1.0, u), lerp(-12.0, -10.6, u), lerp(1.6, 1.0, u)), (.5, 0, -1.55)); return "salon"


def tel(t, u, d):
    phone.location = (.1, -2.3, -2.72); phone.rotation_euler = (-PI / 2 + .02, 0, .10); ok.scale = (.001,) * 3; phone.scale = (1.25,) * 3
    mug.location = FAR; x = lerp(3.6, -.35, u); chat.at((x, -1.2 - 1.2 * u, -.95), -PI / 2 - .35, .80); chat.pose(walk=t * 11, pupil=.35, eye=.75, tail=math.sin(t * 7), head=(.15, 0, .9), brow=.2)
    toi.at((-3.0, 2.4, 0), .5); toi.pose(HEAD, math.sin(t * 30) * .4, (1.3, 1.6), 1.2, .13, 1.); btn.scale = (1 + .1 * math.sin(t * 16),) * 3
    look((lerp(.9, .3, u), lerp(-8.8, -7.9, u), lerp(2.2, 1.7, u)), (lerp(.6, .1, u), -1.6, -2.75), 46, .04 * math.sin(t * 6)); return "salon"


def ecran(t, u, d):
    mug.location = FAR; phone.scale = (2.3,) * 3; phone.location = (0, -2.0, .3); phone.rotation_euler = (0, .03 * math.sin(t * 6), .10 * math.sin(t * 3)); pr = t - .32
    photo.scale = (.26 * max(.004, back(pr / .2)),) * 3 if pr > 0 else (.001,) * 3; inconnu.scale = (.001 if pr > 0 else 1,) * 3; btn.scale = (1 - .15 * math.exp(-max(0, pr) * 12) * (pr > 0),) * 3; k = max(.001, back((pr - .10) / .22)) if pr > .10 else .001; ok.scale = (k,) * 3; ok.rotation_euler = (PI / 2, -.22 + .05 * math.sin(t * 20), 0)
    z = lerp(-4.6, -1.35, ease(t / .30)) if pr < .12 else lerp(-1.35, -4.8, ease((pr - .12) / .4)); chat.at((.35, -4.0, z - .9), PI, 1.1); chat.pose(paw2=(-.35, -.75, .75), tail=0, pupil=.4)
    if pr > .25: conf.set(t, (0, -2.5, 0), 3.2, 1.5, 4.5)
    look((.0, lerp(-12.4, -11.6, u), .4), (0, -2, -.25), 46, .02 * math.sin(t * 14) * math.exp(-max(0, pr) * 6)); return "salon"


def presse(t, u, d):
    chat.at((0, 0, 0)); chat.pose(pupil=.5, eye=lerp(1, .7, u), mouth=.02, wide=.10, tail=math.sin(t * 5), head=(0, .06, .12 * math.sin(t * 3)), brow=.3)
    for k, e in enumerate(MICS): e.location = (0, lerp(-1.6, 0, back((t - .05 * k) / .3)), .04 * math.sin(t * 9 + k))
    sun.set(sun=3.0 + 5 * (int(t * 12) % 5 == 0)); look((lerp(-1.0, -.3, u), lerp(-9.6, -8.0, ease(u)), .1), (0, 0, -.9)); return "presse"


def miaou(t, u, d):
    o = clamp(t / .10) * (1 - .5 * ease((t - .45) / .3)); chat.at((0, 0, 0)); chat.pose(pupil=1, eye=1 - .5 * o, mouth=.30 * o, wide=.30, head=(-.22 * o, .05 * math.sin(t * 40) * o, 0), squash=1 + .05 * o)
    for e in MICS: e.location = (0, -.25 * o, .05 * math.sin(t * 60))
    MIAOU.location = (0, -1.6, 1.62); k = max(.001, 1.0 * back(t / .16)); MIAOU.scale = (k,) * 3; MIAOU.rotation_euler = (PI / 2, -.08 + .04 * math.sin(t * 30), 0)
    look((0, -8.6, .4), (0, 0, -.35), 46, .03 * math.sin(t * 50) * o); return "presse"


MIC0, GL0 = Vector((-1.75, -1.0, -2.3)), Vector((-.15, -1.0, -2.3))


def plateau(mi=True, ve=True):
    mic.location = MIC0 if mi else FAR; gl_.location = GL0 if ve else FAR; mic.rotation_euler = gl_.rotation_euler = (0, 0, 0)
    for o, _ in drops: o.location = FAR


def debat(t, u, d):
    plateau(); chat.at((-1.3, .5, 0)); chat.pose(pupil=.4, eye=.8, tail=math.sin(t * 5), head=(0, 0, .35 * ease((t - .4) / .2)), brow=.3)
    rival.at((1.75, 1.6, .55)); rival.pose((DOWN, lambda s, w: [(.12, .03, -1.32), (.95, -.5, -1.2), (1.1, -.8, -.2 + .2 * w)]), math.sin(t * 22), (1.1, .6 + .7 * abs(math.sin(t * 17))), brow=.02, tilt=-.7, head=(0, 0, -.2))
    look((lerp(-1.2, .3, ease(u)), lerp(-16.5, -14.0, ease(u)), .8), (.1, 0, -.35)); return "debat"


def pousse(o, p0, t, t0, spin=1.):
    """La patte pousse l'objet vers nous, il bascule du bureau et tombe."""
    s = ease((t - t0) / .32) * 1.15; f = max(0, t - t0 - .30); o.location = p0 + Vector((0, -s - 1.4 * f, -11 * f * f)); o.rotation_euler = (spin * min(2.6, 5 * f), 0, .3 * s); return s, f


def micro(t, u, d):
    plateau(); s, f = pousse(mic, MIC0, t, .42); r = ease((t - .12) / .25) * (1 - ease((t - .95) / .25)); chat.at((-1.3, .5, 0), .12)
    chat.pose(pupil=.25, eye=.72, tail=math.sin(t * 5), paw2=(lerp(-.3, -.42, r), lerp(-.32, -1.25 - s, r), lerp(-2.12, -1.55, r)) if r > 0 else None, head=(.12 * r, 0, -.15 + .3 * ease((t - .9) / .2)), brow=.35)
    rival.at((1.75, 1.6, .55)); rival.pose(mouth=(1.1, 1.2 if t > .7 else .5), eye=1.15 if t > .7 else 1, brow=.12 * (t > .7), tilt=1. if t > .7 else -.7, head=(0, 0, -.5))
    look((lerp(-.2, .1, u), -10.4, lerp(1.9, 1.5, u)), (-.55, 0, -1.55)); return "debat"


def verre(t, u, d):
    plateau(False); s, f = pousse(gl_, GL0, t, .30, 1.2); r = ease((t - .04) / .20) * (1 - ease((t - .85) / .25)); chat.at((-1.3, .5, 0), .12)
    chat.pose(pupil=.2, eye=.65, tail=math.sin(t * 5), paw=(lerp(.3, .98, r), lerp(-.32, -1.2 - s, r), lerp(-2.12, -1.6, r)) if r > 0 else None, head=(.05, 0, .30 * r), brow=.4)
    rival.at((1.75, 1.6, .55)); rival.pose(HEAD, math.sin(t * 40) * .4, (1.3, 1.5), 1.2, .14, 1., head=(.1, 0, -.4))
    if f > .06:
        for o, k in drops: q = f - .06; a = k * 2.4; o.location = gl_.location + Vector((math.cos(a) * 2.2 * q, math.sin(a) * 1.6 * q - .3, .7 + (2 + k % 4) * q - 2 * q * q))
    look((lerp(1.3, .9, u), -10.2, lerp(1.7, 1.3, u)), (-.15, 0, -1.5)); return "debat"


def adversaire(t, u, d):
    plateau(False, False); r = ease((t - .12) / .24) * (1 - ease((t - .75) / .3)); chat.at((-1.3, .5, 0), .55 * ease(t / .2)); q = max(0, t - .36); a = min(1.75, 1.2 * q + 5.5 * q * q)
    chat.pose(pupil=.2, eye=.62, tail=math.sin(t * 5), paw=(lerp(.3, .75, r), lerp(-.32, -1.65, r), lerp(-2.12, -.65, r)) if r > 0 else None, head=(0, 0, -.5 * ease((t - .85) / .2)), brow=.4)
    rival.pose(DOWN, 0, (1.3, 1.6), 1.25, .15, 1., head=(0, 0, -.35)); rival.at((1.55 + 1.2 * a, 1.6, .55 - 1.9 * (a / 1.75) ** 2 - 9 * max(0, q - .5) ** 2), 0, 1, 0, a)
    look((lerp(.6, .3, u), -13.6, .9), (.35, 0, -.75), 46, .05 * math.exp(-max(0, t - .92) * 9) * math.sin(t * 60) * (t > .92)); return "debat"


def delire(t, u, d):
    saute(FF, t, 1.7)
    for k, e in enumerate(PANC): e.location[2] = .3 + .9 * abs(math.sin(t * 6 + k)); e.rotation_euler[1] = .18 * math.sin(t * 8 + k)
    conf.set(t, (0, 1, 1), 5, 4, 6, 4); b = abs(math.sin(t * 6)); chat.at((.1, 2.4, 3.0 + .8 * b), .12 * math.sin(t * 5), 1.05, 0, .10 * math.sin(t * 6))
    chat.pose(pupil=.5, eye=.8, mouth=.06, wide=.22, tail=math.sin(t * 6), paw=(1.15, -.5, .2 + .12 * math.sin(t * 14)), brow=.1)
    look((lerp(-2.0, 1.4, u), lerp(-13.5, -11.5, u), 1.6), (0, 0, 1.0), 46, .06 * math.sin(t * 7)); return "place"


def campagne(t, u, d):
    x = lerp(-1.1, .5, u); b = abs(math.sin(t * 10)) * .22; toi.at((x, -.6, b), .15)
    toi.pose((DOWN, lambda s, w: [(.12, .03, -1.32), (.90, -.30, -1.1), (.98, -.55, -.25)]), math.sin(t * 10), (1.4, .8 + .7 * abs(math.sin(t * 12))), 1, .02, -1.0, step=math.sin(t * 10)); non.location = (x + 1.15, -1.45, 1.6 + b); non.rotation_euler = (0, .12 * math.sin(t * 9), .1); non.scale = (.95,) * 3
    for k, o in enumerate(PASS): px = 7.5 - 4.4 * t - k * -3.4; o.location = (px, 3.4 + .5 * (k % 2), .3 * abs(math.sin(t * 9 + k))); PP[k].location = (px - .9, 3.0 + .5 * (k % 2), .9 + .3 * abs(math.sin(t * 9 + k)))
    look((x * .6 + .8, lerp(-14.0, -12.6, u), .6), (x * .6 + .35, 0, -.35)); return "rue"


def mere(t, u, d):
    maman.at((-1.0, .9, .30), .10); q = ease((t - .15) / .45); drop = ease((t - .70) / .30)
    maman.pose((DOWN, lambda s, w: [(.12, .03, -1.32), (1.0, -.7, -1.35), (1.25, -1.75, lerp(-.95, -.55, q) - .35 * drop)]), 0, (1.5, .55), 1 if t < 1.15 else .16, .05, head=(.08, .12 * math.sin(t * 5), 0))
    bul.location = (.38, -1.6, lerp(-.35, -.10, q) - 1.9 * drop); bul.scale = (1 if drop < .98 else .001,) * 3; bul.rotation_euler = (0, .06 * math.sin(t * 9), 0)
    toi.at((2.2, 3.0, .15), .25); a = ease((t - .55) / .15); toi.pose(HEAD, math.sin(t * 40) * .4, (1.2 + .4 * a, .8 + 1.8 * a), 1.2, .14, 1.); look((lerp(.9, .4, u), lerp(-11.8, -10.3, u), .75), (.35, 0, -1.35)); return "vote"


def barre(h): bar.scale = (1, 1, max(.02, h))


def score99(t, u, d):
    g = ease((t - .45) / 1.15); h = 1 + 16.5 * g; barre(h); b = .5 * math.sin(max(0, t - 1.6) * 16) * math.exp(-max(0, t - 1.6) * 5)
    chat.at((-1.7, -.2, h + 2.3 + b)); chat.pose(pupil=.8 if t > 1.5 else .5, eye=1, mouth=.12 * (t > 1.5), wide=.2, paw=(1.15, -.5, .2 + .1 * math.sin(t * 14)) if t > 1.55 else None, tail=math.sin(t * 6))
    p99.location = (-1.7, -2.0, h - 1.4); k = max(.001, back((t - .95) / .25)) if t > .95 else .001; p99.scale = (k,) * 3; toi.at((2.6, 0, 5.62), -.2); toi.pose(mouth=(1.1, 1.3), eye=1.1, brow=.1, tilt=1., head=(-.35 * g, 0, -.3)); p1.location = FAR
    if t > 1.5: conf.set(t, (-1, -1.5, h + 1), 5, 2.5, 7)
    z = 3 + .5 * ((h - 3.2) + math.sqrt((h - 3.2) ** 2 + .8)) - .16; look((lerp(1.6, .2, g), lerp(-16.0, -13.8, u), z + 1.0), (lerp(.55, -.45, g), 0, z)); return "scores"


def score1(t, u, d):
    barre(17.5); chat.at(FAR); toi.at((2.6, 0, 5.55), -.15); a = ease((t - .95) / .2)
    toi.pose(lambda s, w: [(s * .12, .03, -1.32), (s * .85, -.25, lerp(-1.95, -1.75, a)), (s * lerp(.86, 1.45, a), -.45, lerp(-2.7, -1.25, a))], 0, (1.2, lerp(.35, .5, a)), cligne(t, .75), .06, 1., head=(.05, .14 * a, 0))
    p1.location = (2.6, -2.1, 1.25); k = max(.001, back((t - .05) / .25)); p1.scale = (k * 1.1,) * 3; p99.location = FAR
    look((2.3, lerp(-16.5, -13.5, ease(t / .9)), lerp(4.4, 4.0, u)), (2.35, 0, 2.15)); return "scores"


def trone(t, u, d):
    k = ease(t / 1.6); carton.location = (1.9, -2.6, -5.05) if t > .9 else (1.9, -2.6, -5.05); chat.at((lerp(-2.7, .1, k), lerp(-4.2, -3.4, k), -3.2), lerp(1.9, 1.35, k) - 0, .95)
    chat.pose(walk=t * 11 * (1 - .3 * k), pupil=.6, tail=math.sin(t * 6), head=(0, 0, -.9 + 0 * k)); look((lerp(-1.2, .6, u), lerp(-16.5, -15.0, u), .2), (.35, 0, -3.05)); return "trone"


def en_carton(t, u, d):
    k = back(t / .30); chat.at((1.9, -2.6, lerp(-5.6, -3.0, k)), 0, .95); chat.pose(pupil=1, eye=1 if t < .65 else .14, mouth=.05, wide=.2, tail=math.sin(t * 8), head=(0, .12 * math.sin(t * 7), 0), brow=-.3)
    carton.rotation_euler = (0, .05 * math.sin(t * 30) * math.exp(-t * 4), 0); look((lerp(1.1, 1.5, u), lerp(-12.0, -11.0, u), -1.4), (1.25, 0, -4.1)); return "trone"


def bureau(t, u, d):
    chat.at((0, -.1, 0), 0); chat.pose(pupil=.5, eye=.85, tail=0, head=(0, 0, .25 * math.sin(t * 3)), brow=.2); note.location = FAR; toi.at((3.0, 1.6, .5), -.25); toi.pose(FRONT, 0, (.9, .4), cligne(t, .6), .03)
    look((lerp(-2.2, -.6, ease(u)), lerp(-16.5, -13.0, ease(u)), 1.2), (.35, 0, -1.0)); return "bureau"


def bouton(t, u, d):
    k = ease(t / .9); chat.at((0, -.1, 0)); chat.pose(pupil=lerp(.4, 1, k), eye=1, head=(.38, 0, 0)); note.location = FAR; dome.scale = (.52 + .02 * math.sin(t * 9), .52 + .02 * math.sin(t * 9), .36); toi.at((3.4, 1.6, .5), -.25); toi.pose(FRONT, eye=1.1, tilt=1., brow=.08)
    look((lerp(1.4, .5, k), lerp(-11.0, -7.7, k), lerp(1.8, .9, k)), (0, lerp(-1, -2.1, k), lerp(-1.2, -1.75, k))); return "bouton_"


def pancarte(t, u, d):
    k = back(t / .28); note.location = (0, -3.35, lerp(-3.6, -2.0, k)); note.rotation_euler = (0, .10 * math.sin(t * 24) * math.exp(-t * 4), 0); chat.at((0, -.1, 0))
    bt.location = (0, -2.35, -2.3); r = ease((t - 1.0) / .3); chat.pose(pupil=lerp(1, .15, r), eye=lerp(1, .6, r), head=(.30 * (1 - r), 0, 0), brow=.5 * r)
    toi.at((2.75, 1.4, .5), -.3); toi.pose(lambda s, w: [(s * .12, .03, -1.32), (s * .95, -.5, -1.0), (s * 1.0, -1.0, -.1 + .25 * w)], math.sin(t * 22), (1.3, 1.4), 1.15, .1, 1.); look((lerp(.6, 0, u), lerp(-12.4, -11.2, u), .5), (.15, 0, -2.15)); return "bouton_"


def regard(t, u, d):
    k = ease(u * 1.1); note.location = FAR; chat.at((0, -.1, 0)); chat.pose(pupil=lerp(.75, .10, ease((t - .25) / .6)), eye=lerp(1, .55, ease((t - .7) / .5)), brow=.7 * k, tail=0, mouth=.02, wide=lerp(.1, .24, ease((t - 1.1) / .4)))
    toi.at((3.4, 2.6, .5), -.3); toi.pose(HEAD, 0, (1.2, 1.4), 1.2, .14, 1.); sun.set(sun=lerp(3, 1.9, k), amb=lerp(.62, .42, k)); look((0, lerp(-8.2, -4.9, k), lerp(-.2, .05, k)), (0, 0, lerp(-.55, -.18, k))); return "bouton_"


def patte(t, u, d):
    k = ease((t - .15) / .75); note.location = (-2.75, -2.7, -1.75); note.rotation_euler = (0, -.05, .15); chat.at((0, -.1, 0)); sun.set(sun=2.1, amb=.46)
    chat.pose(pupil=.12, eye=.6, brow=.7, wide=.24, mouth=.02, paw=(lerp(.3, .28, k), lerp(-.32, -2.15, k), lerp(-2.12, -.35, k)), head=(0, 0, .05))
    s = t * .55; toi.at((lerp(4.2, 2.6, u), 1.2, .35 + .25 * abs(math.sin(t * 8))), -.55, 1, 0, -.18); toi.pose(lambda s_, w: [(s_ * .12, .03, -1.32), (s_ * .80, -.8, -1.0), (s_ * .75, -1.9, -.55 + .1 * w)], math.sin(t * 20), (1.6, 2.2), 1.25, .15, 1., step=math.sin(t * 9))
    look((lerp(-4.6, -4.0, u), lerp(-10.6, -9.2, u), lerp(1.0, .7, u)), (.75, -.6, -1.35)); return "bouton_"


def clic(t, u, d):
    TC = .62; k = ease(t / TC) ** 2; on = t > TC; dome.scale = (.52, .52, .36 * (1 - .45 * (k > .85))); note.location = FAR
    if t < TC + .42:   # gros plan : la patte descend… clic
        chat.at((0, -.1, 0)); chat.pose(pupil=.12, eye=.6, brow=.7, wide=.24, paw=(.10, -2.15, lerp(-.40, -1.62 - .10 * on, k)), head=(.12, 0, -.15)); toi.at((2.6, 1.2, .4), -.45); toi.pose(HEAD, 0, (1.6, 2.2), 1.25, .15, 1.)
        look((lerp(-3.6, -3.1, k), lerp(-8.4, -7.6, k), .55), (.25, -1.5, -1.5), 46, .05 * math.sin(t * 60) * on)
    else:              # alarme rouge, ta tête
        q = t - TC - .42; chat.at((-1.75, .2, .15), .25); chat.pose(pupil=1, eye=1, mouth=.05, wide=.2, tail=math.sin(t * 6)); toi.at((.75, -1.0, .1), -.1); toi.pose(HEAD, math.sin(t * 45) * .5, (1.6, 2.3 + .2 * math.sin(t * 30)), 1.25, .15, 1.)
        look((lerp(.3, .15, clamp(q)), lerp(-10.4, -8.8, clamp(q / 1.1)), .5), (-.1, 0, -.95), 46, .02 * math.sin(t * 40))
    a = .5 + .5 * math.sin((t - TC) * 13)
    if on: sun.set(sun=1.3 + 2.2 * a, col=(1, .20, .15), amb=.46 + .10 * a, acol=(1, .35, .32), sky=(.6, .1, .1))
    else: sun.set(sun=2.0, amb=.44)
    for o in ALARM: o.scale = (.5 + .15 * a * on,) * 3
    return "bouton_"


F = dict(balcon=balcon, place=place, choc=choc, salon=salon, tel=tel, ecran=ecran, presse=presse, miaou=miaou, debat=debat, micro=micro, verre=verre, adversaire=adversaire, delire=delire, campagne=campagne,
         mere=mere, score99=score99, score1=score1, trone=trone, carton=en_carton, bureau=bureau, bouton=bouton, pancarte=pancarte, regard=regard, patte=patte, clic=clic)


def frame(i):
    t = i / FPS; n, a, b = next(p for p in reversed(PLANS) if t >= p[1] - 1e-6)
    for o in (toi, maman, rival, chat): o.root.location = FAR
    conf.e.location = (0, 0, 0)
    for o, *_ in conf.o: o.location = FAR
    MIAOU.location = FAR; phone.scale = inconnu.scale = (1,) * 3; photo.scale = (.001,) * 3; sun.set(); s = F[n](t - a, (t - a) / (b - a), b - a).rstrip("_"); s = "bureau" if s == "bouton" else s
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
