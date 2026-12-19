"""« Imagine… #5 : Remonter le temps » — dessin animé bâton procédural (Une Minute Ailleurs).
Moteur de montage / bruitages / mixage repris d'Imagine #2 (futur.py).

Leçons appliquées (débrief du 19 déc. 2026) :
 - « Lire les pensées » perdait 11 points entre 4 et 6 s, pendant l'écran des cartes (48 % → 37 %),
   alors que sa deuxième moitié tenait bien (37 % → 20 % jusqu'à la fin) : plus d'écran de cartes au début ;
   le pouvoir se voit dès l'image 0 (la tasse tombe… et remonte), puis deux mini-histoires à rembobinage ;
 - 10–12 s : le retournement commence (le double sous le lampadaire), pas d'inventaire ;
 - deuxième moitié = menace qui grandit (les doubles se multiplient, la serrure tourne toute seule) ;
 - histoire autonome : aucune connaissance des épisodes précédents nécessaire ;
 - dernière phrase identique aux épisodes précédents (f12 réutilisé) ; la fin boucle sur l'image 0
   (le double, assis à ta place, fait tomber la tasse).

Voix : SCRIPT ci-dessous (audio/r01–r09.mp3, Pierre, 266 crédits) + r10 = imagine02_futur/audio/f12.mp3.
Rendu : python3 remonter.py sortie.mp4   ·   aperçu : python3 remonter.py dossier t1,t2,..."""
import math, os, shutil, subprocess, sys
import numpy as np
import cairo

HERE = os.path.dirname(os.path.abspath(__file__))
STUDIO = os.path.dirname(os.path.dirname(HERE))
sys.path.insert(0, os.path.join(STUDIO, "episodes", "imagine02_futur"))
import futur as FU
from futur import *  # noqa: F401,F403  (lib, T, SF, R, overlay, subcut, ...)

HERE = os.path.dirname(os.path.abspath(__file__))  # (écrasé par « from futur import * »)
STUDIO = os.path.dirname(os.path.dirname(HERE))
ADIR = os.path.join(HERE, "audio")
os.makedirs(ADIR, exist_ok=True)

PIERRE = "tNzBzSLJ9eF9PpvcnIms"
SCRIPT = {  # clip : (voix, texte envoyé à ElevenLabs eleven_v4)
    "r01": (PIERRE, "Imagine que tu puisses remonter le temps."),
    "r02": (PIERRE, "Une phrase de travers ? Tu recommences."),
    "r03": (PIERRE, "Un tir raté ? Tu retentes. Autant de fois que tu veux."),
    "r04": (PIERRE, "Puis un soir, sous un lampadaire… quelqu'un porte exactement tes vêtements."),
    "r05": (PIERRE, "[frightened] Il se retourne. C'est toi."),
    "r06": (PIERRE, "Et derrière lui… un autre toi. Puis un autre."),
    "r07": (PIERRE, "[tense] Tu remontes le temps pour leur échapper… et un nouveau toi apparaît."),
    "r08": (PIERRE, "Tu rentres chez toi. Tu fermes à clé… Mais ils ont tous la clé."),
    "r09": (PIERRE, "Chaque fois que tu remontes le temps, celui que tu étais reste derrière. Et il veut sa place."),
    "r10": (None, "Alors… tu le choisirais quand même ?"),  # = f12 (même intonation que les épisodes précédents)
}
if not os.path.exists(os.path.join(ADIR, "r10.mp3")):
    shutil.copy(os.path.join(STUDIO, "episodes", "imagine02_futur", "audio", "f12.mp3"), os.path.join(ADIR, "r10.mp3"))

# repères calés sur les mots (s depuis le début du clip) : horodatage des mots renvoyé par ElevenLabs
WORDS = {
    "r04_porte": 3.55,      # « quelqu'un porte… »
    "r05_retourne": 0.6,   # « Il se retourne »
    "r05_toi": 1.52,        # « C'est toi »
    "r06_autre1": 1.44,     # « un autre toi »
    "r06_autre2": 2.56,     # « Puis un autre »
    "r07_apparait": 3.12,    # « … un nouveau toi apparaît »
    "r08_mais": 2.8,       # « Mais ils ont tous la clé »
    "r09_place": 4.32,       # « Et il veut sa place »
}

# début du premier mot de chaque morceau de sous-titre (horodatage ElevenLabs)
CUTS = {"r01": [1.12], "r02": [1.36], "r03": [1.2, 2.08], "r04": [1.16, 2.68, 3.6], "r05": [1.52],
        "r06": [1.44, 2.56], "r07": [0.96, 2.28, 3.12], "r08": [1.2, 2.8, 3.56], "r09": [1.76, 2.72, 3.84]}

REW = (0.42, 0.78, 1.0)       # couleur du rembobinage (et des doubles)
hashf = T.hashf
FU.ADIR = ADIR
FU.SPEED = 1.04

# ------------------------------------------------------------ personnages
DATE = Look((0.62, 0.22, 0.38), legs=(0.16, 0.16, 0.20), hat="hair", hat_col=(0.35, 0.18, 0.08))
DATE_HAIR = (0.35, 0.18, 0.08)


def hair_hold(col):
    return lambda c, J, s, l: T.hair_back(c, J, s, col) if l == "back" else None


def sit_pose(**kw):
    p = pose(leg_l=(1.45, 1.45), leg_r=(1.35, 1.40), arm_l=(0.9, 0.9), arm_r=(0.8, 1.0))
    p.update(kw)
    return p


def pop_a(t, t0, d=0.18):
    return clamp((t - t0) / d)


def eyes(ctx, J, a, s, f=1, col=REW):
    if a > 0.01:
        x, y = J["head"]
        glow(ctx, x + 10 * s * f, y - 2 * s, 34 * s, col, 0.9 * a)


def runner(ctx, x, hip, t, f, s, F, L=HERO):
    P = walk(t * 13, 1.25)
    P["lean"] = P.get("lean", 0) + 0.18
    return draw_char(ctx, x, hip, P, L, F, f=f, s=s)


# ------------------------------------------------------------ le rembobinage
def rtime(t, r0, r1):
    """Temps de l'histoire : avance jusqu'à r0, recule à toute vitesse jusqu'à 0 entre r0 et r1,
    puis deuxième prise. Renvoie (temps, prise)."""
    if t < r0:
        return t, 1
    if t < r1:
        return r0 * (1 - ease((t - r0) / (r1 - r0))), 1
    return t - r1, 2


def rw_k(t, r0, r1):
    return clamp((t - r0) / 0.08) * clamp((r1 + 0.12 - t) / 0.15)


def rw_arrows(ctx, x, y, size, a, col=(1, 1, 1)):
    for j in range(2):
        x0 = x + j * size * 0.95
        ctx.move_to(x0 + size, y - size * 0.62); ctx.line_to(x0, y); ctx.line_to(x0 + size, y + size * 0.62)
        ctx.close_path(); ctx.set_source_rgba(*col, a); ctx.fill()


