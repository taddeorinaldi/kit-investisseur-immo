"""« Imagine… #3 : Devenir invisible » — dessin animé bâton procédural (Une Minute Ailleurs).
Moteur de montage / bruitages / mixage repris d'Imagine #2 (futur.py), scènes propres à l'épisode.

Leçons appliquées (débriefs des 14 et 15 déc. 2026) :
 - action dès l'image 0 (le héros s'efface dans la rue) et cartes réduites à 2,8 s (au lieu de 7,4 s) ;
 - aucune « présentation » vers 10–12 s (chute du métro à cet endroit) : la blague de la tasse, puis le
   retournement (« ton meilleur ami ne te dit pas bonjour ») arrive vers 14 s ;
 - ≈ 42 s, fin qui boucle sur les cartes.

Voix : SCRIPT ci-dessous (audio/v01–v12.mp3). Sans fichier, la durée est estimée (aperçus possibles) ;
avec les fichiers, sous-titres et durées des plans se calent automatiquement sur les voix.
Rendu : python3 invisible.py sortie.mp4   ·   aperçu : python3 invisible.py dossier t1,t2,..."""
import math, os, subprocess, sys
import numpy as np
import cairo

HERE = os.path.dirname(os.path.abspath(__file__))
STUDIO = os.path.dirname(os.path.dirname(HERE))
sys.path.insert(0, os.path.join(STUDIO, "episodes", "imagine02_futur"))
import futur as FU
from futur import *  # noqa: F401,F403  (lib, T, SF, R, overlay, subcut, ...)

HERE = os.path.dirname(os.path.abspath(__file__))  # (écrasé par « from futur import * »)
ADIR = os.path.join(HERE, "audio")
PIERRE, CAMILLE = "tNzBzSLJ9eF9PpvcnIms", "Z9ZHGvFZ90R0h0x1prsJ"
SCRIPT = {  # clip : (voix, texte envoyé à ElevenLabs eleven_v4)
    "v01": (PIERRE, "Imagine que tu puisses devenir invisible."),
    "v02": (PIERRE, "Personne ne te voit. Personne ne t'entend."),
    "v03": (PIERRE, "Au début, tu passes partout. Les files d'attente… les portes… les videurs."),
    "v04": (PIERRE, "Tu fais flotter la tasse de ton meilleur ami. Il hurle. Tu ris."),
    "v05": (PIERRE, "Puis un matin, ce même ami passe devant toi… et ne te dit pas bonjour."),
    "v06": (PIERRE, "[serious] Tu n'étais pas invisible."),
    "v07": (PIERRE, "Ta mère t'ouvre la porte."),
    "v08": (CAMILLE, "[hesitant] Oui ?… Vous cherchez quelqu'un ?"),
    "v09": (PIERRE, "Sur la boîte aux lettres… ton nom s'efface."),
    "v10": (PIERRE, "Chaque fois que tu disparais, le monde t'oublie un peu plus."),
    "v11": (PIERRE, "Aujourd'hui, tu es bien là. Mais plus personne ne te voit."),
    "v12": (PIERRE, "Alors… tu le choisirais quand même ?"),
}
GRN = T.CARDS[2][2]
hashf = T.hashf
FU.ADIR = ADIR
FU.SPEED = 1.04

# ------------------------------------------------------------ personnages
FRIEND = Look((0.22, 0.50, 0.40), legs=(0.15, 0.17, 0.22), hat="hair", hat_col=(0.10, 0.07, 0.05))
BOUNCER = Look((0.08, 0.08, 0.09), legs=(0.08, 0.08, 0.10), hat=None, k=1.16)
P1 = Look((0.42, 0.36, 0.30), legs=(0.15, 0.15, 0.18), hat="hair", hat_col=(0.30, 0.20, 0.10))
P2 = Look((0.20, 0.25, 0.42), legs=(0.12, 0.12, 0.15), hat="cap", hat_col=(0.20, 0.20, 0.25))
P3 = T.CUST
MOM = FU.MOM


def hair_hold(col):
    return lambda c, J, s, l: T.hair_back(c, J, s, col) if l == "back" else None


