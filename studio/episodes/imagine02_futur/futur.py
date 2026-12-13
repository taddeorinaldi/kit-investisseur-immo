"""« Imagine… #2 : Voir le futur » — dessin animé bâton procédural (Une Minute Ailleurs).
Narrateur Pierre (f01–f12), Emilio (f04), Peter (f09). Musique réutilisée, bruitages synthétisés.
Rendu : python3 futur.py sortie.mp4   ·   aperçu : python3 futur.py x t1,t2,..."""
import math, os, subprocess, sys, wave
from multiprocessing import Pool
import numpy as np
import cairo
from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__))
STUDIO = os.path.dirname(os.path.dirname(HERE))
sys.path.insert(0, os.path.join(STUDIO, "pouvoir"))
sys.path.insert(0, os.path.join(STUDIO, "bouton"))
sys.path.insert(0, os.path.join(STUDIO, "stick"))
from lib import *
import render as R
import film as SF
import temps as T

ADIR = os.path.join(HERE, "audio")
MUSIC = os.path.join(STUDIO, "bouton", "audio", "musique.mp3")
CAP_Y = 1560
SPEED = 1.04
XF = 0.12
ENV = {}
VIO = (0.72, 0.45, 1.0)

overlay, desat, shock, snap_fx, subcut = T.overlay, T.desat, T.shock, T.snap_fx, T.subcut
GY_S, GY_R = T.GY_S, T.GY_R

# ------------------------------------------------------------ personnages
HERO_OLD = Look(RED, hat="beanie", stripe=True, old=True)
THUG = Look((0.18, 0.20, 0.25), legs=(0.11, 0.11, 0.13), hat="beanie", hat_col=(0.08, 0.08, 0.09))
GHOST = Look((0.62, 0.42, 0.95), legs=(0.55, 0.38, 0.88), hat="beanie", hat_col=(0.55, 0.38, 0.88))
CHILD = Look((0.95, 0.72, 0.18), legs=(0.22, 0.30, 0.55), hat="cap", hat_col=(0.18, 0.38, 0.78), k=0.68)
MOM = Look((0.58, 0.24, 0.42), legs=(0.16, 0.16, 0.2), hat="hair", hat_col=(0.12, 0.09, 0.07))
DOC = Look((0.93, 0.93, 0.91), legs=(0.26, 0.28, 0.34), hat=None, old=True)


def mom_hold(c, J, s, l):
    if l == "back":
        T.hair_back(c, J, s, (0.12, 0.09, 0.07))


def hero(ctx, x, y, P, F, f=1, s=1.0, age=0.0, hold=None):
    """Le héros, vieilli de 0 (25 ans) à 1 (70 ans) par fondu vers la version âgée."""
    if age < 0.98:
        J = draw_char(ctx, x, y, P, HERO, F, f=f, s=s, hold=hold)
    if age > 0.02:
        ctx.push_group()
        J = draw_char(ctx, x, y, P, HERO_OLD, F, f=f, s=s, hold=hold)
        ctx.pop_group_to_source(); ctx.paint_with_alpha(clamp(age))
    return J


def ghost(ctx, a, fn):
    if a > 0.01:
        ctx.push_group(); fn(); ctx.pop_group_to_source(); ctx.paint_with_alpha(clamp(a))


# ------------------------------------------------------------ l'effet « vision »
def vision_fx(ctx, k, t):
    """Le futur : image violacée, lignes de balayage, bords lumineux, compteur +10 s."""
    if k <= 0.003:
        return
    ctx.save(); ctx.identity_matrix()
    ctx.set_operator(cairo.OPERATOR_HSL_SATURATION)
    ctx.set_source_rgba(0.5, 0.5, 0.5, 0.75 * clamp(k)); ctx.paint()
    ctx.set_operator(cairo.OPERATOR_OVER)
    ctx.set_source_rgba(0.42, 0.20, 0.75, 0.26 * clamp(k)); ctx.paint()
    for y in range(0, H, 8):
        ctx.rectangle(0, y, W, 2); ctx.set_source_rgba(1, 1, 1, 0.035 * k); ctx.fill()
    g = cairo.RadialGradient(W / 2, H / 2, 500, W / 2, H / 2, 1150)
    g.add_color_stop_rgba(0, *VIO, 0); g.add_color_stop_rgba(1, *VIO, 0.45 * k)
    ctx.rectangle(0, 0, W, H); ctx.set_source(g); ctx.fill()
    fl = 0.75 + 0.25 * math.sin(t * 23)
    rrect(ctx, 380, 410, 320, 74, 37); ctx.set_source_rgba(0.08, 0.03, 0.16, 0.65 * k); ctx.fill()
    text(ctx, "VISION  +10 s", 540, 447, 40, (0.92, 0.82, 1.0), alpha=k * fl)
    ctx.restore()


def rewind_fx(ctx, u):
    """Retour au présent : éclair blanc-violet et traits horizontaux."""
    if 0 <= u < 1:
        ctx.save(); ctx.identity_matrix()
        overlay(ctx, (0.95, 0.9, 1.0), 0.65 * (1 - u))
        rng = np.random.default_rng(int(u * 30))
        for _ in range(22):
            y = rng.uniform(0, H)
            ctx.rectangle(0, y, W, rng.uniform(2, 9)); ctx.set_source_rgba(*VIO, 0.5 * (1 - u)); ctx.fill()
        ctx.restore()


def eye_glint(ctx, J, a, s):
    if a > 0.01:
        x, y = J["head"]
        glow(ctx, x + 12 * s, y - 2 * s, 34 * s, VIO, 0.9 * a)


# ------------------------------------------------------------ 1. intro : les cartes
TAP = 4.45


def title_intro(t):
    out = [("#IMAGINE…#", 250, 64)]
    if t > TAP:
        out.append(("*ÉPISODE 2 · VOIR LE FUTUR*", 330, 42))
    return out


