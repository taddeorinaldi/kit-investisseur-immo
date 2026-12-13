"""« Le dernier métro » — dessin animé bâton 100 % procédural (Une Minute Ailleurs).
Voix ElevenLabs (m01–m10), musique réutilisée, bruitages synthétisés ici (0 crédit)."""
import math, os, subprocess, sys, wave
from multiprocessing import Pool
import numpy as np
import cairo
from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)
sys.path.insert(0, os.path.join(ROOT, "stick")); sys.path.insert(0, os.path.join(ROOT, "bouton"))
from lib import *
import render as R

ADIR = os.path.join(HERE, "audio")
MUSIC = os.path.join(ROOT, "bouton", "audio", "musique.mp3")
CAP_Y = 1560
SPEED = 1.06
XF = 0.10
ENV = {}

# ------------------------------------------------------------ personnages
WOMAN = Look((0.64, 0.52, 0.37), legs=(0.12, 0.12, 0.15), hat="hair", hat_col=(0.17, 0.10, 0.07))
STUD = Look((0.19, 0.36, 0.30), legs=(0.20, 0.26, 0.40), hat="hair", hat_col=(0.08, 0.07, 0.07))
SUIT = Look((0.13, 0.14, 0.20), legs=(0.11, 0.12, 0.16), hat="hair", hat_col=(0.22, 0.17, 0.13))
OLD_NOHAT = Look(OLD.body, legs=OLD.legs, hat=None, old=True)
UMB = (0.74, 0.10, 0.12)
DEF_ARMS = ((-38, 66, -30, 136), (38, 66, 30, 136))


def hand(ctx, p, s, r=9.5):
    ctx.arc(p[0], p[1], r * s, 0, 2 * PI); fill_ink(ctx, SKIN, 3 * s ** 0.7)


def front(ctx, x, hy, L, F=None, s=1.0, hf=0.0, sit=True, arms=None, tilt=0.0, back=None, extra=None,
          hands_over=False):
    """Personnage bâton vu de face (assis ou debout). hf = rotation de la tête (-1..1)."""
    F = F or face()
    s = s * L.k
    T, HR, NK, LW = 150 * s, 50 * s, 12 * s, 15 * s
    hip = (x, hy)
    up = (math.sin(tilt), -math.cos(tilt))
    neck = (x + up[0] * T, hy + up[1] * T)
    sh = (x + up[0] * T * 0.88, hy + up[1] * T * 0.88)
    hc = (neck[0] + up[0] * (NK + HR), neck[1] + up[1] * (NK + HR))
    J = dict(hip=hip, neck=neck, sh=sh, head=hc, hr=HR)
    if back:
        back(ctx, J, s)
    for side, col in ((1, darken(L.legs, 0.82)), (-1, L.legs)):
        if sit:
            knee = (x + side * 27 * s, hy + 14 * s); ank = (x + side * 31 * s, hy + 98 * s)
        else:
            knee = (x + side * 12 * s, hy + 88 * s); ank = (x + side * 16 * s, hy + 172 * s)
        ctx.move_to(*hip); ctx.line_to(*knee); ctx.line_to(*ank)
        stroke_ink(ctx, col, LW, LW + 7 * s ** 0.5)
        ctx.move_to(ank[0], ank[1] + 2 * s); ctx.line_to(ank[0] + side * 9 * s, ank[1] + 6 * s)
        stroke_ink(ctx, (0.08, 0.08, 0.09), LW * 1.5, LW * 1.5 + 6 * s ** 0.5)
    ctx.move_to(*hip); ctx.line_to(*neck)
    stroke_ink(ctx, L.body, LW * 1.7, LW * 1.7 + 7 * s ** 0.5)
    if extra:
        extra(ctx, J, s, "mid")

    def draw_arms():
        for i, (ex, ey, hx, hy2) in enumerate(arms or DEF_ARMS):
            col = darken(L.body, 0.8) if i == 0 else L.body
            elb = (sh[0] + ex * s, sh[1] + ey * s); hd = (sh[0] + hx * s, sh[1] + hy2 * s)
            ctx.move_to(*sh); ctx.line_to(*elb); ctx.line_to(*hd)
            stroke_ink(ctx, col, LW, LW + 7 * s ** 0.5)
            if L.stripe:
                ctx.move_to(*lerp(sh, elb, 0.2)); ctx.line_to(*elb)
                ctx.set_source_rgba(0.95, 0.93, 0.9, 0.85); ctx.set_line_width(LW * 0.22); ctx.stroke()
            hand(ctx, hd, s)
            J["h%d" % i] = hd

    if not hands_over:
        draw_arms()
    draw_head(ctx, hc, HR, hf, F, L, s)
    if hands_over:
        draw_arms()
    if extra:
        extra(ctx, J, s, "front")
    return J


def bob_back(ctx, J, s):
    x, y = J["head"]; HR = J["hr"]
    ctx.new_path()
    ctx.arc(x, y, HR * 1.16, PI, 2 * PI)
    ctx.line_to(x + HR * 1.16, y + HR * 0.72)
    ctx.curve_to(x + HR * 1.16, y + HR * 0.98, x + HR * 0.82, y + HR * 0.98, x + HR * 0.70, y + HR * 0.80)
    ctx.line_to(x - HR * 0.70, y + HR * 0.80)
    ctx.curve_to(x - HR * 0.82, y + HR * 0.98, x - HR * 1.16, y + HR * 0.98, x - HR * 1.16, y + HR * 0.72)
    ctx.close_path()
    fill_ink(ctx, WOMAN.hat_col, 4 * s)


def umbrella(ctx, bx, by, s, ang=0.0, length=170):
    """Parapluie fermé, pivot sur la pointe (bx, by)."""
    ctx.save(); ctx.translate(bx, by); ctx.rotate(ang)
    L = length * s
    ctx.move_to(0, 0); ctx.line_to(0, -L * 0.16); stroke_ink(ctx, (0.32, 0.32, 0.34), 3 * s, 6.5 * s)
    y0, y1 = -L * 0.12, -L * 0.80
    ctx.move_to(0, y0)
    ctx.curve_to(16 * s, y0 + (y1 - y0) * 0.3, 14 * s, y0 + (y1 - y0) * 0.8, 3 * s, y1)
    ctx.line_to(-3 * s, y1)
    ctx.curve_to(-14 * s, y0 + (y1 - y0) * 0.8, -16 * s, y0 + (y1 - y0) * 0.3, 0, y0)
    ctx.close_path(); fill_ink(ctx, UMB, 3.5 * s)
    ctx.set_source_rgba(0, 0, 0, 0.35); ctx.set_line_width(1.6 * s)
    ctx.move_to(0, y0); ctx.line_to(5 * s, y1); ctx.stroke()
    rrect(ctx, -12 * s, y0 + (y1 - y0) * 0.45, 24 * s, 6 * s, 2 * s)
    ctx.set_source_rgb(0.42, 0.05, 0.07); ctx.fill()
    ctx.move_to(0, y1); ctx.line_to(0, -L * 0.95)
    ctx.arc_negative(-9 * s, -L * 0.95, 9 * s, 0, -PI)
    ctx.line_to(-18 * s, -L * 0.95 + 8 * s)
    stroke_ink(ctx, (0.27, 0.16, 0.08), 5 * s, 9.5 * s)
    ctx.restore()


def phones_head(ctx, J, s):
    x, y = J["head"]; HR = J["hr"]
    ctx.new_path(); ctx.arc(x, y - 2 * s, HR * 1.13, PI * 1.08, PI * 1.92)
    stroke_ink(ctx, (0.16, 0.16, 0.18), 7 * s, 12 * s)
    for sd in (-1, 1):
        rrect(ctx, x + sd * HR * 1.02 - 12 * s, y - 20 * s, 24 * s, 42 * s, 9 * s); fill_ink(ctx, (0.2, 0.2, 0.22), 3 * s)
        rrect(ctx, x + sd * HR * 1.02 - 4 * s, y - 12 * s, 8 * s, 26 * s, 3 * s)
        ctx.set_source_rgb(0.95, 0.45, 0.15); ctx.fill()


