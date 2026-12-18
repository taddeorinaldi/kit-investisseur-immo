"""« Imagine… #4 : Lire les pensées » — dessin animé bâton procédural (Une Minute Ailleurs).
Moteur de montage / bruitages / mixage repris d'Imagine #2 (futur.py) ; rame de métro reprise de metro/film.py.

Leçons appliquées (débriefs du 14 au 18 déc. 2026) :
 - « Imagine que tu puisses… » à l'image 0, sur une image qui montre déjà le pouvoir (bulles de pensées) ;
   cartes courtes, le doigt hésite ;
 - pas d'inventaire vers 10–12 s : poker, puis entretien, en plans rapides ;
 - deuxième moitié = poursuite (Invisible perdait de 26 à 38 s sur une fin lente et mélancolique ;
   métro p2 perdait les nouveaux venus à 2–4 s : ici, aucune connaissance préalable nécessaire) ;
 - dernière phrase identique aux épisodes précédents (f12 réutilisé), fin qui boucle sur les cartes.

Voix : SCRIPT ci-dessous (audio/p01–p10.mp3, Pierre) + p11 = imagine02_futur/audio/f12.mp3.
Rendu : python3 pensees.py sortie.mp4   ·   aperçu : python3 pensees.py dossier t1,t2,..."""
import importlib.util, math, os, shutil, subprocess, sys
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
_spec = importlib.util.spec_from_file_location("metrofilm", os.path.join(STUDIO, "metro", "film.py"))
MF = importlib.util.module_from_spec(_spec); sys.modules["metrofilm"] = MF; _spec.loader.exec_module(MF)

PIERRE = "tNzBzSLJ9eF9PpvcnIms"
SCRIPT = {  # clip : (voix, texte envoyé à ElevenLabs eleven_v4)
    "p01": (PIERRE, "Imagine que tu puisses lire dans les pensées."),
    "p02": (PIERRE, "Un regard… et tu entends tout."),
    "p03": (PIERRE, "Au poker, tu sais toujours qui bluffe."),
    "p04": (PIERRE, "Aux entretiens, tu donnes toujours la bonne réponse."),
    "p05": (PIERRE, "Puis un soir, dans le métro… tu entends une pensée qui n'est à personne."),
    "p06": (PIERRE, "[whispering] Je sais que tu m'entends."),
    "p07": (PIERRE, "Tu regardes autour de toi. Personne… sauf lui."),
    "p08": (PIERRE, "[tense] Lui aussi lit dans les pensées. Et il sait déjà où tu vas."),
    "p09": (PIERRE, "Tu cours. Mais tu ne peux pas t'empêcher de penser."),
    "p10": (PIERRE, "Chaque fois que tu lis une pensée… quelqu'un lit la tienne."),
    "p11": (None, "Alors… tu le choisirais quand même ?"),  # = f12 (même intonation que les épisodes précédents)
}
if not os.path.exists(os.path.join(ADIR, "p11.mp3")):
    shutil.copy(os.path.join(STUDIO, "episodes", "imagine02_futur", "audio", "f12.mp3"), os.path.join(ADIR, "p11.mp3"))
ORG = T.CARDS[3][2]
RED_T = (1.0, 0.25, 0.22)
hashf = T.hashf
FU.ADIR = ADIR
FU.SPEED = 1.04

# ------------------------------------------------------------ personnages
P1 = Look((0.42, 0.36, 0.30), legs=(0.15, 0.15, 0.18), hat="hair", hat_col=(0.30, 0.20, 0.10))
P2 = Look((0.20, 0.25, 0.42), legs=(0.12, 0.12, 0.15), hat="cap", hat_col=(0.20, 0.20, 0.25))
P3 = T.CUST
REC = Look((0.55, 0.20, 0.30), legs=(0.14, 0.14, 0.18), hat="hair", hat_col=(0.12, 0.08, 0.06))
SUIT = MF.SUIT


def hair_hold(col):
    return lambda c, J, s, l: T.hair_back(c, J, s, col) if l == "back" else None


def walker(ctx, L, x, hip, t, f, s, F=None, speed=7.0, hold=None, a=0.85):
    return draw_char(ctx, x, hip, walk(t * speed, a), L, F or face(look=(0.6, 0.0)), f=f, s=s, hold=hold)