def rw_fx(ctx, k, t, label="−10 S"):
    """Effet « cassette rembobinée » plein écran : teinte froide, bandes, image qui tremble, ◀◀ en haut à gauche."""
    if k <= 0.003:
        return
    ctx.save(); ctx.identity_matrix()
    ctx.set_source_rgba(*REW, 0.17 * k); ctx.paint()
    fr = int(t * 30)
    for i in range(7):
        y = hashf(fr * 7 + i) * H
        h = 4 + 30 * hashf(fr * 13 + i * 3)
        ctx.rectangle(0, y, W, h); ctx.set_source_rgba(1, 1, 1, (0.05 + 0.12 * hashf(fr + i * 5)) * k); ctx.fill()
    ctx.set_source_rgba(0, 0, 0, 0.10 * k)
    for y in range(0, H, 6):
        ctx.rectangle(0, y, W, 2)
    ctx.fill()
    a = k * (0.75 + 0.25 * math.sin(t * 40))
    rw_arrows(ctx, 80, 470, 46, a)
    text(ctx, label, 300, 470, 54, (1, 1, 1), alpha=a)
    ctx.restore()


def rw_count(ctx, n, a):
    if a <= 0.01:
        return
    ctx.save(); ctx.identity_matrix()
    rrect(ctx, 50, 420, 360, 100, 24); ctx.set_source_rgba(0, 0, 0, 0.55 * a); ctx.fill()
    rw_arrows(ctx, 80, 470, 40, 0.9 * a, REW)
    text(ctx, "×" + str(n), 270, 470, 58, REW, alpha=a)
    ctx.restore()


def ghost(ctx, draws, t, seed=0, k=1.0, tint=0.30):
    """Les doubles : un « toi » d'il y a dix secondes, teinté froid, l'image qui saute par moments."""
    if k <= 0.003:
        return []
    out = []
    ctx.push_group()
    for d in draws:
        out.append(d(ctx))
    ctx.set_operator(cairo.OPERATOR_ATOP)
    ctx.set_source_rgba(*REW, tint); ctx.paint()
    ctx.set_operator(cairo.OPERATOR_OVER)
    pat = ctx.pop_group()
    jit = (14 if hashf(int(t * 24) + seed * 31) > 0.86 else 0) + 2 * math.sin(t * 50 + seed)
    ctx.save(); ctx.translate(jit + 7, 0); ctx.set_source(pat); ctx.paint_with_alpha(0.22 * k); ctx.restore()
    ctx.save(); ctx.translate(jit * 0.4, 0); ctx.set_source(pat); ctx.paint_with_alpha(k); ctx.restore()
    return out


def materialize(ctx, x, y, u, s=1.0):
    """Un double qui apparaît : colonne de lignes horizontales qui se resserre."""
    if 0 <= u < 1:
        for j in range(14):
            yy = y - 420 * s + j * 32 * s
            w = (140 + 260 * (1 - u)) * s * (0.6 + 0.4 * hashf(j + int(u * 20)))
            ctx.rectangle(x - w / 2, yy, w, 5 * s); ctx.set_source_rgba(*REW, 0.8 * (1 - u)); ctx.fill()
        glow(ctx, x, y - 200 * s, 300 * s, REW, 0.7 * (1 - u))


def say(ctx, x, y, txt, a=1.0, size=40, tail=None):
    """Bulle de parole (rectangle arrondi + pointe vers la bouche), lisible et gardée dans le cadre."""
    if a <= 0.01:
        return
    x, y = ctx.user_to_device(x, y)
    if tail is not None:
        tail = ctx.user_to_device(*tail)
    w, h = max(160, len(txt) * size * 0.55 + 60), size * 1.6 + 20
    x = min(max(x, w / 2 + 30), W - w / 2 - 30)
    y = min(max(y, h / 2 + 430), H - 520)
    ctx.save(); ctx.identity_matrix()
    ctx.push_group()
    sc = 0.75 + 0.25 * clamp(a * 1.6)
    ctx.translate(x, y); ctx.scale(sc, sc)
    if tail is not None:
        tx, ty = (tail[0] - x) / sc, (tail[1] - y) / sc
        bx = clamp(tx, -w / 2 + 40, w / 2 - 40)
        ctx.move_to(bx - 24, h / 2 - 6); ctx.line_to(lerp(bx, tx, 0.6), lerp(h / 2, ty, 0.6)); ctx.line_to(bx + 24, h / 2 - 6)
        ctx.close_path(); fill_ink(ctx, (0.97, 0.97, 0.95), 5)
    rrect(ctx, -w / 2, -h / 2, w, h, 30); fill_ink(ctx, (0.97, 0.97, 0.95), 5)
    if tail is not None:
        ctx.move_to(bx - 20, h / 2 - 9); ctx.line_to(bx + 20, h / 2 - 9); ctx.set_source_rgb(0.97, 0.97, 0.95)
        ctx.set_line_width(8); ctx.stroke()
    text(ctx, txt, 0, 2, size, INK)
    ctx.pop_group_to_source(); ctx.paint_with_alpha(clamp(a))
    ctx.restore()


def titles(t):
    return [("#IMAGINE…#", 250, 64), ("*ÉPISODE 5 · REMONTER LE TEMPS*", 330, 42)]


# ------------------------------------------------------------ 1. la tasse (image 0) et la boucle finale
TABLE_Y = 1235
FLOOR_Y = 1545
CUP0 = (530, TABLE_Y)       # la tasse, au bord de la table
HIT = 0.62                  # la tasse touche le sol
_rk = np.random.default_rng(5)
SHARDS = [(_rk.uniform(-420, 420), _rk.uniform(500, 1100), _rk.uniform(-14, 14), _rk.uniform(14, 30),
           _rk.uniform(0, 6)) for _ in range(9)]
_rw = np.random.default_rng(9)
WIN_DROPS = [(_rw.uniform(600, 990), _rw.uniform(470, 900), _rw.uniform(3, 7)) for _ in range(40)]


def cafe_bg(ctx, t):
    fill_rect_grad(ctx, -400, -200, 1900, 1800, (0.24, 0.15, 0.11), (0.12, 0.08, 0.07))
    # fenêtre sur la nuit et la pluie
    rrect(ctx, 590, 450, 420, 480, 10); fill_ink(ctx, vgrad(ctx, 0, 450, 0, 930, [(0, 0.08, 0.10, 0.20), (1, 0.16, 0.16, 0.26)]), 8)
    for (x, y, r) in WIN_DROPS:
        yy = 450 + ((y - 450 + t * 60 * r) % 470)
        ctx.arc(x, yy, r, 0, 2 * PI); ctx.set_source_rgba(0.7, 0.8, 1, 0.35); ctx.fill()
    ctx.move_to(800, 450); ctx.line_to(800, 930); stroke_ink(ctx, (0.25, 0.17, 0.12), 10, 16)
    # lampe suspendue
    ctx.move_to(420, -200); ctx.line_to(420, 560); ctx.set_source_rgb(0.1, 0.1, 0.1); ctx.set_line_width(4); ctx.stroke()
    ctx.move_to(360, 620); ctx.line_to(480, 620); ctx.line_to(450, 560); ctx.line_to(390, 560); ctx.close_path()
    fill_ink(ctx, (0.15, 0.30, 0.25), 4)
    glow(ctx, 420, 640, 520, (1, 0.8, 0.5), 0.45)
    # sol
    fill_rect_grad(ctx, -400, FLOOR_Y, 1900, 600, (0.30, 0.20, 0.14), (0.18, 0.12, 0.09))
    ctx.set_source_rgba(0, 0, 0, 0.25); ctx.set_line_width(3)
    for k in range(-4, 16):
        ctx.move_to(k * 110, FLOOR_Y); ctx.line_to(k * 110 - 80, FLOOR_Y + 600); ctx.stroke()