def phones_obj(ctx, x, y, s, buzz, t):
    j = buzz * math.sin(t * 95) * 2.5 * s
    ctx.save(); ctx.translate(x + j, y); ctx.rotate(0.18)
    ctx.new_path(); ctx.save(); ctx.scale(1, 0.5); ctx.arc(0, 0, 58 * s, PI * 1.05, PI * 1.95); ctx.restore()
    stroke_ink(ctx, (0.16, 0.16, 0.18), 7 * s, 12 * s)
    for sd in (-1, 1):
        ctx.save(); ctx.translate(sd * 56 * s, -4 * s); ctx.scale(1, 0.6)
        ctx.arc(0, 0, 22 * s, 0, 2 * PI); ctx.restore(); fill_ink(ctx, (0.2, 0.2, 0.22), 3 * s)
        ctx.save(); ctx.translate(sd * 56 * s, -6 * s); ctx.scale(1, 0.6)
        ctx.arc(0, 0, 11 * s, 0, 2 * PI); ctx.restore(); ctx.set_source_rgb(0.95, 0.45, 0.15); ctx.fill()
    ctx.restore()
    if buzz > 0.01:
        ctx.set_line_cap(cairo.LINE_CAP_ROUND)
        for sd in (-1, 1):
            for k in range(3):
                ph = (t * 2.2 + k / 3) % 1
                r = (70 + ph * 70) * s
                ctx.new_path(); ctx.arc(x + sd * 56 * s, y - 6 * s, r, (-0.25 if sd > 0 else 0.75) * PI + 0.25 * PI - 0.2,
                                        (-0.25 if sd > 0 else 0.75) * PI + 0.25 * PI + 0.2)
                ctx.set_source_rgba(0.95, 0.85, 0.6, buzz * (1 - ph) * 0.8); ctx.set_line_width(3.5 * s); ctx.stroke()
        glow(ctx, x - 56 * s, y - 6 * s, 50 * s, (1, 0.5, 0.15), 0.35 * buzz * (0.6 + 0.4 * math.sin(t * 20)))


def briefcase(ctx, x, by, s):
    w, h = 124 * s, 84 * s
    ctx.new_path(); rrect(ctx, x - 24 * s, by - h - 20 * s, 48 * s, 32 * s, 10 * s)
    stroke_ink(ctx, (0.22, 0.13, 0.07), 6 * s, 11 * s)
    rrect(ctx, x - w / 2, by - h, w, h, 10 * s)
    fill_ink(ctx, vgrad(ctx, 0, by - h, 0, by, [(0, 0.50, 0.31, 0.16), (1, 0.30, 0.18, 0.09)]), 4 * s)
    ctx.move_to(x - w / 2 + 4 * s, by - h * 0.72); ctx.line_to(x + w / 2 - 4 * s, by - h * 0.72)
    ctx.set_source_rgba(0, 0, 0, 0.4); ctx.set_line_width(2.5 * s); ctx.stroke()
    for sd in (-1, 1):
        rrect(ctx, x + sd * 34 * s - 8 * s, by - h * 0.80, 16 * s, 12 * s, 2 * s); fill_ink(ctx, (0.88, 0.72, 0.30), 2 * s)


def tie(ctx, J, s):
    nx, ny = J["neck"]
    ctx.move_to(nx - 14 * s, ny - 2 * s); ctx.line_to(nx + 14 * s, ny - 2 * s); ctx.line_to(nx, ny + 22 * s); ctx.close_path()
    fill_ink(ctx, (0.93, 0.93, 0.92), 2.5 * s)
    ctx.move_to(nx - 5 * s, ny + 6 * s); ctx.line_to(nx + 5 * s, ny + 6 * s); ctx.line_to(nx + 8 * s, ny + 66 * s)
    ctx.line_to(nx, ny + 78 * s); ctx.line_to(nx - 8 * s, ny + 66 * s); ctx.close_path()
    fill_ink(ctx, (0.50, 0.08, 0.10), 2.5 * s)


def beanie_obj(ctx, x, by, s):
    ctx.new_path(); ctx.arc(x, by - 4 * s, 44 * s, PI, 2 * PI); ctx.close_path()
    fill_ink(ctx, OLD.hat_col, 4 * s)
    rrect(ctx, x - 47 * s, by - 18 * s, 94 * s, 18 * s, 6 * s)
    fill_ink(ctx, [min(1, c * 1.5 + 0.03) for c in OLD.hat_col], 3.5 * s)


def person(ctx, who, x, hy, s=1.0, F=None, hf=0.0, tilt=0.0, t=0.0, sit=True, tremble=0.0, arms=None,
           hands_over=False, props=True):
    if who == "woman":
        jx = tremble * math.sin(t * 53) * 3
        umb = props and sit
        if umb and arms is None:
            arms = ((-26, 48, -8 + jx, 84), (26, 48, 8 + jx, 84))

        def ex(c, J, sc, layer):
            if layer == "front" and umb:
                umbrella(c, x + (2 + jx) * sc, hy + 104 * sc, sc, ang=0.03 * tremble * math.sin(t * 41))
                hand(c, J["h0"], sc); hand(c, J["h1"], sc)
        return front(ctx, x, hy, WOMAN, F, s, hf, sit, arms, tilt, bob_back, ex, hands_over)
    if who == "student":
        return front(ctx, x, hy, STUD, F, s, hf, sit, arms, tilt, None,
                     lambda c, J, sc, l: phones_head(c, J, sc) if (l == "front" and props) else None, hands_over)
    if who == "old":
        return front(ctx, x, hy, OLD if props else OLD_NOHAT, F, s, hf, sit, arms, tilt, hands_over=hands_over)
    if who == "suit":
        case = props and sit
        if case and arms is None:
            arms = ((-40, 40, -44, 62), (40, 40, 44, 62))

        def ex(c, J, sc, layer):
            if layer == "mid":
                tie(c, J, sc)
            elif case:
                briefcase(c, x, hy + 12 * sc, sc)
                hand(c, J["h0"], sc); hand(c, J["h1"], sc)
        return front(ctx, x, hy, SUIT, F, s, hf, sit, arms, tilt, None, ex, hands_over)
    return front(ctx, x, hy, HERO, F, s, hf, sit, arms, tilt, hands_over=hands_over)


# ------------------------------------------------------------ décor : la rame
WINX = [-460, 60, 580, 1100]
WY, WW, WH = 590, 440, 420
SEATS = [200, 413, 627, 840]
SEATS_A = [-13, 200, 413, 627, 840, 1053]
SEATS_B = [20, 280, 540, 800, 1060]
NAMES = ["woman", "student", "old", "suit"]
HIP_Y = 1222
FLOOR_Y = 1336
SPK = (760, 225)
_rng = np.random.default_rng(5)
FABRIC = [(_rng.uniform(-400, 1500), _rng.uniform(1045, 1245)) for _ in range(1100)]
SPECK = [(_rng.uniform(-400, 1500), _rng.uniform(FLOOR_Y, 2500), _rng.uniform(1, 3.5), _rng.uniform(0.05, 0.16))
         for _ in range(700)]
BIGDOTS = [(_rng.uniform(-300, 1400), _rng.uniform(-400, 1300)) for _ in range(500)]


def hashf(n):
    return ((n * 2654435761) % 4294967296) / 4294967296


def light_level(t, offs, seed=0):
    for a, b in offs:
        if a <= t < b:
            return 0.0
        if a - 0.5 <= t < a:
            return 1.0 if hashf(int(t * 30) + seed) > 0.45 else 0.12
        if b <= t < b + 0.32:
            return 1.0 if hashf(int(t * 30) + seed + 7) > 0.5 else 0.08
    return 0.93 if hashf(int(t * 30) + seed + 3) > 0.96 else 1.0