def sc_intro(ctx, t, dur):
    eye = (780, 695)
    zt = clamp((t - (TAP + 0.9)) / (dur - TAP - 0.9))
    z = 1.0 + 9.0 * ease(zt) ** 2.2
    ctx.save()
    if z > 1.001:
        ctx.translate(*eye); ctx.scale(z, z); ctx.translate(-eye[0], -eye[1])
    T.card_bg(ctx, t)
    press = kf(t, [(TAP - 0.15, 0), (TAP, 1), (TAP + 0.25, 0.4)])
    for i, t0 in enumerate((-0.30, -0.18, -0.06, 0.06)):
        a, sc = T.pop(t, t0)
        hl = max(clamp((t - TAP) / 0.2), 0.3 * (0.5 + 0.5 * math.sin(t * 5))) if i == 1 else 0.0
        if i == 1:
            sc *= 1 - 0.05 * press
        dim = 0.6 * clamp((t - TAP) / 0.4) if i != 1 else 0.0
        T.card(ctx, i, t, a, sc, hl, dim=dim, crack=1.0 if i == 0 else 0.0, frozen=0.0 if i == 0 else None)
    if t > TAP:
        glow(ctx, eye[0], eye[1], 260 + 120 * clamp((t - TAP) / 0.6), VIO, 0.85 * clamp((t - TAP) / 0.3))
    ctx.restore()
    if t < TAP + 1.2:
        tip = kf(t, [(0, (720, 1520)), (0.8, (330, 1240)), (1.6, (790, 1240)), (2.5, (320, 760)),
                     (3.5, (790, 700)), (TAP - 0.12, (782, 690)), (TAP, (780, 712)), (TAP + 0.3, (820, 790)),
                     (TAP + 1.2, (1000, 2400))])
        tip = (tip[0] + 6 * math.sin(t * 3.1), tip[1] + 5 * math.cos(t * 2.3))
        SF.press_arm(ctx, tip, 0.85, come=(1250, 2200))
    if t > TAP:
        snap_fx(ctx, 780, 700, (t - TAP) / 0.35)
        ctx.save()
        for k, a in ((1.0, 0.8), (0.7, 0.4)):
            u = (t - TAP) / 0.9
            if 0 < u < 1:
                ctx.new_path(); ctx.arc(780, 700, 40 + ease(u) * 1700 * k, 0, 2 * PI)
                ctx.set_source_rgba(*VIO, a * (1 - u)); ctx.set_line_width(6 + 30 * (1 - u)); ctx.stroke()
        ctx.restore()
    if TAP <= t < TAP + 0.12:
        overlay(ctx, (1, 1, 1), 0.6 * (1 - (t - TAP) / 0.12))
    overlay(ctx, VIO, 0.85 * clamp((t - (dur - 0.45)) / 0.45))


# ------------------------------------------------------------ 2. la rue : le pot de fleurs
POT_X = 590
BALC_Y = 800


def balcony(ctx, pot=True):
    rrect(ctx, POT_X - 150, BALC_Y + 40, 300, 22, 4); fill_ink(ctx, (0.30, 0.30, 0.34), 4)
    for k in range(9):
        xx = POT_X - 140 + k * 35
        ctx.move_to(xx, BALC_Y + 40); ctx.line_to(xx, BALC_Y - 30); stroke_ink(ctx, (0.22, 0.22, 0.25), 5, 8)
    ctx.move_to(POT_X - 150, BALC_Y - 30); ctx.line_to(POT_X + 150, BALC_Y - 30); stroke_ink(ctx, (0.22, 0.22, 0.25), 8, 12)
    rrect(ctx, POT_X + 60, BALC_Y - 240, 120, 200, 6); ctx.set_source_rgb(1, 0.8, 0.5); ctx.fill()
    if pot:
        flowerpot(ctx, POT_X, BALC_Y - 30, 0.0)


def flowerpot(ctx, x, y, ang):
    ctx.save(); ctx.translate(x, y); ctx.rotate(ang)
    for k, (dx, c) in enumerate(((-26, (0.9, 0.25, 0.35)), (2, (1.0, 0.75, 0.2)), (26, (0.85, 0.3, 0.6)))):
        ctx.move_to(dx * 0.5, -60); ctx.line_to(dx, -105 - 8 * k % 2); stroke_ink(ctx, (0.25, 0.55, 0.25), 5, 8)
        ctx.arc(dx, -110 - 8 * (k % 2), 14, 0, 2 * PI); fill_ink(ctx, c, 3)
    ctx.move_to(-40, -62); ctx.line_to(40, -62); ctx.line_to(30, 0); ctx.line_to(-30, 0); ctx.close_path()
    fill_ink(ctx, vgrad(ctx, 0, -62, 0, 0, [(0, 0.80, 0.42, 0.26), (1, 0.58, 0.28, 0.17)]), 4)
    ctx.restore()


def crash(ctx, x, y, u, a=1.0):
    """Éclats du pot : u = temps depuis l'impact (s)."""
    if u < 0:
        return
    rng = np.random.default_rng(21)
    for _ in range(26):
        vx, vy = rng.uniform(-420, 420), rng.uniform(-520, -120)
        px = x + vx * min(u, 0.8); py = min(y, y + vy * min(u, 0.8) + 1400 * min(u, 0.8) ** 2)
        sz = rng.uniform(6, 16)
        ctx.save(); ctx.translate(px, py); ctx.rotate(rng.uniform(0, 6) + u * 6 * (1 - min(u, 0.8)))
        ctx.rectangle(-sz / 2, -sz / 3, sz, sz * 0.66)
        ctx.restore(); ctx.set_source_rgba(*((0.72, 0.36, 0.22) if rng.random() < 0.6 else (0.25, 0.18, 0.12)), a); ctx.fill()
    ctx.save(); ctx.translate(x, y + 4); ctx.scale(1, 0.22); ctx.arc(0, 0, 70 * min(1, u * 6), 0, 2 * PI); ctx.restore()
    ctx.set_source_rgba(0.25, 0.18, 0.12, 0.9 * a); ctx.fill()


V1 = (0.30, 1.75)      # la vision
FALL_V = (0.95, 1.40)  # chute dans la vision
FALL_R = (3.30, 3.85)  # chute réelle


def sc_pot(ctx, t, dur):
    inv = V1[0] <= t < V1[1]
    vk = clamp((t - V1[0]) / 0.2) * (1 - clamp((t - (V1[1] - 0.12)) / 0.12)) if t < V1[1] else 0.0
    cam(ctx, kf(t, [(0, 1.18), (dur, 1.28)]), kf(t, [(0, 470), (dur, 520)]), kf(t, [(0, 1030), (dur, 1010)]))
    T.street(ctx, t)
    s = 1.15
    hip = GY_S - 172 * s
    if inv:
        balcony(ctx, pot=t < FALL_V[0])
        hx = kf(t, [(V1[0], 300), (FALL_V[1], POT_X - 10)])
        hit = t >= FALL_V[1]
        P = walk(t * 7.0, 0.9) if not hit else pose(lean=-0.6, arm_l=(2.6, 0.4), arm_r=(2.4, 0.5), leg_l=(0.5, 0.2))
        F = face(look=(0.6, -0.1)) if not hit else face(blink=1.0, brow=-0.6, open=0.5)
        hero(ctx, hx, hip + (40 if hit else 0), P, F, f=1, s=s)
        if t < FALL_V[1]:
            u = clamp((t - FALL_V[0]) / (FALL_V[1] - FALL_V[0]))
            flowerpot(ctx, POT_X, lerp(BALC_Y - 30, hip - 70, u ** 2), u * 2.0)
        else:
            crash(ctx, POT_X - 10, hip - 40, t - FALL_V[1])
        T.rain_layer(ctx, t, False)
        vision_fx(ctx, vk, t)
        return
    balcony(ctx, pot=t < FALL_R[0])
    hx = kf(t, [(0, 230), (V1[0], 260), (V1[1], 380), (2.85, 470), (3.15, 380)])
    stop = clamp((t - 2.85) / 0.3)
    P = walk(t * 7.0, 0.9 * (1 - stop)) if t < 3.15 else pose(lean=-0.08, head=-0.35, arm_r=(0.4, 0.5))
    look = (0.5, -0.1) if t < 2.7 else (0.3, -1.0)
    F = face(look=look, smile=clamp((t - 4.0) / 0.4) * 0.8, blink=blinkv(t, [2.2, 4.6]))
    J = hero(ctx, hx, hip, P, F, f=1 if t < 2.95 or t > 3.2 else -1, s=s)
    eye_glint(ctx, J, kf(t, [(2.6, 0), (2.8, 1), (3.5, 0)]), s)
    if t < FALL_R[1]:
        u = clamp((t - FALL_R[0]) / (FALL_R[1] - FALL_R[0]))
        flowerpot(ctx, POT_X, lerp(BALC_Y - 30, GY_S + 20, u ** 2), u * 2.4)
    else:
        crash(ctx, POT_X, GY_S + 22, t - FALL_R[1])
    T.rain_layer(ctx, t, False)
    rewind_fx(ctx, (t - V1[1]) / 0.35)