def table(ctx):
    ctx.move_to(720, TABLE_Y + 20); ctx.line_to(720, FLOOR_Y + 5); stroke_ink(ctx, (0.18, 0.12, 0.08), 18, 26)
    ctx.move_to(620, FLOOR_Y + 6); ctx.line_to(820, FLOOR_Y + 6); stroke_ink(ctx, (0.18, 0.12, 0.08), 14, 20)
    rrect(ctx, 400, TABLE_Y, 600, 28, 8); fill_ink(ctx, (0.50, 0.32, 0.20), 6)


def chair(ctx, x):
    rrect(ctx, x - 90, 1222, 170, 22, 6); fill_ink(ctx, (0.30, 0.20, 0.13), 5)
    ctx.move_to(x - 85, 1244); ctx.line_to(x - 85, FLOOR_Y); ctx.move_to(x + 70, 1244); ctx.line_to(x + 70, FLOOR_Y)
    stroke_ink(ctx, (0.30, 0.20, 0.13), 10, 16)
    ctx.move_to(x - 90, 1230); ctx.line_to(x - 110, 900); stroke_ink(ctx, (0.30, 0.20, 0.13), 14, 20)


def mug(ctx, x, y, rot=0.0, steam=0.0, t=0.0, full=1.0):
    """Tasse posée en (x, y) = milieu du fond ; rot autour du coin bas droit."""
    ctx.save(); ctx.translate(x + 34, y); ctx.rotate(rot); ctx.translate(-34, 0)
    ctx.new_path(); ctx.arc(36, -44, 22, -PI / 2, PI / 2); ctx.set_source_rgb(*INK); ctx.set_line_width(16); ctx.stroke()
    ctx.new_path(); ctx.arc(36, -44, 22, -PI / 2, PI / 2); ctx.set_source_rgb(0.93, 0.92, 0.88); ctx.set_line_width(8); ctx.stroke()
    rrect(ctx, -36, -88, 72, 88, 12); fill_ink(ctx, (0.93, 0.92, 0.88), 5)
    ctx.rectangle(-36, -66, 72, 12); ctx.set_source_rgb(0.72, 0.15, 0.15); ctx.fill()
    if full > 0:
        ctx.save(); ctx.translate(0, -86); ctx.scale(1, 0.25); ctx.arc(0, 0, 30, 0, 2 * PI); ctx.restore()
        ctx.set_source_rgba(0.32, 0.18, 0.09, full); ctx.fill()
    ctx.restore()
    if steam > 0:
        ctx.set_line_cap(cairo.LINE_CAP_ROUND)
        for j in range(2):
            ph = (t * 0.7 + j * 0.5) % 1
            ctx.new_path()
            for q in range(12):
                yy = y - 100 - q * 9 - ph * 40
                ctx.line_to(x - 10 + j * 22 + 8 * math.sin(q * 0.8 + t * 4), yy)
            ctx.set_source_rgba(1, 1, 1, 0.35 * steam * (1 - ph)); ctx.set_line_width(5); ctx.stroke()


def cup_fall(ctx, s):
    """La tasse renversée au temps s de l'histoire (0 = elle bascule déjà au bord de la table)."""
    if s < HIT:
        u = s / HIT
        x = lerp(CUP0[0], CUP0[0] + 90, u)
        y = TABLE_Y + (FLOOR_Y - TABLE_Y) * u ** 2
        mug(ctx, x, y, 0.35 + 2.3 * u, full=1 - u)
        if u < 0.9:  # le café qui s'échappe
            for j in range(6):
                q = (u * 3 + j / 6) % 1
                ctx.arc(x + 40 + q * 60, y - 60 + q * 120, 9 - 5 * q, 0, 2 * PI)
                ctx.set_source_rgba(0.32, 0.18, 0.09, 0.9 * u); ctx.fill()
        return
    d = s - HIT
    pr = clamp(d / 0.4)
    ctx.save(); ctx.translate(CUP0[0] + 110, FLOOR_Y + 12); ctx.scale(1, 0.16)
    ctx.arc(0, 0, 40 + 260 * ease(pr), 0, 2 * PI); ctx.restore()
    ctx.set_source_rgba(0.30, 0.17, 0.08, 0.95); ctx.fill()
    for (vx, vy, rx, sz, ph) in SHARDS:
        px = CUP0[0] + 110 + vx * min(d, 0.45)
        h_ = max(0.0, vy * d - 2600 * d * d)
        py = FLOOR_Y - h_
        ctx.save(); ctx.translate(px, py); ctx.rotate(ph + rx * min(d, 0.45))
        ctx.move_to(-sz, 0); ctx.line_to(0, -sz * 0.8); ctx.line_to(sz * 0.9, sz * 0.3); ctx.close_path()
        fill_ink(ctx, (0.93, 0.92, 0.88), 3)
        ctx.restore()


def cafe_char(ctx, L, s_arm, F, hold=None):
    """Le héros (ou son double) assis à la table ; s_arm = 0 : le coude vient de pousser la tasse."""
    arm_r = lerp((1.65, 0.05), (1.25, 0.55), clamp(s_arm))
    return draw_char(ctx, 300, 1212, sit_pose(arm_r=arm_r, arm_l=(1.0, 0.8), head=0.08), L, F, f=1, s=1.2, hold=hold)


R1_0, R1_1 = 1.25, 1.95     # rembobinage de la tasse


def sc_cup(ctx, t, dur):
    s, take = rtime(t, R1_0, R1_1)
    cam(ctx, kf(t, [(0, 1.32), (dur, 1.42)]), kf(t, [(0, 560), (dur, 520)]), 1200)
    cafe_bg(ctx, t)
    chair(ctx, 300)
    if take == 1:
        F = face(wide=clamp(s / 0.3), open=0.3 * clamp(s / 0.3), brow=-0.3, look=(0.7, 0.8))
        cafe_char(ctx, HERO, s / 0.35, F)
        table(ctx)
        cup_fall(ctx, s)
    else:
        # deuxième prise : la main rattrape la tasse avant qu'elle bascule
        u = clamp(s / 0.25)
        F = face(smile=0.2 + 0.6 * clamp((s - 0.2) / 0.3), look=(0.5, -0.2), brow=0.3 * u, blink=blinkv(s, [0.7]))
        J = draw_char(ctx, 300, 1212, sit_pose(arm_r=lerp((1.65, 0.05), (1.45, 0.45), u), arm_l=(1.0, 0.8), head=0.08),
                      HERO, F, f=1, s=1.2)
        eyes(ctx, J, 0.8 * clamp(1 - s / 0.6), 1.2)
        table(ctx)
        mug(ctx, CUP0[0], TABLE_Y, 0.35 * (1 - ease(u)), steam=clamp(s / 0.4), t=t)
    rw_fx(ctx, rw_k(t, R1_0, R1_1), t)


def sc_loop(ctx, t, dur):
    """Fin : le double est assis à ta place. Il pousse la tasse… et tout recommence (image 0)."""
    cam(ctx, kf(t, [(0, 1.55), (dur - 0.6, 1.36), (dur, 1.32)]), kf(t, [(0, 470), (dur - 0.6, 540), (dur, 560)]), 1200)
    cafe_bg(ctx, t + 3)
    chair(ctx, 300)
    knock = clamp((t - (dur - 0.55)) / 0.55)
    F = face(smile=0.75 * (1 - knock), brow=0.4, look=kf(t, [(0, (-0.2, 0.0)), (dur - 0.6, (-0.2, 0.0)), (dur, (0.7, 0.8))]))
    k = 1 - clamp((t - (dur - 0.8)) / 0.7)   # la teinte du double s'efface : c'est « toi » maintenant
    Js = ghost(ctx, [lambda c: cafe_char(c, HERO, 1 - ease(knock), F)], t, seed=3, k=1.0, tint=0.30 * k)
    if Js:
        eyes(ctx, Js[0], 0.9 * k, 1.2)
    table(ctx)
    mug(ctx, CUP0[0], TABLE_Y, 0.35 * ease(knock), steam=1 - knock, t=t)
    overlay(ctx, (0, 0, 0), 0.25 * clamp(t / 0.4) * (1 - knock))