def ghost_char(ctx, x, y, P, F, f=1, s=1.0, a=1.0, L=HERO, hold=None, t=0.0):
    """Le héros, rendu invisible à a (0 = normal, 1 = silhouette de verre verte)."""
    if a < 0.02:
        return draw_char(ctx, x, y, P, L, F, f=f, s=s, hold=hold)
    ctx.push_group()
    J = draw_char(ctx, x, y, P, L, F, f=f, s=s, hold=hold)
    pat = ctx.pop_group()
    ctx.set_source(pat); ctx.paint_with_alpha(1 - 0.86 * clamp(a))
    ctx.set_source_rgba(*GRN, 0.32 * clamp(a) * (0.85 + 0.15 * math.sin(t * 9))); ctx.mask(pat)
    if 0.05 < a < 0.95:  # étincelles pendant la transition
        rng = np.random.default_rng(int(t * 24))
        hx, hy = J["hip"]
        for _ in range(26):
            px, py = hx + rng.normal(0, 55 * s), hy + rng.uniform(-260, 190) * s
            ctx.arc(px, py, rng.uniform(2, 5) * s, 0, 2 * PI); ctx.set_source_rgba(*GRN, 0.8 * math.sin(PI * a)); ctx.fill()
    return J


def walker(ctx, L, x, hip, t, f, s, F=None, speed=7.0, hold=None):
    draw_char(ctx, x, hip, walk(t * speed, 0.85), L, F or face(look=(0.6, 0.0)), f=f, s=s, hold=hold)


# ------------------------------------------------------------ 1. ouverture : tu t'effaces dans la rue
def titles(t):
    return [("#IMAGINE…#", 250, 64), ("*ÉPISODE 3 · DEVENIR INVISIBLE*", 330, 42)]


def sc_cold(ctx, t, dur):
    cam(ctx, kf(t, [(0, 1.22), (dur, 1.34)]), 540, kf(t, [(0, 1060), (dur, 1040)]))
    T.street(ctx, t)
    s = 1.15
    hip = GY_S - 172 * s
    walker(ctx, P1, kf(t, [(0, 1180), (dur, -150)]), hip, t, -1, s * 0.92)
    a = ease(clamp((t - 0.45) / 0.9))
    P = pose(arm_r=(1.45, 1.25), arm_l=(0.2, 0.3), head=0.25)
    F = face(look=(0.6, 0.5), wide=0.4 + 0.6 * a, brow=-0.3, raise_=0.4 * a, open=0.15 * a, blink=blinkv(t, [0.2]))
    ghost_char(ctx, 520, hip, P, F, f=1, s=s, a=a, t=t)
    # un passant traverse l'endroit où tu te tiens
    walker(ctx, P2, kf(t, [(1.3, -160), (dur, 1000)]), hip, t + 0.3, 1, s)
    T.rain_layer(ctx, t, False)


# ------------------------------------------------------------ 2. les cartes (rapide)
TAP3 = 1.2


def sc_cards(ctx, t, dur):
    c = (T.CARD_POS[2][0] + T.CW / 2, T.CARD_POS[2][1] + 175)
    zt = clamp((t - (TAP3 + 0.6)) / (dur - TAP3 - 0.6))
    z = 1.0 + 7.0 * ease(zt) ** 2.2
    ctx.save()
    if z > 1.001:
        ctx.translate(*c); ctx.scale(z, z); ctx.translate(-c[0], -c[1])
    T.card_bg(ctx, t)
    press = kf(t, [(TAP3 - 0.12, 0), (TAP3, 1), (TAP3 + 0.25, 0.4)])
    for i, t0 in enumerate((-0.30, -0.22, -0.14, -0.06)):
        a, sc = T.pop(t, t0)
        hl = clamp((t - TAP3) / 0.2) if i == 2 else 0.0
        if i == 2:
            sc *= 1 - 0.05 * press
        dim = 0.6 * clamp((t - TAP3) / 0.4) if i != 2 else 0.0
        T.card(ctx, i, t, a, sc, hl, dim=dim, crack=1.0 if i in (0, 1) else 0.0, frozen=0.0 if i == 0 else None)
    if t > TAP3:
        glow(ctx, c[0], c[1], 260 + 120 * clamp((t - TAP3) / 0.6), GRN, 0.8 * clamp((t - TAP3) / 0.3))
    ctx.restore()
    if t < TAP3 + 0.8:
        tip = kf(t, [(0, (760, 1700)), (0.7, (330, 1260)), (TAP3 - 0.1, (302, 1196)), (TAP3, (300, 1212)),
                     (TAP3 + 0.3, (360, 1300)), (TAP3 + 0.8, (700, 2400))])
        SF.press_arm(ctx, (tip[0] + 5 * math.sin(t * 3.1), tip[1]), 0.85, come=(1250, 2200))
    if t > TAP3:
        T.snap_fx(ctx, c[0], c[1], (t - TAP3) / 0.35)
        u = (t - TAP3) / 0.8
        if 0 < u < 1:
            ctx.new_path(); ctx.arc(c[0], c[1], 40 + ease(u) * 1600, 0, 2 * PI)
            ctx.set_source_rgba(*GRN, 0.8 * (1 - u)); ctx.set_line_width(6 + 30 * (1 - u)); ctx.stroke()
    if TAP3 <= t < TAP3 + 0.12:
        overlay(ctx, (1, 1, 1), 0.55 * (1 - (t - TAP3) / 0.12))
    overlay(ctx, GRN, 0.6 * clamp((t - (dur - 0.35)) / 0.35))