# ------------------------------------------------------------ 3. la bagarre
PUNCH = [2.05, 2.85, 3.65]
FALL0 = 3.8


def punch_amt(t):
    v = 0.0
    for p in PUNCH:
        v = max(v, kf(t, [(p - 0.14, 0), (p, 1), (p + 0.22, 0)]))
    return v


def thug_pose(pa, lean_extra=0.0):
    return pose(lean=0.12 + 0.25 * pa + lean_extra, head=-0.05,
                arm_r=lerp((1.0, 1.9), (1.62, 0.02), pa), arm_l=(1.2, 1.7),
                leg_l=(0.35, 0.1), leg_r=(-0.25, 0.05))


def sc_fight(ctx, t, dur):
    shake = math.sin(t * 70) * 12 * clamp(1 - (t - 4.45) / 0.25) if t > 4.45 else 0
    cam(ctx, kf(t, [(0, 1.30), (1.5, 1.42), (dur, 1.48)]), 560 + shake, 1010)
    T.street(ctx, t + 9)
    s = 1.15
    hip = GY_S - 172 * s
    talk = env_at(ENV["f04"], t - 0.1)
    tx = kf(t, [(0, 860), (1.3, 690)])
    walking = t < 1.3
    # le voyou
    if t < FALL0:
        P = walk(t * 7, 0.8) if walking else thug_pose(punch_amt(t))
        if walking:
            P["arm_r"] = (1.5, 0.1)
        hold = (lambda c, J, sc, l: SF.finger(c, J, sc) if l == "front" else None) if walking else None
        draw_char(ctx, tx, hip, P, THUG, face(open=clamp(talk * 0.9), brow=0.8, look=(-0.6, 0)), f=-1, s=s, hold=hold)
    else:
        u = clamp((t - FALL0) / 0.6)
        ang = -1.28 * ease(u) ** 1.6
        feet = (tx - 10, GY_S)
        ctx.save(); ctx.translate(*feet); ctx.rotate(ang); ctx.translate(-feet[0], -feet[1])
        draw_char(ctx, tx - 40 * u, hip, thug_pose(1.0 - 0.6 * u, 0.2), THUG,
                  face(wide=1.0, open=0.4, brow=0.3, look=(-0.6, 0.6)), f=-1, s=s)
        ctx.restore()
    # aperçu fantôme de chaque coup (le futur, 0,45 s d'avance)
    for p in PUNCH:
        ga = kf(t, [(p - 0.6, 0), (p - 0.45, 0.55), (p - 0.12, 0.55), (p - 0.02, 0)])
        ghost(ctx, ga, lambda: draw_char(ctx, tx - 12, hip, thug_pose(1.0), GHOST, face(brow=0.8), f=-1, s=s))
    # toi : esquives
    d1 = kf(t, [(PUNCH[0] - 0.4, 0), (PUNCH[0] - 0.2, 1), (PUNCH[0] + 0.25, 1), (PUNCH[0] + 0.5, 0)])
    d2 = kf(t, [(PUNCH[1] - 0.4, 0), (PUNCH[1] - 0.2, 1), (PUNCH[1] + 0.25, 1), (PUNCH[1] + 0.5, 0)])
    d3 = kf(t, [(PUNCH[2] - 0.4, 0), (PUNCH[2] - 0.2, 1), (FALL0 + 0.2, 1), (FALL0 + 0.6, 0)])
    hx = 420 - 70 * d2 + 90 * d3
    P = pose(lean=-0.42 * d1 - 0.1 * d2, head=-0.2 * d1, arm_l=(0.5, 1.3), arm_r=(0.6, 1.2),
             leg_l=(0.25, 0.1), leg_r=(-0.2, 0.05), bob=28 * d2)
    if t > FALL0 + 0.7:
        P = pose(arm_l=(0.35, 0.3), arm_r=(0.4, 0.35))
    F = face(brow=-0.2, look=(0.7, 0.0), smile=0.6 if t > FALL0 + 0.6 else 0.0,
             blink=blinkv(t, [0.9]), wide=0.15)
    J = hero(ctx, hx, hip, P, F, f=1, s=s)
    glint = max(kf(t, [(p - 0.6, 0), (p - 0.45, 1), (p - 0.1, 0)]) for p in PUNCH)
    eye_glint(ctx, J, glint, s)
    T.rain_layer(ctx, t + 9, False)
    for p in PUNCH:
        u = (t - p) / 0.25
        if 0 <= u < 1:
            ctx.set_source_rgba(1, 1, 1, 0.5 * (1 - u)); ctx.set_line_width(5)
            for k in range(3):
                y = 1000 + k * 28
                ctx.move_to(tx - 120 - 60 * u, y); ctx.line_to(tx - 260 - 60 * u, y); ctx.stroke()


# ------------------------------------------------------------ 4. le sauvetage
V3 = (0.0, 1.2)


def ball(ctx, x, y, r=26, rot=0.0):
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot)
    ctx.arc(0, 0, r, 0, 2 * PI); fill_ink(ctx, (0.95, 0.95, 0.95), 4)
    for k in range(5):
        a = k * 2 * PI / 5
        ctx.arc(math.cos(a) * r * 0.55, math.sin(a) * r * 0.55, r * 0.22, 0, 2 * PI); ctx.set_source_rgb(*INK); ctx.fill()
    ctx.restore()