# ------------------------------------------------------------ 2. le rendez-vous
R2_0, R2_1 = 1.30, 1.85


def resto_bg(ctx, t):
    fill_rect_grad(ctx, -400, -200, 1900, 1800, (0.32, 0.10, 0.12), (0.14, 0.05, 0.06))
    for k in range(9):
        x = 60 + k * 125
        y = 560 + 40 * math.sin(k * 1.3)
        glow(ctx, x, y, 70, (1, 0.8, 0.45), 0.55 + 0.1 * math.sin(t * 3 + k))
        ctx.arc(x, y, 7, 0, 2 * PI); ctx.set_source_rgb(1, 0.9, 0.6); ctx.fill()
    fill_rect_grad(ctx, -400, 1380, 1900, 700, (0.18, 0.08, 0.07), (0.10, 0.05, 0.04))


def sc_date(ctx, t, dur):
    s, take = rtime(t, R2_0, R2_1)
    cam(ctx, kf(t, [(0, 1.30), (dur, 1.42)]), 540, 1080)
    resto_bg(ctx, t)
    sz = 1.15
    if take == 1:
        mad = clamp((s - 0.55) / 0.3)
        Fd = face(look=(-0.7, 0), brow=-0.9 * mad, smile=0.3 * (1 - mad), wide=0.3 * mad, blink=blinkv(s, [0.3]))
        Fh = face(look=(0.8, 0), open=0.35 * (0.5 + 0.5 * math.sin(s * 22)) * (s < 0.55), smile=0.3 * (1 - mad),
                  wide=0.6 * mad, raise_=0.4 * mad)
        armd = lerp((0.9, 0.9), (0.3, 1.9), mad)
    else:
        laugh = clamp((s - 0.45) / 0.3)
        Fd = face(look=(-0.7, 0), smile=0.3 + 0.7 * laugh, brow=0.4 * laugh, blink=0.8 * laugh * (0.5 + 0.5 * math.sin(s * 18)))
        Fh = face(look=(0.8, 0), open=0.35 * (0.5 + 0.5 * math.sin(s * 22)) * (s < 0.5), smile=0.4 + 0.5 * laugh)
        armd = lerp((0.9, 0.9), (1.6, 1.4), laugh)
    Jd = draw_char(ctx, 790, 1130, sit_pose(arm_r=armd, arm_l=(0.9, 0.9)), DATE, Fd, f=-1, s=sz, hold=hair_hold(DATE_HAIR))
    Jh = draw_char(ctx, 290, 1130, sit_pose(arm_r=(1.2, 0.7)), HERO, Fh, f=1, s=sz)
    # table, bougie
    rrect(ctx, 330, 1150, 420, 26, 8); fill_ink(ctx, (0.92, 0.90, 0.85), 5)
    ctx.move_to(540, 1176); ctx.line_to(540, 1380); stroke_ink(ctx, (0.25, 0.15, 0.10), 14, 20)
    rrect(ctx, 528, 1080, 24, 70, 5); fill_ink(ctx, (0.95, 0.93, 0.85), 3)
    fl = 1 + 0.15 * math.sin(t * 30)
    ctx.save(); ctx.translate(540, 1062); ctx.scale(1, 1.6 * fl); ctx.arc(0, 0, 10, 0, 2 * PI); ctx.restore()
    ctx.set_source_rgb(1, 0.8, 0.3); ctx.fill()
    glow(ctx, 540, 1062, 160, (1, 0.75, 0.4), 0.6)
    hx, hy = Jh["head"]
    if take == 1:
        say(ctx, hx + 80, hy - 220, "T'as l'air fatiguée…", pop_a(s, 0.05), size=40, tail=(hx + 30, hy - 40))
        if s > 0.6:
            dx, dy = Jd["head"]
            text(ctx, "…", dx, dy - 130, 80, (1, 1, 1), alpha=clamp((s - 0.6) / 0.2))
    else:
        say(ctx, hx + 80, hy - 220, "Tu es magnifique.", pop_a(s, 0.05), size=42, tail=(hx + 30, hy - 40))
        if s > 0.5:
            dx, dy = Jd["head"]
            for j in range(3):
                glow(ctx, dx - 60 + 60 * j, dy - 120 - 20 * math.sin(s * 9 + j), 30, (1, 0.5, 0.6), 0.7 * clamp((s - 0.5) / 0.2))
    rw_fx(ctx, rw_k(t, R2_0, R2_1), t)


# ------------------------------------------------------------ 3. le tir raté
R3_0, R3_1 = 1.30, 1.80
COURT_Y = 1400
RIM = (835, 740)


def court_bg(ctx, t):
    fill_rect_grad(ctx, -400, -200, 1900, 1700, (0.16, 0.12, 0.30), (0.85, 0.45, 0.30))
    glow(ctx, 300, 1180, 600, (1, 0.6, 0.3), 0.35)
    ctx.set_source_rgba(0.12, 0.10, 0.18, 1)
    for k in range(9):
        ctx.rectangle(-300 + k * 210, 1120 - 60 * (k % 3), 190, 400); ctx.fill()
    fill_rect_grad(ctx, -400, COURT_Y, 1900, 700, (0.62, 0.36, 0.22), (0.40, 0.22, 0.14))
    ctx.set_source_rgba(1, 1, 1, 0.6); ctx.set_line_width(6)
    ctx.save(); ctx.translate(900, COURT_Y + 40); ctx.scale(1, 0.15); ctx.arc(0, 0, 420, PI * 0.5, PI * 1.5); ctx.restore(); ctx.stroke()
    # panier
    ctx.move_to(960, COURT_Y); ctx.line_to(960, 640); stroke_ink(ctx, (0.25, 0.27, 0.30), 18, 26)
    rrect(ctx, 880, 560, 22, 240, 4); fill_ink(ctx, (0.95, 0.95, 0.95), 5)
    ctx.move_to(900, 660); ctx.line_to(960, 660); stroke_ink(ctx, (0.25, 0.27, 0.30), 12, 18)


def net(ctx, swish=0.0):
    cx, cy = RIM
    ctx.set_source_rgba(1, 1, 1, 0.85); ctx.set_line_width(3)
    for j in range(5):
        x0 = cx - 50 + j * 25
        ctx.move_to(x0, cy); ctx.line_to(cx - 30 + j * 15 + 8 * swish * math.sin(j), cy + 90 + 25 * swish); ctx.stroke()


def rim(ctx):
    cx, cy = RIM
    ctx.save(); ctx.translate(cx, cy); ctx.scale(1, 0.22); ctx.arc(0, 0, 52, 0, 2 * PI); ctx.restore()
    ctx.set_source_rgb(*INK); ctx.set_line_width(13); ctx.stroke()
    ctx.save(); ctx.translate(cx, cy); ctx.scale(1, 0.22); ctx.arc(0, 0, 52, 0, 2 * PI); ctx.restore()
    ctx.set_source_rgb(0.95, 0.40, 0.12); ctx.set_line_width(7); ctx.stroke()