# ------------------------------------------------------------ 3. le videur
CLUB_GY = 1330


def club(ctx, t, sway):
    fill_rect_grad(ctx, -400, -400, 1900, 1800, (0.06, 0.05, 0.09), (0.13, 0.10, 0.16))
    for k in range(-4, 14):
        for j in range(0, 22):
            ctx.rectangle(k * 120 + (60 if j % 2 else 0), 300 + j * 52, 114, 46)
            ctx.set_source_rgba(0.25, 0.14, 0.16, 0.22); ctx.fill()
    rrect(ctx, 520, 760, 300, CLUB_GY - 760, 8); fill_ink(ctx, (0.10, 0.07, 0.07), 6)
    glow(ctx, 670, 1050, 260, (1.0, 0.55, 0.85), 0.25)
    rrect(ctx, 545, 785, 250, CLUB_GY - 790, 4); ctx.set_source_rgb(0.85, 0.45, 0.75); ctx.fill()
    fl = 0.85 + 0.15 * (hashf(int(t * 12)) > 0.15)
    text(ctx, "CLUB", 670, 640, 120, (1.0, 0.35, 0.8), alpha=fl)
    glow(ctx, 670, 640, 280, (1.0, 0.3, 0.75), 0.4 * fl)
    fill_rect_grad(ctx, -400, CLUB_GY, 1900, 900, (0.22, 0.22, 0.25), (0.10, 0.10, 0.12))
    # cordon
    for px in (250, 500):
        ctx.move_to(px, CLUB_GY); ctx.line_to(px, CLUB_GY - 150); stroke_ink(ctx, (0.85, 0.72, 0.35), 12, 18)
        ctx.arc(px, CLUB_GY - 158, 14, 0, 2 * PI); fill_ink(ctx, (0.95, 0.82, 0.4), 3)
    sag = 55 + 18 * sway
    ctx.move_to(250, CLUB_GY - 140); ctx.curve_to(330, CLUB_GY - 140 + sag, 420, CLUB_GY - 140 + sag, 500, CLUB_GY - 140)
    stroke_ink(ctx, (0.65, 0.08, 0.12), 13, 19)


def sc_club(ctx, t, dur):
    cam(ctx, kf(t, [(0, 1.08), (dur, 1.2)]), kf(t, [(0, 470), (dur, 600)]), 1000)
    s = 1.1
    hip = CLUB_GY - 172 * s
    hx = kf(t, [(0, -120), (dur * 0.86, 700)])
    near = math.exp(-((hx - 380) / 120) ** 2)
    club(ctx, t, near * math.sin(t * 9))
    # la file d'attente, derrière le cordon
    for x, L, ph in ((80, P1, 0.0), (190, P3, 1.3)):
        draw_char(ctx, x, hip, pose(lean=0.02 * math.sin(t + ph), arm_l=(0.1, 0.4), arm_r=(-0.1, 0.4)), L,
                  face(look=(0.7, 0), blink=blinkv(t + ph, [1.4])), f=1, s=s * 0.95,
                  hold=hair_hold((0.3, 0.2, 0.1)) if L is P1 else None)
    # le videur, bras croisés ; il sent un courant d'air
    puzz = kf(t, [(2.3, 0), (2.7, 1)])
    draw_char(ctx, 900, hip, pose(arm_l=(1.2, 1.9), arm_r=(1.25, 1.85), over=True, head=-0.1 * puzz), BOUNCER,
              face(brow=lerp(0.7, -0.5, puzz), look=lerp((-0.8, 0), (-0.6, -0.4), puzz), wide=0.5 * puzz), f=-1, s=s)
    ghost_char(ctx, hx, hip, walk(t * 7.5, 0.9), face(smile=0.7, look=(0.7, 0)), f=1, s=s, a=1.0, t=t)


# ------------------------------------------------------------ 4. la tasse
def cafe_bg(ctx):
    fill_rect_grad(ctx, -400, -400, 1900, 1800, (0.42, 0.28, 0.20), (0.26, 0.17, 0.13))
    for k in range(-3, 12):
        ctx.rectangle(k * 140, -400, 6, 1800); ctx.set_source_rgba(0, 0, 0, 0.12); ctx.fill()
    rrect(ctx, 150, 520, 360, 300, 10); fill_ink(ctx, (0.75, 0.85, 0.95), 8)
    glow(ctx, 330, 670, 260, (1, 0.9, 0.7), 0.25)
    for xx in (330,):
        ctx.move_to(xx, 520); ctx.line_to(xx, 820); stroke_ink(ctx, (0.35, 0.22, 0.15), 8, 12)
    fill_rect_grad(ctx, -400, 1330, 1900, 900, (0.30, 0.20, 0.14), (0.18, 0.12, 0.09))