def integ(fn, t, dt=1 / 60):
    n = int(t / dt); acc = 0.0
    for k in range(n):
        acc += fn((k + 0.5) * dt) * dt
    return acc + fn(t) * (t - n * dt)


def win_path(ctx):
    for x in WINX:
        rrect(ctx, x, WY, WW, WH, 46)


def lamps(ctx, pos, speed, a=1.0):
    sp2 = 560
    off2 = pos % sp2
    streak = min(520, abs(speed) * 0.05)
    ctx.set_line_cap(cairo.LINE_CAP_ROUND)
    for k in range(-2, 5):
        lx = k * sp2 - off2 + 300
        ctx.move_to(lx, 768); ctx.line_to(lx + streak + 0.1, 768)
        ctx.set_source_rgba(1, 0.84, 0.55, a); ctx.set_line_width(16); ctx.stroke()
        glow(ctx, lx + streak / 2, 768, 95 + streak * 0.4, (1, 0.62, 0.30), 0.55 * a)


def station(ctx, edge, t, pf):
    ctx.save(); ctx.rectangle(edge, -1000, 4000, 4000); ctx.clip()
    fill_rect_grad(ctx, edge, WY, 4000, WH, (0.92, 0.90, 0.82), (0.66, 0.64, 0.57))
    ctx.set_source_rgba(0.50, 0.47, 0.40, 0.55); ctx.set_line_width(2)
    for row in range(int(WY / 34), int((WY + WH) / 34) + 2):
        y = row * 34
        ctx.move_to(edge, y); ctx.line_to(edge + 4000, y); ctx.stroke()
        for col in range(0, 60):
            xx = edge + col * 68 + (row % 2) * 34
            if xx > 1700:
                break
            ctx.move_to(xx, y); ctx.line_to(xx, y + 34); ctx.stroke()
    glow(ctx, edge + 900, WY - 40, 700, (1, 0.95, 0.8), 0.25, add=True)
    # panneau de station
    px = edge + 300 + 280
    rrect(ctx, px - 120, 615, 240, 58, 10); fill_ink(ctx, (0.10, 0.18, 0.38), 4)
    text(ctx, "TERMINUS", px, 645, 36, (0.96, 0.96, 0.94))
    # les quatre disparus, debout sur le quai
    for (name, xx) in zip(NAMES, (170, 390, 690, 910)):
        F = pf.get(name, face())
        person(ctx, name, edge + 300 + xx, 1080, 1.0, F, hf=0.0, sit=False, props=False,
               arms=((-30, 66, -36, 140), (30, 66, 36, 140)), t=t)
    ctx.restore()


def outside(ctx, pos, speed, t, st=None, pf=None):
    ctx.save(); win_path(ctx); ctx.clip()
    fill_rect_grad(ctx, -500, WY, 2200, WH, (0.05, 0.05, 0.056), (0.022, 0.022, 0.026))
    blur = clamp(abs(speed) / 1400)
    sp = 170; off = pos % sp
    ctx.set_line_width(12)
    ctx.set_source_rgba(0.10, 0.10, 0.11, 1 - 0.85 * blur)
    for k in range(-4, 14):
        xx = k * sp - off
        ctx.move_to(xx, WY); ctx.line_to(xx, WY + WH); ctx.stroke()
    for cy_, w_ in ((690, 5), (707, 4), (955, 7)):
        ctx.move_to(-500, cy_); ctx.line_to(1700, cy_)
        ctx.set_source_rgb(0.12, 0.12, 0.13); ctx.set_line_width(w_); ctx.stroke()
    lamps(ctx, pos, speed)
    if st is not None and st < 1700:
        station(ctx, st, t, pf or {})
    # reflets sur la vitre
    ctx.set_source_rgba(1, 1, 1, 0.05); ctx.set_line_width(26)
    for x in WINX:
        ctx.move_to(x + 60, WY + WH); ctx.line_to(x + 230, WY); ctx.stroke()
        ctx.move_to(x + 150, WY + WH); ctx.line_to(x + 290, WY); ctx.stroke()
    ctx.restore()


def speaker(ctx, x, y, led):
    rrect(ctx, x - 82, y - 34, 164, 68, 20)
    fill_ink(ctx, vgrad(ctx, 0, y - 34, 0, y + 34, [(0, 0.60, 0.61, 0.60), (1, 0.40, 0.41, 0.40)]), 5)
    ctx.set_source_rgb(0.12, 0.12, 0.13)
    for i in range(-5, 6):
        for j in range(-2, 3):
            ctx.arc(x - 8 + i * 11, y + j * 11, 3.2, 0, 2 * PI); ctx.fill()
    ctx.arc(x + 64, y - 16, 6, 0, 2 * PI)
    ctx.set_source_rgb(0.35 + 0.65 * led, 0.08, 0.06); ctx.fill()
    glow(ctx, x + 64, y - 16, 40, (1, 0.15, 0.1), 0.8 * led)


def walls(ctx, t, Lt, sway=0.0, led=0.0):
    # plafond
    fill_rect_grad(ctx, -500, -700, 2200, 1230, (0.46, 0.47, 0.46), (0.80, 0.81, 0.77))
    ctx.set_source_rgba(0, 0, 0, 0.18); ctx.set_line_width(3)
    for k in range(1, 9):
        y = 520 - (k ** 1.6) * 30
        ctx.move_to(-500, y); ctx.line_to(1700, y); ctx.stroke()
    for y0, h in ((490, 24), (40, 80)):
        rrect(ctx, -500, y0, 2200, h, h / 2)
        fill_ink(ctx, lerp((0.55, 0.57, 0.58), (0.98, 0.99, 1.0), Lt), 4)
        if Lt > 0.02:
            ctx.set_operator(cairo.OPERATOR_ADD)
            g = vgrad(ctx, 0, y0 - h * 4, 0, y0 + h * 5,
                      [(0, 0.9, 0.95, 1, 0), (0.45, 0.9, 0.95, 1, 0.22 * Lt), (0.55, 0.9, 0.95, 1, 0.22 * Lt), (1, 0.9, 0.95, 1, 0)])
            ctx.rectangle(-500, y0 - h * 4, 2200, h * 9); ctx.set_source(g); ctx.fill()
            ctx.set_operator(cairo.OPERATOR_OVER)
    speaker(ctx, *SPK, led)
    # barre et poignées
    ctx.move_to(-500, 330); ctx.line_to(1700, 330); stroke_ink(ctx, (0.74, 0.75, 0.77), 12, 19)
    for sx in range(-60, 1500, 240):
        ctx.save(); ctx.translate(sx, 330); ctx.rotate(sway)
        ctx.move_to(0, 0); ctx.line_to(0, 70); stroke_ink(ctx, (0.18, 0.18, 0.2), 10, 15)
        ctx.new_path(); ctx.arc(0, 94, 24, 0, 2 * PI); stroke_ink(ctx, (0.85, 0.85, 0.82), 8, 14)
        ctx.restore()
    # paroi + fenêtres (fond pair-impair)
    ctx.set_fill_rule(cairo.FILL_RULE_EVEN_ODD)
    ctx.rectangle(-500, 520, 2200, 535); win_path(ctx)
    ctx.set_source(vgrad(ctx, 0, 520, 0, 1055, [(0, 0.80, 0.80, 0.74), (1, 0.60, 0.61, 0.57)])); ctx.fill()
    ctx.set_fill_rule(cairo.FILL_RULE_WINDING)
    for x in WINX:
        rrect(ctx, x, WY, WW, WH, 46); stroke_ink(ctx, (0.66, 0.67, 0.66), 14, 24)
    # plan de ligne au-dessus des fenêtres
    rrect(ctx, -500, 534, 2200, 44, 6); ctx.set_source_rgb(0.18, 0.20, 0.23); ctx.fill()
    ctx.move_to(-500, 556); ctx.line_to(1700, 556); ctx.set_source_rgb(0.85, 0.85, 0.82); ctx.set_line_width(4); ctx.stroke()
    for k in range(-4, 14):
        xx = k * 130
        ctx.arc(xx, 556, 7, 0, 2 * PI); ctx.set_source_rgb(0.85, 0.85, 0.82); ctx.fill()
    blink = 0.5 + 0.5 * math.sin(t * 5)
    ctx.arc(520, 556, 8, 0, 2 * PI); ctx.set_source_rgb(0.9, 0.2 + 0.1 * blink, 0.15); ctx.fill()
    glow(ctx, 520, 556, 26, (1, 0.2, 0.15), 0.6 * blink)