def sit_pose(**kw):
    p = pose(leg_l=(1.45, 1.45), leg_r=(1.35, 1.40), arm_l=(0.9, 0.9), arm_r=(0.8, 1.0))
    p.update(kw)
    return p


def eyes(ctx, J, a, s, col=ORG, f=1):
    """Les yeux qui s'allument (pouvoir actif)."""
    if a > 0.01:
        x, y = J["head"]
        glow(ctx, x + 10 * s * f, y - 2 * s, 40 * s, col, 0.95 * a)


def cloud(ctx, x, y, txt, a=1.0, size=40, tail=None, red=False, s=1.0):
    """Bulle de pensée (nuage) centrée en (x, y) ; tail = point (tête) vers lequel vont les petits ronds."""
    if a <= 0.01:
        return
    # position à l'écran : la bulle garde une taille lisible et reste dans le cadre
    x, y = ctx.user_to_device(x, y)
    if tail is not None:
        tail = ctx.user_to_device(*tail)
    w = max(150, len(txt) * size * 0.52 + 70)
    h = size * 1.9 + 30
    x = min(max(x, w / 2 * s + 30), W - w / 2 * s - 30)
    y = min(max(y, h / 2 * s + 440), H - 500)
    ctx.save(); ctx.identity_matrix()
    ctx.translate(x, y); ctx.scale(s * (0.7 + 0.3 * clamp(a * 1.5)), s * (0.7 + 0.3 * clamp(a * 1.5)))
    ink = (0.55, 0.05, 0.05) if red else INK
    fill = (0.12, 0.02, 0.03) if red else (0.97, 0.97, 0.95)
    ctx.push_group()
    n = max(4, int(w / 70))
    blobs = [(-w / 2 + (k + 0.5) * w / n, -h / 2 + 8, h * 0.42) for k in range(n)]
    blobs += [(-w / 2 + (k + 0.5) * w / n, h / 2 - 8, h * 0.42) for k in range(n)]
    blobs += [(-w / 2 + 10, 0, h * 0.5), (w / 2 - 10, 0, h * 0.5)]
    for (bx, by, r) in blobs:
        ctx.new_path(); ctx.arc(bx, by, r, 0, 2 * PI); ctx.set_source_rgb(*ink); ctx.fill()
    for (bx, by, r) in blobs:
        ctx.new_path(); ctx.arc(bx, by, r - 5, 0, 2 * PI); ctx.set_source_rgb(*fill); ctx.fill()
    rrect(ctx, -w / 2 + 6, -h / 2 + 6, w - 12, h - 12, h / 2 - 6); ctx.set_source_rgb(*fill); ctx.fill()
    if tail is not None:
        tx, ty = (tail[0] - x) / s, (tail[1] - y) / s
        for k, r in enumerate((16, 10)):
            u = 0.35 + 0.22 * k
            px, py = lerp((0, h / 2 + 10), (tx, ty), u)
            ctx.new_path(); ctx.arc(px, py, r, 0, 2 * PI); fill_ink(ctx, fill, 4)
    text(ctx, txt, 0, 2, size, RED_T if red else INK)
    if red:
        glow(ctx, 0, 0, w * 0.7, (1, 0.1, 0.1), 0.25)
    ctx.pop_group_to_source(); ctx.paint_with_alpha(clamp(a))
    ctx.restore()


def pop_a(t, t0, d=0.18):
    return clamp((t - t0) / d)


# ------------------------------------------------------------ 1. ouverture : les pensées de la rue
def titles(t):
    return [("#IMAGINE…#", 250, 64), ("*ÉPISODE 4 · LIRE LES PENSÉES*", 330, 42)]


THOUGHTS = [(0.15, "En retard…"), (0.55, "Il me regarde ?"), (0.95, "Pizza ce soir.")]