def cup(ctx, x, y, ang=0.0, steam_t=None):
    ctx.save(); ctx.translate(x, y); ctx.rotate(ang)
    rrect(ctx, -30, -50, 60, 50, 10); fill_ink(ctx, (0.96, 0.95, 0.92), 4)
    ctx.new_path(); ctx.arc(32, -26, 14, -PI / 2, PI / 2); stroke_ink(ctx, (0.96, 0.95, 0.92), 6, 10)
    ctx.restore()
    if steam_t is not None:
        for k in range(3):
            ph = (steam_t * 0.6 + k / 3) % 1
            ctx.move_to(x - 12 + 12 * k, y - 60 - ph * 90)
            ctx.curve_to(x - 2 + 12 * k, y - 80 - ph * 90, x - 22 + 12 * k, y - 100 - ph * 90, x - 12 + 12 * k, y - 120 - ph * 90)
            ctx.set_source_rgba(1, 1, 1, 0.25 * (1 - ph)); ctx.set_line_width(4); ctx.stroke()


def sit_pose(**kw):
    p = pose(leg_l=(1.45, 1.45), leg_r=(1.35, 1.40), arm_l=(0.9, 0.9), arm_r=(0.8, 1.0))
    p.update(kw)
    return p


def sc_cup(ctx, t, dur):
    shake_ = 9 * math.sin(t * 60) * kf(t, [(3.1, 0), (3.2, 1), (3.75, 0)])
    cam(ctx, kf(t, [(0, 1.25), (3.1, 1.32), (dur, 1.5)]), kf(t, [(0, 560), (dur, 620)]) + shake_, 1050)
    cafe_bg(ctx)
    s = 1.12
    # chaises
    for xx in (250, 830):
        rrect(ctx, xx - 70, 1180, 140, 22, 6); fill_ink(ctx, (0.18, 0.12, 0.09), 4)
        for dx in (-60, 60):
            ctx.move_to(xx + dx, 1202); ctx.line_to(xx + dx, 1330); stroke_ink(ctx, (0.18, 0.12, 0.09), 8, 12)
    scare = kf(t, [(3.05, 0), (3.3, 1)])
    # ton ami
    talk = 0.5 + 0.5 * math.sin(t * 22) if 3.15 < t < 3.9 else 0.0
    draw_char(ctx, 830, 1180 - 6, sit_pose(lean=-0.35 * scare, head=-0.15 * scare,
                                            arm_l=lerp((0.9, 0.9), (2.6, 0.5), scare), arm_r=lerp((0.8, 1.0), (2.4, 0.7), scare)),
              FRIEND, face(look=lerp((-0.6, 0.4), (-0.7, -0.6), clamp((t - 1.2) / 0.3)), wide=scare, brow=-0.5 * scare,
                           raise_=0.6 * scare, open=0.2 * scare + 0.5 * talk * scare), f=-1, s=s, hold=hair_hold((0.10, 0.07, 0.05)))
    # la table
    rrect(ctx, 380, 1120, 320, 26, 8); fill_ink(ctx, (0.55, 0.38, 0.25), 5)
    ctx.move_to(540, 1146); ctx.line_to(540, 1330); stroke_ink(ctx, (0.35, 0.24, 0.16), 14, 20)
    # toi, invisible, tu soulèves la tasse
    lift = ease(clamp((t - 0.6) / 0.9))
    laugh = clamp((t - 3.8) / 0.3)
    J = ghost_char(ctx, 250, 1180 - 6, sit_pose(lean=0.25 - 0.3 * laugh, arm_r=lerp((0.8, 1.0), (1.6, 0.4), lift),
                                                head=-0.2 * laugh),
                   face(smile=0.6 + 0.4 * laugh, open=0.4 * laugh * (0.5 + 0.5 * math.sin(t * 18)), blink=laugh,
                        look=(0.8, -0.3 * lift)), f=1, s=s, a=1.0, t=t)
    cx = lerp(610, J["arm_r"][0] + 25, lift)
    cy = lerp(1120, J["arm_r"][1] + 30, lift) + 8 * math.sin(t * 5) * lift
    cup(ctx, cx, cy, 0.25 * math.sin(t * 3) * lift, steam_t=t)


# ------------------------------------------------------------ 5. un matin : il ne te voit pas
_rm = np.random.default_rng(8)
MBLD = [(x, _rm.uniform(380, 760), _rm.uniform(0.62, 0.80)) for x in range(-500, 1700, 230)]