def seats(ctx, xs):
    ctx.rectangle(-500, 1240, 2200, FLOOR_Y - 1240); ctx.set_source_rgb(0.09, 0.09, 0.10); ctx.fill()
    for x in xs:
        rrect(ctx, x - 100, 1040, 200, 205, 30)
        fill_ink(ctx, vgrad(ctx, 0, 1040, 0, 1245, [(0, 0.14, 0.36, 0.42), (1, 0.06, 0.20, 0.25)]), 5)
    ctx.save()
    for x in xs:
        rrect(ctx, x - 94, 1046, 188, 193, 26)
    ctx.clip()
    ctx.set_source_rgba(0.02, 0.08, 0.10, 0.35)
    for fx, fy in FABRIC:
        ctx.rectangle(fx, fy, 5, 5)
    ctx.fill()
    ctx.restore()
    for x in xs:
        rrect(ctx, x - 106, 1226, 212, 50, 20)
        fill_ink(ctx, vgrad(ctx, 0, 1226, 0, 1276, [(0, 0.20, 0.46, 0.52), (1, 0.08, 0.24, 0.29)]), 5)


def floor(ctx):
    fill_rect_grad(ctx, -500, FLOOR_Y, 2200, 1200, (0.17, 0.18, 0.20), (0.34, 0.35, 0.37))
    ctx.set_source_rgba(0, 0, 0, 0.25); ctx.set_line_width(3)
    for k in range(1, 12):
        y = FLOOR_Y + 10 * k ** 1.7
        ctx.move_to(-500, y); ctx.line_to(1700, y); ctx.stroke()
    for (x, y, r, a) in SPECK:
        ctx.rectangle(x, y, r, r); ctx.set_source_rgba(1, 1, 1, a); ctx.fill()
    fill_rect_grad(ctx, -500, FLOOR_Y, 2200, 50, (0, 0, 0), (0.17, 0.18, 0.20))


def pole(ctx, x=520):
    ctx.rectangle(x - 9, 330, 18, FLOOR_Y + 14 - 330)
    g = cairo.LinearGradient(x - 9, 0, x + 9, 0)
    g.add_color_stop_rgb(0, 0.45, 0.46, 0.48); g.add_color_stop_rgb(0.4, 0.92, 0.93, 0.95); g.add_color_stop_rgb(1, 0.38, 0.39, 0.41)
    fill_ink(ctx, g, 4)


def shake(speed, t):
    k = abs(speed) / 1500
    return (k * (math.sin(t * 31) * 2.5 + math.sin(t * 17) * 1.5), k * (math.cos(t * 27) * 2.0 + math.sin(t * 11) * 1.2))


def darkness(ctx, Lt, pos, speed):
    if Lt < 0.999:
        overlay(ctx, (0.0, 0.004, 0.015), 0.94 * (1 - Lt))
        ctx.save(); win_path(ctx); ctx.clip(); lamps(ctx, pos, speed, 0.5 * (1 - Lt)); ctx.restore()


def overlay(ctx, rgb, a):
    if a > 0.002:
        ctx.set_source_rgba(*rgb, clamp(a)); ctx.paint()


def subcut(ctx, t, parts, fade=0.0):
    idx = 0
    for i, (t0, _) in enumerate(parts):
        if t >= t0:
            idx = i
    t0, fn = parts[idx]
    if idx > 0 and t - t0 < fade:
        pt0, pfn = parts[idx - 1]
        ctx.save(); pfn(ctx, t - pt0); ctx.restore()
        ctx.push_group(); ctx.save(); fn(ctx, t - t0); ctx.restore(); ctx.pop_group_to_source()
        ctx.paint_with_alpha(ease((t - t0) / fade))
    else:
        ctx.save(); fn(ctx, t - t0); ctx.restore()


def car_view(ctx, t, z, cx, cy, Lt=1.0, pos=0.0, speed=0.0, present=(), faces=None, left=(), jolt=0.0,
             st=None, pf=None, buzz=0.0, led=0.0, umb_fall=None):
    """Plan de la rame vue depuis la place du narrateur (banquette d'en face)."""
    faces = faces or {}
    sh = shake(speed, t)
    cam(ctx, z, cx + sh[0], cy + sh[1])
    outside(ctx, pos, speed, t, st, pf)
    walls(ctx, t, Lt, sway=0.10 * math.sin(t * 2.1) * abs(speed) / 1500 + jolt * 1.6, led=led)
    floor(ctx)
    seats(ctx, SEATS_A)
    if "case" in left:
        briefcase(ctx, 840, 1232, 1.0)
    if "beanie" in left:
        beanie_obj(ctx, 627, 1232, 1.0)
    for name, x in zip(NAMES, SEATS):
        if name in present:
            fd = faces.get(name, {})
            person(ctx, name, x, HIP_Y, 1.0, face(**fd.get("F", {})), hf=fd.get("hf", 0.0),
                   tilt=jolt + fd.get("tilt", 0.0), t=t, tremble=fd.get("tr", 0.0))
    if "phones" in left:
        phones_obj(ctx, 413, 1400, 1.0, buzz, t)
    if "umb" in left:
        umbrella(ctx, 310, 1410, 1.0, ang=-PI / 2)
    if umb_fall is not None:
        (bx, by), ang = umb_fall
        umbrella(ctx, bx, by, 1.0, ang=ang)
    pole(ctx)
    darkness(ctx, Lt, pos, speed)


def hero_view(ctx, t, z, cx, cy, Lt=1.0, pos=0.0, speed=0.0, F=None, hf=0.0):
    """Contrechamp : le narrateur sur sa banquette."""
    sh = shake(speed, t)
    cam(ctx, z, cx + sh[0], cy + sh[1])
    outside(ctx, pos, speed, t)
    walls(ctx, t + 3, Lt, sway=0.10 * math.sin(t * 2.1) * abs(speed) / 1500)
    floor(ctx)
    seats(ctx, SEATS_B)
    person(ctx, "hero", 540, HIP_Y, 1.0, F, hf=hf, t=t)
    darkness(ctx, Lt, pos, speed)


def flash(ctx, t, cuts, d=0.18):
    for c in cuts:
        if c <= t < c + d:
            overlay(ctx, (1, 1, 1), 0.5 * (1 - (t - c) / d))


# ------------------------------------------------------------ scènes
def sp1(t):
    return kf(t, [(0, 1500), (0.95, 1500), (1.95, 0)])


OFF1 = [(3.85, 5.45)]
P_STOP = integ(sp1, 9.0)


