"""« Imagine… #1 : Arrêter le temps » — dessin animé bâton 100 % procédural (Une Minute Ailleurs).
Récit à la 2e personne. Voix t01–t12, musique réutilisée, bruitages synthétisés (0 crédit)."""
import math, os, subprocess, sys, wave
from multiprocessing import Pool
import numpy as np
import cairo
from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)
sys.path.insert(0, os.path.join(ROOT, "bouton")); sys.path.insert(0, os.path.join(ROOT, "stick"))
from lib import *
import render as R
import film as SF

ADIR = os.path.join(HERE, "audio")
MUSIC = os.path.join(ROOT, "bouton", "audio", "musique.mp3")
CAP_Y = 1560
SPEED = 1.03
XF = 0.12
ENV = {}


# ------------------------------------------------------------ outils
def overlay(ctx, rgb, a):
    if a > 0.002:
        ctx.set_source_rgba(*rgb, clamp(a)); ctx.paint()


def desat(ctx, k):
    """Le temps figé : désaturation + teinte froide."""
    if k <= 0.003:
        return
    ctx.set_operator(cairo.OPERATOR_HSL_SATURATION)
    ctx.set_source_rgba(0.5, 0.5, 0.5, clamp(k)); ctx.paint()
    ctx.set_operator(cairo.OPERATOR_OVER)
    ctx.set_source_rgba(0.30, 0.45, 0.70, 0.16 * clamp(k)); ctx.paint()


def shock(ctx, x, y, u):
    if 0 < u < 1:
        for k, a in ((1.0, 0.85), (0.72, 0.45), (0.5, 0.25)):
            r = 40 + ease(u) * 1900 * k
            ctx.new_path(); ctx.arc(x, y, r, 0, 2 * PI)
            ctx.set_source_rgba(0.80, 0.92, 1.0, a * (1 - u)); ctx.set_line_width(6 + 34 * (1 - u)); ctx.stroke()


def snap_fx(ctx, x, y, u, s=1.0):
    if 0 <= u < 1:
        ctx.set_line_cap(cairo.LINE_CAP_ROUND)
        for k in range(8):
            a = k * PI / 4 + 0.2
            r0, r1 = (20 + 60 * u) * s, (45 + 110 * u) * s
            ctx.move_to(x + math.cos(a) * r0, y + math.sin(a) * r0); ctx.line_to(x + math.cos(a) * r1, y + math.sin(a) * r1)
            ctx.set_source_rgba(1, 1, 1, 1 - u); ctx.set_line_width(7 * s); ctx.stroke()
        glow(ctx, x, y, 90 * s, (0.8, 0.9, 1), 0.9 * (1 - u))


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


def bubble(ctx, x, y, txt, a=1.0, size=70):
    if a <= 0.01:
        return
    ctx.push_group()
    rrect(ctx, x - 55, y - 60, 110, 110, 40); fill_ink(ctx, (0.97, 0.97, 0.95), 5)
    ctx.move_to(x - 10, y + 48); ctx.line_to(x + 6, y + 80); ctx.line_to(x + 18, y + 46); ctx.close_path()
    fill_ink(ctx, (0.97, 0.97, 0.95), 5)
    rrect(ctx, x - 50, y - 55, 100, 98, 36); ctx.set_source_rgb(0.97, 0.97, 0.95); ctx.fill()
    text(ctx, txt, x, y - 6, size, INK)
    ctx.pop_group_to_source(); ctx.paint_with_alpha(a)


def hand_pt(ctx, p, s, r=9.5):
    ctx.arc(p[0], p[1], r * s, 0, 2 * PI); fill_ink(ctx, SKIN, 3 * s ** 0.7)


# ------------------------------------------------------------ personnages
ROB = Look((0.13, 0.13, 0.14), legs=(0.10, 0.10, 0.11), hat="beanie", hat_col=(0.07, 0.07, 0.08))
CASH = Look((0.85, 0.50, 0.14), legs=(0.18, 0.18, 0.22), hat="cap", hat_col=(0.72, 0.18, 0.14))
CUST = Look((0.34, 0.40, 0.62), legs=(0.20, 0.22, 0.30), hat="hair", hat_col=(0.10, 0.08, 0.07))
FR1 = Look((0.58, 0.24, 0.42), legs=(0.16, 0.16, 0.2), hat="hair", hat_col=(0.12, 0.09, 0.07))
FR2 = Look((0.24, 0.50, 0.36), legs=(0.2, 0.22, 0.3), hat="cap", hat_col=(0.85, 0.75, 0.3))
JOG = Look((0.85, 0.85, 0.30), legs=(0.12, 0.12, 0.14), hat="hair", hat_col=(0.15, 0.1, 0.06))
HAIR_S = (0.42, 0.18, 0.08)
SIS = Look((0.20, 0.48, 0.58), legs=(0.14, 0.14, 0.19), hat="hair", hat_col=HAIR_S)
SIS_KID = Look((0.92, 0.70, 0.20), legs=(0.2, 0.3, 0.5), hat="hair", hat_col=HAIR_S, k=0.72)


def hair_back(c, J, s, col=HAIR_S):
    x, y = J["head"]; HR = J["hr"]
    ctx = c
    ctx.new_path()
    ctx.arc(x, y, HR * 1.16, PI, 2 * PI)
    ctx.line_to(x + HR * 1.16, y + HR * 0.72)
    ctx.curve_to(x + HR * 1.16, y + HR * 1.05, x + HR * 0.82, y + HR * 1.05, x + HR * 0.70, y + HR * 0.85)
    ctx.line_to(x - HR * 0.70, y + HR * 0.85)
    ctx.curve_to(x - HR * 0.82, y + HR * 1.05, x - HR * 1.16, y + HR * 1.05, x - HR * 1.16, y + HR * 0.72)
    ctx.close_path()
    fill_ink(ctx, col, 4 * s)


def mask(ctx, J, s, f):
    x, y = J["head"]; HR = J["hr"]
    ctx.save(); ctx.arc(x, y, HR * 1.0, 0, 2 * PI); ctx.clip()
    ctx.rectangle(x - HR * 1.2, y - HR * 0.30, HR * 2.4, HR * 0.46); ctx.set_source_rgb(0.05, 0.05, 0.06); ctx.fill()
    ctx.restore()
    ex0 = x + f * HR * 0.20
    for ex in (ex0 - HR * 0.30, ex0 + HR * 0.30):
        ctx.arc(ex, y - HR * 0.04, HR * 0.14, 0, 2 * PI); ctx.set_source_rgb(0.95, 0.95, 0.93); ctx.fill()
        ctx.arc(ex + f * HR * 0.04, y - HR * 0.03, HR * 0.075, 0, 2 * PI); ctx.set_source_rgb(*INK); ctx.fill()
    ctx.set_line_width(HR * 0.08); ctx.set_source_rgb(*INK); ctx.set_line_cap(cairo.LINE_CAP_ROUND)
    for i, ex in enumerate((ex0 - HR * 0.30, ex0 + HR * 0.30)):
        sd = -1 if i == 0 else 1
        ctx.move_to(ex - sd * HR * 0.16, y - HR * 0.36); ctx.line_to(ex + sd * HR * 0.12, y - HR * 0.24); ctx.stroke()


def gun(ctx, p, d, s):
    ang = math.atan2(d[1], d[0])
    ctx.save(); ctx.translate(*p); ctx.rotate(ang)
    if d[0] < 0:
        ctx.scale(1, -1)
    rrect(ctx, -10 * s, -10 * s, 54 * s, 15 * s, 3 * s); fill_ink(ctx, (0.20, 0.20, 0.22), 3 * s)
    ctx.save(); ctx.rotate(0.25); rrect(ctx, -8 * s, -2 * s, 15 * s, 30 * s, 4 * s); fill_ink(ctx, (0.14, 0.14, 0.15), 3 * s); ctx.restore()
    ctx.restore()
    return (p[0] + d[0] * 46 * s, p[1] + d[1] * 46 * s - 3 * s)


def bullet(ctx, x, y, ang, s=1.0, trail=0.0, ripple=0.0, t=0.0):
    if ripple > 0:
        for k in range(3):
            ph = (t * 0.7 + k / 3) % 1
            ctx.save(); ctx.translate(x, y); ctx.rotate(ang); ctx.scale(0.45, 1)
            ctx.new_path(); ctx.arc(-20 * s - ph * 40 * s, 0, (20 + ph * 40) * s, 0, 2 * PI); ctx.restore()
            ctx.set_source_rgba(0.85, 0.95, 1, ripple * (1 - ph) * 0.7); ctx.set_line_width(3 * s); ctx.stroke()
    if trail > 0:
        g = cairo.LinearGradient(x, y, x - math.cos(ang) * trail, y - math.sin(ang) * trail)
        g.add_color_stop_rgba(0, 1, 0.9, 0.6, 0.8); g.add_color_stop_rgba(1, 1, 0.9, 0.6, 0)
        ctx.move_to(x, y); ctx.line_to(x - math.cos(ang) * trail, y - math.sin(ang) * trail)
        ctx.set_source(g); ctx.set_line_width(6 * s); ctx.set_line_cap(cairo.LINE_CAP_ROUND); ctx.stroke()
    ctx.save(); ctx.translate(x, y); ctx.rotate(ang)
    ctx.move_to(-14 * s, -6 * s); ctx.line_to(6 * s, -6 * s); ctx.curve_to(16 * s, -6 * s, 18 * s, 0, 18 * s, 0)
    ctx.curve_to(18 * s, 0, 16 * s, 6 * s, 6 * s, 6 * s); ctx.line_to(-14 * s, 6 * s); ctx.close_path()
    fill_ink(ctx, vgrad(ctx, 0, -6 * s, 0, 6 * s, [(0, 0.95, 0.80, 0.45), (1, 0.62, 0.45, 0.18)]), 2.5 * s)
    ctx.restore()