def sc_rescue(ctx, t, dur):
    inv = t < V3[1]
    s = 1.12
    sk = 172 * s * CHILD.k
    if t < 3.5:
        cam(ctx, 1.05, 560, 1180)
    else:
        cam(ctx, kf(t, [(3.5, 1.35), (dur, 1.55)]), kf(t, [(3.5, 640), (dur, 640)]), kf(t, [(3.5, 1150), (dur, 1110)]))
    T.street(ctx, t + 4, cross=True)
    if inv:
        vk = clamp(t / 0.15) * (1 - clamp((t - (V3[1] - 0.12)) / 0.12))
        kx = kf(t, [(0, 760), (0.8, 620)])
        draw_char(ctx, kx, GY_R - sk, walk(t * 12, 1.2), CHILD, face(look=(-0.8, 0.2), open=0.3), f=-1, s=s)
        cx = kf(t, [(0.25, -900), (1.15, 520)])
        car(ctx, cx, GY_R + 40, 1.05, f=1, col=(0.20, 0.28, 0.48), wheel=cx / 50, lights=1.0)
        T.rain_layer(ctx, t, False)
        vision_fx(ctx, vk, t)
        return
    # réalité
    grab = 2.3
    bx = kf(t, [(1.2, 700), (2.6, 330)])
    ball(ctx, bx, GY_R - 26 + (0 if t > 1.5 else -40 * abs(math.sin(t * 9))), rot=-t * 8)
    if t < grab:
        kx = kf(t, [(1.2, 780), (grab, 610)]); kgy = kf(t, [(1.2, GY_S), (1.75, GY_R), (grab, GY_R)])
        draw_char(ctx, kx, kgy - sk, walk(t * 12, 1.2), CHILD, face(look=(-0.8, 0.3), open=0.3), f=-1, s=s)
    else:
        u = clamp((t - grab) / 0.45)
        kx = lerp(610, 820, ease(u)); kgy = lerp(GY_R, GY_S, ease(u))
        P = pose(lean=-0.3, arm_l=(2.4, 0.4), arm_r=(2.2, 0.5), leg_l=(0.6, 0.5), leg_r=(0.3, 0.6))
        if t > 3.5:
            P = pose(arm_l=(0.9, 1.2), arm_r=(1.0, 1.1))
        draw_char(ctx, kx, kgy - sk, P, CHILD, face(wide=1.0, open=0.35 if t < 3.5 else 0.0, look=(-0.4, 0)), f=-1, s=s)
    # la mère
    if t > 3.6:
        mx = kf(t, [(3.6, 1150), (4.4, 900)])
        P = walk(t * 8, 1.0) if t < 4.4 else pose(lean=0.25, head=0.2, arm_l=(1.6, 1.0), arm_r=(1.5, 1.2), over=True)
        draw_char(ctx, mx, GY_S - 172 * s, P, MOM, face(brow=-0.6, blink=1.0 if t > 4.4 else 0, open=0.2),
                  f=-1, s=s, hold=mom_hold)
    # toi
    if t < grab:
        hx = kf(t, [(1.2, 1150), (grab, 690)]); hgy = kf(t, [(1.2, GY_S), (1.8, GY_S), (grab, GY_R)])
        P = walk(t * 11, 1.3); P["lean"] = 0.3; P["arm_r"] = (1.6, 0.1)
        fd = -1
    else:
        u = clamp((t - grab) / 0.45)
        hx = lerp(690, 640, ease(u)); hgy = lerp(GY_R, GY_S, ease(u))
        P = pose(lean=-0.2, arm_r=(1.5, 0.2), arm_l=(1.2, 0.8)) if t < 3.2 else pose(arm_l=(0.3, 0.3), arm_r=(0.35, 0.3))
        fd = 1
    F = face(brow=-0.4 if t < 3.2 else 0.0, look=(0.8, 0), smile=clamp((t - 4.2) / 0.5) * 0.7,
             blink=blinkv(t, [3.9, 5.6]))
    J = hero(ctx, hx, hgy - 172 * s, P, F, f=fd, s=s)
    eye_glint(ctx, J, kf(t, [(1.25, 0.8), (1.6, 0)]) + kf(t, [(5.0, 0), (5.3, 1), (dur, 0.6)]), s)
    # la voiture réelle
    cxr = kf(t, [(2.3, -900), (3.15, 1900)])
    if 2.3 < t < 3.2:
        car(ctx, cxr, GY_R + 40, 1.05, f=1, col=(0.20, 0.28, 0.48), wheel=cxr / 50, lights=1.0)
        for k in range(5):
            y = GY_R - 60 - k * 50
            ctx.move_to(cxr - 320, y); ctx.line_to(cxr - 820, y); ctx.set_source_rgba(1, 1, 1, 0.15); ctx.set_line_width(6); ctx.stroke()
    T.rain_layer(ctx, t + 4, False)
    rewind_fx(ctx, (t - V3[1]) / 0.35)


# ------------------------------------------------------------ 5. le miroir
def tiles(ctx, col0, col1):
    fill_rect_grad(ctx, -300, -300, 1700, 2600, col0, col1)
    ctx.set_source_rgba(1, 1, 1, 0.10); ctx.set_line_width(3)
    for k in range(-3, 20):
        ctx.move_to(k * 110, -300); ctx.line_to(k * 110, 2400); ctx.stroke()
        ctx.move_to(-300, k * 110 + 20); ctx.line_to(1500, k * 110 + 20); ctx.stroke()


def sc_mirror(ctx, t, dur):
    cam(ctx, kf(t, [(0, 1.0), (2.2, 1.06), (3.0, 1.32), (dur, 1.38)]), 540, kf(t, [(0, 960), (3.0, 900)]))
    tiles(ctx, (0.62, 0.72, 0.74), (0.45, 0.55, 0.58))
    # lavabo
    rrect(ctx, 250, 1470, 580, 90, 30); fill_ink(ctx, (0.95, 0.95, 0.94), 6)
    ctx.move_to(540, 1470); ctx.line_to(540, 1420); ctx.line_to(600, 1420); stroke_ink(ctx, (0.75, 0.76, 0.78), 14, 20)
    # miroir
    rrect(ctx, 200, 520, 680, 880, 24); fill_ink(ctx, (0.55, 0.58, 0.62), 10)
    ctx.save()
    rrect(ctx, 225, 545, 630, 830, 14); ctx.clip()
    tiles(ctx, (0.40, 0.48, 0.52), (0.28, 0.34, 0.38))
    age = kf(t, [(2.25, 0.0), (3.1, 0.75)])
    s = 3.0
    wide = kf(t, [(2.3, 0.0), (2.8, 1.0)])
    F = face(look=(0.0, 0.0), wide=wide, brow=lerp(0.0, -0.6, wide), raise_=0.5 * wide, open=0.15 * wide,
             blink=blinkv(t, [0.9, 1.8]) if t < 2.3 else 0)
    hero(ctx, 560, 900 + 212 * s, pose(lean=0.03 * math.sin(t * 1.3)), F, f=1, s=s, age=age)
    # reflet du verre
    for k, x0 in enumerate((300, 380)):
        ctx.move_to(x0, 545); ctx.line_to(x0 + 260, 545); ctx.line_to(x0 + 60, 1375); ctx.line_to(x0 - 200, 1375); ctx.close_path()
        ctx.set_source_rgba(1, 1, 1, 0.05 + 0.03 * k); ctx.fill()
    ctx.restore()
    if 2.25 <= t < 2.4:
        overlay(ctx, (1, 1, 1), 0.3 * (1 - (t - 2.25) / 0.15))


# ------------------------------------------------------------ 6. le médecin
def heart_xray(ctx, x, y, r, t):
    ctx.save(); ctx.translate(x, y)
    beat = 1 + 0.05 * max(0, math.sin(t * 7)) ** 8
    ctx.scale(r * beat, r * beat)
    ctx.move_to(0, 0.35); ctx.curve_to(-1.1, -0.3, -0.55, -1.05, 0, -0.5); ctx.curve_to(0.55, -1.05, 1.1, -0.3, 0, 0.35)
    ctx.restore()
    ctx.set_source_rgba(0.85, 0.9, 1, 0.55); ctx.fill_preserve(); ctx.set_source_rgba(0.95, 0.97, 1, 0.9); ctx.set_line_width(4); ctx.stroke()