def ball(ctx, x, y, r=34, rot=0.0):
    ctx.arc(x, y, r, 0, 2 * PI); fill_ink(ctx, (0.92, 0.50, 0.16), 5)
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot)
    ctx.move_to(-r, 0); ctx.line_to(r, 0); ctx.move_to(0, -r); ctx.line_to(0, r)
    ctx.set_source_rgb(*INK); ctx.set_line_width(3); ctx.stroke(); ctx.restore()


def parab(p0, p1, h, u):
    x, y = lerp(p0, p1, u)
    return x, y - h * 4 * u * (1 - u)


def shooter(ctx, s, shoot_at, happy, sad):
    ph = clamp((s - shoot_at + 0.25) / 0.25)
    arm_r = lerp((1.3, 1.3), (2.75, 0.25), ph)
    arm_l = lerp((1.1, 1.4), (2.55, 0.35), ph)
    if happy > 0:
        arm_r = lerp(arm_r, (3.0, 0.1), happy); arm_l = lerp(arm_l, (2.9, 0.2), happy)
    F = face(look=(0.7, -0.6), smile=0.8 * happy, open=0.3 * happy + 0.25 * sad, brow=-0.6 * sad, raise_=0.5 * sad,
             wide=0.4 * sad)
    return draw_char(ctx, 300, COURT_Y - 172 * 1.15 + 12, pose(arm_r=arm_r, arm_l=arm_l, head=-0.15 + 0.2 * sad,
                                                                 bob=-14 * ph * (1 - ph) * 4), HERO, F, f=1, s=1.15)


def sc_hoop(ctx, t, dur):
    s, take = rtime(t, R3_0, R3_1)
    cam(ctx, kf(t, [(0, 1.08), (dur, 1.16)]), 580, 1040)
    court_bg(ctx, t)
    p0 = (380, 790)
    if take == 1:
        u = clamp((s - 0.2) / 0.7)
        miss = clamp((s - 0.9) / 0.5)
        J = shooter(ctx, s, 0.2, 0.0, miss)
        net(ctx); rim(ctx)
        if s < 0.2:
            ball(ctx, *J["arm_r"])
        elif u < 1:
            ball(ctx, *parab(p0, (RIM[0] - 52, RIM[1] - 30), 330, u), rot=s * 8)
        else:  # rebond sur l'arceau, la balle repart en arrière
            x, y = parab((RIM[0] - 52, RIM[1] - 30), (560, COURT_Y - 34), 120, miss)
            ball(ctx, x, y, rot=s * 8)
    else:
        u = clamp((s - 0.15) / 0.62)
        happy = clamp((s - 0.95) / 0.3)
        J = shooter(ctx, s, 0.15, happy, 0.0)
        net(ctx, swish=clamp((s - 0.77) / 0.15) * (1 - clamp((s - 1.1) / 0.4)))
        if s < 0.15:
            ball(ctx, *J["arm_r"])
        elif u < 1:
            ball(ctx, *parab(p0, (RIM[0], RIM[1] - 34), 330, u), rot=s * 8)
        else:
            d = s - 0.77
            ball(ctx, RIM[0], min(COURT_Y - 34, RIM[1] - 34 + 900 * d * d + 300 * d), rot=s * 8)
        rim(ctx)
        if 0.77 < s < 1.2:
            T.snap_fx(ctx, RIM[0], RIM[1] - 20, (s - 0.77) / 0.4)
    rw_fx(ctx, rw_k(t, R3_0, R3_1), t)
    # « autant de fois que tu veux » : le compteur s'emballe
    c0 = 0.05 + 2.08   # « Autant de fois… »
    if t > c0:
        n = int(1 + 846 * ease(clamp((t - c0) / max(0.4, dur - c0 - 0.2))) ** 2)
        rw_count(ctx, n, pop_a(t, c0, 0.15))


# ------------------------------------------------------------ 4. sous le lampadaire
DOUBLE_X = 720


def double_stand(ctx, x, hip, s, f, F, t, back=False):
    P = pose(arm_l=(0.12, 0.2), arm_r=(-0.1, 0.2), head=0.05 if back else 0.0)
    J = draw_char(ctx, x, hip, P, HERO, F, f=f, s=s)
    if back:  # vu de dos : l'arrière de la tête, sous le bonnet, sans visage
        hx, hy = J["head"]
        r = J["hr"]
        ctx.save(); ctx.rectangle(hx - r - 10, hy - 0.12 * r, 2 * r + 20, 2 * r); ctx.clip()
        ctx.new_path(); ctx.arc(hx, hy, r - 1, 0, 2 * PI); fill_ink(ctx, SKIN, 4 * s ** 0.7)
        ctx.restore()
    return J


def sc_lamp(ctx, t, dur, porte_at=2.85):
    s = 1.1
    hip = T.GY_S - 172 * s

    def wide(c, tt):
        cam(c, kf(tt, [(0, 1.0), (porte_at, 1.2)]), kf(tt, [(0, 520), (porte_at, 560)]), 1000)
        T.street(c, tt)
        overlay(c, (0, 0, 0.05), 0.35)
        T.lamp_post(c, 640, 1.0 + 0.1 * math.sin(tt * 9))
        stop = clamp((tt - 1.7) / 0.5)
        x = kf(tt, [(0, 40), (1.7, 330), (2.2, 360)])
        draw_char(c, x, hip, walk(tt * 7 * (1 - stop), 0.85 * (1 - stop)) if stop < 1 else pose(), HERO,
                  face(look=(0.8, -0.1), wide=0.5 * stop, blink=blinkv(tt, [0.9])), f=1, s=s)
        ghost(c, [lambda cc: double_stand(cc, DOUBLE_X, hip, s, 1, face(look=(0.9, 0.2)), tt, back=True)], tt, seed=1, tint=0.12)
        T.rain_layer(c, tt, False)

    def close(c, tt):
        T_ = tt + porte_at
        cam(c, kf(T_, [(porte_at, 2.1), (dur, 2.5)]), kf(T_, [(porte_at, 640), (dur, 700)]), 980)
        T.street(c, T_)
        overlay(c, (0, 0, 0.05), 0.35)
        T.lamp_post(c, 640, 1.0)
        # même bonnet, même pull rayé : tu baisses les yeux vers le tien
        draw_char(c, 470, hip, pose(head=0.25), HERO, face(look=(0.6, 0.7), wide=0.8, raise_=0.6, brow=-0.3), f=1, s=s)
        ghost(c, [lambda cc: double_stand(cc, DOUBLE_X, hip, s, 1, face(look=(0.9, 0.2)), T_, back=True)], T_, seed=1, tint=0.12)
        T.rain_layer(c, T_, False)

    subcut(ctx, t, [(0, wide), (porte_at, close)])
    if porte_at <= t < porte_at + 0.1:
        overlay(ctx, (1, 1, 1), 0.3)