def dog(ctx, x, gy, s, f, t, tilt=0.0, wag=1.0):
    ctx.save(); ctx.translate(x, gy); ctx.scale(f * s, s)
    fur, dark = (0.74, 0.52, 0.30), (0.45, 0.28, 0.15)
    for lx, c in ((-60, dark), (35, dark), (-40, fur), (58, fur)):
        ctx.move_to(lx, -80); ctx.line_to(lx + 4, -4); stroke_ink(ctx, c, 13, 20)
    ta = -0.9 + 0.45 * math.sin(t * 14) * wag
    ctx.move_to(-78, -100); ctx.line_to(-78 + math.cos(ta - 1.2) * 60, -100 + math.sin(ta - 1.2) * 60)
    stroke_ink(ctx, fur, 11, 18)
    ctx.save(); ctx.translate(0, -100); ctx.scale(1, 0.45); ctx.arc(0, 0, 92, 0, 2 * PI); ctx.restore()
    fill_ink(ctx, vgrad(ctx, 0, -140, 0, -60, [(0, 0.84, 0.62, 0.38), (1, 0.62, 0.42, 0.22)]), 5)
    ctx.save(); ctx.translate(78, -132); ctx.rotate(tilt)
    ctx.arc(14, -28, 44, 0, 2 * PI); fill_ink(ctx, (0.84, 0.62, 0.38), 5)
    ctx.save(); ctx.translate(50, -16); ctx.scale(1, 0.7); ctx.arc(0, 0, 24, 0, 2 * PI); ctx.restore()
    fill_ink(ctx, (0.92, 0.80, 0.62), 4)
    ctx.arc(70, -22, 8, 0, 2 * PI); ctx.set_source_rgb(*INK); ctx.fill()
    ctx.arc(26, -40, 6.5, 0, 2 * PI); ctx.fill()
    ctx.arc(24, -42, 2, 0, 2 * PI); ctx.set_source_rgb(1, 1, 1); ctx.fill()
    ctx.save(); ctx.translate(-14, -40); ctx.rotate(0.5); ctx.scale(0.55, 1); ctx.arc(0, 18, 26, 0, 2 * PI); ctx.restore()
    fill_ink(ctx, dark, 4)
    ctx.restore()
    rrect(ctx, 50, -155, 40, 12, 5); ctx.set_source_rgb(0.75, 0.12, 0.12); ctx.fill()
    ctx.restore()


def truck(ctx, x, gy, s, lights=1.0, wheel=0.0):
    ctx.save(); ctx.translate(x, gy); ctx.scale(s, s)
    if lights > 0:
        g = cairo.LinearGradient(0, 0, 800, 0)
        g.add_color_stop_rgba(0, 1, 0.95, 0.75, 0.45 * lights); g.add_color_stop_rgba(1, 1, 0.95, 0.75, 0)
        ctx.move_to(0, -150); ctx.line_to(820, -330); ctx.line_to(820, 60); ctx.line_to(0, -110); ctx.set_source(g); ctx.fill()
    ctx.save(); ctx.scale(1, 0.06); ctx.arc(-430, 0, 520, 0, 2 * PI); ctx.restore(); ctx.set_source_rgba(0, 0, 0, 0.5); ctx.fill()
    rrect(ctx, -900, -560, 640, 490, 14)
    fill_ink(ctx, vgrad(ctx, 0, -560, 0, -70, [(0, 0.90, 0.90, 0.88), (1, 0.66, 0.66, 0.64)]), 7)
    rrect(ctx, -860, -330, 560, 46, 8); ctx.set_source_rgb(0.72, 0.15, 0.15); ctx.fill()
    ctx.move_to(-250, -70); ctx.line_to(-250, -380); ctx.line_to(-90, -380); ctx.line_to(-10, -250); ctx.line_to(0, -170)
    ctx.line_to(0, -70); ctx.close_path()
    fill_ink(ctx, vgrad(ctx, 0, -380, 0, -70, [(0, 0.22, 0.36, 0.62), (1, 0.12, 0.20, 0.36)]), 7)
    ctx.move_to(-200, -250); ctx.line_to(-200, -350); ctx.line_to(-100, -350); ctx.line_to(-40, -250); ctx.close_path()
    fill_ink(ctx, vgrad(ctx, 0, -350, 0, -250, [(0, 0.55, 0.65, 0.72), (1, 0.25, 0.30, 0.36)]), 5)
    rrect(ctx, -20, -150, 26, 34, 6); fill_ink(ctx, lerp((0.6, 0.6, 0.55), (1, 0.97, 0.8), lights), 4)
    if lights > 0:
        glow(ctx, -6, -133, 110, (1, 0.95, 0.75), 0.9 * lights)
    rrect(ctx, -30, -100, 40, 30, 6); fill_ink(ctx, (0.3, 0.3, 0.32), 4)
    for wx in (-780, -620, -150):
        ctx.arc(wx, -58, 62, 0, 2 * PI); fill_ink(ctx, (0.08, 0.08, 0.09), 6)
        ctx.arc(wx, -58, 30, 0, 2 * PI); fill_ink(ctx, (0.6, 0.6, 0.62), 4)
        ctx.set_source_rgb(0.3, 0.3, 0.32); ctx.set_line_width(5)
        for k in range(5):
            a = wheel + k * 2 * PI / 5
            ctx.move_to(wx, -58); ctx.line_to(wx + math.cos(a) * 28, -58 + math.sin(a) * 28); ctx.stroke()
    ctx.restore()


# ------------------------------------------------------------ cartes « Imagine… »
CARDS = [("ARRÊTER", "LE TEMPS", (0.35, 0.82, 1.0)), ("VOIR", "LE FUTUR", (0.78, 0.48, 1.0)),
         ("DEVENIR", "INVISIBLE", (0.40, 1.0, 0.62)), ("LIRE LES", "PENSÉES", (1.0, 0.62, 0.25))]
CW, CH = 420, 440
CARD_POS = [(90, 520), (570, 520), (90, 1000), (570, 1000)]
_rr = np.random.default_rng(31)
DUST = [(_rr.uniform(0, 1080), _rr.uniform(0, 1920), _rr.uniform(1, 3.2), _rr.uniform(0, 6)) for _ in range(160)]


def icon(ctx, i, cx, cy, col, t, frozen):
    ctx.set_line_cap(cairo.LINE_CAP_ROUND)
    if i == 0:
        ctx.new_path(); ctx.arc(cx, cy, 82, 0, 2 * PI); ctx.set_source_rgb(*col); ctx.set_line_width(11); ctx.stroke()
        for k in range(12):
            a = k * PI / 6
            ctx.move_to(cx + math.cos(a) * 64, cy + math.sin(a) * 64); ctx.line_to(cx + math.cos(a) * 72, cy + math.sin(a) * 72)
            ctx.set_line_width(5); ctx.stroke()
        tt = frozen if frozen is not None else t
        for ln, sp, w in ((52, 0.6, 9), (36, 0.05, 11)):
            a = tt * sp * 2 * PI - PI / 2
            ctx.move_to(cx, cy); ctx.line_to(cx + math.cos(a) * ln, cy + math.sin(a) * ln); ctx.set_line_width(w); ctx.stroke()
        ctx.arc(cx, cy, 9, 0, 2 * PI); ctx.fill()
    elif i == 1:
        ctx.new_path()
        ctx.move_to(cx - 95, cy); ctx.curve_to(cx - 45, cy - 70, cx + 45, cy - 70, cx + 95, cy)
        ctx.curve_to(cx + 45, cy + 70, cx - 45, cy + 70, cx - 95, cy); ctx.close_path()
        ctx.set_source_rgb(*col); ctx.set_line_width(10); ctx.stroke()
        lk = 14 * math.sin(t * 1.7)
        ctx.arc(cx + lk, cy, 34, 0, 2 * PI); ctx.fill()
        ctx.arc(cx + lk, cy, 15, 0, 2 * PI); ctx.set_source_rgb(0.05, 0.05, 0.08); ctx.fill()
        ctx.arc(cx + lk - 9, cy - 10, 6, 0, 2 * PI); ctx.set_source_rgb(1, 1, 1); ctx.fill()
    elif i == 2:
        ctx.set_source_rgb(*col); ctx.set_line_width(9); ctx.set_dash([14, 12], t * 20)
        ctx.new_path(); ctx.arc(cx, cy - 55, 32, 0, 2 * PI); ctx.stroke()
        ctx.move_to(cx, cy - 20); ctx.line_to(cx, cy + 45)
        ctx.move_to(cx, cy); ctx.line_to(cx - 40, cy + 25); ctx.move_to(cx, cy); ctx.line_to(cx + 40, cy + 25)
        ctx.move_to(cx, cy + 45); ctx.line_to(cx - 30, cy + 95); ctx.move_to(cx, cy + 45); ctx.line_to(cx + 30, cy + 95)
        ctx.stroke(); ctx.set_dash([])
    else:
        ctx.new_path(); ctx.arc(cx - 25, cy + 5, 55, 0, 2 * PI); ctx.set_source_rgb(*col); ctx.set_line_width(10); ctx.stroke()
        for k in range(3):
            ph = (t * 0.8 + k / 3) % 1
            r = 70 + ph * 60
            ctx.new_path(); ctx.arc(cx - 25, cy + 5, r, -0.55, 0.55)
            ctx.set_source_rgba(*col, 1 - ph); ctx.set_line_width(8); ctx.stroke()