def sc_cold(ctx, t, dur):
    cam(ctx, kf(t, [(0, 1.25), (dur, 1.38)]), 540, kf(t, [(0, 1030), (dur, 1010)]))
    T.street(ctx, t)
    s = 1.0
    hip = GY_S - 172 * s
    # les passants restent de part et d'autre du héros : leurs bulles ne cachent jamais son visage
    Ja = walker(ctx, P1, kf(t, [(0, 380), (dur, 90)]), hip, t, -1, s * 0.92, hold=hair_hold((0.3, 0.2, 0.1)))
    Jb = walker(ctx, P3, kf(t, [(0, 1060), (dur, 760)]), hip + 10, t + 0.4, -1, s * 0.95)
    Jc = walker(ctx, P2, kf(t, [(0, -120), (dur, 250)]), hip + 20, t + 1, 1, s)
    look = kf(t, [(0, (0.6, 0)), (1.0, (-0.6, -0.2)), (2.0, (0.7, -0.3))])
    sh = 1.3
    Jh = draw_char(ctx, 520, GY_S + 60 - 172 * sh, pose(head=0.15), HERO,
                   face(look=look, wide=0.3, blink=blinkv(t, [2.4])), f=1, s=sh)
    eyes(ctx, Jh, 0.7 + 0.3 * math.sin(t * 7), sh)
    spots = [(250, 520), (830, 640), (300, 800)]
    for (t0, txt), J, (sx, sy) in zip(THOUGHTS, (Ja, Jb, Jc), spots):
        hx, hy = J["head"]
        cloud(ctx, hx, hy - {0: 265, 1: 175, 2: 110}[THOUGHTS.index((t0, txt))], txt, pop_a(t, t0), size=40, tail=(hx, hy - 60))
    T.rain_layer(ctx, t, False)


# ------------------------------------------------------------ 2. les cartes (le doigt hésite)
TAP4 = 1.15


def sc_cards(ctx, t, dur):
    c = (T.CARD_POS[3][0] + T.CW / 2, T.CARD_POS[3][1] + 175)
    zt = clamp((t - (TAP4 + 0.6)) / max(0.3, dur - TAP4 - 0.6))
    z = 1.0 + 7.0 * ease(zt) ** 2.2
    ctx.save()
    if z > 1.001:
        ctx.translate(*c); ctx.scale(z, z); ctx.translate(-c[0], -c[1])
    T.card_bg(ctx, t)
    press = kf(t, [(TAP4 - 0.12, 0), (TAP4, 1), (TAP4 + 0.25, 0.4)])
    for i, t0 in enumerate((-0.30, -0.22, -0.14, -0.06)):
        a, sc = T.pop(t, t0)
        hl = clamp((t - TAP4) / 0.2) if i == 3 else 0.0
        if i == 3:
            sc *= 1 - 0.05 * press
        dim = 0.6 * clamp((t - TAP4) / 0.4) if i != 3 else 0.0
        T.card(ctx, i, t, a, sc, hl, dim=dim, crack=1.0 if i < 3 else 0.0, frozen=0.0 if i == 0 else None)
    if t > TAP4:
        glow(ctx, c[0], c[1], 260 + 120 * clamp((t - TAP4) / 0.6), ORG, 0.8 * clamp((t - TAP4) / 0.3))
    ctx.restore()
    if t < TAP4 + 0.8:
        # le doigt passe au-dessus de « invisible », hésite, puis choisit « pensées »
        tip = kf(t, [(0, (760, 1750)), (0.45, (330, 1240)), (0.75, (360, 1220)), (TAP4 - 0.12, (780, 1196)),
                     (TAP4, (782, 1212)), (TAP4 + 0.3, (840, 1300)), (TAP4 + 0.8, (900, 2400))])
        SF.press_arm(ctx, (tip[0] + 5 * math.sin(t * 3.1), tip[1]), 0.85, come=(1250, 2200))
    if t > TAP4:
        T.snap_fx(ctx, c[0], c[1], (t - TAP4) / 0.35)
        u = (t - TAP4) / 0.8
        if 0 < u < 1:
            ctx.new_path(); ctx.arc(c[0], c[1], 40 + ease(u) * 1600, 0, 2 * PI)
            ctx.set_source_rgba(*ORG, 0.8 * (1 - u)); ctx.set_line_width(6 + 30 * (1 - u)); ctx.stroke()
    if TAP4 <= t < TAP4 + 0.12:
        overlay(ctx, (1, 1, 1), 0.55 * (1 - (t - TAP4) / 0.12))
    overlay(ctx, ORG, 0.6 * clamp((t - (dur - 0.35)) / 0.35))


# ------------------------------------------------------------ 3. le poker
FELT_Y = 1150