def morning(ctx, t):
    fill_rect_grad(ctx, -600, -800, 2400, 2000, (0.70, 0.80, 0.90), (1.0, 0.86, 0.72))
    glow(ctx, 860, 520, 420, (1, 0.9, 0.7), 0.35)
    for (bx, h, c) in MBLD:
        ctx.rectangle(bx, 1180 - h, 220, h); ctx.set_source_rgb(c * 0.92, c * 0.9, c * 0.98); ctx.fill()
        for j in range(int(h / 110)):
            for i in range(3):
                rrect(ctx, bx + 25 + i * 65, 1180 - h + 40 + j * 110, 36, 52, 4)
                ctx.set_source_rgba(0.45, 0.55, 0.68, 0.7); ctx.fill()
    fill_rect_grad(ctx, -600, 1180, 2400, GY_S - 1180 + 40, (0.68, 0.66, 0.64), (0.58, 0.56, 0.55))
    ctx.rectangle(-600, GY_S + 30, 2400, 18); ctx.set_source_rgb(0.75, 0.74, 0.72); ctx.fill()
    fill_rect_grad(ctx, -600, GY_S + 48, 2400, 1400, (0.36, 0.36, 0.40), (0.30, 0.30, 0.34))


def sc_friend(ctx, t, dur):
    s = 1.15
    hip = GY_S - 172 * s
    cam(ctx, kf(t, [(0, 1.15), (2.4, 1.22), (3.4, 1.45), (dur, 1.55)]), kf(t, [(0, 560), (3.4, 420), (dur, 400)]),
        kf(t, [(0, 1050), (3.4, 1010)]))
    morning(ctx, t)
    walker(ctx, P3, kf(t, [(0, -200), (dur, 700)]), hip - 10, t + 2, 1, s * 0.85)
    fx = kf(t, [(0, 1250), (dur, -250)])
    wave = kf(t, [(0.7, 0), (1.0, 1), (2.7, 1), (3.3, 0)])
    after = clamp((t - 2.9) / 0.5)
    arm_r = (2.7 + 0.25 * math.sin(t * 14) * wave, 0.3) if wave > 0.05 else (-0.1, 0.2)
    P = pose(arm_r=lerp((-0.1, 0.2), arm_r, wave), head=-0.25 * after)
    F = face(smile=0.9 * (1 - after), open=0.35 * wave * (t < 2.0), brow=-0.5 * after,
             look=(0.7, 0) if fx > 380 else (-0.8, 0.2), blink=blinkv(t, [0.4]))
    ghost_char(ctx, 380, hip, P, F, f=1 if fx > 380 else -1, s=s, a=0.0, t=t)
    walker(ctx, FRIEND, fx, hip, t, -1, s, face(look=(0.6, 0.1)), hold=hair_hold((0.10, 0.07, 0.05)))


def sc_hands(ctx, t, dur):
    s = 2.7
    cam(ctx, kf(t, [(0, 1.0), (dur, 1.08)]), 540, 960)
    morning(ctx, t)
    overlay(ctx, (1, 0.95, 0.9), 0.25)
    P = pose(arm_l=(1.3, 1.3), arm_r=(1.35, 1.2), head=0.3)
    F = face(look=(0.6, 0.7), wide=1.0, brow=-0.6, raise_=0.5, blink=blinkv(t, [1.2]))
    ghost_char(ctx, 470, 1000 + 120 * s * 0.5, P, F, f=1, s=s, a=0.0, t=t)