def card(ctx, i, t, a=1.0, sc=1.0, hl=0.0, dim=0.0, frozen=None, crack=0.0):
    if a <= 0.01:
        return
    x, y = CARD_POS[i]
    col = CARDS[i][2]
    ctx.push_group()
    ctx.translate(x + CW / 2, y + CH / 2); ctx.scale(sc, sc); ctx.translate(-CW / 2, -CH / 2)
    if hl > 0:
        glow(ctx, CW / 2, CH / 2, 420, col, 0.55 * hl)
    rrect(ctx, 0, 0, CW, CH, 38)
    ctx.set_source(vgrad(ctx, 0, 0, 0, CH, [(0, 0.12, 0.13, 0.20), (1, 0.05, 0.05, 0.09)])); ctx.fill_preserve()
    ctx.set_source_rgba(*col, 0.55 + 0.45 * hl); ctx.set_line_width(5 + 5 * hl); ctx.stroke()
    icon(ctx, i, CW / 2, 175, col, t, frozen)
    text(ctx, CARDS[i][0], CW / 2, 330, 46, (0.96, 0.96, 0.94))
    text(ctx, CARDS[i][1], CW / 2, 388, 46, col)
    if crack > 0:
        ctx.set_source_rgba(0.9, 0.95, 1, crack); ctx.set_line_width(4)
        for pts in (((210, 0), (190, 110), (240, 170), (205, 260), (230, 440)), ((190, 110), (90, 150), (0, 140)),
                    ((240, 170), (330, 230), (420, 215)), ((205, 260), (120, 330))):
            ctx.move_to(*pts[0])
            for p in pts[1:]:
                ctx.line_to(*p)
            ctx.stroke()
    if dim > 0:
        rrect(ctx, 0, 0, CW, CH, 38); ctx.set_source_rgba(0, 0, 0, 0.55 * dim); ctx.fill()
    ctx.pop_group_to_source(); ctx.paint_with_alpha(clamp(a))


def card_bg(ctx, t):
    fill_rect_grad(ctx, 0, 0, W, H, (0.03, 0.03, 0.06), (0.08, 0.05, 0.12))
    glow(ctx, 540, 960, 900, (0.25, 0.3, 0.6), 0.25, add=True)
    for (x, y, r, ph) in DUST:
        yy = (y - t * 18) % H
        ctx.arc(x + 8 * math.sin(t * 0.5 + ph), yy, r, 0, 2 * PI)
        ctx.set_source_rgba(0.8, 0.85, 1, 0.12 + 0.12 * math.sin(t * 2 + ph)); ctx.fill()


def pop(t, t0):
    u = clamp((t - t0) / 0.35)
    return clamp(u * 2), 0.6 + 0.4 * (1 - (1 - u) ** 3) + 0.08 * math.sin(u * PI)


TAP = 5.55


def sc_intro(ctx, t, dur):
    card_bg(ctx, t)
    fz = clamp((t - TAP - 0.05) / 0.35)
    press = kf(t, [(TAP - 0.15, 0), (TAP, 1), (TAP + 0.25, 0.4)])
    for i, t0 in enumerate((0.25, 0.75, 1.25, 1.75)):
        a, sc = pop(t, t0)
        hl = clamp((t - TAP) / 0.2) if i == 0 else 0.0
        if i == 0:
            sc *= 1 - 0.05 * press
        card(ctx, i, t, a, sc, hl, dim=0.6 * fz if i else 0.0, frozen=TAP if t > TAP else None)
    tip = kf(t, [(0, (760, 2350)), (2.3, (760, 2350)), (2.9, (790, 760)), (3.6, (300, 1230)), (4.3, (790, 1230)),
                 (5.05, (310, 760)), (TAP - 0.12, (300, 745)), (TAP, (300, 770)), (TAP + 0.3, (330, 800)),
                 (dur, (400, 900))])
    tip = (tip[0] + 6 * math.sin(t * 3.1), tip[1] + 5 * math.cos(t * 2.3))
    SF.press_arm(ctx, tip, 0.85, come=(1250, 2200))
    if t > TAP:
        snap_fx(ctx, 300, 760, (t - TAP) / 0.35)
        shock(ctx, 300, 760, (t - TAP) / 0.9)
    desat(ctx, fz)
    if TAP <= t < TAP + 0.12:
        overlay(ctx, (1, 1, 1), 0.6 * (1 - (t - TAP) / 0.12))


def sc_loop(ctx, t, dur):
    card_bg(ctx, t + 20)
    for i in range(4):
        card(ctx, i, t + 20, 1.0, 1.0 + (0.02 * math.sin(t * 3) if i == 0 else 0), hl=0.6 if i == 0 else 0,
             frozen=TAP, crack=kf(t, [(0.3, 0), (0.9, 1)]) if i == 0 else 0)
    tip = kf(t, [(0, (760, 2350)), (0.6, (780, 1260)), (1.6, (330, 1230)), (2.6, (790, 790)), (dur, (560, 1000))])
    SF.press_arm(ctx, (tip[0] + 6 * math.sin(t * 3.1), tip[1]), 0.85, come=(1250, 2200))
    overlay(ctx, (0, 0, 0), 0.35 * clamp((t - 2.2) / 1.0))


# ------------------------------------------------------------ rue de nuit
_rs = np.random.default_rng(12)
BLD = []
x = -500
while x < 1700:
    w = _rs.uniform(170, 330); h = _rs.uniform(420, 820)
    col = tuple(_rs.uniform(0.10, 0.20) * np.array([1.0, 0.95, 1.15]))
    wins = [(_rs.uniform(16, w - 50), _rs.uniform(40, h - 80), _rs.random() < 0.45) for _ in range(int(w * h / 11000))]
    BLD.append((x, w, h, col, wins)); x += w + _rs.uniform(0, 20)
PUD = [(_rs.uniform(-300, 1400), _rs.uniform(1350, 1700), _rs.uniform(70, 170)) for _ in range(9)]
GY_S = 1290   # trottoir
GY_R = 1480   # chaussée


def lamp_post(ctx, x, on=1.0):
    ctx.move_to(x, GY_S); ctx.line_to(x, 760); ctx.curve_to(x, 720, x + 20, 700, x + 70, 700)
    stroke_ink(ctx, (0.22, 0.23, 0.25), 12, 19)
    rrect(ctx, x + 50, 690, 70, 24, 8); fill_ink(ctx, (0.3, 0.3, 0.32), 4)
    if on > 0:
        glow(ctx, x + 85, 716, 260, (1, 0.78, 0.45), 0.55 * on)
        g = cairo.LinearGradient(0, 716, 0, GY_R + 100)
        g.add_color_stop_rgba(0, 1, 0.8, 0.5, 0.20 * on); g.add_color_stop_rgba(1, 1, 0.8, 0.5, 0)
        ctx.move_to(x + 60, 716); ctx.line_to(x + 110, 716); ctx.line_to(x + 260, GY_R + 100); ctx.line_to(x - 90, GY_R + 100)
        ctx.close_path(); ctx.set_source(g); ctx.fill()


def street(ctx, t, rain_t=None, cross=False):
    fill_rect_grad(ctx, -600, -800, 2400, 2000, (0.03, 0.04, 0.09), (0.10, 0.10, 0.17))
    for (bx, w, h, col, wins) in BLD:
        top = 1180 - h
        ctx.rectangle(bx, top, w, h); ctx.set_source_rgb(*col); ctx.fill()
        for (wx, wy, lit) in wins:
            rrect(ctx, bx + wx, top + wy, 30, 44, 4)
            ctx.set_source_rgb(*((1, 0.80, 0.50) if lit else (0.06, 0.07, 0.10))); ctx.fill()
    # café
    ctx.rectangle(180, 930, 360, 250); ctx.set_source_rgb(0.16, 0.10, 0.09); ctx.fill()
    rrect(ctx, 210, 990, 300, 170, 6); fill_ink(ctx, vgrad(ctx, 0, 990, 0, 1160, [(0, 1, 0.82, 0.55), (1, 0.85, 0.55, 0.3)]), 5)
    for k in range(8):
        ctx.move_to(170 + k * 48, 925); ctx.line_to(170 + (k + 1) * 48, 925); ctx.line_to(165 + (k + 1) * 48, 975)
        ctx.line_to(165 + k * 48, 975); ctx.close_path(); ctx.set_source_rgb(*((0.75, 0.15, 0.15) if k % 2 else (0.92, 0.9, 0.86))); ctx.fill()
    text(ctx, "CAFÉ", 360, 880, 70, (1, 0.45, 0.75))
    glow(ctx, 360, 880, 200, (1, 0.3, 0.7), 0.35)
    # trottoir, chaussée
    fill_rect_grad(ctx, -600, 1180, 2400, GY_S - 1180 + 40, (0.30, 0.30, 0.33), (0.20, 0.20, 0.23))
    ctx.rectangle(-600, GY_S + 30, 2400, 18); ctx.set_source_rgb(0.42, 0.42, 0.45); ctx.fill()
    fill_rect_grad(ctx, -600, GY_S + 48, 2400, 1400, (0.05, 0.05, 0.07), (0.09, 0.09, 0.11))
    # reflets mouillés
    for (rx, col) in ((360, (1, 0.4, 0.7)), (725, (1, 0.8, 0.5))):
        g = cairo.LinearGradient(0, GY_S + 48, 0, GY_S + 700)
        g.add_color_stop_rgba(0, *col, 0.25); g.add_color_stop_rgba(1, *col, 0)
        ctx.rectangle(rx - 50, GY_S + 48, 100, 650); ctx.set_source(g); ctx.fill()
    for (px, py, r) in PUD:
        ctx.save(); ctx.translate(px, py); ctx.scale(1, 0.18); ctx.arc(0, 0, r, 0, 2 * PI); ctx.restore()
        ctx.set_source_rgba(0.35, 0.40, 0.55, 0.25); ctx.fill()
    if cross:
        for k in range(-3, 9):
            xx = 380 + k * 70
            ctx.move_to(xx, GY_R - 120); ctx.line_to(xx + 40, GY_R - 120); ctx.line_to(xx + 60, GY_R + 90); ctx.line_to(xx + 15, GY_R + 90)
            ctx.close_path(); ctx.set_source_rgba(0.85, 0.85, 0.85, 0.55); ctx.fill()
    else:
        for k in range(-6, 16):
            ctx.rectangle(k * 200, GY_R + 30, 110, 14); ctx.set_source_rgba(0.85, 0.85, 0.8, 0.5); ctx.fill()
    lamp_post(ctx, 640)