def sc_hook(ctx, t, dur):
    Lt = light_level(t, OFF1)
    gone = t > 4.65
    jolt = 0.10 * math.sin(PI * clamp((t - 1.0) / 0.95))
    fear = kf(t, [(2.0, 0), (2.8, 0.6)])
    after = kf(t, [(5.5, 0), (5.9, 1)])
    faces = {
        "woman": dict(F=dict(look=lerp((-0.3, 0.6), (0.9, 0.1), after), wide=fear * 0.6 + after * 0.4, brow=-0.5 * fear,
                             blink=blinkv(t, [0.7, 2.4])), hf=lerp(-0.2, 0.6, after)),
        "student": dict(F=dict(blink=kf(t, [(0, 1), (1.2, 1), (1.5, 0)]), look=lerp((0, 0), (0.9, 0), after),
                               wide=fear * 0.5 + after * 0.5, brow=-0.4 * fear), hf=0.55 * after,
                        tilt=0.035 * math.sin(t * 7.5) * (1 - clamp(t - 1.0))),
        "old": dict(F=dict(look=lerp((0, 0), (1.0, 0.25), after), wide=0.3 + 0.6 * after, brow=-0.3,
                           blink=blinkv(t, [1.7])), hf=0.7 * after),
        "suit": dict(F=dict(look=(-0.2, 0.8), blink=blinkv(t, [0.4, 2.2]), wide=fear * 0.4), hf=-0.1),
    }
    present = ("woman", "student", "old") if gone else NAMES
    z = kf(t, [(0, 1.3), (3.8, 1.36), (5.6, 1.36), (7.6, 1.8)])
    cx = kf(t, [(0, 520), (5.6, 520), (7.6, 760)])
    cy = kf(t, [(0, 1050), (5.6, 1050), (7.6, 1100)])
    car_view(ctx, t, z, cx, cy, Lt, integ(sp1, t), sp1(t), present, faces, ("case",) if gone else (), jolt=jolt)


def sc_recap(ctx, t, dur):
    pos = 4000 + 1500 * t

    def wide(c, tt):
        faces = {"student": dict(tilt=0.035 * math.sin(tt * 7.5), F=dict(blink=1.0)),
                 "suit": dict(F=dict(look=(-0.2, 0.8))), "woman": dict(F=dict(look=(-0.3, 0.6)), hf=-0.2)}
        car_view(c, tt, 1.3 + 0.05 * tt, 520, 1050, 1.0, pos, 1500, NAMES, faces)

    def close(name, x):
        def fn(c, tt):
            fd = {"woman": dict(F=dict(look=(-0.4, 0.5), blink=blinkv(tt, [0.9])), hf=-0.25, tr=0.0),
                  "student": dict(F=dict(blink=1.0, smile=0.3), tilt=0.04 * math.sin(tt * 7.5)),
                  "old": dict(F=dict(look=(0, 0), brow=-0.2, blink=0.0)),
                  "suit": dict(F=dict(look=(-0.3, 0.9), blink=blinkv(tt, [0.6])), hf=-0.15)}
            car_view(c, tt, 2.35 + 0.08 * tt, x, 1045, 1.0, pos, 1500, NAMES, {name: fd[name]})
        return fn

    def hero(c, tt):
        F = face(look=kf(tt, [(0, (-0.6, 0)), (0.4, (0.6, 0))]), brow=-0.2, blink=blinkv(tt, [0.2]))
        hero_view(c, tt, 2.35 + 0.08 * tt, 540, 1045, 1.0, pos, 1500, F)

    cuts = [1.5, 3.15, 4.24, 5.4, 6.7]
    subcut(ctx, t, [(0, wide), (1.5, close("woman", 200)), (3.15, close("student", 413)), (4.24, close("old", 627)),
                    (5.4, close("suit", 840)), (6.7, hero)])
    flash(ctx, t, cuts)


def look_case(t, k=1.0):
    return {"woman": dict(F=dict(look=(0.9, 0.2), wide=0.6, brow=-0.5, blink=blinkv(t, [1.4])), hf=0.6),
            "student": dict(F=dict(look=(0.9, 0.2), wide=0.6, brow=-0.5, blink=blinkv(t, [2.1])), hf=0.55),
            "old": dict(F=dict(look=lerp((1.0, 0.4), (0, 0), kf(t, [(3.4, 0), (3.8, k)])), wide=0.7, brow=-0.4),
                        hf=lerp(0.75, 0.0, kf(t, [(3.4, 0), (3.8, k)])))}


def sc_case(ctx, t, dur):
    z = kf(t, [(0, 1.35), (2.5, 1.45), (3.2, 2.6), (5.3, 2.75)])
    cx = kf(t, [(0, 540), (2.5, 580), (3.2, 820), (5.3, 835)])
    cy = kf(t, [(0, 1050), (2.5, 1060), (3.2, 1150), (5.3, 1160)])
    car_view(ctx, t, z, cx, cy, light_level(t, [], 11), P_STOP, 0, ("woman", "student", "old"), look_case(t, 0),
             ("case",))


def sc_speaker(ctx, t, dur):
    led = clamp(env_at(ENV["m04"], t - 0.2) * 1.4)

    def close(c, tt):
        car_view(c, tt, 3.1 + 0.15 * tt, SPK[0] - 10, SPK[1] + 30, 1.0, P_STOP, 0, ("woman", "student", "old"),
                 {}, ("case",), led=led)

    def up(c, tt):
        faces = {n: dict(F=dict(look=(0, -1), wide=0.6, brow=-0.5)) for n in NAMES}
        faces["old"]["F"]["look"] = (0.3, -1)
        car_view(c, tt, 1.28 + 0.03 * tt, 520, 980, 1.0, P_STOP, 0, ("woman", "student", "old"), faces, ("case",),
                 led=led)

    subcut(ctx, t, [(0, close), (1.5, up)])


OFF5 = [(0.35, 1.8)]


def sc_cut2(ctx, t, dur):
    Lt = light_level(t, OFF5, 5)
    gone = t > 1.1
    buzz = 1.0 if gone else 0.0

    def wide(c, tt):
        if gone:
            faces = {"woman": dict(F=dict(look=(0.9, 0.5), wide=0.9, brow=-0.6), hf=0.6),
                     "old": dict(F=dict(look=(-0.9, 0.5), wide=0.9, brow=-0.6), hf=-0.6)}
            pres = ("woman", "old")
        else:
            faces = {n: dict(F=dict(look=(0, -0.6), wide=0.6, brow=-0.5)) for n in NAMES}
            pres = ("woman", "student", "old")
        car_view(c, tt, 1.35 + 0.03 * tt, 470, 1060, Lt, P_STOP, 0, pres, faces,
                 ("case", "phones") if gone else ("case",), buzz=buzz)

    def floor_close(c, tt):
        car_view(c, tt + 3.65, 2.7 + 0.12 * tt, 413, 1330, 1.0, P_STOP, 0, ("woman", "old"), {}, ("case", "phones"),
                 buzz=1.0)

    subcut(ctx, t, [(0, wide), (3.65, floor_close)])


def sc_whisper(ctx, t, dur):
    talk = env_at(ENV["m06"], t - 0.15)
    F = face(open=clamp(talk * 0.8), wide=0.9, brow=-0.65, raise_=0.5, look=(0, 0))
    z = kf(t, [(0, 2.55), (3.3, 2.9)])
    Lt = 0.78 + 0.06 * math.sin(t * 13) * (hashf(int(t * 30)) > 0.7)
    sh = shake(0, t)
    cam(ctx, z, 627, 1000)
    outside(ctx, P_STOP, 0, t)
    walls(ctx, t, Lt)
    floor(ctx)
    seats(ctx, SEATS_A)
    briefcase(ctx, 840, 1232, 1.0)
    person(ctx, "old", 627, HIP_Y, 1.0, F, hf=0.0, t=t, arms=(DEF_ARMS[0], (46, 28, 40, -54)), hands_over=True)
    pole(ctx)
    darkness(ctx, Lt, P_STOP, 0)


OFF7 = [(0.3, 1.75)]


def sc_cut3(ctx, t, dur):
    Lt = light_level(t, OFF7, 9)
    gone = t > 1.0
    pres = ("woman",) if gone else ("woman", "old")
    faces = {"woman": dict(F=dict(look=(0, 0) if gone else (0.9, 0), wide=1.0, brow=-0.7, open=0.12 if gone else 0),
                           hf=0.0 if gone else 0.5, tr=1.0 if gone else 0.3),
             "old": dict(F=dict(look=(-0.3, -0.5), wide=0.9, brow=-0.6), hf=-0.2)}
    z = kf(t, [(0, 1.3), (1.8, 1.3), (3.9, 2.0)])
    cx = kf(t, [(0, 500), (1.8, 480), (3.9, 270)])
    cy = kf(t, [(0, 1060), (1.8, 1060), (3.9, 1050)])
    car_view(ctx, t, z, cx, cy, Lt, P_STOP, 0, pres, faces, ("case", "phones", "beanie") if gone else ("case", "phones"),
             buzz=0.6)