# ------------------------------------------------------------ 5. il se retourne
def sc_turn(ctx, t, dur, turn_at=0.6, toi_at=1.65):
    s = 1.1
    hip = T.GY_S - 172 * s

    def him(c, tt):
        cam(c, kf(tt, [(0, 2.6), (toi_at, 3.1)]), DOUBLE_X + 20, hip - 150)
        T.street(c, tt + 5)
        overlay(c, (0, 0, 0.05), 0.35)
        T.lamp_post(c, 640, 1.0)
        u = clamp((tt - turn_at) / 0.35)
        f = 1 if u < 0.5 else -1
        sx = max(0.05, abs(math.cos(PI * u)))
        F = face(look=(0.9, 0.2) if u < 0.5 else (-0.3, 0.1), smile=0.7 * clamp((tt - turn_at - 0.3) / 0.3), brow=0.4)

        def d(cc):
            cc.save(); cc.translate(DOUBLE_X, 0); cc.scale(sx, 1); cc.translate(-DOUBLE_X, 0)
            J = double_stand(cc, DOUBLE_X, hip, s, f, F, tt, back=u < 0.5)
            cc.restore()
            return J
        Js = ghost(c, [d], tt, seed=2, tint=0.12 + 0.18 * u)
        if Js and u >= 1:
            eyes(c, Js[0], clamp((tt - turn_at - 0.35) / 0.2), s, f=-1)
        T.rain_layer(c, tt + 5, False)

    def you(c, tt):
        T_ = tt + toi_at
        cam(c, kf(T_, [(toi_at, 3.2), (dur, 3.6)]), 470 + 6 * math.sin(T_ * 37), hip - 150)
        T.street(c, T_ + 5)
        overlay(c, (0, 0, 0.05), 0.4)
        draw_char(c, 470, hip, pose(head=-0.1, lean=-0.08), HERO,
                  face(look=(0.8, 0), wide=1.0, raise_=0.8, brow=-0.6, open=0.35), f=1, s=s)
        T.rain_layer(c, T_ + 5, False)

    subcut(ctx, t, [(0, him), (toi_at, you)])
    if toi_at <= t < toi_at + 0.1:
        overlay(ctx, (1, 1, 1), 0.45)


# ------------------------------------------------------------ 6. un autre… puis un autre
# (x, profondeur 0 = devant ; apparition = « autre1 », « autre2 », puis la rue se remplit)
CROWD = [(720, 0.0, "a0"), (900, 0.30, "a1"), (560, 0.45, "a2"), (1010, 0.60, "f0"), (430, 0.70, "f1"),
         (800, 0.78, "f2"), (650, 0.85, "f3"), (960, 0.90, "f4"), (330, 0.92, "f5"), (1080, 0.95, "f6")]


def crowd_draw(c, t, appear, xs_shift=0.0, smile=0.6, step=0.0, eyes_a=1.0, xmin=-9999):
    """Les doubles, du plus loin au plus proche ; appear[clé] = instant d'apparition."""
    gy = T.GY_S
    draws, meta = [], []
    for (x, dep, key) in sorted(CROWD, key=lambda c_: -c_[1]):
        t0 = appear.get(key)
        if t0 is None or t < t0 or x < xmin:
            continue
        s = 1.1 * (1 - 0.5 * dep) * (1 + 0.06 * step)
        hip = gy - 150 * dep - 172 * s + 40 * step * (1 - dep)
        xx = x + xs_shift * (1 - dep)
        F = face(look=(-0.4, 0.1), smile=smile, brow=0.4)
        draws.append((lambda cc, xx=xx, hip=hip, s=s, F=F: double_stand(cc, xx, hip, s, -1, F, t)))
        meta.append((xx, hip, s, t0, dep))
    Js = ghost(c, draws, t, seed=4, tint=0.30)
    for J, (xx, hip, s, t0, dep) in zip(Js, meta):
        eyes(c, J, eyes_a * clamp((t - t0 - 0.2) / 0.3), s, f=-1)
        materialize(c, xx, hip + 172 * s, (t - t0) / 0.45, s)
    return Js


def sc_more(ctx, t, dur, a1=1.3, a2=2.4):
    cam(ctx, kf(t, [(0, 1.45), (a1, 1.3), (a2, 1.1), (dur, 0.98)]), kf(t, [(0, 680), (dur, 640)]),
        kf(t, [(0, 1040), (dur, 1000)]))
    T.street(ctx, t + 8)
    overlay(ctx, (0, 0, 0.05), 0.45)
    T.lamp_post(ctx, 640, 1.0)
    appear = {"a0": -5, "a1": a1, "a2": a2}
    for j, k in enumerate(("f0", "f1", "f2", "f3", "f4", "f5", "f6")):
        appear[k] = a2 + 0.45 + 0.13 * j
    crowd_draw(ctx, t, appear)
    T.rain_layer(ctx, t + 8, False)


# ------------------------------------------------------------ 7. la fuite… et un double de plus
R7_0, R7_1 = 1.05, 1.55


def sc_escape(ctx, t, dur, new_at=3.5):
    s, take = rtime(t, R7_0, R7_1)
    sz = 1.1
    hip = T.GY_S - 172 * sz
    cam(ctx, kf(t, [(0, 1.05), (dur, 1.18)]), kf(t, [(0, 600), (dur, 500)]), 1000)
    T.street(ctx, t + 12)
    overlay(ctx, (0, 0, 0.05), 0.45)
    T.lamp_post(ctx, 640, 1.0)
    # les doubles marchent vers toi (et reculent pendant le rembobinage)
    appear = {k: -9 for (_, _, k) in CROWD}
    crowd_draw(ctx, t, appear, xs_shift=200 - 160 * (min(s, R7_0) if take == 1 else min(s, 0.6)), xmin=640)
    if take == 1:
        x = kf(s, [(0, 860), (R7_0, 300)])
        runner(ctx, x, hip, s, -1, sz, face(wide=1.0, brow=-0.6, open=0.3, look=(-0.8, 0)))
    else:
        # tu es revenu dix secondes en arrière… et là où tu étais, quelqu'un apparaît
        u = clamp(s / 0.3)
        x = 860 - 140 * ease(u)
        F = face(wide=1.0, brow=-0.8, raise_=0.8, open=0.4, look=(-0.8, 0) if t < new_at + 0.2 else (-0.9, -0.1))
        runner(ctx, x, hip, s * (1 - u), -1, sz, F)
        if t >= new_at:
            ghost(ctx, [lambda c: double_stand(c, 300, hip, sz, 1, face(look=(0.7, 0.1), smile=0.7, brow=0.4), t)],
                  t, seed=6, k=clamp((t - new_at) / 0.25), tint=0.30)
            glow(ctx, 300 + 10 * sz, hip - 205 * sz, 30 * sz, REW, 0.9 * clamp((t - new_at - 0.2) / 0.3))
            materialize(ctx, 300, T.GY_S, (t - new_at) / 0.45, sz)
    T.rain_layer(ctx, t + 12, False)
    rw_fx(ctx, rw_k(t, R7_0, R7_1), t)
    if new_at <= t < new_at + 0.1:
        overlay(ctx, (1, 1, 1), 0.35)


# ------------------------------------------------------------ 8. la porte
DOOR = (600, 560, 300, 840)  # x, y, w, h
LOCK = (640, 1010)


def room_bg(ctx, t):
    fill_rect_grad(ctx, -400, -200, 1900, 1800, (0.20, 0.22, 0.30), (0.10, 0.11, 0.16))
    fill_rect_grad(ctx, -400, 1400, 1900, 700, (0.16, 0.12, 0.10), (0.08, 0.06, 0.05))
    # fenêtre (lumière de la rue)
    rrect(ctx, 90, 560, 300, 380, 8); fill_ink(ctx, (0.05, 0.06, 0.10), 8)
    glow(ctx, 240, 750, 260, (0.6, 0.7, 1.0), 0.15)