def rain_layer(ctx, t, frozen):
    if frozen:
        rng = np.random.default_rng(77)
        ctx.set_line_cap(cairo.LINE_CAP_ROUND); ctx.set_line_width(3)
        for _ in range(320):
            x, y, L = rng.uniform(-400, 1500), rng.uniform(-300, 1900), rng.uniform(14, 26)
            ctx.move_to(x, y); ctx.line_to(x + L * 0.1, y + L)
            ctx.set_source_rgba(0.85, 0.92, 1.0, rng.uniform(0.35, 0.8)); ctx.stroke()
    else:
        rain(ctx, t, -400, -300, 1900, 2300, 260, 12, speed=1700, slant=0.10, alpha=0.32)


# ------------------------------------------------------------ scène : rue figée
def laugh_people(ctx, t):
    s = 1.15; hip = GY_S - 172 * s
    draw_char(ctx, 400, hip, pose(lean=-0.18, head=-0.25, arm_l=(0.6, 1.6), arm_r=(1.0, 0.9)), FR1,
              face(smile=1, open=0.65, blink=1.0), f=1, s=s, hold=lambda c, J, sc, l: hair_back(c, J, sc, (0.12, 0.09, 0.07)) if l == "back" else None)
    draw_char(ctx, 520, hip, pose(lean=0.12, head=0.15, arm_l=(0.5, 1.7), arm_r=(1.75, 0.1)), FR2,
              face(smile=1, open=0.55, blink=1.0), f=-1, s=s, hold=lambda c, J, sc, l: SF.finger(c, J, sc) if l == "front" else None)
    # joggeur figé en plein saut, éclaboussure suspendue
    P = walk(1.3, 1.4); P["lean"] = 0.25
    draw_char(ctx, 860, hip - 50, P, JOG, face(open=0.3, look=(0.6, 0.3)), f=1, s=s)
    rng = np.random.default_rng(5)
    for _ in range(22):
        a = rng.uniform(PI * 1.05, PI * 1.95); r = rng.uniform(20, 90)
        ctx.arc(815 + math.cos(a) * r * 1.4, GY_S + 12 + math.sin(a) * r * 0.8, rng.uniform(3, 7), 0, 2 * PI)
        ctx.set_source_rgba(0.75, 0.85, 1, 0.85); ctx.fill()


def sc_street(ctx, t, dur):
    hx = kf(t, [(0, 60), (dur, 1000)])
    cam(ctx, 1.22, kf(t, [(0, 330), (dur, 760)]), 1040)
    street(ctx, t)
    laugh_people(ctx, t)
    rain_layer(ctx, t, True)
    desat(ctx, 1.0)
    # toi : seul à bouger
    s = 1.15
    flick = kf(t, [(4.5, 0), (4.8, 1), (5.4, 1), (5.7, 0)])
    P = walk(t * 7.0, 0.9 * (1 - flick))
    P["arm_r"] = lerp(P["arm_r"], (2.0, 0.5), flick)
    F = face(smile=kf(t, [(0, 0.2), (1.2, 0.7)]), wide=0.4, look=kf(t, [(0, (0.6, -0.2)), (2.5, (-0.8, 0)), (4.0, (0.8, -0.5))]),
             blink=blinkv(t, [1.4, 3.7]))
    J = draw_char(ctx, hx, GY_S - 172 * s, P, HERO, F, f=1, s=s,
                  hold=lambda c, J, sc, l: SF.finger(c, J, sc) if (l == "front" and flick > 0.5) else None)
    if t > 4.85:
        u = t - 4.85
        dx, dy = J["arm_r"][0] + 40 + u * 90, J["arm_r"][1] - 30 - u * 40
        ctx.move_to(dx, dy); ctx.line_to(dx + 3, dy + 22); ctx.set_source_rgba(0.85, 0.95, 1, 0.95)
        ctx.set_line_width(4); ctx.set_line_cap(cairo.LINE_CAP_ROUND); ctx.stroke()
        glow(ctx, dx, dy + 10, 30, (0.8, 0.9, 1), 0.5)


# ------------------------------------------------------------ scène : la supérette
_rp = np.random.default_rng(3)
PRODUCTS = []
for row in range(4):
    xx = 120
    while xx < 1000:
        w = _rp.uniform(28, 60)
        PRODUCTS.append((xx, 640 + row * 150, w, _rp.uniform(50, 95),
                         tuple(_rp.uniform(0.25, 0.95, 3)))); xx += w + _rp.uniform(4, 14)
GY_M = 1350


def store_bg(ctx, t):
    fill_rect_grad(ctx, -600, -400, 2400, 1800, (0.80, 0.82, 0.78), (0.62, 0.66, 0.64))
    for lx in (150, 550, 950):
        rrect(ctx, lx - 120, 380, 240, 22, 10); fill_ink(ctx, (0.98, 0.99, 1), 3)
        glow(ctx, lx, 395, 280, (0.95, 1, 1), 0.25)
    # étagères
    for row in range(4):
        y = 640 + row * 150 + 100
        rrect(ctx, 100, y, 920, 16, 4); fill_ink(ctx, (0.55, 0.57, 0.6), 3)
    for (px, py, w, h, col) in PRODUCTS:
        y = py + 100 - h
        rrect(ctx, px, y, w, h, 5); fill_ink(ctx, col, 2.5)
        ctx.rectangle(px + 3, y + h * 0.35, w - 6, h * 0.22); ctx.set_source_rgba(1, 1, 1, 0.55); ctx.fill()
    ctx.rectangle(-600, 1240, 2400, 120); ctx.set_source_rgb(0.42, 0.44, 0.46); ctx.fill()
    # sol damier
    for i in range(-12, 30):
        for j in range(0, 12):
            ctx.rectangle(i * 70, GY_M + j * 70, 70, 70)
            ctx.set_source_rgb(*((0.86, 0.86, 0.84) if (i + j) % 2 else (0.70, 0.71, 0.70))); ctx.fill()
    fill_rect_grad(ctx, -600, GY_M, 2400, 60, (0, 0, 0), (0.7, 0.71, 0.7))
    overlay(ctx, (0, 0, 0), 0)


def counter(ctx):
    rrect(ctx, 830, 1110, 380, 245, 10); fill_ink(ctx, vgrad(ctx, 0, 1110, 0, 1355, [(0, 0.52, 0.30, 0.18), (1, 0.32, 0.18, 0.10)]), 6)
    rrect(ctx, 820, 1095, 400, 30, 8); fill_ink(ctx, (0.25, 0.25, 0.27), 5)
    rrect(ctx, 880, 1010, 120, 90, 10); fill_ink(ctx, (0.2, 0.2, 0.22), 5)
    rrect(ctx, 895, 1022, 90, 40, 5); ctx.set_source_rgb(0.3, 0.8, 0.5); ctx.fill()


S_M = 1.2
HIP_M = GY_M - 172 * S_M
HERO_X0, ROB_X = 250, 760
TARGET = (HERO_X0 + 68, 868)


def store_actors(ctx, t, rob_gun=True, cash_on=True, cust_on=True, talk=0.0, rob_look=None):
    if cash_on:
        draw_char(ctx, 1000, HIP_M, pose(arm_l=(2.75, 0.25), arm_r=(2.9, 0.2)), CASH,
                  face(wide=1.0, brow=-0.6, open=0.25, look=(-0.6, 0)), f=-1, s=S_M)
    counter(ctx)
    if cust_on:
        P = pose(lean=0.55, head=0.25, leg_l=(1.05, 2.05), leg_r=(0.9, 1.95), arm_l=(2.5, 1.6), arm_r=(2.35, 1.7))
        draw_char(ctx, 930, HIP_M + 62 * S_M, P, CUST, face(wide=1.0, brow=-0.6, blink=1.0), f=-1, s=S_M * 0.95,
                  hold=lambda c, J, sc, l: hair_back(c, J, sc, (0.10, 0.08, 0.07)) if l == "back" else None)
    info = {}

    def hold(c, J, sc, l):
        if l == "front":
            mask(c, J, sc, -1)
            if rob_gun:
                info["muzzle"] = gun(c, J["arm_r"], J["arm_r_dir"], sc)
            info["hand"] = J["arm_r"]
            info["head"] = J["head"]
    look = rob_look if rob_look is not None else (-0.8, 0)
    draw_char(ctx, ROB_X, HIP_M, pose(lean=-0.05, arm_r=(1.85, 0.0), arm_l=(1.6, 0.35)), ROB,
              face(open=talk, brow=0.7, look=look), f=-1, s=S_M, hold=hold)
    return info