OFF8 = [(4.1, 5.5)]


def hands_shot(ctx, t, woman_on, grab, trem, fist, Lt):
    cam(ctx, 1.75 + 0.03 * t, 525, 1000)
    fill_rect_grad(ctx, -300, -400, 1700, 2800, (0.12, 0.33, 0.39), (0.05, 0.14, 0.18))
    ctx.set_source_rgba(0.02, 0.08, 0.10, 0.35)
    for bx, by in BIGDOTS:
        ctx.rectangle(bx, by, 11, 11)
    ctx.fill()
    rrect(ctx, -300, 1190, 1700, 200, 70)
    fill_ink(ctx, vgrad(ctx, 0, 1190, 0, 1390, [(0, 0.22, 0.48, 0.55), (1, 0.08, 0.24, 0.29)]), 8)
    fill_rect_grad(ctx, -300, 1385, 1700, 900, (0.08, 0.08, 0.09), (0.22, 0.23, 0.25))
    jx, jy = trem * 7 * math.sin(t * 47), trem * 6 * math.cos(t * 39)
    if woman_on:
        wr = (420 + jx, 930 + jy)
        st0 = (-140, 740 + jy * 0.3)
        ctx.move_to(*st0); ctx.line_to(*wr); stroke_ink(ctx, WOMAN.body, 118, 134)
        ctx.move_to(*lerp(st0, wr, 0.84)); ctx.line_to(*wr); stroke_ink(ctx, darken(WOMAN.body, 0.8), 122, 136)
        hp_w = (wr[0] + 52, wr[1] + 20)
        ctx.arc(*hp_w, 62, 0, 2 * PI); fill_ink(ctx, SKIN, 7)
    hp = lerp((780, 1180), (552 + jx, 1012 + jy), grab)
    sq = 1 - 0.12 * fist
    wrist = (hp[0] + 70, hp[1] + 78)
    sl0 = (1320, 1780)
    ctx.move_to(*sl0); ctx.line_to(*wrist); stroke_ink(ctx, RED, 128, 144)
    ctx.move_to(*lerp(sl0, wrist, 0.1)); ctx.line_to(*lerp(sl0, wrist, 0.85))
    ctx.set_source_rgba(0.95, 0.93, 0.9, 0.85); ctx.set_line_width(14); ctx.stroke()
    ctx.move_to(*lerp(sl0, wrist, 0.86)); ctx.line_to(*wrist); stroke_ink(ctx, darken(RED, 0.75), 132, 146)
    ctx.arc(*hp, 64 * sq, 0, 2 * PI); fill_ink(ctx, SKIN, 7)
    if woman_on and grab > 0.85:
        for k in range(3):
            ctx.new_path(); ctx.arc(hp[0] - 50 + k * 8, hp[1] - 40 + k * 26, 17, 0, 2 * PI); fill_ink(ctx, SKIN, 5)
    if Lt < 0.999:
        overlay(ctx, (0, 0.004, 0.015), 0.97 * (1 - Lt))


def sc_hand(ctx, t, dur):
    Lt = light_level(t, OFF8, 13)

    def hands(c, tt):
        on = tt < 4.8
        grab = kf(tt, [(0.3, 0), (0.8, 1)])
        trem = kf(tt, [(1.0, 0.15), (2.7, 0.25), (3.2, 1.0)]) if on else kf(tt, [(5.5, 0.6), (6.9, 0.3)])
        fist = 0.0 if on else kf(tt, [(5.6, 0), (6.1, 1), (6.6, 0.4)])
        hands_shot(c, tt, on, grab, trem, fist, Lt)

    def fall(c, tt):
        k = clamp((tt - 0.3) / 0.45)
        ang = -PI / 2 * k * k
        if k >= 1:
            ang = -PI / 2 + 0.12 * math.sin(clamp((tt - 0.75) / 0.25) * PI) * (1 - clamp(tt - 0.75))
        bx = lerp(202, 310, ease(k)); by = lerp(1326, 1410, k * k)
        car_view(c, tt, 1.8 + 0.05 * tt, 270, 1200, 1.0, P_STOP, 0, (), {}, ("case", "phones", "beanie"),
                 buzz=0.4, umb_fall=((bx, by), ang))

    subcut(ctx, t, [(0, hands), (7.0, fall)])


def sp9(t):
    return kf(t, [(0, 0), (0.3, 0), (1.3, 1700), (2.2, 1700), (3.45, 0)])


P9_END = integ(sp9, 3.6)


def sc_station(ctx, t, dur):
    pos = P_STOP + integ(sp9, t)
    edge = -300 + (P9_END - integ(sp9, t))
    stare = dict(wide=0.9, brow=-0.6, raise_=0.4, open=0.12)
    terr = dict(wide=1.0, brow=-0.8, raise_=0.7, open=0.45)
    k = t > 7.05
    pf = {n: face(**(terr if k else stare)) for n in NAMES}
    if t < 7.05:
        z = kf(t, [(0, 1.05), (3.6, 1.05), (7.0, 1.25)])
        car_view(ctx, t, z, 540, kf(t, [(0, 960), (3.6, 960), (7.0, 900)]), 1.0, pos, sp9(t), (), {},
                 ("case", "phones", "beanie", "umb"), st=edge, pf=pf)
    else:
        tt = t - 7.05
        car_view(ctx, t, 2.55 + 0.1 * tt, 290 + 3 * math.sin(t * 40), 880, 1.0, pos, 0, (), {},
                 ("case", "phones", "beanie", "umb"), st=edge, pf=pf)


def sp10(t):
    return kf(t, [(0, 0), (0.3, 0), (2.5, 1300), (3.8, 1800)])


def sc_end(ctx, t, dur):
    Lt = light_level(t, [(2.5, 99)], 17)
    F = face(wide=kf(t, [(0, 0.5), (0.8, 1.0)]), brow=-0.6, raise_=kf(t, [(0.7, 0), (1.0, 0.6)]),
             look=kf(t, [(0, (0, 0)), (0.75, (0, 0)), (1.05, (0.9, 0.1))]))
    hero_view(ctx, t, kf(t, [(0, 2.1), (3.8, 2.6)]), 540, 1010, Lt, integ(sp10, t), sp10(t), F,
              hf=kf(t, [(0.75, 0), (1.05, 0.3)]))