def door(ctx, open_=0.0):
    x, y, w, h = DOOR
    ctx.rectangle(x - 18, y - 18, w + 36, h + 18); fill_ink(ctx, (0.30, 0.22, 0.16), 6)
    ctx.rectangle(x, y, w, h); ctx.set_source_rgb(0.02, 0.02, 0.03); ctx.fill()
    ww = w * (1 - 0.30 * open_)
    ctx.rectangle(x + w - ww, y, ww, h); fill_ink(ctx, (0.45, 0.30, 0.18), 6)
    for (yy, hh) in ((y + 60, 300), (y + 440, 330)):
        rrect(ctx, x + w - ww + 40, yy, ww - 80, hh, 8); ctx.set_source_rgba(0, 0, 0, 0.18); ctx.fill()
    return x + w - ww


def lock(ctx, x, y, rot, s=1.0, handle=0.0):
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s)
    rrect(ctx, -22, -70, 44, 190, 14); fill_ink(ctx, (0.75, 0.62, 0.30), 4)
    ctx.save(); ctx.translate(0, -30); ctx.rotate(handle)
    rrect(ctx, -10, -10, 90, 20, 8); fill_ink(ctx, (0.80, 0.68, 0.35), 4)
    ctx.restore()
    ctx.save(); ctx.translate(0, 60); ctx.rotate(rot)
    ctx.arc(0, 0, 16, 0, 2 * PI); fill_ink(ctx, (0.55, 0.45, 0.22), 3)
    ctx.rectangle(-3, -12, 6, 24); ctx.set_source_rgb(0.05, 0.05, 0.05); ctx.fill()
    ctx.restore()
    ctx.restore()


def sc_door(ctx, t, dur, mais_at=2.6):
    sz = 1.15
    hip = 1400 - 172 * sz
    c_at = mais_at + 0.95   # la porte s'entrouvre

    def inside(c, tt):
        cam(c, kf(tt, [(0, 1.05), (mais_at, 1.25)]), 560, 1000)
        room_bg(c, tt)
        door(c)
        lock(c, *LOCK, kf(tt, [(0.9, 0), (1.2, PI / 2)]))
        run = clamp(tt / 0.7)
        x = kf(tt, [(0, 150), (0.7, 560), (1.3, 560), (1.7, 470)])
        if tt < 0.7:
            runner(c, x, hip, tt, 1, sz, face(wide=1.0, brow=-0.6, open=0.3, look=(0.8, 0)))
        else:
            arm = (1.9, 0.3) if tt < 1.3 else (0.3, 0.3)
            draw_char(c, x, hip, pose(arm_r=arm, lean=-0.05 if tt > 1.3 else 0.05, bob=4 * math.sin(tt * 9)), HERO,
                      face(wide=0.8, brow=-0.5, open=0.25 + 0.15 * math.sin(tt * 9), look=(0.8, 0) if tt < 1.3 else (-0.6, 0)),
                      f=1 if tt < 1.3 else -1, s=sz)

    def keyhole(c, tt):
        T_ = tt + mais_at
        cam(c, kf(T_, [(mais_at, 3.3), (c_at, 3.6)]), LOCK[0] + 6 * math.sin(T_ * 31) * (T_ > mais_at + 0.3), LOCK[1] + 30)
        room_bg(c, T_)
        door(c)
        rot = PI / 2 - PI / 2 * ease(clamp((T_ - mais_at - 0.25) / 0.35))
        lock(c, *LOCK, rot, handle=0.5 * ease(clamp((T_ - mais_at - 0.65) / 0.2)))

    def ajar(c, tt):
        T_ = tt + c_at
        cam(c, kf(T_, [(c_at, 1.45), (dur, 1.6)]), 620, 1000)
        room_bg(c, T_)
        o = ease(clamp(tt / 0.4))
        edge = door(c, o)
        # dans l'entrebâillement : des yeux, des dizaines
        x0 = DOOR[0]
        c.save(); c.rectangle(x0, DOOR[1], edge - x0, DOOR[3]); c.clip()
        for j in range(14):
            ex, ey = x0 + 22 + 50 * hashf(j * 3), DOOR[1] + 70 + j * 54 + 20 * hashf(j)
            for dx in (-13, 13):
                glow(c, ex + dx, ey, 26, REW, 1.0 * clamp((tt - 0.1 - 0.03 * j) / 0.2))
        c.restore()
        lock(c, *LOCK, 0.0, handle=0.5)
        draw_char(c, 400, hip, pose(lean=-0.12, arm_l=(0.5, 0.6), arm_r=(0.6, 0.5)), HERO,
                  face(wide=1.0, raise_=0.9, brow=-0.7, open=0.45, look=(0.9, 0)), f=1, s=sz)

    subcut(ctx, t, [(0, inside), (mais_at, keyhole), (c_at, ajar)])
    for cu in (mais_at, c_at):
        if cu <= t < cu + 0.08:
            overlay(ctx, (1, 1, 1), 0.3)


# ------------------------------------------------------------ 9. le prix : une foule de « toi »
ROWS = [(1, 5, 1.0), (2, 7, 0.84), (3, 9, 0.70), (4, 11, 0.58), (5, 13, 0.48)]


def sc_price(ctx, t, dur, place_at=4.6):
    T.card_bg(ctx, t + 30)
    cam(ctx, kf(t, [(0, 1.35), (place_at, 1.0), (dur, 0.92)]), 540, kf(t, [(0, 1060), (dur, 1000)]))
    step = ease(clamp((t - place_at) / 0.35))
    draws, meta = [], []
    for (r, n, sc) in reversed(ROWS):
        t0 = 0.15 + 0.55 * (5 - r)       # la foule se remplit du fond vers l'avant
        if t < t0:
            continue
        hip = 1240 - 105 * r - 172 * sc + 60 * step
        s = sc * (1 + 0.05 * step)
        for j in range(n):
            x = 540 + (j - (n - 1) / 2) * 150 * sc * 1.25
            F = face(look=(0, 0.3), smile=0.5 + 0.3 * step, brow=0.4)
            draws.append(lambda c, x=x, hip=hip, s=s, F=F: draw_char(c, x, hip, pose(arm_l=(0.12, 0.2), arm_r=(-0.1, 0.2)),
                                                                   HERO, F, f=1 if x < 540 else -1, s=s))
            meta.append((x, hip, s, t0 + 0.04 * j))
    Js = ghost(ctx, draws, t, seed=8, tint=0.32)
    for J, (x, hip, s, t0) in zip(Js, meta):
        eyes(ctx, J, clamp((t - t0) / 0.3) * (0.6 + 0.4 * step), s, f=1 if x < 540 else -1)
    # toi, au premier plan, de dos à la foule
    draw_char(ctx, 540, 1330 - 172 * 1.3, pose(lean=-0.06 * step, arm_l=(0.3, 0.5), arm_r=(0.3, 0.5)), HERO,
              face(look=(0.0, 0.5), wide=0.6 + 0.4 * step, brow=-0.6, raise_=0.5 * step, open=0.3 * step), f=1, s=1.3)
    overlay(ctx, (0, 0, 0), 0.0)
    rw_count(ctx, int(120 + 727 * ease(clamp(t / max(0.5, place_at)))), pop_a(t, 0.1, 0.2))
    if place_at <= t < place_at + 0.1:
        overlay(ctx, (1, 1, 1), 0.3)


# ------------------------------------------------------------ montage (calé sur les voix)
def clip_info(clip, text_):
    """(durée, [fins de pauses]) du clip ; estimation si la voix n'existe pas encore."""
    f = os.path.join(ADIR, clip + ".mp3")
    if not os.path.exists(f):
        return len(text_) / 15.5 + 0.2, None
    d = float(subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", f],
                             capture_output=True, text=True).stdout)
    log = subprocess.run(["ffmpeg", "-i", f, "-af", "silencedetect=n=-38dB:d=0.16", "-f", "null", "-"],
                         capture_output=True, text=True).stderr
    ends = [float(l.split("silence_end: ")[1].split()[0]) for l in log.splitlines() if "silence_end" in l]
    return d, [e for e in ends if 0.15 < e < d - 0.2]