def bullet_pos(u):
    m = (ROB_X - 205, 918)
    x = lerp(m[0], TARGET[0], u); y = lerp(m[1], TARGET[1], u)
    return x, y, math.atan2(TARGET[1] - m[1], TARGET[0] - m[0])


def sc_store(ctx, t, dur):
    T_SHOT, T_SNAP, T_UN = 2.0, 3.1, 7.25
    frozen = T_SNAP <= t < T_UN
    fz = clamp((t - T_SNAP) / 0.3) * (1 - clamp((t - T_UN) / 0.3))
    talk = env_at(ENV["t04"], t - 0.15)
    shot_u = clamp((t - T_SHOT) / (T_SNAP - T_SHOT)) * 0.9
    if t < T_SHOT:
        z, cx, cy = kf(t, [(0, 1.22), (2.0, 1.3)]), 580, 1000
    elif t < 3.6:
        z, cx, cy = kf(t, [(T_SHOT, 1.2), (2.45, 2.5)]), kf(t, [(T_SHOT, 560), (2.45, 400)]), kf(t, [(T_SHOT, 1020), (2.45, 900)])
    else:
        z, cx, cy = kf(t, [(3.6, 1.22), (dur, 1.3)]), 580, 1000
    sh = (math.sin(t * 80) * 10 * clamp(1 - (t - T_SHOT) / 0.3), 0) if t >= T_SHOT else (0, 0)
    cam(ctx, z, cx + sh[0], cy)
    store_bg(ctx, t)
    gone_gun = t > 4.55
    cash_on = t < 4.95
    cust_on = t < 5.45
    info = store_actors(ctx, t, rob_gun=not gone_gun, cash_on=cash_on, cust_on=cust_on, talk=talk,
                        rob_look=(-0.8, 0.6) if t > T_UN + 0.2 else None)
    # canette touchée après la relance
    can = (130, 1050)
    rrect(ctx, can[0] - 22, can[1] - 60, 44, 60, 6); fill_ink(ctx, (0.85, 0.15, 0.15), 3)
    if t >= T_SHOT and not (T_UN + 0.15 < t):
        if t < T_UN:
            bx, by, ang = bullet_pos(shot_u)
            bullet(ctx, bx, by, ang, 1.2, trail=0 if frozen else 120, ripple=1.0 if frozen else 0.4, t=t)
    if T_UN <= t < T_UN + 0.15:
        u = (t - T_UN) / 0.15
        bx, by, ang = bullet_pos(0.9)
        bullet(ctx, lerp(bx, can[0], u), lerp(by, can[1] - 30, u), math.atan2(can[1] - 30 - by, can[0] - bx), 1.2, trail=200)
    if t > T_UN + 0.15:
        u = t - T_UN - 0.15
        rng = np.random.default_rng(int(t * 30))
        for _ in range(40):
            a = rng.uniform(-PI, 0); r = rng.uniform(0, 1) * min(1, u * 3) * 160
            ctx.arc(can[0] + math.cos(a) * r, can[1] - 30 + math.sin(a) * r * 0.8 + u * 40 * rng.random(), rng.uniform(2, 6), 0, 2 * PI)
            ctx.set_source_rgba(0.95, 0.85, 0.75, 0.8 * clamp(1.2 - u)); ctx.fill()
    # éclair du tir
    if T_SHOT <= t < T_SHOT + 0.12:
        mx, my = ROB_X - 200, 918
        glow(ctx, mx, my, 220, (1, 0.85, 0.4), 1.0)
        overlay(ctx, (1, 0.9, 0.7), 0.25)
    desat(ctx, fz)
    # toi
    s = S_M
    if t < 3.6:
        snap = kf(t, [(2.75, 0), (3.0, 1), (3.5, 1), (3.8, 0)])
        P = pose(arm_r=lerp((0.3, 0.3), (2.25, 0.9), snap), arm_l=(0.4, 0.6), lean=-0.06 * clamp((t - T_SHOT) * 3))
        F = face(wide=kf(t, [(1.6, 0.2), (2.1, 1.0)]), brow=-0.5, look=(0.8, 0), blink=blinkv(t, [0.9]))
        J = draw_char(ctx, HERO_X0, HIP_M, P, HERO, F, f=1, s=s)
        if t >= T_SNAP:
            hx, hy = J["arm_r"]
            snap_fx(ctx, hx, hy, (t - T_SNAP) / 0.35, 1.2)
            shock(ctx, hx, hy, (t - T_SNAP) / 0.9)
    else:
        hx = kf(t, [(3.6, HERO_X0), (4.35, ROB_X - 260), (4.75, ROB_X - 260), (5.0, 560), (5.55, 420), (6.2, 300),
                    (dur, 300)])
        moving = abs(kf(t + 0.03, [(3.6, HERO_X0), (4.35, ROB_X - 260), (4.75, ROB_X - 260), (5.0, 560), (5.55, 420),
                                     (6.2, 300), (dur, 300)]) - hx) > 1
        fdir = 1 if t < 4.8 else -1
        grab = kf(t, [(4.3, 0), (4.5, 1), (4.75, 0.2)])
        snap2 = kf(t, [(6.85, 0), (7.15, 1), (7.6, 1), (7.9, 0.2)])
        P = walk(t * 8, 0.9) if moving else pose()
        P["arm_r"] = lerp(P["arm_r"], (1.65, 0.1), grab)
        if t > 6.3:
            fdir = 1
            P["arm_r"] = lerp((0.35, 0.3), (2.25, 0.9), snap2)
            P["arm_l"] = (0.9, 0.3)
        F = face(smile=0.35 if t > 4.6 else 0.0, brow=-0.3, look=(0.7, 0), blink=blinkv(t, [5.9, 8.2]))

        def hh(c, J, sc, l):
            if l == "front" and t > 4.55:
                gun(c, J["arm_l"], J["arm_l_dir"], sc)
        if t > 4.75 and moving:
            ctx.move_to(hx + 40, HIP_M - 100); ctx.line_to(hx + 260 * (-fdir), HIP_M - 100)
            ctx.set_source_rgba(0.85, 0.15, 0.15, 0.35); ctx.set_line_width(120); ctx.stroke()
        J = draw_char(ctx, hx, HIP_M, P, HERO, F, f=fdir, s=s, hold=hh)
        if t >= T_UN:
            snap_fx(ctx, *J["arm_r"], (t - T_UN) / 0.35, 1.2)
        if t > T_UN + 0.5:
            bubble(ctx, info["head"][0], info["head"][1] - 150, "?", clamp((t - T_UN - 0.5) * 4))
    # éclats « traînées » des otages emportés
    for (tg, x0) in ((4.95, 1000), (5.45, 930)):
        if tg <= t < tg + 0.3:
            ctx.move_to(x0, HIP_M - 80); ctx.line_to(-300, HIP_M - 80)
            ctx.set_source_rgba(1, 1, 1, 0.5 * (1 - (t - tg) / 0.3)); ctx.set_line_width(90); ctx.stroke()
    if T_UN <= t < T_UN + 0.1:
        overlay(ctx, (1, 1, 1), 0.5 * (1 - (t - T_UN) / 0.1))


# ------------------------------------------------------------ scène : le chien
def photo_frame(ctx, x, y, w, h, t, flick=0.0):
    rrect(ctx, x - 14, y - 14, w + 28, h + 28, 6); fill_ink(ctx, (0.35, 0.22, 0.12), 5)
    ctx.save(); ctx.rectangle(x, y, w, h); ctx.clip()
    fill_rect_grad(ctx, x, y, w, h, (0.65, 0.80, 0.95), (0.95, 0.90, 0.75))
    s = 0.42
    draw_char(ctx, x + w * 0.35, y + h - 20 - 172 * s, pose(arm_r=(1.2, 0.3)), HERO, face(smile=0.9), f=1, s=s)
    a = 1 - 0.85 * flick
    ctx.push_group()
    draw_char(ctx, x + w * 0.66, y + h - 20 - 172 * s * 0.92, pose(arm_r=(1.2, 0.3)), SIS, face(smile=0.9), f=-1, s=s * 0.92,
              hold=lambda c, J, sc, l: hair_back(c, J, sc) if l == "back" else None)
    ctx.pop_group_to_source(); ctx.paint_with_alpha(a)
    ctx.restore()