def sc_poker(ctx, t, dur):
    cam(ctx, kf(t, [(0, 1.45), (dur, 1.6)]), kf(t, [(0, 540), (dur, 580)]), 1040)
    fill_rect_grad(ctx, -400, -400, 1900, 2800, (0.10, 0.07, 0.06), (0.04, 0.03, 0.03))
    glow(ctx, 540, 700, 520, (1, 0.85, 0.55), 0.35)
    ctx.move_to(380, 380); ctx.line_to(700, 380); ctx.line_to(620, 470); ctx.line_to(460, 470); ctx.close_path()
    fill_ink(ctx, (0.15, 0.35, 0.22), 5)
    s = 1.15
    # l'adversaire, lunettes noires, sûr de lui… dans sa tête, c'est autre chose
    Jo = draw_char(ctx, 790, FELT_Y - 30, sit_pose(arm_l=(1.2, 0.6), arm_r=(1.1, 0.7)), FU.THUG,
                   face(look=(-0.7, 0.1), smile=0.4, brow=0.3), f=-1, s=s)
    hx, hy = Jo["head"]
    rrect(ctx, hx - 52, hy - 18, 70, 24, 8); ctx.set_source_rgb(0.05, 0.05, 0.06); ctx.fill()
    # toi
    win = clamp((t - 2.3) / 0.5)
    Jh = draw_char(ctx, 330, FELT_Y - 30, sit_pose(arm_r=lerp((0.8, 1.0), (1.55, 0.2), clamp((t - 1.7) / 0.4)), head=0.1),
                   HERO, face(look=(0.8, -0.1), smile=0.3 + 0.6 * win, brow=0.4 * win, blink=blinkv(t, [0.5])), f=1, s=s)
    eyes(ctx, Jh, 0.8, s)
    # la table
    ctx.save(); ctx.translate(540, FELT_Y + 40); ctx.scale(1, 0.32)
    ctx.arc(0, 0, 470, 0, 2 * PI); ctx.restore(); fill_ink(ctx, (0.13, 0.42, 0.25), 8)
    for k in range(2):
        rrect(ctx, 680 + k * 50, FELT_Y - 20, 46, 66, 6); fill_ink(ctx, (0.75, 0.15, 0.15), 4)
    # jetons qui glissent vers toi
    gx = lerp(560, 400, ease(win))
    for k in range(7):
        ctx.save(); ctx.translate(gx + (k % 3) * 28, FELT_Y + 40 - (k // 3) * 14); ctx.scale(1, 0.4)
        ctx.arc(0, 0, 24, 0, 2 * PI); ctx.restore()
        fill_ink(ctx, ((0.85, 0.15, 0.15), (0.1, 0.3, 0.8), (0.95, 0.85, 0.3))[k % 3], 4)
    cloud(ctx, hx - 40, hy - 200, "J'ai rien…", pop_a(t, 0.7), size=42, tail=(hx - 10, hy - 70), s=1.0)


# ------------------------------------------------------------ 4. l'entretien
def sc_interview(ctx, t, dur):
    cam(ctx, kf(t, [(0, 1.4), (dur, 1.55)]), kf(t, [(0, 560), (dur, 540)]), 1040)
    fill_rect_grad(ctx, -400, -400, 1900, 1800, (0.80, 0.82, 0.84), (0.66, 0.68, 0.72))
    rrect(ctx, 600, 420, 420, 360, 8); fill_ink(ctx, (0.65, 0.80, 0.95), 8)
    for xx in (810,):
        ctx.move_to(xx, 420); ctx.line_to(xx, 780); stroke_ink(ctx, (0.85, 0.85, 0.88), 8, 12)
    fill_rect_grad(ctx, -400, 1330, 1900, 900, (0.45, 0.42, 0.40), (0.30, 0.28, 0.27))
    s = 1.12
    hired = clamp((t - 2.0) / 0.4)
    Jr = draw_char(ctx, 830, 1180 - 6, sit_pose(arm_l=lerp((0.9, 0.9), (1.5, 0.3), hired), arm_r=(0.8, 1.0)), REC,
                   face(look=(-0.7, 0), smile=0.2 + 0.7 * hired, brow=0.3 * hired, blink=blinkv(t, [1.1])), f=-1, s=s,
                   hold=hair_hold((0.12, 0.08, 0.06)))
    rrect(ctx, 420, 1120, 320, 26, 8); fill_ink(ctx, (0.40, 0.30, 0.22), 5)
    rrect(ctx, 470, 1090, 90, 30, 4); fill_ink(ctx, (0.95, 0.95, 0.92), 3)
    ctx.move_to(580, 1146); ctx.line_to(580, 1330); stroke_ink(ctx, (0.28, 0.22, 0.16), 14, 20)
    talk = 0.5 + 0.5 * math.sin(t * 20) if 1.0 < t < 1.9 else 0.0
    Jh = draw_char(ctx, 280, 1180 - 6, sit_pose(arm_r=lerp((0.8, 1.0), (2.3, -0.6), hired)), HERO,
                   face(look=(0.8, -0.1), smile=0.4 + 0.5 * hired, open=0.4 * talk), f=1, s=s)
    eyes(ctx, Jh, 0.8, s)
    hx, hy = Jr["head"]
    cloud(ctx, hx - 60, hy - 200, "Dis « équipe »…", pop_a(t, 0.25) * (1 - pop_a(t, 1.9)), size=36, tail=(hx - 10, hy - 70))
    cloud(ctx, hx - 40, hy - 200, "Engagé !", pop_a(t, 2.0), size=46, tail=(hx - 10, hy - 70))


# ------------------------------------------------------------ 5. le métro : une pensée qui n'est à personne
PASS_F = {"woman": dict(F=dict(look=(-0.2, 0.6))), "student": dict(F=dict(look=(0, 0.7))),
          "old": dict(F=dict(look=(0.3, 0.4), blink=0.6)), "suit": dict(F=dict(look=(-0.2, 0.8)))}
HEADS = {n: (x, MF.HIP_Y - 212) for n, x in zip(MF.NAMES, MF.SEATS)}
SMALL = {"woman": "Mes clés ?!", "student": "3 arrêts…", "suit": "Réunion demain."}


def sc_metro(ctx, t, dur, red_at=2.6):
    pos, sp = 1500 * t, 1500
    z = kf(t, [(0, 1.15), (red_at, 1.2), (dur, 1.5)])
    MF.car_view(ctx, t, z, 520, kf(t, [(0, 1000), (dur, 900)]), 1.0, pos, sp, MF.NAMES, PASS_F, ())
    fade = 1 - pop_a(t, red_at, 0.4)
    for k, n in enumerate(SMALL):
        hx, hy = HEADS[n]
        cloud(ctx, hx, hy - 150 - 60 * (k % 2), SMALL[n], pop_a(t, 0.2 + 0.3 * k) * fade, size=34, tail=(hx, hy - 50))
    ra = pop_a(t, red_at, 0.35)
    cloud(ctx, 520 + 10 * math.sin(t * 2), 760 + 8 * math.sin(t * 3), "…", ra, size=80, red=True)


# ------------------------------------------------------------ 6. « Je sais que tu m'entends. »
def sc_voice(ctx, t, dur):
    Lt = 0.75 if hashf(int(t * 20)) > 0.9 else 1.0
    F = face(wide=kf(t, [(0, 0.6), (0.6, 1.0)]), brow=-0.7, raise_=0.5, open=0.15, look=kf(t, [(0, (0, 0)), (1.2, (-0.6, -0.3))]))
    MF.hero_view(ctx, t, kf(t, [(0, 2.0), (dur, 2.35)]), 540, 1000, Lt, 1500 * t + 9000, 1500, F)
    ctx.save(); ctx.identity_matrix()
    cloud(ctx, 540, 600, "Je sais que", pop_a(t, 0.15, 0.3), size=60, red=True)
    cloud(ctx, 540, 790, "tu m'entends.", pop_a(t, 0.7, 0.3), size=60, red=True)
    ctx.restore()


# ------------------------------------------------------------ 7. personne… sauf lui
def sc_him(ctx, t, dur, turn_at=1.9):
    pos = 1500 * t + 15000
    k = pop_a(t, turn_at, 0.35)
    faces = {n: dict(F=dict(look=(-0.1, 0.8), blink=0.3)) for n in MF.NAMES}
    faces["suit"] = dict(F=dict(look=lerp((-0.2, 0.8), (0, 0), k), smile=0.8 * k, brow=0.4 * k, wide=0.2 * k), hf=-0.2 * (1 - k))
    if t < turn_at:
        z, cx, cy = kf(t, [(0, 1.15), (turn_at, 1.25)]), kf(t, [(0, 380), (turn_at, 660)]), 1000
    else:
        z, cx, cy = kf(t, [(turn_at, 2.4), (dur, 2.9)]), 840, kf(t, [(turn_at, 980), (dur, 990)])
    MF.car_view(ctx, t, z, cx, cy, 1.0, pos, 1500, MF.NAMES, faces, ())
    if k > 0:
        hx, hy = HEADS["suit"]
        for dx in (-17, 17):
            glow(ctx, hx + dx, hy - 4, 26, ORG, 0.95 * k)
    if turn_at <= t < turn_at + 0.12:
        overlay(ctx, (1, 1, 1), 0.4)


# ------------------------------------------------------------ 8. la poursuite
def runner(ctx, x, hip, t, f, s, F):
    P = walk(t * 13, 1.25)
    P["lean"] = P.get("lean", 0) + 0.18
    return draw_char(ctx, x, hip, P, HERO, F, f=f, s=s)


def suit_stand(ctx, x, hip, s, t, f=-1, smile=0.8):
    J = draw_char(ctx, x, hip, pose(arm_l=(0.12, 0.2), arm_r=(-0.1, 0.2)), SUIT,
                  face(look=(0, 0), smile=smile, brow=0.4), f=f, s=s)
    for dx in (-13, 13):
        glow(ctx, J["head"][0] + dx * s, J["head"][1] - 3 * s, 22 * s, ORG, 0.9)
    return J


def sc_chase(ctx, t, dur, c1=1.5, c2=3.0):
    s = 1.12
    hip = GY_S - 172 * s

    def run1(c, tt):  # tu sors du métro en courant
        cam(c, 1.2, kf(tt, [(0, 300), (c1, 700)]), 1030)
        T.street(c, tt)
        runner(c, kf(tt, [(0, 150), (c1, 820)]), hip, tt, 1, s, face(wide=1.0, brow=-0.6, open=0.3, look=(-0.8, 0)))
        T.rain_layer(c, tt, False)

    def block(c, tt):  # il est déjà devant toi
        T_ = tt + c1
        cam(c, kf(T_, [(c1, 1.3), (c2, 1.45)]), 620, 1030)
        T.street(c, T_ + 2)
        stop = clamp(tt / 0.3)
        x = 470 + 60 * ease(stop)
        runner(c, x, hip, T_ * (1 - stop), 1, s, face(wide=1.0, brow=-0.8, raise_=0.7, open=0.4, look=(0.8, 0)))
        J = suit_stand(c, 860, hip, s, T_)
        cloud(c, J["head"][0], J["head"][1] - 190, "À gauche ?", pop_a(tt, 0.35), size=40, tail=(J["head"][0], J["head"][1] - 70))
        T.rain_layer(c, T_, False)

    def again(c, tt):  # tu repars à gauche… il t'attend
        T_ = tt + c2
        cam(c, kf(T_, [(c2, 1.35), (dur, 1.6)]), kf(T_, [(c2, 520), (dur, 430)]), 1030)
        T.street(c, T_ + 4)
        x = kf(T_, [(c2, 760), (c2 + 0.7, 520), (dur, 500)])
        runner(c, x, hip, T_ * (1 if T_ < c2 + 0.7 else 0.0), -1,
               s, face(wide=1.0, brow=-0.8, raise_=0.7, open=0.4, look=(0.8, 0)))
        J = suit_stand(c, 230, hip, s, T_, f=1)
        cloud(c, J["head"][0] + 30, J["head"][1] - 190, "Trop tard.", pop_a(tt, 0.6), size=44,
              tail=(J["head"][0], J["head"][1] - 70), red=True)
        T.rain_layer(c, T_, False)

    subcut(ctx, t, [(0, run1), (c1, block), (c2, again)])
    for cu in (c1, c2):
        if cu <= t < cu + 0.1:
            overlay(ctx, (1, 1, 1), 0.45)


# ------------------------------------------------------------ 9. ne pense à rien
NOPE = ["Ne pense à rien.", "Ne pense à RIEN.", "La gare…", "NON !"]


def sc_think(ctx, t, dur):
    cam(ctx, 1.0, 540, 960)
    T.street(ctx, t + 9)
    overlay(ctx, (0, 0, 0), 0.25)
    s = 2.3
    hip = 1500
    bob = 10 * math.sin(t * 26)
    J = runner(ctx, 470, hip + bob, t, 1, s, face(wide=1.0, brow=-0.8, raise_=0.7, open=0.35, look=(-0.7, 0)))
    k = min(len(NOPE) - 1, int(t / (dur / len(NOPE))))
    cloud(ctx, 560 + 6 * math.sin(t * 30), 380, NOPE[k], 1.0, size=50, red=(k == len(NOPE) - 1))
    # derrière toi, deux yeux orange
    a = pop_a(t, dur - 1.0, 0.4)
    if a > 0:
        ctx.save(); ctx.identity_matrix()
        glow(ctx, 900, 820, 120, (0, 0, 0), 0.0)
        for dx in (-22, 22):
            glow(ctx, 930 + dx, 820, 34, ORG, 0.95 * a)
        ctx.restore()
    T.rain_layer(ctx, t + 9, False)


# ------------------------------------------------------------ 10. le prix : une chaîne sans fin
def sc_price(ctx, t, dur):
    T.card_bg(ctx, t + 30)
    z = kf(t, [(0, 1.7), (1.4, 1.6), (dur, 0.78)])
    cam(ctx, z, kf(t, [(0, 470), (1.4, 470), (dur, 640)]), 1000)
    hip = 1180
    looks = [P2, P1, HERO, SUIT, P3, REC, P1, P2, P3]
    xs = [-340 + 320 * i for i in range(len(looks))]  # le héros en 300, l'homme en costume en 620
    heads = []
    for L, x in zip(looks, xs):
        hold = hair_hold((0.3, 0.2, 0.1)) if L is P1 else (hair_hold((0.12, 0.08, 0.06)) if L is REC else None)
        F = face(look=(-0.9, 0), brow=-0.3 if L is HERO else 0.1, wide=0.7 if L is HERO else 0.2)
        heads.append(draw_char(ctx, x, hip, pose(arm_l=(0.12, 0.2), arm_r=(-0.1, 0.2)), L, F, f=-1, s=1.0,
                               hold=hold)["head"])
    # chacun lit les pensées de celui qui est devant lui (à gauche) : faisceaux ondulés, de proche en proche
    for j in range(1, len(xs)):
        t0 = 0.25 + (0.0 if j == 3 else 0.55 + 0.28 * abs(j - 3))
        a = pop_a(t, t0, 0.35)
        if a <= 0:
            continue
        (x0, y0), (x1, y1) = heads[j], heads[j - 1]
        xa, xb = x0 - 28, lerp(x0 - 28, x1 + 52, a)
        ctx.new_path()
        for q in range(41):
            xx = lerp(xa, xb, q / 40)
            ctx.line_to(xx, y0 - 4 + 7 * math.sin(xx * 0.08 - t * 14))
        ctx.set_source_rgba(*ORG, 0.85); ctx.set_line_width(6); ctx.stroke()
        for dx in (-16, 14):
            glow(ctx, x0 + dx - 6, y0 - 4, 22, ORG, 0.9 * a)
    hx, hy = heads[2]
    cloud(ctx, hx, hy - 190, "Il m'a trouvé.", pop_a(t, 0.5), size=40, tail=(hx, hy - 60))


# ------------------------------------------------------------ 11. boucle : la carte s'éteint
def sc_loop(ctx, t, dur):
    T.card_bg(ctx, t + 20)
    gone = kf(t, [(0.3, 0), (1.6, 1)])
    for i in range(4):
        T.card(ctx, i, t + 20, 1.0, 1.0 + (0.02 * math.sin(t * 3) if i == 3 else 0), hl=0.5 if i == 3 else 0.0,
               frozen=0.0 if i == 0 else None, crack=1.0 if i < 3 else 0.0)
    x, y = T.CARD_POS[3]
    ctx.arc(x + T.CW / 2, y + 175, 128, 0, 2 * PI); ctx.set_source_rgba(0.11, 0.115, 0.18, gone); ctx.fill()
    tip = kf(t, [(0, (760, 2350)), (0.6, (800, 1260)), (1.6, (820, 1230)), (2.6, (780, 760)), (dur, (560, 1000))])
    SF.press_arm(ctx, (tip[0] + 6 * math.sin(t * 3.1), tip[1]), 0.85, come=(1250, 2200))
    overlay(ctx, (0, 0, 0), 0.35 * clamp((t - 2.2) / 1.0))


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
    if pauses and n > 1:
        cuts, prev = [], 0.0
        for j, w in enumerate(want):
            ok = [p for p in pauses if p > prev + 0.3 and p < d - 0.3 * (len(want) - j)]
            prev = min(ok, key=lambda p: abs(p - w)) if ok else max(w, prev + 0.3)
            cuts.append(prev)
    else:
        cuts = want
    b = [0.0] + cuts + [d]
    return [(max(0.0, at + b[i] - 0.05), at + b[i + 1], chunks[i]) for i in range(n)], at + d


def first_pause(clip, default):
    d, p = clip_info(clip, SCRIPT[clip][1].split("] ")[-1])
    return p[0] if p else default


def build():
    red_at = 0.1 + first_pause("p05", 2.5)           # « … tu entends une pensée qui n'est à personne »
    turn_at = 0.1 + (clip_info("p07", "")[1] or [1.4, 2.4])[-1]  # « … sauf lui »
    d8 = clip_info("p08", SCRIPT["p08"][1])[0]
    plan = [
        (sc_cold, 3.0, [("p01", 0.05, ["Imagine que tu puisses", "lire dans les #pensées.#"])],
         [("rainamb", 0, 3.0), ("pop", 0.15), ("pop", 0.55), ("pop", 0.95)], titles),
        (sc_cards, 2.6, [("p02", 0.0, ["Un regard…", "et tu entends #tout.#"])],
         [("pop", 0.0), ("pop", 0.08), ("pop", 0.16), ("tap", TAP4), ("vision", TAP4), ("rise", 1.8)], titles),
        (sc_poker, 3.2, [("p03", 0.1, ["Au poker, tu sais toujours", "qui #bluffe.#"])],
         [("pop", 0.7), ("whip", 2.3)], None),
        (sc_interview, 3.2, [("p04", 0.1, ["Aux entretiens, tu donnes toujours", "la *bonne réponse.*"])],
         [("pop", 0.25), ("pop", 2.0)], None),
        (lambda c, t, d: sc_metro(c, t, d, red_at), 4.8,
         [("p05", 0.1, ["Puis un soir, dans le métro…", "tu entends une pensée", "qui n'est #à personne.#"])],
         [("engine", 0, 4.8), ("sting", red_at)], None),
        (sc_voice, 2.6, [("p06", 0.15, ["« Je sais que tu #m'entends.# »"])], [("heart", 0.0, 2.6)], None),
        (lambda c, t, d: sc_him(c, t, d, turn_at), 3.4, [("p07", 0.1, ["Tu regardes autour de toi.", "Personne…",
                                                                      "sauf #lui.#"])],
         [("engine", 0, 3.4), ("sting", turn_at)], None),
        (lambda c, t, d: sc_chase(c, t, d, 0.1 + d8 * 0.42, 0.1 + d8 * 0.78), 4.6,
         [("p08", 0.1, ["Lui aussi lit dans les pensées.", "Et il sait déjà", "#où tu vas.#"])],
         [("heart", 0, 4.6), ("whip", 0.1 + d8 * 0.42), ("whip", 0.1 + d8 * 0.78), ("rainamb", 0, 4.6)], None),
        (sc_think, 3.4, [("p09", 0.1, ["Tu cours.", "Mais tu ne peux pas", "t'empêcher de *penser.*"])],
         [("heart", 0, 3.4), ("rainamb", 0, 3.4), ("sting", 2.6)], None),
        (sc_price, 4.4, [("p10", 0.1, ["Chaque fois que tu lis une pensée…", "quelqu'un #lit la tienne.#"])],
         [("rise", 0.2), ("boom", 3.6)], None),
        (sc_loop, 3.3, [("p11", 0.1, ["Alors…", "tu le choisirais *quand même ?*"])], [("crack", 0.4), ("boom", 2.6)],
         titles),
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


FU.SEGS, FU.STARTS, FU.TOTAL, FU.init = SEGS, STARTS, TOTAL, init

if __name__ == "__main__":
    if len(sys.argv) > 2:
        os.makedirs(sys.argv[1], exist_ok=True)
    FU.main()