def lay(clip, at, chunks):
    txt = SCRIPT[clip][1].split("] ")[-1]
    d, pauses = clip_info(clip, txt)
    n, tot = len(chunks), sum(len(c) for c in chunks)
    want, acc = [], 0
    for c in chunks[:-1]:
        acc += len(c); want.append(d * acc / tot)
    if clip in CUTS and len(CUTS[clip]) == n - 1 and pauses is not None:
        cuts = CUTS[clip]
    elif pauses and n > 1:
        cuts, prev = [], 0.0
        for j, w in enumerate(want):
            ok = [p for p in pauses if p > prev + 0.3 and p < d - 0.3 * (len(want) - j)]
            prev = min(ok, key=lambda p: abs(p - w)) if ok else max(w, prev + 0.3)
            cuts.append(prev)
    else:
        cuts = want
    b = [0.0] + cuts + [d]
    return [(max(0.0, at + b[i] - 0.05), at + b[i + 1], chunks[i]) for i in range(n)], at + d


def build():
    w = {k: 0.1 + v for k, v in WORDS.items()}   # les voix démarrent à 0,1 s dans chaque plan
    plan = [
        (sc_cup, 2.7, [("r01", 0.0, ["Imagine que tu puisses", "#remonter le temps.#"])],
         [("crash", HIT, 0.8), ("rewind", R1_0 + 0.1), ("rewind", R1_0 + 0.45), ("tap", R1_1 + 0.1)], titles),
        (sc_date, 3.2, [("r02", 0.05, ["Une phrase de travers ?", "Tu *recommences.*"])],
         [("sting", R2_0 - 0.6), ("rewind", R2_0 + 0.1), ("rewind", R2_0 + 0.4), ("pop", R2_1 + 0.1)], None),
        (sc_hoop, 3.9, [("r03", 0.05, ["Un tir raté ?", "Tu retentes.", "*Autant de fois* que tu veux."])],
         [("thud", 1.05), ("rewind", R3_0 + 0.1), ("rewind", R3_0 + 0.35), ("whip", R3_1 + 0.75),
          ("tickfast", 2.13, 3.6)], None),
        (lambda c, t, d: sc_lamp(c, t, d, w["r04_porte"]), 4.9,
         [("r04", 0.1, ["Puis un soir,", "sous un lampadaire…", "quelqu'un porte", "exactement #tes vêtements.#"])],
         [("rainamb", 0, 4.9), ("heart", 0.6, 4.9), ("sting", w["r04_porte"] + 0.6)], None),
        (lambda c, t, d: sc_turn(c, t, d, w["r05_retourne"], w["r05_toi"]), 2.8,
         [("r05", 0.1, ["Il se retourne.", "#C'est toi.#"])],
         [("rainamb", 0, 2.8), ("whip", w["r05_retourne"] + 0.1), ("sting", w["r05_toi"]), ("boom", w["r05_toi"])],
         None),
        (lambda c, t, d: sc_more(c, t, d, w["r06_autre1"], w["r06_autre2"]), 3.6,
         [("r06", 0.1, ["Et derrière lui…", "un autre toi.", "#Puis un autre.#"])],
         [("rainamb", 0, 3.6), ("vision_s", w["r06_autre1"]), ("vision_s", w["r06_autre2"]),
          ("vision_s", w["r06_autre2"] + 0.5), ("vision_s", w["r06_autre2"] + 0.8), ("heart", 0, 3.6)], None),
        (lambda c, t, d: sc_escape(c, t, d, w["r07_apparait"]), 4.9,
         [("r07", 0.1, ["Tu remontes le temps", "pour leur échapper…", "et un nouveau toi", "#apparaît.#"])],
         [("rainamb", 0, 4.9), ("heart", 0, 4.9), ("rewind", R7_0 + 0.1), ("rewind", R7_0 + 0.4),
          ("vision", w["r07_apparait"]), ("sting", w["r07_apparait"])], None),
        (lambda c, t, d: sc_door(c, t, d, w["r08_mais"]), 4.5,
         [("r08", 0.1, ["Tu rentres chez toi.", "Tu fermes à clé…", "Mais ils ont tous", "#la clé.#"])],
         [("thud", 0.75), ("tap", 1.0), ("tap", 1.15), ("heart", 1.2, 4.5),
          ("tap", w["r08_mais"] + 0.35), ("tap", w["r08_mais"] + 0.5), ("tap", w["r08_mais"] + 0.62),
          ("crack", w["r08_mais"] + 0.95), ("sting", w["r08_mais"] + 0.95)], None),
        (lambda c, t, d: sc_price(c, t, d, w["r09_place"]), 5.9,
         [("r09", 0.1, ["Chaque fois que tu remontes le temps,", "celui que tu étais", "*reste derrière.*",
                        "Et il veut #sa place.#"])],
         [("rise", 0.3), ("vision_s", 0.15), ("vision_s", 0.7), ("vision_s", 1.25), ("vision_s", 1.8),
          ("vision_s", 2.35), ("thud", w["r09_place"]), ("boom", w["r09_place"])], None),
        (sc_loop, 3.3, [("r10", 0.1, ["Alors…", "tu le choisirais *quand même ?*"])],
         [("heart", 0, 2.6), ("crack", 3.2)], titles),
    ]
    segs = []
    for fn, dmin, lines, sfx, ttl in plan:
        subs, cues, end = [], [], 0.0
        for clip, at, chunks in lines:
            sb, e = lay(clip, at, chunks)
            subs += sb; cues.append((clip, at)); end = max(end, e)
        seg = dict(fn=fn, dur=max(dmin, end + 0.25), cues=cues, sfx=sfx, subs=subs)
        if ttl:
            seg["titles"] = ttl
        segs.append(seg)
    NB = "\u00a0"
    for S in segs:
        S["subs"] = [(a, b, x.replace(" ?", NB + "?").replace(" !", NB + "!").replace(" »", NB + "»")
                      .replace("« ", "«" + NB)) for (a, b, x) in S["subs"]]
    return segs


SEGS = build()
STARTS, TOTAL = [], 0.0
for i, s in enumerate(SEGS):
    STARTS.append(TOTAL)
    TOTAL += s["dur"] - (FU.XF if i < len(SEGS) - 1 else 0)


def init():
    pass


def render_loop(i):
    """Comme FU.render, sans le fondu au noir final : la dernière image retombe sur l'image 0 (boucle)."""
    t = i / FU.FPS * FU.SPEED
    act = [(k, t - STARTS[k]) for k in range(len(SEGS)) if STARTS[k] <= t < STARTS[k] + SEGS[k]["dur"]]
    if not act:
        act = [(len(SEGS) - 1, SEGS[-1]["dur"] - 1e-3)]
    if len(act) == 1:
        img = FU.seg_frame(*act[0])
    else:
        a, b = act[0], act[1]
        img = FU.Image.blend(FU.seg_frame(*a), FU.seg_frame(*b), ease(b[1] / FU.XF))
    return img.convert("RGB").tobytes()


FU.SEGS, FU.STARTS, FU.TOTAL, FU.init, FU.render = SEGS, STARTS, TOTAL, init, render_loop

if __name__ == "__main__":
    if len(sys.argv) > 2:
        os.makedirs(sys.argv[1], exist_ok=True)
    FU.main()