def sc_dog(ctx, t, dur):
    cam(ctx, kf(t, [(0, 1.2), (dur, 1.3)]), 560, 1080)
    fill_rect_grad(ctx, -600, -400, 2400, 1800, (0.93, 0.86, 0.72), (0.80, 0.70, 0.56))
    rrect(ctx, 660, 520, 360, 460, 10); fill_ink(ctx, vgrad(ctx, 0, 520, 0, 980, [(0, 0.75, 0.88, 1), (1, 1, 0.92, 0.75)]), 8)
    ctx.move_to(840, 520); ctx.line_to(840, 980); ctx.move_to(660, 750); ctx.line_to(1020, 750)
    ctx.set_source_rgb(0.95, 0.95, 0.92); ctx.set_line_width(14); ctx.stroke()
    ctx.set_operator(cairo.OPERATOR_ADD)
    ctx.move_to(660, 520); ctx.line_to(1020, 520); ctx.line_to(700, 1450); ctx.line_to(180, 1450); ctx.close_path()
    ctx.set_source_rgba(1, 0.9, 0.6, 0.12); ctx.fill(); ctx.set_operator(cairo.OPERATOR_OVER)
    flick = 1.0 if (1.5 < t < 1.62 or 1.9 < t < 1.98) else 0.0
    photo_frame(ctx, 170, 600, 280, 200, t, flick)
    fill_rect_grad(ctx, -600, GY_M, 2400, 900, (0.55, 0.38, 0.22), (0.42, 0.28, 0.16))
    ctx.set_source_rgba(0, 0, 0, 0.15); ctx.set_line_width(3)
    for k in range(-10, 30):
        ctx.move_to(k * 90, GY_M); ctx.line_to(k * 90 - 300, GY_M + 900); ctx.stroke()
    # gamelle au nom qui s'efface
    rrect(ctx, 300, GY_M - 50, 140, 52, 18); fill_ink(ctx, (0.85, 0.25, 0.2), 5)
    fade = clamp((t - 1.4) / 1.1)
    if fade < 1:
        text(ctx, "REX", 370, GY_M - 24, 34, (1, 1, 1), alpha=1 - fade)
    if fade > 0:
        rng = np.random.default_rng(int(t * 12))
        for _ in range(int(14 * fade)):
            ctx.move_to(340 + rng.uniform(0, 60), GY_M - 36 + rng.uniform(0, 22)); ctx.line_to(340 + rng.uniform(0, 60), GY_M - 36 + rng.uniform(0, 22))
            ctx.set_source_rgba(1, 1, 1, 0.6 * fade); ctx.set_line_width(3); ctx.stroke()
    dog(ctx, 200, GY_M, 1.25, 1, t, tilt=kf(t, [(1.8, 0), (2.2, -0.3)]))
    s = 1.25
    shrug = kf(t, [(2.8, 0), (3.1, 1)])
    P = pose(arm_l=lerp((0.14, 0.18), (0.9, -1.2), shrug), arm_r=lerp((0.5, 0.6), (1.0, -1.3), shrug), head=0.15 * (1 - shrug))
    F = face(look=lerp((-0.6, 0.5), (0, 0), shrug), brow=kf(t, [(1.4, 0), (1.8, -0.5), (2.9, 0.1)]),
             smile=kf(t, [(0, 0.5), (1.4, 0.4), (1.8, 0), (3.0, 0.2)]), raise_=0.4 * shrug, blink=blinkv(t, [0.7, 3.3]))
    J = draw_char(ctx, 700, GY_M - 172 * s, P, HERO, F, f=-1, s=s)
    bubble(ctx, J["head"][0] + 20, J["head"][1] - 150, "?", clamp((t - 1.7) * 4) * (1 - clamp((t - 3.3) * 3)))


# ------------------------------------------------------------ scène : le camion
T_FZ, T_RUN, T_UNF = 2.6, 3.2, 4.45


def sis_hold(c, J, sc, l):
    if l == "back":
        hair_back(c, J, sc)


def sc_truck(ctx, t, dur):
    fz = clamp((t - T_FZ) / 0.25) * (1 - clamp((t - T_UNF) / 0.25))
    cam(ctx, 0.95 + 0.02 * t, 520, 1180)
    street(ctx, t + 3, cross=True)
    tx = kf(t, [(0, -650), (T_FZ, 300)]) if t < T_FZ else (300 if t < T_UNF else 300 + (t - T_UNF) ** 1.2 * 3200)
    rain_layer(ctx, t, False) if t < T_FZ else None
    if t < T_FZ or t >= T_UNF:
        for k in range(6):
            y = GY_R - 80 - k * 70
            ctx.move_to(tx - 950, y); ctx.line_to(tx - 1500, y)
            ctx.set_source_rgba(1, 1, 1, 0.12); ctx.set_line_width(6); ctx.stroke()
    # la femme (figée de peur), puis tirée sur le trottoir
    pull = clamp((t - T_RUN - 0.45) / 0.65)
    sx = lerp(600, 870, ease(pull)); sgy = lerp(GY_R, GY_S, ease(pull))
    s = 1.2
    Pw = pose(arm_l=(2.4, 1.5), arm_r=(2.2, 1.7), lean=-0.15, head=-0.1)
    draw_char(ctx, sx, sgy - 172 * s, Pw, SIS, face(wide=1.0, brow=-0.7, open=0.4, look=(-0.8, 0)), f=-1, s=s, hold=sis_hold)
    truck(ctx, tx, GY_R, 1.0, lights=1.0, wheel=-tx / 60)
    if t < T_FZ or t >= T_UNF:
        rain_layer(ctx, t, False)
    else:
        rain_layer(ctx, t, True)
    desat(ctx, fz)
    if t >= T_UNF:
        draw_char(ctx, sx, sgy - 172 * s, pose(arm_l=(0.9, 1.2), arm_r=(1.0, 1.1)), SIS,
                  face(wide=1.0, brow=-0.6, open=0.3, look=(-0.6, 0)), f=-1, s=s, hold=sis_hold)
    # toi
    run = clamp((t - T_RUN) / 0.45)
    hxx = lerp(930, 690, ease(run)) if pull <= 0 else lerp(690, 960, ease(pull))
    hgy = lerp(GY_S, GY_R, ease(run)) if pull <= 0 else lerp(GY_R, GY_S, ease(pull))
    snap = kf(t, [(2.3, 0), (2.55, 1), (3.0, 1), (3.2, 0)])
    if T_RUN < t < T_RUN + 1.2:
        P = walk(t * 11, 1.3); P["lean"] = 0.25
        P["arm_r"] = (1.5, 0.1) if pull > 0 else P["arm_r"]
        fd = -1 if pull <= 0 else 1
    else:
        P = pose(arm_r=lerp((0.3, 0.3), (2.25, 0.9), snap)); fd = -1
    F = face(wide=kf(t, [(0.6, 0.3), (1.2, 1.0)]), brow=-0.5, look=(0.8, 0), blink=0)
    J = draw_char(ctx, hxx, hgy - 172 * s, P, HERO, F, f=fd, s=s)
    if t >= T_FZ:
        snap_fx(ctx, *J["arm_r"], (t - T_FZ) / 0.35, 1.2)
        shock(ctx, *J["arm_r"], (t - T_FZ) / 0.9)
    if T_UNF <= t < T_UNF + 0.1:
        overlay(ctx, (1, 1, 1), 0.45)


# ------------------------------------------------------------ scène : la sœur
_rb = np.random.default_rng(9)
BOKEH = [(_rb.uniform(-200, 1300), _rb.uniform(200, 1700), _rb.uniform(40, 140),
          [(1, 0.75, 0.45), (1, 0.35, 0.65), (0.5, 0.7, 1)][_rb.integers(3)]) for _ in range(28)]


def bokeh_bg(ctx, t, shift=0):
    fill_rect_grad(ctx, -400, -400, 1900, 2800, (0.06, 0.06, 0.11), (0.12, 0.10, 0.14))
    for (x, y, r, c) in BOKEH:
        glow(ctx, x + shift, y, r, c, 0.35)


def tears(ctx, x, y, t, s):
    for k in range(3):
        ph = (t * 0.9 + k / 3) % 1
        ctx.save(); ctx.translate(x, y + ph * 90 * s); ctx.scale(1, 1.4)
        ctx.arc(0, 0, 5 * s, 0, 2 * PI); ctx.restore()
        ctx.set_source_rgba(0.6, 0.8, 1, 0.85 * (1 - ph)); ctx.fill()


def sc_sister(ctx, t, dur):
    def hug(c, tt):
        cam(c, 1.85 + 0.03 * tt, 540, 990)
        street(c, tt + 6)
        rain_layer(c, tt + 6, False)
        s = 1.2
        hip = GY_S - 172 * s
        Fh = face(look=(0.6, 0.1), wide=0.3, blink=blinkv(tt, [1.2, 2.8]))
        draw_char(c, 470, hip, pose(arm_l=(0.35, 0.5), arm_r=(0.45, 0.4)), HERO, Fh, f=1, s=s)
        sob = 0.04 * math.sin(tt * 9)
        J = draw_char(c, 575, hip, pose(lean=0.18 + sob, head=0.25, arm_l=(1.7, 1.0), arm_r=(1.55, 1.25), over=True), SIS,
                      face(blink=1.0, brow=-0.7, open=0.15 + 0.1 * math.sin(tt * 7)), f=-1, s=s, hold=sis_hold)
        tears(c, J["head"][0] - 14, J["head"][1] + 8, tt, s)

    def close_sis(c, tt):
        cam(c, 1.0 + 0.02 * tt, 540, 960)
        bokeh_bg(c, tt, 30 * tt)
        talk = env_at(ENV["t10"], tt + 3.4 - 3.4)
        s = 3.3
        F = face(open=clamp(talk * 0.9), brow=-0.75, raise_=0.5, look=(-0.7, 0), blink=blinkv(tt, [1.3]), wide=0.3)
        J = draw_char(c, 680, 960 + 230 * s, pose(lean=0.04 * math.sin(tt * 6)), SIS, F, f=-1, s=s, hold=sis_hold)
        tears(c, J["head"][0] - 50, J["head"][1] + 18, tt, s)
        tears(c, J["head"][0] + 10, J["head"][1] + 18, tt + 0.4, s)

    def close_you(c, tt):
        cam(c, 1.0 + 0.05 * tt, 520, 960)
        bokeh_bg(c, tt + 5, -30 * tt)
        s = 3.3
        wide = kf(tt, [(0.1, 0.1), (0.45, 1.0)])
        F = face(wide=wide, brow=lerp(0.0, -0.5, wide), raise_=0.6 * wide, look=(0.6, 0), open=0.12 * wide, blink=0)
        draw_char(c, 380, 960 + 230 * s, STAND, HERO, F, f=1, s=s)

    subcut(ctx, t, [(0, hug), (3.4, close_sis), (6.25, close_you)])