# ------------------------------------------------------------ 6. ta mère
def sc_door(ctx, t, dur):
    cam(ctx, kf(t, [(0, 1.12), (dur, 1.32)]), kf(t, [(0, 560), (dur, 620)]), 1020)
    fill_rect_grad(ctx, -400, -400, 1900, 1800, (0.55, 0.50, 0.42), (0.42, 0.38, 0.32))
    fill_rect_grad(ctx, -400, 1330, 1900, 900, (0.30, 0.26, 0.22), (0.20, 0.17, 0.15))
    # encadrement + intérieur chaud
    rrect(ctx, 600, 680, 330, 650, 6); fill_ink(ctx, (0.25, 0.18, 0.12), 8)
    open_ = ease(clamp((t - 0.25) / 0.7))
    rrect(ctx, 615, 695, 300, 635, 2); ctx.set_source(vgrad(ctx, 0, 695, 0, 1330, [(0, 1, 0.85, 0.6), (1, 0.8, 0.55, 0.35)])); ctx.fill()
    glow(ctx, 765, 900, 300, (1, 0.85, 0.6), 0.25 * open_)
    s = 1.15
    hip = 1330 - 172 * s
    talk = env_at(FU.ENV.get("v08", np.zeros(1)), t - CUE_V08)
    if open_ > 0.3:
        draw_char(ctx, 760, hip, pose(arm_l=(0.5, 0.6), arm_r=(0.3, 0.4)), MOM,
                  face(open=clamp(talk * 0.9), brow=lerp(0.0, -0.45, clamp((t - 1.8) / 0.4)), smile=0.35,
                       look=(-0.7, 0), blink=blinkv(t, [2.6])), f=-1, s=s, hold=FU.mom_hold)
    # la porte qui pivote
    dw = 300 * (1 - 0.82 * open_)
    ctx.move_to(615, 695); ctx.line_to(615 + dw, 695 + 30 * open_); ctx.line_to(615 + dw, 1330 - 20 * open_); ctx.line_to(615, 1330)
    ctx.close_path(); fill_ink(ctx, (0.45, 0.20, 0.14), 6)
    text(ctx, "12", 615 + dw * 0.5, 820, 54 * (1 - 0.6 * open_) + 1, (0.9, 0.8, 0.5))
    F = face(look=(0.7, -0.1), smile=0.6 * (1 - clamp((t - 2.0) / 0.4)), wide=clamp((t - 2.2) / 0.4) * 0.9,
             brow=-0.5 * clamp((t - 2.2) / 0.4), blink=blinkv(t, [0.9]))
    ghost_char(ctx, 420, hip, pose(arm_l=(0.1, 0.3), arm_r=(0.4, 0.6)), F, f=1, s=s, a=0.0, t=t)


# ------------------------------------------------------------ 7. la boîte aux lettres
NAMES_BOX = ["M. DUPONT", "S. MARTIN", "A. N'DIAYE", "J. LEROY", "L. ROSSI", "C. BERNARD"]
MINE = 3