def sc_doctor(ctx, t, dur):
    cam(ctx, kf(t, [(0, 1.12), (dur, 1.25)]), kf(t, [(0, 560), (dur, 600)]), 1010)
    fill_rect_grad(ctx, -300, -300, 1700, 1700, (0.80, 0.84, 0.86), (0.66, 0.70, 0.73))
    fill_rect_grad(ctx, -300, 1330, 1700, 900, (0.42, 0.44, 0.48), (0.30, 0.32, 0.36))
    # négatoscope + radio du cœur
    rrect(ctx, 520, 560, 380, 330, 10); fill_ink(ctx, (0.15, 0.17, 0.22), 6)
    rrect(ctx, 540, 580, 340, 290, 6); ctx.set_source_rgb(0.22, 0.30, 0.42); ctx.fill()
    glow(ctx, 710, 725, 200, (0.6, 0.75, 1), 0.35)
    for k in range(5):
        ctx.move_to(600, 640 + k * 45); ctx.curve_to(660, 625 + k * 45, 760, 625 + k * 45, 820, 640 + k * 45)
        ctx.set_source_rgba(0.85, 0.9, 1, 0.25); ctx.set_line_width(5); ctx.stroke()
    heart_xray(ctx, 700, 760, 70, t)
    # moniteur ECG
    rrect(ctx, 120, 640, 280, 190, 14); fill_ink(ctx, (0.12, 0.13, 0.15), 6)
    ctx.save(); rrect(ctx, 135, 655, 250, 160, 6); ctx.clip()
    ctx.set_source_rgb(0.03, 0.08, 0.06); ctx.paint()
    ctx.move_to(135, 735)
    for i in range(80):
        xx = 135 + i * 3.2
        ph = (i * 0.08 - t * 2.2) % 1.4
        yy = 735 - (60 if 0.0 < ph < 0.05 else -25 if 0.05 <= ph < 0.09 else 0) - 8 * math.exp(-((ph - 0.3) / 0.06) ** 2)
        ctx.line_to(xx, yy)
    ctx.set_source_rgb(0.3, 1, 0.5); ctx.set_line_width(3); ctx.stroke()
    ctx.restore()
    # toi, assis
    s = 1.15
    rrect(ctx, 200, 1180, 230, 26, 8); fill_ink(ctx, (0.35, 0.28, 0.22), 4)
    for xx in (215, 410):
        ctx.move_to(xx, 1206); ctx.line_to(xx, 1340); stroke_ink(ctx, (0.30, 0.24, 0.20), 9, 14)
    F = face(look=(0.8, -0.1), wide=kf(t, [(2.5, 0.0), (3.0, 1.0)]), brow=-0.4, blink=blinkv(t, [1.0]))
    hero(ctx, 300, 1180 - 6, pose(lean=0.15, head=0.1, leg_l=(1.45, 1.45), leg_r=(1.35, 1.40), arm_l=(0.9, 0.9),
                                  arm_r=(0.8, 1.0)), F, f=1, s=s, age=0.35)
    # le médecin
    talk = env_at(ENV["f09"], t - 0.1)
    def clip(c, J, sc, l):
        if l == "front":
            hx, hy = J["arm_r"]
            rrect(c, hx - 46 * sc, hy - 70 * sc, 70 * sc, 92 * sc, 6 * sc); fill_ink(c, (0.85, 0.76, 0.55), 3 * sc)
            rrect(c, hx - 40 * sc, hy - 62 * sc, 58 * sc, 76 * sc, 3 * sc); c.set_source_rgb(0.98, 0.98, 0.96); c.fill()
            c.arc(hx, hy, 9.5 * sc, 0, 2 * PI); fill_ink(c, SKIN, 3 * sc ** 0.7)
    draw_char(ctx, 880, GY_S + 50 - 172 * s, pose(lean=0.05, head=0.1, arm_r=(1.2, 1.1), arm_l=(0.35, 0.3)), DOC,
              face(open=clamp(talk * 0.9), brow=-0.3, look=(-0.6, 0.1), blink=blinkv(t, [2.0])), f=-1, s=s, hold=clip)


# ------------------------------------------------------------ 7. le prix : le compteur
def sc_count(ctx, t, dur):
    T.card_bg(ctx, t + 40)
    u = ease(clamp((t - 0.25) / 3.1))
    v = int(round(45 * u))
    text(ctx, "VISIONS", 540, 540, 54, (0.85, 0.80, 0.95))
    text(ctx, f"{v}", 540, 650, 150, VIO)
    text(ctx, "ÂGE DE TON CORPS", 540, 770, 46, (0.85, 0.80, 0.95))
    text(ctx, f"{25 + v} ANS", 540, 860, 104, (1.0, 0.35, 0.32))
    s = 1.05
    gy = 1460
    age = u
    P = pose(lean=0.48 * age, head=0.25 * age, arm_r=lerp((-0.1, 0.2), (0.55, 0.25), age),
             leg_l=(0.07 + 0.15 * age, 0.03 + 0.25 * age), leg_r=(-0.07, 0.03 + 0.2 * age))
    def cane(c, J, sc, l):
        if l == "front" and age > 0.55:
            hx, hy = J["arm_r"]
            c.move_to(hx, hy); c.line_to(hx + 18 * sc, gy); stroke_ink(c, (0.40, 0.26, 0.15), 8 * sc, 12 * sc)
            c.move_to(hx - 18 * sc, hy - 4 * sc); c.curve_to(hx - 10 * sc, hy - 20 * sc, hx + 8 * sc, hy - 16 * sc, hx, hy)
            stroke_ink(c, (0.40, 0.26, 0.15), 8 * sc, 12 * sc)
    glow(ctx, 540, gy - 180, 330, VIO, 0.25)
    hero(ctx, 520, gy - 172 * s + 30 * age, P, face(brow=-0.5 * age, look=(0.3, 0.3 * age), blink=blinkv(t, [1.5])),
         f=1, s=s, age=age, hold=cane)
    ctx.move_to(200, gy + 8); ctx.line_to(880, gy + 8); ctx.set_source_rgba(1, 1, 1, 0.15); ctx.set_line_width(3); ctx.stroke()


# ------------------------------------------------------------ 8. la dernière vision
_rw = np.random.default_rng(14)
STARS = [(_rw.uniform(560, 900), _rw.uniform(560, 860), _rw.uniform(1.5, 3)) for _ in range(40)]