# ------------------------------------------------------------ scène : le prix (photos qui s'effacent)
PHOTOS = [((140, 560), -0.06), ((600, 540), 0.05), ((150, 1010), 0.04), ((600, 1000), -0.05)]
PW, PH = 340, 380
ERASE = [(0.4, 0.9), (1.1, 1.6), (1.8, 2.3), (2.6, 3.9)]


def photo_content(ctx, k, t):
    fill_rect_grad(ctx, 0, 0, PW, PH - 70, [(0.70, 0.85, 1.0), (1.0, 0.85, 0.6), (0.4, 0.3, 0.55), (0.25, 0.3, 0.5)][k],
                   [(0.95, 0.95, 0.85), (0.95, 0.70, 0.5), (0.2, 0.15, 0.3), (0.10, 0.10, 0.2)][k])
    gy = PH - 85
    s = 0.62
    if k == 0:
        draw_char(ctx, 210, gy - 172 * s, pose(arm_r=(0.9, 0.5)), HERO, face(smile=0.9), f=-1, s=s)
        dog(ctx, 90, gy, 0.55, 1, 0, wag=0)
    elif k == 1:
        draw_char(ctx, 110, gy - 172 * s * 0.74, pose(arm_r=(1.6, 0.9)), KID, face(smile=1, blink=1), f=1, s=s)
        draw_char(ctx, 230, gy - 172 * s * 0.72, pose(arm_r=(1.6, 0.9)), SIS_KID, face(smile=1), f=-1, s=s,
                  hold=lambda c, J, sc, l: hair_back(c, J, sc) if l == "back" else None)
    elif k == 2:
        rrect(ctx, 110, gy - 90, 120, 80, 10); fill_ink(ctx, (0.95, 0.85, 0.85), 4)
        for cx_ in (140, 170, 200):
            ctx.move_to(cx_, gy - 90); ctx.line_to(cx_, gy - 125); stroke_ink(ctx, (0.9, 0.9, 1), 5, 8)
            glow(ctx, cx_, gy - 132, 40, (1, 0.8, 0.4), 0.8)
        draw_char(ctx, 60, gy - 172 * s, STAND, HERO, face(smile=0.8), f=1, s=s)
        draw_char(ctx, 285, gy - 172 * s * 0.95, STAND, SIS, face(smile=0.8), f=-1, s=s * 0.95,
                  hold=lambda c, J, sc, l: hair_back(c, J, sc) if l == "back" else None)
    else:
        s = 0.95
        draw_char(ctx, 110, gy - 172 * s + 90, pose(arm_r=(2.6, 0.2)), HERO, face(smile=1.0, wink=1), f=1, s=s)
        draw_char(ctx, 235, gy - 172 * s * 0.95 + 90, pose(lean=-0.1), SIS, face(smile=1.0), f=-1, s=s * 0.95,
                  hold=lambda c, J, sc, l: hair_back(c, J, sc) if l == "back" else None)


def sc_price(ctx, t, dur):
    z = kf(t, [(0, 1.0), (2.5, 1.0), (dur, 1.55)])
    cam(ctx, z, kf(t, [(2.5, 540), (dur, 770)]), kf(t, [(2.5, 960), (dur, 1190)]))
    fill_rect_grad(ctx, -400, -400, 1900, 2800, (0.16, 0.13, 0.12), (0.07, 0.06, 0.06))
    rng = np.random.default_rng(2)
    for _ in range(300):
        ctx.rectangle(rng.uniform(-400, 1500), rng.uniform(-400, 2400), 3, 3); ctx.set_source_rgba(1, 1, 1, 0.03); ctx.fill()
    for k, ((x, y), ang) in enumerate(PHOTOS):
        ctx.save(); ctx.translate(x + PW / 2, y + PH / 2); ctx.rotate(ang + 0.01 * math.sin(t + k)); ctx.translate(-PW / 2, -PH / 2)
        ctx.save(); ctx.translate(6, 10); rrect(ctx, 0, 0, PW, PH, 6); ctx.set_source_rgba(0, 0, 0, 0.4); ctx.fill(); ctx.restore()
        rrect(ctx, 0, 0, PW, PH, 6); fill_ink(ctx, (0.96, 0.95, 0.92), 4)
        ctx.save(); ctx.translate(20, 20); ctx.rectangle(0, 0, PW - 40, PH - 90); ctx.clip()
        ctx.scale((PW - 40) / PW, (PH - 90) / (PH - 70))
        e0, e1 = ERASE[k]
        e = clamp((t - e0) / (e1 - e0))
        if k == 3 and 0 < e < 1:
            e = e if hashf(int(t * 20)) > 0.25 else e * 0.5
        if e < 1:
            ctx.push_group(); photo_content(ctx, k, t); ctx.pop_group_to_source(); ctx.paint_with_alpha(1 - e)
        ctx.restore()
        rrect(ctx, 20, 20, PW - 40, PH - 90, 2); ctx.set_source_rgba(0, 0, 0, 0.25); ctx.set_line_width(2); ctx.stroke()
        ctx.arc(PW / 2, 8, 12, 0, 2 * PI); fill_ink(ctx, (0.8, 0.15, 0.15), 3)
        ctx.restore()


def hashf(n):
    return ((n * 2654435761) % 4294967296) / 4294967296


# ------------------------------------------------------------ montage
def title_intro(t):
    out = [("#IMAGINE…#", 250, 64)]
    if t > TAP:
        out.append(("*ÉPISODE 1 · ARRÊTER LE TEMPS*", 330, 42))
    return out


SEGS = [
    dict(fn=sc_intro, dur=7.0, cues=[("t01", 0.05), ("t02", 3.95)], titles=title_intro,
         sfx=[("pop", 0.25), ("pop", 0.75), ("pop", 1.25), ("pop", 1.75), ("tap", TAP), ("freeze", TAP)],
         subs=[(0.0, 1.7, "Imagine que tu puisses"), (1.7, 3.1, "avoir *un pouvoir.*"), (3.1, 3.95, "#Un seul.#"),
               (4.0, 5.3, "Tu choisis…"), (5.35, 6.95, "d'arrêter #le temps.#")]),
    dict(fn=sc_street, dur=6.7, cues=[("t03", 0.1)], frozen=(0, 6.7),
         subs=[(0.1, 2.35, "Au début, c'est *grisant.*"), (2.4, 4.2, "La pluie reste #suspendue.#"),
               (4.25, 6.6, "Les gens, figés en plein rire.")]),
    dict(fn=sc_store, dur=8.8, cues=[("t04", 0.15), ("t05", 1.6), ("t06", 3.6)], frozen=(3.1, 7.25),
         sfx=[("hum", 0, 3.1), ("shot", 2.0), ("snap", 3.1), ("freeze", 3.1), ("grab", 4.5), ("whip", 4.95),
              ("whip", 5.45), ("snap", 7.25), ("unfreeze", 7.25), ("clang", 7.4)],
         subs=[(0.15, 1.55, "« Personne ne #bouge !# »"), (1.6, 2.45, "Le coup part."),
               (2.45, 3.55, "Tu *claques des doigts.*"), (3.6, 4.8, "Tu prends son arme."), (4.8, 6.2, "Tu sors les otages."),
               (6.2, 7.75, "Et tu *relances le temps.*")]),
    dict(fn=sc_dog, dur=4.1, cues=[("t07", 0.1)], sfx=[("birds", 0, 4.1), ("sting", 1.75)],
         subs=[(0.1, 1.2, "Le lendemain,"), (1.2, 2.8, "tu oublies le nom de #ton chien.#"), (2.85, 4.0, "Ça arrive.")]),
    dict(fn=sc_truck, dur=5.2, cues=[("t08", 0.1)], frozen=(T_FZ, T_UNF),
         sfx=[("engine", 0, T_FZ), ("horn", 0.9), ("snap", T_FZ), ("freeze", T_FZ), ("unfreeze", T_UNF), ("pass", T_UNF)],
         subs=[(0.1, 0.9, "Un #camion.#"), (0.9, 2.25, "Une femme au milieu de la route."), (2.3, 3.35, "Tu *figes tout.*"),
               (3.35, 4.5, "#Encore.#")]),
    dict(fn=sc_sister, dur=7.9, cues=[("t09", 0.1), ("t10", 3.4)], sfx=[("rainamb", 0, 3.4), ("sting", 6.45)],
         subs=[(0.1, 2.3, "Elle te serre dans ses bras."), (2.3, 3.35, "Elle *pleure.*"),
               (3.4, 5.2, "« Tu ne me reconnais pas ? »"), (5.3, 6.3, "« C'est moi. »"), (6.3, 7.8, "« #Ta sœur.# »")]),
    dict(fn=sc_price, dur=4.3, cues=[("t11", 0.1)], sfx=[("tick", 0, 4.3), ("erase", 0.4), ("erase", 1.1), ("erase", 1.8),
                                                         ("erase", 2.6)],
         subs=[(0.1, 2.2, "Chaque fois que tu arrêtes le temps…"), (2.3, 4.1, "il te prend #un souvenir.#")]),
    dict(fn=sc_loop, dur=3.4, cues=[("t12", 0.1)], titles=lambda t: [("#IMAGINE…#", 250, 64), ("*ÉPISODE 1 · ARRÊTER LE TEMPS*", 330, 42)],
         sfx=[("boom", 2.6)],
         subs=[(0.1, 0.95, "Alors…"), (1.0, 3.2, "tu le choisirais *quand même ?*")]),
]
NB = "\u00a0"
for S in SEGS:
    S["subs"] = [(a, b, x.replace(" ?", NB + "?").replace(" !", NB + "!").replace(" »", NB + "»").replace("« ", "«" + NB))
                 for (a, b, x) in S["subs"]]