def sc_name(ctx, t, dur):
    cam(ctx, kf(t, [(0, 1.0), (0.6, 1.0), (dur, 1.6)]), kf(t, [(0, 540), (dur, 720)]), kf(t, [(0, 980), (dur, 1080)]))
    fill_rect_grad(ctx, -300, -300, 1700, 2600, (0.42, 0.40, 0.38), (0.30, 0.29, 0.28))
    for k, nm in enumerate(NAMES_BOX):
        x, y = 150 + (k % 2) * 400, 600 + (k // 2) * 300
        rrect(ctx, x, y, 380, 270, 10); fill_ink(ctx, (0.55, 0.57, 0.60), 6)
        rrect(ctx, x + 30, y + 40, 320, 30, 8); ctx.set_source_rgb(0.15, 0.15, 0.17); ctx.fill()
        rrect(ctx, x + 50, y + 160, 280, 64, 4); fill_ink(ctx, (0.96, 0.95, 0.90), 3)
        shown = nm
        if k == MINE:
            e = clamp((t - 0.8) / 1.9)
            n = len(nm) - int(round(e * len(nm)))
            if 0 < e < 1 and hashf(int(t * 25)) > 0.7:
                n = max(0, n - 1)
            shown = nm[:n]
            glow(ctx, x + 190, y + 192, 200, GRN, 0.25 * math.sin(PI * e))
        if shown:
            text(ctx, shown, x + 190, y + 192, 40, (0.12, 0.12, 0.14))


# ------------------------------------------------------------ 8. le prix : le monde t'oublie
PORTS = [((210, 640), FRIEND), ((870, 640), MOM), ((160, 1180), P1), ((920, 1180), P2), ((540, 470), P3)]
CUT = [0.5, 1.15, 1.8, 2.45, 3.1]


def sc_price(ctx, t, dur):
    T.card_bg(ctx, t + 30)
    hero_c = (540, 1000)
    a = kf(t, [(0.3, 0), (3.6, 0.85)])
    for k, ((x, y), L) in enumerate(PORTS):
        c = CUT[k]
        cut = clamp((t - c) / 0.25)
        if cut < 1:
            ctx.move_to(*hero_c); ctx.line_to(x, y)
            ctx.set_source_rgba(*GRN, 0.55 * (1 - cut)); ctx.set_line_width(5); ctx.stroke()
        if 0 < t - c < 0.3:
            T.snap_fx(ctx, lerp(hero_c, (x, y), 0.5)[0], lerp(hero_c, (x, y), 0.5)[1], (t - c) / 0.3)
        ctx.save()
        ctx.arc(x, y, 115, 0, 2 * PI); ctx.set_source_rgb(0.12, 0.12, 0.17); ctx.fill_preserve(); ctx.clip()
        turn = ease(clamp((t - c) / 0.4))
        sc_ = 1.25
        hold = hair_hold((0.10, 0.07, 0.05)) if L is FRIEND else FU.mom_hold if L is MOM else None
        draw_char(ctx, x, y + 235, pose(), L, face(look=lerp((0, 0), (0.9, 0), turn), smile=0.5 * (1 - turn)),
                  f=1 if k % 2 == 0 else -1, s=sc_, hold=hold)
        ctx.restore()
        ctx.new_path(); ctx.arc(x, y, 115, 0, 2 * PI)
        ctx.set_source_rgba(*lerp((0.8, 0.85, 1.0), (0.3, 0.3, 0.35), turn), 0.9); ctx.set_line_width(6); ctx.stroke()
        if turn > 0:
            ctx.new_path(); ctx.arc(x, y, 113, 0, 2 * PI); ctx.set_source_rgba(0.05, 0.05, 0.08, 0.55 * turn); ctx.fill()
    s = 1.3
    ghost_char(ctx, hero_c[0], 1176, pose(arm_l=(0.15, 0.3), arm_r=(-0.12, 0.3)),
               face(look=(0, 0.2), brow=-0.5, wide=0.4, blink=blinkv(t, [1.6])), f=1, s=s, a=a, t=t)


# ------------------------------------------------------------ 9. le banc : tu es là, personne ne te voit
def sc_bench(ctx, t, dur):
    cam(ctx, kf(t, [(0, 1.15), (dur, 1.6)]), kf(t, [(0, 540), (dur, 560)]), kf(t, [(0, 1060), (dur, 1080)]))
    T.street(ctx, t + 5)
    s = 1.12
    hip = GY_S - 172 * s
    walker(ctx, P1, kf(t, [(0, 1250), (dur, -200)]), hip - 20, t, -1, s * 0.85, hold=hair_hold((0.3, 0.2, 0.1)))
    rrect(ctx, 400, 1190, 300, 24, 6); fill_ink(ctx, (0.35, 0.25, 0.18), 4)
    rrect(ctx, 400, 1120, 300, 18, 6); fill_ink(ctx, (0.35, 0.25, 0.18), 4)
    for xx in (420, 680):
        ctx.move_to(xx, 1214); ctx.line_to(xx, GY_S + 20); stroke_ink(ctx, (0.15, 0.15, 0.17), 9, 13)
    up = kf(t, [(1.6, 0), (2.2, 1)])
    ghost_char(ctx, 550, 1190 - 6, sit_pose(lean=0.35 - 0.25 * up, head=0.35 - 0.3 * up),
               face(look=(0.2, 0.5 - 0.5 * up), brow=-0.5, blink=blinkv(t, [0.8, 3.2])), f=1, s=s, a=0.0, t=t)
    walker(ctx, P2, kf(t, [(0, -250), (dur, 1300)]), hip + 40, t + 1, 1, s * 1.12)
    T.rain_layer(ctx, t + 5, False)
    ctx.save(); ctx.identity_matrix(); overlay(ctx, (0, 0, 0), 0.4 * clamp((t - (dur - 1.0)) / 1.0)); ctx.restore()


# ------------------------------------------------------------ 10. boucle : la carte se vide
def sc_loop(ctx, t, dur):
    T.card_bg(ctx, t + 20)
    gone = kf(t, [(0.3, 0), (1.6, 1)])
    for i in range(4):
        T.card(ctx, i, t + 20, 1.0, 1.0 + (0.02 * math.sin(t * 3) if i == 2 else 0), hl=0.5 if i == 2 else 0.0,
               frozen=0.0 if i == 0 else None, crack=1.0 if i in (0, 1) else 0.0)
    x, y = T.CARD_POS[2]
    ctx.arc(x + T.CW / 2, y + 175, 128, 0, 2 * PI); ctx.set_source_rgba(0.11, 0.115, 0.18, gone); ctx.fill()
    tip = kf(t, [(0, (760, 2350)), (0.6, (780, 1260)), (1.6, (330, 1230)), (2.6, (320, 760)), (dur, (560, 1000))])
    SF.press_arm(ctx, (tip[0] + 6 * math.sin(t * 3.1), tip[1]), 0.85, come=(1250, 2200))
    overlay(ctx, (0, 0, 0), 0.35 * clamp((t - 2.2) / 1.0))


# ------------------------------------------------------------ montage (calé sur les voix)
CUE_V08 = 1.75


def clip_info(clip, text_):
    """(durée, [débuts de parole]) du clip ; estimation si la voix n'existe pas encore."""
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
    """Sous-titres d'un clip : coupe aux pauses de la voix si leur nombre colle, sinon au prorata des lettres."""
    txt = SCRIPT[clip][1].split("] ")[-1]
    d, pauses = clip_info(clip, txt)
    n = len(chunks)
    if pauses is not None and len(pauses) >= n - 1 and n > 1:
        # garde les n-1 pauses les plus proches du prorata des lettres
        tot = sum(len(c) for c in chunks)
        want, acc = [], 0
        for c in chunks[:-1]:
            acc += len(c); want.append(d * acc / tot)
        cuts, prev = [], 0.0
        for j, w in enumerate(want):
            ok = [p for p in pauses if p > prev + 0.3 and p < d - 0.3 * (len(want) - j)]
            prev = min(ok, key=lambda p: abs(p - w)) if ok else max(w, prev + 0.3)
            cuts.append(prev)
    else:
        tot = sum(len(c) for c in chunks)
        cuts, acc = [], 0
        for c in chunks[:-1]:
            acc += len(c); cuts.append(d * acc / tot)
    bounds = [0.0] + cuts + [d]
    return [(max(0.0, at + bounds[i] - 0.05), at + bounds[i + 1], chunks[i]) for i in range(n)], at + d


PLAN = [  # (scène, durée mini, [(clip, départ, découpage des sous-titres)], bruitages, titres)
    (sc_cold, 3.2, [("v01", 0.05, ["Imagine que tu puisses", "devenir #invisible.#"])],
     [("rainamb", 0, 3.2), ("vision", 0.45)], titles),
    (sc_cards, 2.8, [("v02", 0.0, ["Personne ne *te voit.*", "Personne ne #t'entend.#"])],
     [("pop", 0.0), ("pop", 0.08), ("pop", 0.16), ("tap", TAP3), ("vision", TAP3), ("rise", 1.9)], titles),
    (sc_club, 5.0, [("v03", 0.1, ["Au début, tu passes *partout.*", "Les files d'attente…", "les portes…",
                                  "les #videurs.#"])], [("pass", 2.2)], None),
    (sc_cup, 3.8, [("v04", 0.1, ["Tu fais flotter la tasse", "de ton *meilleur ami.*", "Il #hurle.#", "Tu ris."])],
     [("whip", 3.1), ("sting", 3.15)], None),
    (sc_friend, 5.0, [("v05", 0.1, ["Puis un matin,", "ce même ami passe devant toi…", "et ne te dit #pas bonjour.#"])],
     [("pass", 2.4)], None),
    (sc_hands, 2.4, [("v06", 0.1, ["Tu n'étais *pas* invisible."])], [("sting", 0.1)], None),
    (sc_door, 4.6, [("v07", 0.1, ["Ta mère t'ouvre la porte."]),
                    ("v08", CUE_V08, ["« Oui ?… »", "« Vous cherchez #quelqu'un ?# »"])], [("tap", 0.25)], None),
    (sc_name, 3.6, [("v09", 0.1, ["Sur la boîte aux lettres…", "ton nom #s'efface.#"])], [("drip", 0, 3.6)], None),
    (sc_price, 4.2, [("v10", 0.1, ["Chaque fois que tu *disparais,*", "le monde t'oublie", "#un peu plus.#"])],
     [("crack", c) for c in CUT] + [("boom", 3.6)], None),
    (sc_bench, 4.6, [("v11", 0.1, ["Aujourd'hui, tu es *bien là.*", "Mais plus personne", "#ne te voit.#"])],
     [("rainamb", 0, 4.6), ("heart", 0.2, 4.4)], None),
    (sc_loop, 3.3, [("v12", 0.1, ["Alors…", "tu le choisirais *quand même ?*"])], [("crack", 0.4), ("boom", 2.6)], titles),
]

SEGS = []
for fn, dmin, lines, sfx, ttl in PLAN:
    subs, cues, end = [], [], 0.0
    for clip, at, chunks in lines:
        sb, e = lay(clip, at, chunks)
        subs += sb; cues.append((clip, at)); end = max(end, e)
    dur = max(dmin, end + 0.25)
    seg = dict(fn=fn, dur=dur, cues=cues, sfx=sfx, subs=subs)
    if ttl:
        seg["titles"] = ttl
    SEGS.append(seg)
NB = " "
for S in SEGS:
    S["subs"] = [(a, b, x.replace(" ?", NB + "?").replace(" !", NB + "!").replace(" »", NB + "»").replace("« ", "«" + NB))
                 for (a, b, x) in S["subs"]]
STARTS, TOTAL = [], 0.0
for i, s in enumerate(SEGS):
    STARTS.append(TOTAL)
    TOTAL += s["dur"] - (FU.XF if i < len(SEGS) - 1 else 0)


def init():
    f = os.path.join(ADIR, "v08.mp3")
    FU.ENV["v08"] = envelope(f) if os.path.exists(f) else np.zeros(1)


FU.SEGS, FU.STARTS, FU.TOTAL, FU.init = SEGS, STARTS, TOTAL, init
init()

if __name__ == "__main__":
    if len(sys.argv) > 2:
        os.makedirs(sys.argv[1], exist_ok=True)
    FU.main()