def sc_last(ctx, t, dur):
    cam(ctx, kf(t, [(0, 1.15), (2.6, 1.5)]), kf(t, [(0, 540), (2.6, 470)]), kf(t, [(0, 1080), (2.6, 1000)]))
    fill_rect_grad(ctx, -300, -300, 1700, 2600, (0.06, 0.07, 0.13), (0.10, 0.09, 0.15))
    rrect(ctx, 560, 560, 340, 320, 8); ctx.set_source_rgb(0.03, 0.05, 0.12); ctx.fill()
    for (x, y, r) in STARS:
        ctx.arc(x, y, r, 0, 2 * PI); ctx.set_source_rgba(1, 1, 1, 0.6); ctx.fill()
    ctx.arc(820, 640, 42, 0, 2 * PI); ctx.set_source_rgb(0.95, 0.93, 0.85); ctx.fill()
    glow(ctx, 820, 640, 180, (0.7, 0.75, 1), 0.3)
    ctx.rectangle(556, 556, 348, 328); ctx.set_source_rgb(0.25, 0.22, 0.25); ctx.set_line_width(14); ctx.stroke()
    ctx.move_to(730, 556); ctx.line_to(730, 884); ctx.stroke()
    fill_rect_grad(ctx, -300, 1330, 1700, 900, (0.12, 0.10, 0.12), (0.07, 0.06, 0.08))
    rrect(ctx, 140, 1180, 700, 160, 20); fill_ink(ctx, (0.30, 0.32, 0.48), 6)
    rrect(ctx, 150, 1150, 200, 70, 30); fill_ink(ctx, (0.85, 0.85, 0.88), 5)
    s = 1.15
    closed = clamp((t - 1.3) / 0.25)
    F = face(blink=closed, brow=-0.4, look=(0.3, 0.4))
    J = hero(ctx, 470, 1190 - 6, pose(lean=0.35, head=0.3, leg_l=(1.45, 1.45), leg_r=(1.35, 1.40),
                                       arm_l=(0.9, 0.9), arm_r=(0.8, 1.0)), F, f=1, s=s, age=0.85)
    tv = t - 2.45
    if tv > 0:
        hx, hy = J["head"]
        for k in range(3):
            ph = (tv * 0.9 + k / 3) % 1
            ctx.new_path(); ctx.arc(hx, hy, 40 + ph * 600, 0, 2 * PI)
            ctx.set_source_rgba(*VIO, 0.5 * (1 - ph) * (1 - clamp((tv - 0.8) / 0.4))); ctx.set_line_width(6); ctx.stroke()
        vk = clamp(tv / 0.3) * (1 - clamp((tv - 1.0) / 0.5))
        flick = 1.0 if (tv < 0.7 or int(tv * 14) % 3) else 0.2
        vision_fx(ctx, vk * flick, t)
    ctx.save(); ctx.identity_matrix()
    overlay(ctx, (0, 0, 0), clamp((t - 3.05) / 0.5))
    ctx.restore()


# ------------------------------------------------------------ 9. boucle : les cartes, l'œil se fêle
def sc_loop(ctx, t, dur):
    T.card_bg(ctx, t + 20)
    for i in range(4):
        hl = 0.6 if i == 1 else 0.0
        crack = 1.0 if i == 0 else kf(t, [(0.3, 0), (0.9, 1)]) if i == 1 else 0.0
        T.card(ctx, i, t + 20, 1.0, 1.0 + (0.02 * math.sin(t * 3) if i == 1 else 0), hl=hl, frozen=0.0 if i == 0 else None,
               crack=crack, dim=0.0)
    tip = kf(t, [(0, (760, 2350)), (0.6, (780, 1260)), (1.6, (330, 1230)), (2.6, (320, 760)), (dur, (560, 1000))])
    SF.press_arm(ctx, (tip[0] + 6 * math.sin(t * 3.1), tip[1]), 0.85, come=(1250, 2200))
    overlay(ctx, (0, 0, 0), 0.35 * clamp((t - 2.2) / 1.0))


# ------------------------------------------------------------ montage
SEGS = [
    dict(fn=sc_intro, dur=7.35, cues=[("f01", 0.05), ("f02", 3.2)], titles=title_intro,
         sfx=[("pop", 0.0), ("pop", 0.12), ("pop", 0.24), ("tap", TAP), ("vision", TAP), ("rise", 5.6)],
         subs=[(0.0, 1.45, "Imagine que tu puisses"), (1.45, 2.35, "avoir *un pouvoir.*"), (2.35, 3.2, "#Un seul.#"),
               (3.2, 4.5, "Tu choisis…"), (4.5, 5.95, "de voir #le futur.#"), (5.95, 7.3, "*Dix secondes* d'avance.")]),
    dict(fn=sc_pot, dur=5.0, cues=[("f03", 0.1)],
         sfx=[("rainamb", 0, 5.0), ("vision", V1[0]), ("crash", FALL_V[1], 0.55), ("rewind", V1[1]),
              ("whistle", FALL_R[0]), ("crash", FALL_R[1], 1.0)],
         subs=[(0.1, 1.75, "Au début, c'est *un jeu.*"), (1.8, 3.55, "Tu sais ce qui va #tomber…#"),
               (3.6, 4.9, "avant que ça tombe.")]),
    dict(fn=sc_fight, dur=5.3, cues=[("f04", 0.1), ("f05", 1.6)],
         sfx=[("rainamb", 0, 5.3)] + [("vision_s", p - 0.5) for p in PUNCH] + [("whip", p) for p in PUNCH] +
             [("thud", FALL0 + 0.62)],
         subs=[(0.1, 1.5, "« Tu me #cherches ?# »"), (1.6, 3.0, "Tu vois *chaque coup…*"), (3.0, 4.3, "avant qu'il parte.")]),
    dict(fn=sc_rescue, dur=6.4, cues=[("f06", 0.1), ("f07", 3.75)],
         sfx=[("vision", 0.0), ("engine", 0.25, 1.1), ("rewind", V3[1]), ("horn", 2.05), ("pass", 2.45),
              ("whip", 2.3), ("sting", 5.0)],
         subs=[(0.1, 1.2, "Une #voiture.#"), (1.25, 2.3, "Un enfant."), (2.3, 3.6, "Tu es *déjà là.*"),
               (3.75, 4.85, "Tu deviens celui"), (4.85, 6.3, "qui arrive *toujours à temps.*")]),
    dict(fn=sc_mirror, dur=4.75, cues=[("f08", 0.1)], sfx=[("drip", 0, 4.75), ("sting", 2.3)],
         subs=[(0.1, 0.95, "Un matin,"), (0.95, 2.25, "dans le miroir…"), (2.25, 3.4, "#des rides.#"),
               (3.4, 4.65, "À *vingt-cinq ans.*")]),
    dict(fn=sc_doctor, dur=4.1, cues=[("f09", 0.1)], sfx=[("beep", 0, 4.1)],
         subs=[(0.1, 1.45, "« Vos analyses… »"), (1.5, 2.6, "« C'est le cœur d'un homme »"),
               (2.6, 4.0, "« de #soixante-dix ans.# »")]),
    dict(fn=sc_count, dur=3.75, cues=[("f10", 0.1)], sfx=[("tickfast", 0.25, 3.35), ("boom", 3.4)],
         subs=[(0.1, 2.2, "Chaque fois que tu regardes le futur…"), (2.25, 3.7, "il te coûte #une année.#")]),
    dict(fn=sc_last, dur=4.75, cues=[("f11", 0.1)], sfx=[("heart", 0, 3.1), ("vision", 2.45)],
         subs=[(0.1, 2.5, "Ce soir, tu regardes *une dernière fois.*"), (2.55, 4.65, "Et il n'y a #plus rien à voir.#")]),
    dict(fn=sc_loop, dur=3.3, cues=[("f12", 0.1)],
         titles=lambda t: [("#IMAGINE…#", 250, 64), ("*ÉPISODE 2 · VOIR LE FUTUR*", 330, 42)],
         sfx=[("crack", 0.3), ("boom", 2.5)],
         subs=[(0.1, 1.05, "Alors…"), (1.05, 3.2, "tu le choisirais *quand même ?*")]),
]
NB = " "
for S in SEGS:
    S["subs"] = [(a, b, x.replace(" ?", NB + "?").replace(" !", NB + "!").replace(" »", NB + "»").replace("« ", "«" + NB))
                 for (a, b, x) in S["subs"]]