# ------------------------------------------------------------ montage
SEGS = [
    dict(fn=sc_hook, dur=8.1, cues=[("m01", 0.05)], hook=True, offs=OFF1, speed=sp1,
         sfx=[("squeal", 0.95, 1.95)],
         subs=[(0.0, 1.6, "Le dernier métro s'est #arrêté#"), (1.6, 3.05, "entre deux stations."),
               (3.05, 4.88, "Les lumières se sont *éteintes…*"), (4.88, 6.43, "Quand elles se sont rallumées,"),
               (6.43, 8.0, "il manquait #un passager.#")]),
    dict(fn=sc_recap, dur=7.5, cues=[("m02", 0.05)], speed=lambda t: 1500,
         sfx=[("whoosh", 1.5, 0), ("whoosh", 3.15, 0), ("whoosh", 4.24, 0), ("whoosh", 5.4, 0), ("whoosh", 6.7, 0)],
         subs=[(0.0, 1.45, "On était *cinq.*"), (1.5, 3.1, "Une femme au #parapluie rouge.#"), (3.15, 4.24, "Un étudiant."),
               (4.24, 5.4, "Un vieux monsieur."), (5.4, 6.7, "Un homme en costume."), (6.7, 7.45, "Et *moi.*")]),
    dict(fn=sc_case, dur=5.3, cues=[("m03", 0.1)],
         subs=[(0.1, 2.5, "Le siège de l'homme en costume était *vide.*"),
               (2.55, 5.2, "Sa #mallette#, elle, était encore là.")]),
    dict(fn=sc_speaker, dur=3.8, cues=[("m04r", 0.2)], sfx=[("chime", 0.0, 0)],
         subs=[(0.2, 1.45, "« Incident technique. »"), (1.5, 3.7, "« Restez à l'intérieur de la rame. »")]),
    dict(fn=sc_cut2, dur=6.2, cues=[("m05", 0.15)], offs=OFF5, sfx=[("crackle", 1.8, 6.2)],
         subs=[(0.3, 1.8, "*Deuxième* coupure."), (1.9, 3.6, "L'étudiant avait #disparu.#"),
               (3.65, 6.1, "Son casque grésillait encore par terre.")]),
    dict(fn=sc_whisper, dur=3.3, cues=[("m06", 0.15)], sfx=[("crackle_lo", 0, 3.3)],
         subs=[(0.4, 1.5, "« Surtout… »"), (1.55, 3.2, "« ne fermez #pas les yeux.# »")]),
    dict(fn=sc_cut3, dur=3.9, cues=[("m07", 0.1)], offs=OFF7, sfx=[("crackle_lo", 1.75, 3.9)],
         subs=[(0.2, 1.8, "*Troisième* coupure."), (1.85, 3.8, "Le vieux monsieur n'était #plus là.#")]),
    dict(fn=sc_hand, dur=7.9, cues=[("m08", 0.1)], offs=OFF8, sfx=[("thud", 7.75, 0)],
         subs=[(0.2, 2.55, "J'ai attrapé la main de la femme au parapluie."), (2.65, 3.95, "Elle *tremblait.*"),
               (4.05, 5.45, "#Noir…#"), (5.55, 7.0, "Ma main était *vide.*")]),
    dict(fn=sc_station, dur=8.2, cues=[("m09", 0.1)], speed=sp9, sfx=[("squeal", 2.3, 3.45), ("hiss", 3.45, 0),
                                                                       ("sting", 7.05, 0)],
         subs=[(0.15, 1.85, "La rame a redémarré."), (2.05, 3.42, "À la station suivante,"),
               (3.42, 5.08, "ils étaient *tous* sur le quai."), (5.08, 7.05, "Ils me fixaient à travers la vitre."),
               (7.05, 8.1, "#Terrifiés.#")]),
    dict(fn=sc_end, dur=3.8, cues=[("m10", 0.5)], offs=[(2.5, 99)], speed=sp10, sfx=[("boom", 2.5, 0)],
         subs=[(0.6, 2.4, "« #Enfin seuls.# »")]),
]
STARTS, TOTAL = [], 0.0
for i, s in enumerate(SEGS):
    STARTS.append(TOTAL)
    TOTAL += s["dur"] - (XF if i < len(SEGS) - 1 else 0)


def init():
    ENV["m04"] = envelope(os.path.join(ADIR, "m04.mp3"))
    ENV["m06"] = envelope(os.path.join(ADIR, "m06.mp3"))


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
    arr += rng.normal(0, 3.2, (H // 4, W // 4, 1)).repeat(4, 0).repeat(4, 1)
    img = Image.fromarray(np.clip(arr, 0, 255).astype(np.uint8)).convert("RGBA")
    if S.get("hook"):
        R.draw_caption(img, "#LE DERNIER MÉTRO#", 1.0, 99, y_center=250, size=64)
        R.draw_caption(img, "PARTIE 1", 1.0, 99, y_center=330, size=46)
    for (s0, s1, txt) in S["subs"]:
        if s0 <= t < s1:
            age = 1.0 if (S.get("hook") and s0 == 0.0) else t - s0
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
    if t > TOTAL - 0.6:
        img = Image.blend(Image.new("RGBA", (W, H), (0, 0, 0, 255)), img, ease((TOTAL - t) / 0.6))
    return img.convert("RGB").tobytes()


# ------------------------------------------------------------ bruitages synthétisés
SR = 48000


def band(x, lo, hi):
    X = np.fft.rfft(x)
    f = np.fft.rfftfreq(len(x), 1 / SR)
    m = ((f >= lo) & (f <= hi)).astype(np.float32)
    return np.fft.irfft(X * m, len(x)).astype(np.float32)


def seg_at(T):
    k = 0
    for i, s0 in enumerate(STARTS):
        if T >= s0:
            k = i
    return k, T - STARTS[k]


def build_sfx(path):
    n = int((TOTAL + 0.3) * SR)
    out = np.zeros(n, np.float32)
    rng = np.random.default_rng(3)
    T = np.arange(n) / SR
    cg = np.arange(0, TOTAL + 0.3, 1 / 200)
    spd, lt = [], []
    for x in cg:
        k, tl = seg_at(x)
        S = SEGS[k]
        spd.append(S.get("speed", lambda _t: 0.0)(tl))
        lt.append(light_level(tl, S.get("offs", [])))
    spd, lt = np.array(spd), np.array(lt)
    spd_s = np.interp(T, cg, spd).astype(np.float32)
    lt_s = np.interp(T, cg, lt).astype(np.float32)
    # roulement
    rum = band(rng.normal(0, 1, n).astype(np.float32), 25, 170)
    rum /= np.abs(rum).max() + 1e-9
    mv = np.clip(spd_s / 1500, 0, 1.3)
    amp = np.where(spd_s > 5, 0.10 + 0.55 * mv, 0.03 + 0.07 * lt_s)
    out += rum * amp * 0.32
    hiss = band(rng.normal(0, 1, n).astype(np.float32), 500, 3000)
    hiss /= np.abs(hiss).max() + 1e-9
    out += hiss * 0.025 * mv
    # ventilation / bourdonnement électrique (coupé dans le noir)
    hum = np.sin(2 * PI * 100 * T) + 0.5 * np.sin(2 * PI * 200 * T) + 0.25 * np.sin(2 * PI * 300 * T)
    out += (0.010 * hum * lt_s).astype(np.float32)

    def add(sig, at, gain=1.0):
        i0 = int(at * SR)
        if i0 >= n:
            return
        m = min(len(sig), n - i0)
        out[i0:i0 + m] += sig[:m] * gain

    def burst(dur, lo, hi, tau, seed):
        tt = np.arange(int(dur * SR)) / SR
        nz = band(np.random.default_rng(seed).normal(0, 1, len(tt)).astype(np.float32), lo, hi)
        nz /= np.abs(nz).max() + 1e-9
        return nz * np.exp(-tt / tau)

    # claquements de rails
    dist, nxt = 0.0, 700.0
    for i in range(1, len(cg)):
        dist += spd[i] / 200
        if dist >= nxt:
            nxt += 900
            g = 0.35 * min(1.2, spd[i] / 1500)
            add(burst(0.12, 120, 900, 0.025, i), cg[i], g)
            add(burst(0.12, 120, 900, 0.025, i + 1), cg[i] + 0.13, g * 0.8)
    # coupures de courant : clac + descente, puis rallumage : clic + grésillement néon
    for k, S in enumerate(SEGS):
        for (a, b) in S.get("offs", []):
            ta = STARTS[k] + a
            tt = np.arange(int(0.9 * SR)) / SR
            clunk = 0.8 * np.sin(2 * PI * 52 * tt) * np.exp(-tt / 0.22) + 0.5 * burst(0.9, 80, 2500, 0.012, k)
            fsw = 900 * np.exp(-tt / 0.18) + 120
            clunk += 0.10 * np.sin(2 * PI * np.cumsum(fsw) / SR) * np.exp(-tt / 0.3)
            add(clunk.astype(np.float32), ta, 0.6)
            if b < S["dur"]:
                tb = STARTS[k] + b
                add(burst(0.08, 1500, 9000, 0.008, k + 50), tb, 0.45)
            for (w0, w1) in ((a - 0.5, a), (b, b + 0.32)):
                if w1 > S["dur"] or w0 < 0 and w1 <= 0:
                    continue
                i0, i1 = int((STARTS[k] + max(0, w0)) * SR), int((STARTS[k] + w1) * SR)
                tw = T[i0:i1]
                bz = np.sign(np.sin(2 * PI * 100 * tw)) * 0.5 + 0.5 * np.sin(2 * PI * 200 * tw)
                out[i0:i1] += (0.06 * bz * lt_s[i0:i1]).astype(np.float32)
        for ev in S.get("sfx", []):
            kind, a, b = ev
            ta = STARTS[k] + a
            if kind == "squeal":
                d = b - a
                tt = np.arange(int(d * SR)) / SR
                u = tt / d
                env = np.sin(PI * u) ** 0.7
                f1 = 2550 + 120 * np.sin(2 * PI * 5.5 * tt) - 300 * u
                sq = 0.6 * np.sin(2 * PI * np.cumsum(f1) / SR) + 0.3 * np.sin(2 * PI * np.cumsum(f1 * 1.31) / SR)
                sq += 0.6 * band(rng.normal(0, 1, len(tt)).astype(np.float32), 2000, 6000) / 3
                add((sq * env * 0.07).astype(np.float32), ta)
            elif kind == "hiss":
                tt = np.arange(int(1.4 * SR)) / SR
                hs = band(rng.normal(0, 1, len(tt)).astype(np.float32), 2500, 12000)
                hs /= np.abs(hs).max()
                add((hs * np.minimum(1, tt / 0.03) * np.exp(-tt / 0.5) * 0.18).astype(np.float32), ta)
            elif kind == "whoosh":
                tt = np.arange(int(0.35 * SR)) / SR
                ws = band(rng.normal(0, 1, len(tt)).astype(np.float32), 300, 5000)
                ws /= np.abs(ws).max()
                add((ws * np.sin(PI * tt / 0.35) ** 2 * 0.10).astype(np.float32), ta - 0.12)
            elif kind == "chime":
                tt = np.arange(int(1.0 * SR)) / SR
                ch = np.zeros_like(tt)
                for j, fq in enumerate((784, 659)):
                    tj = np.clip(tt - j * 0.18, 0, None)
                    ch += np.sin(2 * PI * fq * tj) * np.exp(-tj / 0.25) * (tt >= j * 0.18)
                add((ch * 0.09).astype(np.float32), ta)
            elif kind in ("crackle", "crackle_lo"):
                d = b - a
                tt = np.arange(int(d * SR)) / SR
                g = 0.05 if kind == "crackle" else 0.018
                nz = band(rng.normal(0, 1, len(tt)).astype(np.float32), 2500, 9000)
                nz /= np.abs(nz).max() + 1e-9
                gate = (np.random.default_rng(k).random(int(d * 14) + 2)[(tt * 14).astype(int)] > 0.45).astype(np.float32)
                tone = np.sign(np.sin(2 * PI * 660 * tt)) * (np.sin(2 * PI * 2.0 * tt) > 0)
                tone = band(tone.astype(np.float32), 1200, 6000)
                sig = (0.7 * nz * gate + 0.5 * tone) * g
                sig *= np.minimum(1, tt / 0.05) * np.minimum(1, (d - tt) / 0.2)
                add(sig.astype(np.float32), ta)
            elif kind == "thud":
                tt = np.arange(int(0.6 * SR)) / SR
                th = 0.7 * np.sin(2 * PI * 85 * tt) * np.exp(-tt / 0.09) + 0.4 * burst(0.6, 60, 1500, 0.03, 77)
                add(th.astype(np.float32), ta)
                add((th * 0.35).astype(np.float32), ta + 0.2)
            elif kind == "sting":
                tt = np.arange(int(1.2 * SR)) / SR
                st = sum(np.sin(2 * PI * fq * tt) for fq in (220, 233.1, 329.6)) / 3
                add((st * np.exp(-tt / 0.6) * np.minimum(1, tt / 0.01) * 0.10).astype(np.float32), ta)
            elif kind == "boom":
                tt = np.arange(int(2.5 * SR)) / SR
                bm = 0.9 * np.sin(2 * PI * 42 * tt) * np.exp(-tt / 0.9) + 0.35 * burst(2.5, 30, 300, 0.5, 99)
                add(bm.astype(np.float32), ta, 0.6)
    out = np.clip(out, -1, 1)
    st = np.repeat((out * 32767).astype(np.int16)[:, None], 2, 1)
    with wave.open(path, "wb") as w:
        w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes(st.tobytes())


def prep_audio():
    radio = os.path.join(ADIR, "m04r.wav")
    if not os.path.exists(radio):
        subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", os.path.join(ADIR, "m04.mp3"), "-af",
                        "highpass=f=380,lowpass=f=3200,acompressor=threshold=0.1:ratio=6,"
                        "aecho=0.8:0.45:45|90:0.3|0.15,volume=1.6", radio], check=True)
    build_sfx(os.path.join(ADIR, "sfx.wav"))