STARTS, TOTAL = [], 0.0
for i, s in enumerate(SEGS):
    STARTS.append(TOTAL)
    TOTAL += s["dur"] - (XF if i < len(SEGS) - 1 else 0)


def init():
    ENV["t04"] = envelope(os.path.join(ADIR, "t04.mp3"))
    ENV["t10"] = envelope(os.path.join(ADIR, "t10.mp3"))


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


def band(x, lo, hi):
    X = np.fft.rfft(x)
    f = np.fft.rfftfreq(len(x), 1 / SR)
    return np.fft.irfft(X * ((f >= lo) & (f <= hi)), len(x)).astype(np.float32)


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

    # nappe grave continue, coupée pendant le temps figé (remplacée par un sifflement aigu)
    T = np.arange(n) / SR
    frz = np.zeros(n, np.float32)
    for k, S in enumerate(SEGS):
        if "frozen" in S:
            a, b = S["frozen"]
            frz[int((STARTS[k] + a) * SR):int((STARTS[k] + b) * SR)] = 1
    if True:
        a0 = STARTS[0] + TAP
        frz[int(a0 * SR):int((STARTS[0] + SEGS[0]["dur"]) * SR)] = 1
    sm = np.convolve(frz, np.ones(2400) / 2400, mode="same")
    drone = (np.sin(2 * PI * 55 * T) + 0.5 * np.sin(2 * PI * 82.5 * T)) * (0.6 + 0.4 * np.sin(2 * PI * 0.15 * T))
    out += (0.035 * drone * (1 - 0.7 * sm)).astype(np.float32)
    ring = np.sin(2 * PI * 3150 * T) * 0.5 + np.sin(2 * PI * 4720 * T) * 0.25
    out += (0.010 * ring * sm).astype(np.float32)
    lowf = band(np.random.default_rng(8).normal(0, 1, n).astype(np.float32), 40, 220)
    lowf /= np.abs(lowf).max() + 1e-9
    out += 0.05 * lowf * sm
    for k, S in enumerate(SEGS):
        st = STARTS[k]
        for ev in S.get("sfx", []):
            kind, a = ev[0], st + ev[1]
            b = st + ev[2] if len(ev) > 2 else None
            if kind == "pop":
                tt = tt_(0.25)
                f = 500 + 900 * tt / 0.25
                add(np.sin(2 * PI * np.cumsum(f) / SR) * env_ad(tt, 0.005, 0.06), a, 0.18)
                add(noise(0.2, 2000, 8000) * env_ad(tt_(0.2), 0.002, 0.03), a, 0.06)
            elif kind == "tap":
                add(noise(0.1, 800, 6000) * env_ad(tt_(0.1), 0.001, 0.01), a, 0.4)
            elif kind == "snap":
                add(noise(0.15, 1500, 9000) * env_ad(tt_(0.15), 0.0005, 0.012), a, 0.5)
            elif kind == "freeze":
                tt = tt_(1.6)
                f = 220 * np.exp(-tt / 0.35) + 38
                add(np.sin(2 * PI * np.cumsum(f) / SR) * env_ad(tt, 0.01, 0.6), a, 0.40)
                add(noise(1.6, 300, 6000) * np.exp(-tt / 0.25), a, 0.15)
                tr = tt_(0.5)
                add(noise(0.5, 1000, 9000) * (tr / 0.5) ** 3, a - 0.5, 0.15)
            elif kind == "unfreeze":
                tt = tt_(0.8)
                f = 40 + 300 * (tt / 0.8) ** 2
                add(np.sin(2 * PI * np.cumsum(f) / SR) * np.sin(PI * tt / 0.8), a - 0.4, 0.35)
                add(noise(0.8, 800, 8000) * np.sin(PI * tt / 0.8) ** 2, a - 0.4, 0.18)
            elif kind == "shot":
                tt = tt_(1.8)
                bang = noise(1.8, 60, 9000, 3) * env_ad(tt, 0.001, 0.05) + 0.8 * np.sin(2 * PI * 60 * tt) * np.exp(-tt / 0.15)
                add(bang, a, 0.9)
                slow = noise(1.8, 60, 900, 5) * env_ad(tt, 0.05, 0.5)
                add(slow, a + 0.05, 0.35)
            elif kind == "hum":
                tt = tt_(b - a)
                add((np.sin(2 * PI * 120 * tt) + 0.3 * np.sin(2 * PI * 240 * tt)) * np.minimum(1, (b - a - tt) / 0.05), a, 0.02)
            elif kind in ("grab", "whip"):
                tt = tt_(0.3)
                add(noise(0.3, 400, 7000) * np.sin(PI * tt / 0.3) ** 2, a - 0.1, 0.22)
            elif kind == "clang":
                tt = tt_(1.2)
                cl = sum(np.sin(2 * PI * f * tt) * np.exp(-tt / d) for f, d in ((1250, 0.25), (2310, 0.15), (3700, 0.08)))
                add(cl * 0.4 + noise(1.2, 2000, 10000) * np.exp(-tt / 0.6) * 0.5, a, 0.35)
            elif kind == "birds":
                for j in range(6):
                    t0 = a + 0.3 + j * 0.62 + rng.uniform(0, 0.2)
                    tt = tt_(0.18)
                    f = 3200 + 1400 * np.sin(PI * tt / 0.18)
                    add(np.sin(2 * PI * np.cumsum(f) / SR) * np.sin(PI * tt / 0.18), t0, 0.03)
            elif kind == "sting":
                tt = tt_(1.4)
                s_ = sum(np.sin(2 * PI * f * tt) for f in (196, 207.7, 293.7)) / 3
                add(s_ * env_ad(tt, 0.01, 0.6), a, 0.12)
            elif kind == "engine":
                tt = tt_(b - a)
                f = 45 + 35 * tt / (b - a)
                eng = np.sign(np.sin(2 * PI * np.cumsum(f) / SR)) * 0.5 + noise(b - a, 40, 400) * 0.6
                add(eng * (0.2 + 0.8 * tt / (b - a)), a, 0.09)
            elif kind == "horn":
                tt = tt_(1.4)
                hn = np.sign(np.sin(2 * PI * 330 * tt)) + np.sign(np.sin(2 * PI * 415 * tt))
                add(band(hn.astype(np.float32), 200, 3000) * np.minimum(1, tt / 0.03) * np.minimum(1, (1.4 - tt) / 0.1), a, 0.045)
            elif kind == "pass":
                tt = tt_(1.0)
                add(noise(1.0, 80, 3000) * np.sin(PI * tt) ** 2, a, 0.2)
                hn = np.sign(np.sin(2 * PI * np.cumsum(360 - 120 * tt) / SR))
                add(band(hn.astype(np.float32), 200, 3000) * np.sin(PI * tt) ** 2, a, 0.07)
            elif kind == "rainamb":
                tt = tt_(b - a + 4.5)
                add(noise(b - a + 4.5, 1500, 9000) * np.minimum(1, tt / 0.3) * np.minimum(1, (b - a + 4.5 - tt) / 1.0), a, 0.04)
            elif kind == "tick":
                for j in range(int((b - a) / 0.5)):
                    tt = tt_(0.05)
                    add(noise(0.05, 2000, 7000, j) * np.exp(-tt / 0.006), a + j * 0.5, 0.22 if j % 2 == 0 else 0.14)
            elif kind == "erase":
                tt = tt_(0.6)
                add(noise(0.6, 3000, 11000) * np.sin(PI * tt / 0.6) ** 2, a, 0.08)
            elif kind == "boom":
                tt = tt_(2.0)
                add(np.sin(2 * PI * 42 * tt) * np.exp(-tt / 0.7) + 0.3 * noise(2.0, 30, 300) * np.exp(-tt / 0.4), a, 0.35)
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
           f"afade=t=in:d=0.2,afade=t=out:st={TOTAL - 1.5:.3f}:d=1.5,volume=0.24[mu]")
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
        for s in only.split(","):
            Image.frombytes("RGB", (W, H), render(int(round(float(s) / SPEED * FPS)))).save(
                os.path.join(HERE, f"prev_{s}.jpg"), quality=85)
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