STARTS, TOTAL = [], 0.0
for i, s in enumerate(SEGS):
    STARTS.append(TOTAL)
    TOTAL += s["dur"] - (XF if i < len(SEGS) - 1 else 0)


def init():
    ENV["f04"] = envelope(os.path.join(ADIR, "f04.mp3"))
    ENV["f09"] = envelope(os.path.join(ADIR, "f09.mp3"))


def seg_frame(k, t):
    S = SEGS[k]
    surf = cairo.ImageSurface(cairo.FORMAT_RGB24, W, H)
    ctx = cairo.Context(surf)
    ctx.set_source_rgb(0, 0, 0); ctx.paint()
    ctx.save(); S["fn"](ctx, t, S["dur"]); ctx.restore()
    surf.flush()
    arr = np.ndarray((H, W, 4), np.uint8, surf.get_data())[..., [2, 1, 0]].astype(np.float32)
    arr *= R.vignette()
    rng = np.random.default_rng(int(t * 1000) + k)
    arr += rng.normal(0, 3.0, (H // 4, W // 4, 1)).repeat(4, 0).repeat(4, 1)
    img = Image.fromarray(np.clip(arr, 0, 255).astype(np.uint8)).convert("RGBA")
    if S.get("titles"):
        for (txt, y, size) in S["titles"](t):
            R.draw_caption(img, txt, 1.0, 99, y_center=y, size=size)
    for (s0, s1, txt) in S["subs"]:
        if s0 <= t < s1:
            age = 1.0 if (k == 0 and s0 == 0.0) else t - s0
            R.draw_caption(img, txt, age, s1 - t, y_center=CAP_Y)
    return img


def render(i):
    t = i / FPS * SPEED
    act = [(k, t - STARTS[k]) for k in range(len(SEGS)) if STARTS[k] <= t < STARTS[k] + SEGS[k]["dur"]]
    if not act:
        act = [(len(SEGS) - 1, SEGS[-1]["dur"] - 1e-3)]
    if len(act) == 1:
        img = seg_frame(*act[0])
    else:
        a, b = act[0], act[1]
        img = Image.blend(seg_frame(*a), seg_frame(*b), ease(b[1] / XF))
    if t > TOTAL - 0.5:
        img = Image.blend(Image.new("RGBA", (W, H), (0, 0, 0, 255)), img, ease((TOTAL - t) / 0.5))
    return img.convert("RGB").tobytes()


# ------------------------------------------------------------ bruitages synthétisés
SR = 48000
band = T.band


def build_sfx(path):
    n = int((TOTAL + 0.3) * SR)
    out = np.zeros(n, np.float32)
    rng = np.random.default_rng(4)

    def add(sig, at, gain=1.0):
        i0 = int(max(0, at) * SR)
        if i0 >= n:
            return
        m = min(len(sig), n - i0)
        out[i0:i0 + m] += (sig[:m] * gain).astype(np.float32)

    def tt_(d):
        return np.arange(int(d * SR)) / SR

    def noise(d, lo, hi, seed=None):
        z = band(np.random.default_rng(seed).normal(0, 1, int(d * SR)).astype(np.float32), lo, hi)
        return z / (np.abs(z).max() + 1e-9)

    def env_ad(tt, a, d):
        return np.minimum(1, tt / max(a, 1e-4)) * np.exp(-tt / d)

    Tt = np.arange(n) / SR
    drone = (np.sin(2 * PI * 55 * Tt) + 0.5 * np.sin(2 * PI * 82.5 * Tt)) * (0.6 + 0.4 * np.sin(2 * PI * 0.15 * Tt))
    out += (0.03 * drone).astype(np.float32)
    for k, S in enumerate(SEGS):
        st = STARTS[k]
        for ev in S.get("sfx", []):
            kind, a = ev[0], st + ev[1]
            b = st + ev[2] if (len(ev) > 2 and kind not in ("crash",)) else None
            if kind == "pop":
                tt = tt_(0.25); f = 500 + 900 * tt / 0.25
                add(np.sin(2 * PI * np.cumsum(f) / SR) * env_ad(tt, 0.005, 0.06), a, 0.16)
            elif kind == "tap":
                add(noise(0.1, 800, 6000) * env_ad(tt_(0.1), 0.001, 0.01), a, 0.4)
            elif kind in ("vision", "vision_s"):
                d = 1.0 if kind == "vision" else 0.45
                tt = tt_(d)
                sh = sum(np.sin(2 * PI * f * tt + 3 * np.sin(2 * PI * 6 * tt)) for f in (880, 1320, 1760)) / 3
                env = np.minimum(1, tt / 0.05) * np.exp(-tt / (0.45 * d))
                add(sh * env, a, 0.10 if kind == "vision" else 0.06)
                f = 120 + 500 * (tt / d)
                add(np.sin(2 * PI * np.cumsum(f) / SR) * env, a, 0.12 if kind == "vision" else 0.05)
                add(noise(d, 2000, 9000) * env, a, 0.05)
            elif kind == "rewind":
                tt = tt_(0.45); f = 900 - 800 * tt / 0.45
                env = np.sin(PI * tt / 0.45)
                add(np.sin(2 * PI * np.cumsum(f) / SR) * env, a - 0.1, 0.14)
                add(noise(0.45, 600, 7000) * env ** 2, a - 0.1, 0.12)
            elif kind == "rise":
                tt = tt_(1.7); f = 80 + 600 * (tt / 1.7) ** 2
                add(np.sin(2 * PI * np.cumsum(f) / SR) * (tt / 1.7) ** 2, a, 0.12)
                add(noise(1.7, 1000, 8000) * (tt / 1.7) ** 3, a, 0.08)
            elif kind == "whistle":
                tt = tt_(0.55); f = 1800 - 900 * tt / 0.55
                add(np.sin(2 * PI * np.cumsum(f) / SR) * np.sin(PI * tt / 0.55), a, 0.05)
            elif kind == "crash":
                g = ev[2] if len(ev) > 2 else 1.0
                tt = tt_(1.0)
                cl = sum(np.sin(2 * PI * f * tt) * np.exp(-tt / d) for f, d in ((1650, 0.08), (2900, 0.05), (4300, 0.04)))
                add(noise(1.0, 1500, 11000, 7) * env_ad(tt, 0.001, 0.09) + 0.4 * cl, a, 0.42 * g)
                add(noise(1.0, 60, 600, 9) * env_ad(tt, 0.002, 0.08), a, 0.35 * g)
            elif kind == "whip":
                tt = tt_(0.3)
                add(noise(0.3, 400, 7000) * np.sin(PI * tt / 0.3) ** 2, a - 0.12, 0.24)
            elif kind == "thud":
                tt = tt_(0.6)
                add(np.sin(2 * PI * 58 * tt) * np.exp(-tt / 0.12) + noise(0.6, 50, 900) * np.exp(-tt / 0.06), a, 0.45)
            elif kind == "engine":
                tt = tt_(b - a); f = 50 + 40 * tt / (b - a)
                eng = np.sign(np.sin(2 * PI * np.cumsum(f) / SR)) * 0.5 + noise(b - a, 40, 400) * 0.6
                add(eng * (0.2 + 0.8 * tt / (b - a)), a, 0.07)
            elif kind == "horn":
                tt = tt_(0.9)
                hn = np.sign(np.sin(2 * PI * 330 * tt)) + np.sign(np.sin(2 * PI * 415 * tt))
                add(band(hn.astype(np.float32), 200, 3000) * np.minimum(1, tt / 0.03) * np.minimum(1, (0.9 - tt) / 0.1), a, 0.04)
            elif kind == "pass":
                tt = tt_(1.0)
                add(noise(1.0, 80, 3000) * np.sin(PI * tt) ** 2, a, 0.2)
            elif kind == "rainamb":
                tt = tt_(b - a)
                add(noise(b - a, 1500, 9000) * np.minimum(1, tt / 0.3) * np.minimum(1, (b - a - tt) / 0.3), a, 0.035)
            elif kind == "sting":
                tt = tt_(1.4)
                s_ = sum(np.sin(2 * PI * f * tt) for f in (196, 207.7, 293.7)) / 3
                add(s_ * env_ad(tt, 0.01, 0.6), a, 0.12)
            elif kind == "drip":
                for j in range(int((b - a) / 1.1)):
                    tt = tt_(0.12); f = 900 + 1400 * tt / 0.12
                    add(np.sin(2 * PI * np.cumsum(f) / SR) * env_ad(tt, 0.002, 0.03), a + 0.4 + j * 1.1, 0.06)
            elif kind == "beep":
                for j in range(int((b - a) / 0.64)):
                    tt = tt_(0.09)
                    add(np.sin(2 * PI * 1000 * tt) * np.minimum(1, (0.09 - tt) / 0.01), a + 0.2 + j * 0.64, 0.04)
            elif kind == "tickfast":
                m = 46
                for j in range(m):
                    tj = a + (b - a) * ease(j / m) if j else a
                    tt = tt_(0.04)
                    add(noise(0.04, 2000, 7000, j) * np.exp(-tt / 0.005), tj, 0.10)
            elif kind == "heart":
                tj, gap = a + 0.15, 0.78
                while tj < b:
                    for d_, g in ((0, 1.0), (0.16, 0.7)):
                        tt = tt_(0.25)
                        add(np.sin(2 * PI * 52 * tt) * np.exp(-tt / 0.07), tj + d_, 0.28 * g)
                    tj += gap; gap *= 1.18
            elif kind == "crack":
                tt = tt_(0.4)
                add(noise(0.4, 1500, 10000, 3) * env_ad(tt, 0.001, 0.03), a, 0.3)
                add(noise(0.4, 1500, 10000, 4) * env_ad(tt, 0.001, 0.02), a + 0.12, 0.2)
            elif kind == "boom":
                tt = tt_(2.0)
                add(np.sin(2 * PI * 42 * tt) * np.exp(-tt / 0.7) + 0.3 * noise(2.0, 30, 300) * np.exp(-tt / 0.4), a, 0.15)
    out = np.clip(out, -1, 1)
    stt = np.repeat((out * 32767).astype(np.int16)[:, None], 2, 1)
    with wave.open(path, "wb") as w:
        w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes(stt.tobytes())


def mix_audio(video, out):
    args, chains, n = ["ffmpeg", "-y", "-loglevel", "error", "-i", video], [], 0
    for k, S in enumerate(SEGS):
        for clip, at in S["cues"]:
            args += ["-i", os.path.join(ADIR, clip + ".mp3")]; n += 1
            ms = int(round((STARTS[k] + at) * 1000))
            chains.append(f"[{n}:a]aresample=48000,aformat=channel_layouts=stereo,adelay={ms}|{ms}[v{n}]")
    args += ["-i", MUSIC, "-i", os.path.join(ADIR, "sfx.wav")]
    nm, ns = n + 1, n + 2
    vm = "".join(f"[v{i}]" for i in range(1, n + 1))
    fc = ";".join(chains) + f";{vm}amix=inputs={n}:normalize=0,apad,atrim=0:{TOTAL:.3f},asplit=2[vo][sc]"
    fc += (f";[{nm}:a]aresample=48000,aformat=channel_layouts=stereo,atrim=0:{TOTAL:.3f},"
           f"afade=t=in:d=0.2,afade=t=out:st={TOTAL - 1.5:.3f}:d=1.5,volume=0.25[mu]")
    fc += ";[mu][sc]sidechaincompress=threshold=0.02:ratio=5:attack=30:release=450:makeup=1[md]"
    fc += f";[{ns}:a]aresample=48000,atrim=0:{TOTAL:.3f},volume=0.9[fx]"
    fc += f";[vo][md][fx]amix=inputs=3:normalize=0,atempo={SPEED},loudnorm=I=-14:TP=-1.5:LRA=11[a]"
    args += ["-filter_complex", fc, "-map", "0:v", "-map", "[a]", "-c:v", "copy", "-c:a", "aac", "-b:a", "192k",
             "-ar", "48000", "-movflags", "+faststart", "-shortest", out]
    subprocess.run(args, check=True)


def main():
    out = sys.argv[1]
    only = sys.argv[2] if len(sys.argv) > 2 else None
    print(f"durée finale ≈ {TOTAL / SPEED:.1f} s  starts={[round(s, 2) for s in STARTS]}", flush=True)
    if only:
        init()
        os.makedirs(out, exist_ok=True)
        for s in only.split(","):
            Image.frombytes("RGB", (W, H), render(int(round(float(s) / SPEED * FPS)))).save(
                os.path.join(out, f"prev_{float(s):05.2f}.jpg"), quality=80)
        return
    build_sfx(os.path.join(ADIR, "sfx.wav"))
    n = int(TOTAL / SPEED * FPS)
    tmp = out + ".video.mp4"
    ff = subprocess.Popen(["ffmpeg", "-y", "-loglevel", "error", "-f", "rawvideo", "-pix_fmt", "rgb24",
                           "-s", f"{W}x{H}", "-r", str(FPS), "-i", "-", "-c:v", "libx264", "-preset", "slow",
                           "-crf", "21", "-pix_fmt", "yuv420p", tmp], stdin=subprocess.PIPE)
    with Pool(4, initializer=init) as pool:
        for k, buf in enumerate(pool.imap(render, range(n), chunksize=4)):
            ff.stdin.write(buf)
            if k % 300 == 0:
                print(f"{k}/{n}", flush=True)
    ff.stdin.close(); ff.wait()
    mix_audio(tmp, out)
    os.remove(tmp)
    print("ok", out)


if __name__ == "__main__":
    main()