def mix_audio(video, out):
    args, chains, n = ["ffmpeg", "-y", "-loglevel", "error", "-i", video], [], 0
    for k, S in enumerate(SEGS):
        for clip, at in S["cues"]:
            f = os.path.join(ADIR, clip + ".wav")
            f = f if os.path.exists(f) else f[:-4] + ".mp3"
            args += ["-i", f]; n += 1
            ms = int(round((STARTS[k] + at) * 1000))
            chains.append(f"[{n}:a]aresample=48000,aformat=channel_layouts=stereo,adelay={ms}|{ms}[v{n}]")
    args += ["-i", MUSIC, "-i", os.path.join(ADIR, "sfx.wav")]
    nm, ns = n + 1, n + 2
    vm = "".join(f"[v{i}]" for i in range(1, n + 1))
    fc = ";".join(chains) + f";{vm}amix=inputs={n}:normalize=0,apad,atrim=0:{TOTAL:.3f},asplit=2[vo][sc]"
    fc += (f";[{nm}:a]aresample=48000,aformat=channel_layouts=stereo,atrim=0:{TOTAL:.3f},"
           f"afade=t=in:d=0.2,afade=t=out:st={TOTAL - 2.0:.3f}:d=2.0,volume=0.26[mu]")
    fc += ";[mu][sc]sidechaincompress=threshold=0.02:ratio=5:attack=30:release=450:makeup=1[md]"
    fc += f";[{ns}:a]aresample=48000,atrim=0:{TOTAL:.3f},volume=0.9[fx]"
    fc += f";[vo][md][fx]amix=inputs=3:normalize=0,atempo={SPEED},loudnorm=I=-14:TP=-1.5:LRA=11[a]"
    args += ["-filter_complex", fc, "-map", "0:v", "-map", "[a]", "-c:v", "copy", "-c:a", "aac", "-b:a", "192k",
             "-ar", "48000", "-movflags", "+faststart", "-shortest", out]
    subprocess.run(args, check=True)


def main():
    out = sys.argv[1]
    only = sys.argv[2] if len(sys.argv) > 2 else None
    print(f"durée finale ≈ {TOTAL / SPEED:.1f} s", flush=True)
    if only:
        init()
        for s in only.split(","):
            Image.frombytes("RGB", (W, H), render(int(round(float(s) / SPEED * FPS)))).save(
                os.path.join(HERE, f"prev_{s}.jpg"), quality=85)
        return
    prep_audio()
    n = int(TOTAL / SPEED * FPS)
    tmp = out + ".video.mp4"
    ff = subprocess.Popen(["ffmpeg", "-y", "-loglevel", "error", "-f", "rawvideo", "-pix_fmt", "rgb24",
                           "-s", f"{W}x{H}", "-r", str(FPS), "-i", "-", "-c:v", "libx264", "-preset", "slow",
                           "-crf", "20", "-pix_fmt", "yuv420p", tmp], stdin=subprocess.PIPE)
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
