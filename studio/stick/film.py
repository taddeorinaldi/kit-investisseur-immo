"""« Le bouton rouge » en dessin animé de personnages bâtons, 100 % procédural (0 crédit).
Même chronologie que la v4 : on réutilise sa bande son (voix + musique)."""
import math, os, subprocess, sys
from multiprocessing import Pool
import numpy as np
import cairo
from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__))
BOUTON = os.path.join(os.path.dirname(HERE), "bouton")
sys.path.insert(0, HERE); sys.path.insert(0, BOUTON)
from lib import *
import render as R

CAP_Y = 1560
XF = R.XF
ENV = {}

# ------------------------------------------------------------ décors pré-calculés
_r = np.random.default_rng(21)
STARS = [(_r.uniform(-300, 1400), _r.uniform(-300, 900), _r.uniform(1, 2.6), _r.uniform(0, 6)) for _ in range(140)]
FAR_T = []
x = -700
while x < 1800:
    w = _r.uniform(90, 200); h = _r.uniform(500, 1400)
    wins = [(_r.uniform(10, w - 18), _r.uniform(30, h - 30), _r.choice([0, 1])) for _ in range(int(w * h / 9000))]
    FAR_T.append((x, w, h, wins)); x += w + _r.uniform(5, 40)
MID_T = []
x = -700
while x < 1800:
    w = _r.uniform(150, 300); h = _r.uniform(350, 900)
    neon = [(_r.uniform(15, w - 110), _r.uniform(60, h - 150), _r.uniform(60, 110), _r.uniform(40, 120),
             _r.choice([0, 1]), _r.uniform(0, 6))] if _r.random() < 0.7 else []
    wins = [(_r.uniform(10, w - 20), _r.uniform(30, h - 20), _r.choice([0, 1])) for _ in range(int(w * h / 14000))]
    MID_T.append((x, w, h, neon, wins)); x += w + _r.uniform(30, 120)
PODS = [(-120, 260, 0.9, (0.75, 0.78, 0.85), (0.3, 0.95, 1.0), 1, 0),
        (180, -190, 0.65, (0.55, 0.5, 0.65), (1.0, 0.3, 0.85), -1, 700),
        (380, 140, 0.5, (0.7, 0.7, 0.75), (0.3, 0.95, 1.0), 1, 1500),
        (-300, -120, 0.4, (0.6, 0.55, 0.6), (1.0, 0.45, 0.9), -1, 300)]
NEONC = [(1.0, 0.25, 0.75), (0.25, 0.9, 1.0)]


# ------------------------------------------------------------ décors
def bg_garage(ctx, t, future=False, sign=False):
    if future:
        fill_rect_grad(ctx, -700, -400, 2500, 1820, (0.16, 0.18, 0.23), (0.09, 0.10, 0.13))
        ctx.set_source_rgba(0, 0, 0, 0.25); ctx.set_line_width(4)
        for xx in range(-700, 1800, 180):
            ctx.move_to(xx, -400); ctx.line_to(xx, 1420); ctx.stroke()
        for yy, c in ((250, (0.22, 0.24, 0.28)), (290, (0.18, 0.2, 0.24))):
            ctx.move_to(-700, yy); ctx.line_to(1800, yy); stroke_ink(ctx, c, 18)
        # fenêtre ronde sur la ville violette
        ctx.save(); ctx.arc(930, 600, 150, 0, 2 * PI); ctx.clip()
        fill_rect_grad(ctx, 780, 450, 300, 300, (0.25, 0.10, 0.35), (0.6, 0.32, 0.55))
        ctx.set_source_rgb(0.15, 0.08, 0.22)
        for bx, bw, bh in ((800, 50, 150), (860, 40, 230), (910, 60, 120), (980, 45, 200), (1030, 50, 140)):
            ctx.rectangle(bx, 750 - bh, bw, bh); ctx.fill()
        ctx.restore()
        ctx.arc(930, 600, 150, 0, 2 * PI); ctx.set_source_rgb(0.25, 0.27, 0.3); ctx.set_line_width(22); ctx.stroke()
        # écrans holographiques
        for i, (sx, sy, sw, sh) in enumerate(((-120, 470, 260, 170), (180, 420, 200, 140), (420, 500, 220, 160),
                                               (-60, 760, 200, 130), (560, 760, 170, 120))):
            fl = 0.75 + 0.25 * math.sin(t * 7 + i * 2.1) * (1 if int(t * 9 + i) % 5 else -1)
            glow(ctx, sx + sw / 2, sy + sh / 2, sw * 0.9, (0.3, 0.9, 1), 0.10 * fl)
            rrect(ctx, sx, sy, sw, sh, 10)
            ctx.set_source_rgba(0.3, 0.85, 1, 0.22 * fl); ctx.fill_preserve()
            ctx.set_source_rgba(0.5, 0.95, 1, 0.8 * fl); ctx.set_line_width(3); ctx.stroke()
            ctx.set_line_width(5)
            for k in range(4):
                ww = sw * (0.3 + 0.5 * ((i * 7 + k * 3) % 5) / 5)
                ctx.move_to(sx + 18, sy + 30 + k * (sh - 50) / 4); ctx.line_to(sx + 18 + ww, sy + 30 + k * (sh - 50) / 4)
                ctx.stroke()
        # établi
        rrect(ctx, -200, 1060, 640, 40, 6); fill_ink(ctx, (0.25, 0.26, 0.29), 4)
        for lx in (-150, 380):
            ctx.rectangle(lx, 1100, 24, 320); fill_ink(ctx, (0.2, 0.21, 0.24), 4)
        lamp(ctx, 560, 300, t, (1, 0.8, 0.5))
        fill_rect_grad(ctx, -700, 1420, 2500, 1000, (0.19, 0.19, 0.21), (0.07, 0.07, 0.08))
    else:
        fill_rect_grad(ctx, -700, -400, 2500, 1820, (0.47, 0.40, 0.33), (0.33, 0.28, 0.23))
        ctx.set_source_rgba(0, 0, 0, 0.10); ctx.set_line_width(3)
        for xx in range(-700, 1800, 90):
            ctx.move_to(xx, -400); ctx.line_to(xx, 1420); ctx.stroke()
        # porte ouverte sur la rue
        fill_rect_grad(ctx, 700, 430, 520, 990, (0.50, 0.64, 0.78), (0.80, 0.83, 0.82))
        ctx.set_source_rgb(0.55, 0.62, 0.70)
        for bx, bw, bh in ((720, 120, 380), (850, 90, 520), (950, 140, 300), (1100, 110, 460)):
            ctx.rectangle(bx, 1250 - bh, bw, bh); ctx.fill()
        ctx.rectangle(700, 1250, 520, 170); ctx.set_source_rgb(0.5, 0.5, 0.52); ctx.fill()
        ctx.rectangle(700, 430, 520, 80); ctx.set_source_rgb(0.33, 0.31, 0.30); ctx.fill()
        ctx.set_source_rgba(0, 0, 0, 0.3); ctx.set_line_width(3)
        for yy in range(445, 510, 16):
            ctx.move_to(700, yy); ctx.line_to(1220, yy); ctx.stroke()
        ctx.rectangle(700, 430, 520, 990); ctx.set_source_rgb(0.18, 0.15, 0.13); ctx.set_line_width(28); ctx.stroke()
        if sign:
            rrect(ctx, 740, 300, 440, 100, 12); fill_ink(ctx, (0.85, 0.80, 0.70), 6)
            text(ctx, "GARAGE", 960, 350, 64, (0.55, 0.12, 0.12))
        # panneau à outils
        rrect(ctx, -160, 560, 560, 430, 10); fill_ink(ctx, (0.60, 0.48, 0.34), 6)
        ctx.set_source_rgba(0, 0, 0, 0.35)
        for yy in range(590, 980, 30):
            for xx in range(-140, 390, 30):
                ctx.arc(xx, yy, 3, 0, 2 * PI); ctx.fill()
        for i, tx in enumerate(range(-90, 380, 70)):
            ln = 150 + 40 * (i % 3)
            ctx.move_to(tx, 620); ctx.line_to(tx, 620 + ln); stroke_ink(ctx, (0.62, 0.64, 0.68), 12)
            ctx.arc(tx, 620, 17, 0, 2 * PI); fill_ink(ctx, (0.62, 0.64, 0.68), 4)
            ctx.arc(tx, 620, 7, 0, 2 * PI); ctx.set_source_rgb(0.6, 0.48, 0.34); ctx.fill()
        # pneus empilés
        for k in range(5):
            rrect(ctx, 1250, 1356 - k * 62, 190, 60, 26); fill_ink(ctx, (0.11, 0.11, 0.12), 5)
            ctx.set_source_rgba(1, 1, 1, 0.08); ctx.set_line_width(4)
            ctx.move_to(1270, 1386 - k * 62); ctx.line_to(1420, 1386 - k * 62); ctx.stroke()
        lamp(ctx, 300, 300, t, (1, 0.82, 0.55))
        fill_rect_grad(ctx, -700, 1420, 2500, 1000, (0.31, 0.28, 0.25), (0.15, 0.14, 0.13))
    ctx.set_source_rgba(0, 0, 0, 0.35)
    for ox, oy, rx in ((150, 1520, 90), (620, 1700, 140), (980, 1560, 70)):
        ctx.save(); ctx.translate(ox, oy); ctx.scale(1, 0.25); ctx.arc(0, 0, rx, 0, 2 * PI); ctx.restore(); ctx.fill()
    ctx.move_to(-700, 1420); ctx.line_to(1800, 1420); ctx.set_source_rgb(*INK); ctx.set_line_width(5); ctx.stroke()


def lamp(ctx, x, y, t, col):
    fl = 1.0 + 0.04 * math.sin(t * 3.1) + 0.03 * math.sin(t * 17.3)
    ctx.move_to(x, -400); ctx.line_to(x, y); ctx.set_source_rgb(*INK); ctx.set_line_width(4); ctx.stroke()
    g = cairo.LinearGradient(0, y + 60, 0, 1420)
    g.add_color_stop_rgba(0, *col, 0.20 * fl); g.add_color_stop_rgba(1, *col, 0)
    ctx.move_to(x - 55, y + 60); ctx.line_to(x + 55, y + 60); ctx.line_to(x + 420, 1420); ctx.line_to(x - 420, 1420)
    ctx.set_source(g); ctx.fill()
    ctx.move_to(x - 40, y); ctx.line_to(x + 40, y); ctx.line_to(x + 70, y + 60); ctx.line_to(x - 70, y + 60); ctx.close_path()
    fill_ink(ctx, (0.25, 0.27, 0.25), 5)
    glow(ctx, x, y + 64, 160, col, 0.45 * fl)
    ctx.arc(x, y + 62, 16, 0, PI); ctx.set_source_rgb(1, 0.97, 0.85); ctx.fill()


def bg_night_road(ctx, t, off, rain_on=False):
    fill_rect_grad(ctx, -700, -400, 2500, 1700, (0.02, 0.03, 0.07), (0.09, 0.10, 0.17))
    for sx, sy, sr, ph in STARS:
        ctx.arc(sx, sy, sr, 0, 2 * PI); ctx.set_source_rgba(1, 1, 1, 0.35 + 0.3 * math.sin(t * 2 + ph)); ctx.fill()
    glow(ctx, 820, 330, 260, (0.7, 0.75, 0.9), 0.25, add=True)
    ctx.arc(820, 330, 70, 0, 2 * PI); ctx.set_source_rgb(0.92, 0.92, 0.86); ctx.fill()
    # collines / arbres
    ctx.move_to(-700, 1300)
    for xx in range(-700, 1820, 20):
        u = xx + off * 0.12
        hh = 120 + 40 * math.sin(u * 0.004) + 30 * math.sin(u * 0.011 + 1) + 18 * abs(math.sin(u * 0.05))
        ctx.line_to(xx, 1150 - hh)
    ctx.line_to(1800, 1300); ctx.close_path(); ctx.set_source_rgb(0.04, 0.05, 0.08); ctx.fill()
    # maisons
    period = 420
    for i in range(-3, 8):
        hx = i * period - (off * 0.45) % period
        ctx.rectangle(hx, 1030, 270, 220); ctx.set_source_rgb(0.12, 0.13, 0.19); ctx.fill()
        ctx.move_to(hx - 20, 1035); ctx.line_to(hx + 135, 930); ctx.line_to(hx + 290, 1035); ctx.close_path(); ctx.fill()
        idx = int((i * period - (off * 0.45 - (off * 0.45) % period)) / period)
        if idx % 3 != 1:
            for wx in (hx + 40, hx + 170):
                ctx.rectangle(wx, 1090, 55, 55); ctx.set_source_rgb(0.95, 0.75, 0.4); ctx.fill()
                glow(ctx, wx + 27, 1117, 70, (1, 0.7, 0.35), 0.25)
            ctx.set_source_rgb(0.12, 0.13, 0.19)
    # trottoir, route
    ctx.rectangle(-700, 1250, 2500, 50); ctx.set_source_rgb(0.15, 0.15, 0.17); ctx.fill()
    fill_rect_grad(ctx, -700, 1300, 2500, 360, (0.10, 0.10, 0.12), (0.07, 0.07, 0.08))
    ctx.set_source_rgb(0.75, 0.72, 0.55)
    for i in range(-4, 12):
        dx = i * 230 - off % 230
        ctx.rectangle(dx, 1555, 130, 10); ctx.fill()
    ctx.rectangle(-700, 1660, 2500, 900); ctx.set_source_rgb(0.04, 0.04, 0.05); ctx.fill()
    # lampadaires
    for i in range(-2, 4):
        lx = i * 760 - off % 760 + 200
        ctx.move_to(lx, 1290); ctx.line_to(lx, 760); ctx.line_to(lx + 70, 740)
        stroke_ink(ctx, (0.18, 0.18, 0.2), 10)
        glow(ctx, lx + 70, 752, 220, (1, 0.7, 0.35), 0.35)
        g = cairo.LinearGradient(0, 760, 0, 1300)
        g.add_color_stop_rgba(0, 1, 0.7, 0.35, 0.16); g.add_color_stop_rgba(1, 1, 0.7, 0.35, 0)
        ctx.move_to(lx + 50, 760); ctx.line_to(lx + 90, 760); ctx.line_to(lx + 260, 1300); ctx.line_to(lx - 120, 1300)
        ctx.set_source(g); ctx.fill()
    if rain_on:
        rain(ctx, t, -100, -100, 1300, 2100, 140, 5)


def bg_city(ctx, t, dark=0.0, street=True):
    g = vgrad(ctx, 0, -1300, 0, 1250, [(0, 0.07, 0.03, 0.14), (0.55, 0.30, 0.13, 0.40), (1, 0.64, 0.35, 0.60)])
    ctx.rectangle(-800, -1400, 2700, 2700); ctx.set_source(g); ctx.fill()
    glow(ctx, 260, -150, 300, (0.85, 0.7, 1), 0.25)
    ctx.arc(260, -150, 95, 0, 2 * PI); ctx.set_source_rgb(0.92, 0.85, 0.95); ctx.fill()
    ctx.arc(560, -20, 42, 0, 2 * PI); ctx.set_source_rgb(0.85, 0.75, 0.9); ctx.fill()
    for (x0, w, h, wins) in FAR_T:
        top = 1250 - h
        ctx.rectangle(x0, top, w, h); ctx.set_source_rgb(0.30, 0.17, 0.40); ctx.fill()
        for wx, wy, c in wins:
            ctx.rectangle(x0 + wx, top + wy, 7, 10)
            ctx.set_source_rgba(*((0.5, 0.95, 1) if c else (1, 0.6, 0.9)), 0.55); ctx.fill()
    ctx.move_to(540, -700); ctx.line_to(520, 400); ctx.line_to(560, 400); ctx.close_path()
    ctx.set_source_rgb(0.26, 0.14, 0.36); ctx.fill()
    # voitures volantes
    for (py, sp, s, col, gcol, f, ph) in PODS:
        px = (ph + sp * t * f) % 2600 - 700
        pod(ctx, px, py + 14 * math.sin(t * 1.7 + ph), s, col, gcol, f, t)
    for (x0, w, h, neon, wins) in MID_T:
        top = 1250 - h
        ctx.rectangle(x0, top, w, h); ctx.set_source_rgb(0.15, 0.08, 0.22); ctx.fill()
        for wx, wy, c in wins:
            ctx.rectangle(x0 + wx, top + wy, 9, 13)
            ctx.set_source_rgba(*((0.5, 0.95, 1) if c else (1, 0.75, 0.5)), 0.6); ctx.fill()
        for nx, ny, nw, nh, c, ph in neon:
            fl = 0.65 + 0.35 * math.sin(t * 9 + ph * 3) if int(t * 7 + ph * 5) % 9 else 0.25
            col = NEONC[c]
            glow(ctx, x0 + nx + nw / 2, top + ny + nh / 2, nw * 1.2, col, 0.35 * fl)
            rrect(ctx, x0 + nx, top + ny, nw, nh, 8)
            ctx.set_source_rgba(*col, 0.85 * fl); ctx.set_line_width(5); ctx.stroke()
    ctx.set_source_rgba(0.05, 0.02, 0.08, 0.8); ctx.set_line_width(3)
    for k in range(3):
        ctx.move_to(-800, 500 + k * 90); ctx.curve_to(0, 620 + k * 90, 900, 560 + k * 80, 1900, 470 + k * 90); ctx.stroke()
    for i in range(6):
        dx = (i * 380 + t * 60 * (1 if i % 2 else -1)) % 2400 - 700
        dy = 150 + i * 70 + 10 * math.sin(t * 3 + i)
        ctx.arc(dx, dy, 7, 0, 2 * PI); ctx.set_source_rgb(0.1, 0.1, 0.12); ctx.fill()
        if int(t * 2 + i) % 2:
            glow(ctx, dx, dy, 22, (1, 0.2, 0.2), 0.8)
    if street:
        fill_rect_grad(ctx, -800, 1250, 2700, 1200, (0.20, 0.15, 0.25), (0.08, 0.06, 0.10))
        for i in range(-3, 10):
            gx = i * 240
            rrect(ctx, gx, 1600, 70, 18, 6); ctx.set_source_rgba(0.3, 0.9, 1, 0.5); ctx.fill()
            glow(ctx, gx + 35, 1609, 70, (0.3, 0.9, 1), 0.2)
        ctx.move_to(-800, 1250); ctx.line_to(1900, 1250); ctx.set_source_rgb(*INK); ctx.set_line_width(5); ctx.stroke()
    if dark > 0:
        ctx.set_source_rgba(0.02, 0.0, 0.05, dark); ctx.rectangle(-800, -1400, 2700, 4000); ctx.fill()


# ------------------------------------------------------------ tableau de bord
def dashboard(ctx, t, future=False, cover=0.0, press=0.0, btn_glow=0.5, btn=(640, 1130), br=135,
              disp=None, batt=None):
    # dehors
    ctx.save(); ctx.rectangle(-200, -200, 1500, 950); ctx.clip()
    if future:
        fill_rect_grad(ctx, -200, -200, 1500, 950, (0.10, 0.04, 0.18), (0.50, 0.26, 0.50))
        ctx.set_source_rgb(0.17, 0.08, 0.25)
        for bx, bw, bh in ((-100, 120, 350), (40, 80, 470), (150, 140, 260), (330, 70, 560), (430, 160, 330),
                           (620, 90, 420), (740, 150, 300), (920, 100, 480), (1040, 160, 280)):
            ctx.rectangle(bx, 700 - bh, bw, bh); ctx.fill()
        for i in range(14):
            bx, by = (i * 97) % 1200 - 60, 300 + (i * 53) % 330
            glow(ctx, bx, by, 45, NEONC[i % 2] if i % 3 else (1, 0.8, 0.5), 0.55)
    else:
        fill_rect_grad(ctx, -200, -200, 1500, 950, (0.02, 0.03, 0.06), (0.10, 0.09, 0.13))
        ctx.move_to(260, 760); ctx.line_to(520, 560); ctx.line_to(600, 560); ctx.line_to(1000, 760)
        ctx.set_source_rgb(0.06, 0.06, 0.08); ctx.fill()
        for i in range(9):
            k = i / 8
            px, py = 560 + (-470 + 40 * k) * (1 - k) ** 1.5, 560 + 150 * (1 - k) ** 2 - 40
            glow(ctx, 560 - 520 * (1 - k) ** 1.6, 430 + 120 * (1 - k) ** 1.6, 60 * (1 - k) + 18, (1, 0.65, 0.3), 0.7)
    rain(ctx, t, -100, -100, 1300, 900, 110, 9, speed=900, slant=0.05, alpha=0.35, length=(18, 45), lw=2.5)
    rng = np.random.default_rng(31)
    for _ in range(40):
        dx, dy, dr = rng.uniform(0, 1080), rng.uniform(0, 700), rng.uniform(4, 11)
        dy = (dy + t * rng.uniform(10, 60)) % 720
        ctx.arc(dx, dy, dr, 0, 2 * PI); ctx.set_source_rgba(0.8, 0.85, 1, 0.18); ctx.fill()
    ctx.restore()
    # montants du pare-brise et rétroviseur
    ctx.set_source_rgb(0.05, 0.05, 0.06)
    ctx.move_to(-200, -200); ctx.line_to(170, -200); ctx.line_to(-200, 760); ctx.fill()
    ctx.move_to(1280, -200); ctx.line_to(910, -200); ctx.line_to(1280, 760); ctx.fill()
    ctx.rectangle(-200, -200, 1500, 230); ctx.fill()
    rrect(ctx, 430, 60, 220, 70, 20); fill_ink(ctx, (0.12, 0.12, 0.14), 5)
    # planche de bord
    ctx.move_to(-200, 780); ctx.curve_to(200, 700, 880, 700, 1280, 780); ctx.line_to(1280, 2200); ctx.line_to(-200, 2200)
    ctx.close_path()
    fill_ink(ctx, vgrad(ctx, 0, 700, 0, 2000, [(0, 0.24, 0.24, 0.26), (0.3, 0.16, 0.16, 0.18), (1, 0.07, 0.07, 0.08)]), 6)
    ctx.move_to(-200, 800); ctx.curve_to(200, 725, 880, 725, 1280, 800)
    ctx.set_source_rgba(1, 1, 1, 0.10); ctx.set_line_width(6); ctx.stroke()
    # compteur
    gx, gy = 130, 1000
    ctx.arc(gx, gy, 230, 0, 2 * PI); fill_ink(ctx, (0.08, 0.08, 0.09), 8)
    ctx.arc(gx, gy, 205, 0, 2 * PI); ctx.set_source_rgb(0.12, 0.10, 0.08); ctx.fill()
    ctx.set_line_width(5)
    for k in range(13):
        a = PI * 0.8 + k * PI * 1.4 / 12
        ctx.move_to(gx + math.cos(a) * 170, gy + math.sin(a) * 170); ctx.line_to(gx + math.cos(a) * 195, gy + math.sin(a) * 195)
        ctx.set_source_rgb(1, 0.6, 0.25); ctx.stroke()
    na = PI * 0.8 + 0.08
    ctx.move_to(gx, gy); ctx.line_to(gx + math.cos(na) * 170, gy + math.sin(na) * 170)
    stroke_ink(ctx, (1, 0.35, 0.2), 6)
    glow(ctx, gx, gy, 230, (1, 0.55, 0.2), 0.10)
    # radio
    rrect(ctx, 300, 1520, 700, 230, 18); fill_ink(ctx, (0.10, 0.10, 0.11), 6)
    rrect(ctx, 360, 1560, 300, 70, 8); ctx.set_source_rgb(0.85, 0.45, 0.15); ctx.fill()
    text(ctx, "88.7", 510, 1595, 44, (0.25, 0.08, 0.02))
    for k in range(5):
        rrect(ctx, 360 + k * 115, 1660, 90, 50, 8); fill_ink(ctx, (0.2, 0.2, 0.22), 4)
    # écran 2091
    if disp is not None:
        on, txt = disp
        rrect(ctx, 300, 820, 480, 190, 20); fill_ink(ctx, (0.04, 0.06, 0.05), 8)
        glow(ctx, 540, 915, 300, (0.3, 1, 0.45), 0.30 * on)
        text(ctx, txt, 540, 915, 140, (0.35, 1, 0.5), font="DejaVu Sans Mono", alpha=0.12 + 0.88 * on)
    if batt is not None:
        level, red_on = batt
        bx, by = 300, 1060
        rrect(ctx, bx, by, 150, 70, 10)
        col = (1, 0.2, 0.15) if red_on else (0.45, 0.45, 0.47)
        ctx.set_source_rgb(*col); ctx.set_line_width(7); ctx.stroke()
        ctx.rectangle(bx + 150, by + 22, 14, 26); ctx.fill()
        if red_on:
            glow(ctx, bx + 75, by + 35, 130, (1, 0.15, 0.1), 0.35)
        for k in range(level):
            ctx.rectangle(bx + 14 + k * 26, by + 12, 18, 46); ctx.set_source_rgb(0.4, 1, 0.5); ctx.fill()
    # plaque et bouton
    bx, by = btn
    ps = br * 1.62
    rrect(ctx, bx - ps, by - ps, 2 * ps, 2 * ps, br * 0.3)
    fill_ink(ctx, vgrad(ctx, 0, by - ps, 0, by + ps, [(0, 0.58, 0.59, 0.61), (1, 0.30, 0.31, 0.33)]), 6)
    for sx in (-1, 1):
        for sy in (-1, 1):
            ctx.arc(bx + sx * ps * 0.82, by + sy * ps * 0.82, br * 0.07, 0, 2 * PI); fill_ink(ctx, (0.45, 0.45, 0.47), 3)
    ctx.arc(bx, by, br * 1.18, 0, 2 * PI); fill_ink(ctx, (0.12, 0.12, 0.13), 6)
    sc = 1 - 0.08 * press
    dk = 1 - 0.30 * press
    g = cairo.RadialGradient(bx - br * 0.25, by - br * 0.3, br * 0.05, bx, by, br * sc)
    g.add_color_stop_rgb(0, 1 * dk, 0.38 * dk, 0.32 * dk)
    g.add_color_stop_rgb(0.6, 0.78 * dk, 0.06, 0.05)
    g.add_color_stop_rgb(1, 0.38 * dk, 0.02, 0.02)
    ctx.arc(bx, by + 6 * press, br * sc, 0, 2 * PI); fill_ink(ctx, g, 6)
    ctx.save(); ctx.translate(bx - br * 0.32, by - br * 0.42); ctx.scale(1, 0.55)
    ctx.arc(0, 0, br * 0.35, 0, 2 * PI); ctx.restore()
    ctx.set_source_rgba(1, 1, 1, 0.35 * dk); ctx.fill()
    glow(ctx, bx, by, br * 3.2, (1, 0.12, 0.08), 0.35 * btn_glow)
    # capot de protection en verre
    if cover < 0.999:
        hy = by - ps * 0.92
        hgt = ps * 1.75 * math.cos(cover * PI * 0.62)
        ww = ps * 1.6
        rrect(ctx, bx - ww / 2, min(hy, hy + hgt), ww, max(8, abs(hgt)), 16)
        ctx.set_source_rgba(0.8, 0.9, 1, 0.13); ctx.fill_preserve()
        ctx.set_source_rgba(0.85, 0.92, 1, 0.65); ctx.set_line_width(5); ctx.stroke()
        ctx.move_to(bx - ww * 0.3, hy + hgt * 0.15); ctx.line_to(bx - ww * 0.05, hy + hgt * 0.6)
        ctx.set_source_rgba(1, 1, 1, 0.35); ctx.set_line_width(8); ctx.stroke()
        rrect(ctx, bx - ww * 0.4, hy - 14, ww * 0.8, 24, 8); fill_ink(ctx, (0.35, 0.35, 0.37), 4)


def press_arm(ctx, tip, s=1.0, come=(1450, 2100)):
    """Bras du héros (manche rouge) qui vient appuyer, index tendu vers tip."""
    tx, ty = tip
    hand = (tx + 62 * s, ty + 58 * s)
    wrist = (hand[0] + 40 * s, hand[1] + 45 * s)
    ctx.move_to(*come); ctx.line_to(*wrist)
    stroke_ink(ctx, RED, 95 * s, 108 * s)
    ctx.move_to(lerp(come, wrist, 0.15)[0] - 30 * s, lerp(come, wrist, 0.15)[1]); ctx.line_to(wrist[0] - 22 * s, wrist[1] - 8 * s)
    ctx.set_source_rgba(0.95, 0.93, 0.9, 0.8); ctx.set_line_width(12 * s); ctx.stroke()
    ctx.move_to(*hand); ctx.line_to(tx, ty)
    stroke_ink(ctx, SKIN, 28 * s, 38 * s)
    ctx.arc(hand[0], hand[1], 46 * s, 0, 2 * PI); fill_ink(ctx, SKIN, 6 * s)
    ctx.move_to(hand[0] - 30 * s, hand[1] + 10 * s); ctx.line_to(hand[0] - 52 * s, hand[1] - 8 * s)
    stroke_ink(ctx, SKIN, 22 * s, 31 * s)
    ctx.move_to(wrist[0] - 10 * s, wrist[1] + 5 * s); ctx.line_to(wrist[0] + 30 * s, wrist[1] + 40 * s)
    stroke_ink(ctx, darken(RED, 0.6), 70 * s, 70 * s)


def overlay(ctx, rgb, a):
    if a > 0.002:
        ctx.set_source_rgba(*rgb, clamp(a)); ctx.paint()


def subcut(ctx, t, parts, fade=0.3):
    """Plusieurs sous-plans dans un segment, enchaînés en fondu."""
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


def finger(ctx, J, s, key="arm_r", length=26):
    hx, hy = J[key]; dx, dy = J[key + "_dir"]
    ctx.move_to(hx, hy); ctx.line_to(hx + dx * length * s, hy + dy * length * s)
    stroke_ink(ctx, SKIN, 6 * s, 10 * s)
    ctx.arc(hx, hy, 9.5 * s, 0, 2 * PI); fill_ink(ctx, SKIN, 3 * s ** 0.7)


# ------------------------------------------------------------ scènes
def sc_title(ctx, t, dur):
    cam(ctx, 1.0 + 0.06 * t / dur, 540, 980)
    dashboard(ctx, t, btn_glow=0.6 + 0.4 * math.sin(t * 3.2))


def sc_end(ctx, t, dur):
    cam(ctx, 1.0 + 0.10 * ease(t / dur), 640, 1060)
    dashboard(ctx, t + 40, btn_glow=0.6 + 0.4 * math.sin(t * 3.2))
    overlay(ctx, (0, 0, 0), 0.55 * ease(t / 1.0))


def sc_garage_buy(ctx, t, dur):
    z = kf(t, [(0, 1.22), (2.9, 1.25), (3.7, 1.7), (5.7, 1.78)])
    cx = kf(t, [(0, 560), (2.9, 560), (3.7, 700), (5.7, 710)])
    cy = kf(t, [(0, 1060), (2.9, 1060), (3.7, 860), (5.7, 850)])
    cam(ctx, z, cx, cy)
    bg_garage(ctx, t)
    car(ctx, 600, 1370, 2.0, f=-1)
    s = 1.45
    gy = 1440 - 172 * s
    # le héros arrive
    hx = kf(t, [(0, -160), (2.0, 330)])
    if t < 2.0:
        P = walk(hx / (34 * s))
    else:
        P = dict(STAND)
        ext = kf(t, [(2.0, 0), (2.4, 1), (3.1, 1), (3.5, 0)])
        P["arm_r"] = lerp(STAND["arm_r"], (1.45, 0.05), ext)
    pay = 2.35 < t < 3.05
    Fh = face(blink=blinkv(t, [1.2, 4.4]), smile=kf(t, [(0, 0.2), (2.2, 0.45), (3.4, 0.0)]),
              look=(0.4, kf(t, [(3.2, 0), (3.8, -0.3)])))
    draw_char(ctx, hx, gy, P, HERO, Fh, f=1, s=s,
              hold=lambda c, J, sc, l: bills(c, J["arm_r"][0] + 18 * sc, J["arm_r"][1], sc) if (pay and l == "front") else None)
    # le garagiste
    Pg = dict(STAND)
    take = kf(t, [(2.3, 0), (2.8, 1), (3.15, 1), (3.45, 0)])
    Pg["arm_r"] = lerp(STAND["arm_r"], (1.35, 0.1), take)
    warn = kf(t, [(3.5, 0), (4.0, 1)])
    if warn > 0:
        Pg["arm_r"] = lerp(Pg["arm_r"], (2.55 + 0.06 * math.sin(t * 9), -0.55), warn)
    got = 3.05 <= t < 3.45
    Fg = face(blink=blinkv(t, [0.7, 2.9]), brow=0.55 * warn, look=(-0.4, 0), smile=0.25 * (1 - warn))
    def hold_g(c, J, sc, l):
        if l != "front":
            return
        if got:
            bills(c, J["arm_r"][0] - 18 * sc, J["arm_r"][1], sc)
        if warn > 0.6:
            finger(c, J, sc)
    draw_char(ctx, 790, gy, Pg, GARA, Fg, f=-1, s=s, hold=hold_g)


def sc_warning(ctx, t):
    # gros plan du garagiste qui met en garde (a02 à 0,2 s)
    cam(ctx, 1.0 + 0.05 * t, 540, 900)
    bg_garage(ctx, t)
    overlay(ctx, (0.02, 0.02, 0.03), 0.45)
    talk = env_at(ENV["a02"], t - 0.2)
    P = pose(arm_r=(2.65 + 0.10 * math.sin(t * 13) * min(1, talk * 3), -0.75), lean=0.04)
    F = face(open=talk, brow=0.75, blink=blinkv(t, [2.6]), look=(0.2, 0))
    draw_char(ctx, 470, 1560, P, GARA, F, f=1, s=3.0, hold=lambda c, J, sc, l: finger(c, J, sc) if l == "front" else None)


def sc_night_dash(ctx, t):
    z = 1.0 + 0.32 * ease(t / 2.6)
    cam(ctx, z, kf(t, [(0, 560), (2.6, 630)]), kf(t, [(0, 980), (2.6, 1110)]))
    dashboard(ctx, t + 7, btn_glow=0.45 + 0.3 * math.sin(t * 2.4))


def sc_seg2(ctx, t, dur):
    subcut(ctx, t, [(0, sc_warning), (3.0, sc_night_dash)], 0.35)


def sc_press(ctx, t, dur):
    tp = 1.45
    sh = (math.sin(t * 80) * 10, math.cos(t * 70) * 8) if tp < t < tp + 0.4 else (0, 0)
    k = (1 - (t - tp) / 0.4) if tp < t < tp + 0.4 else 0
    cam(ctx, kf(t, [(0, 1.42), (3.0, 1.62)]), 640 + sh[0] * k, 1100 + sh[1] * k)
    press = kf(t, [(1.35, 0), (1.47, 1), (2.2, 1)])
    cover = kf(t, [(0.05, 0), (0.55, 1)])
    dashboard(ctx, t + 10, cover=cover, press=press, btn_glow=0.5 + 2.2 * press)
    tip = kf(t, [(0, (1250, 1520)), (0.55, (930, 1300)), (1.3, (690, 1150)), (1.47, (652, 1128)), (3, (655, 1132))])
    if t < 0.6:  # le pouce soulève le capot
        tip = kf(t, [(0, (1150, 1500)), (0.3, (700, 930)), (0.6, (930, 1300))])
    press_arm(ctx, tip, 1.0)
    r0 = tp
    if t > r0:
        kk = ease((t - r0) / 0.35)
        if t > r0 + 0.5:
            kk = min(kk, 1 - ease((t - r0 - 0.5) / 0.7))
        overlay(ctx, (1, 0.12, 0.08), 0.62 * kk)
        if t > r0 + 0.9:
            overlay(ctx, (0, 0, 0), (t - r0 - 0.9) / 0.3)


def _road_off(t):
    # vitesse 700 px/s, freine de 0,8 s à 2,3 s
    n = 60
    tt = np.linspace(0, t, n + 1)
    v = np.where(tt < 0.8, 700, np.where(tt < 2.3, 700 * (1 - (tt - 0.8) / 1.5) ** 2, 0))
    return float(np.trapezoid(v, tt)) if t > 0 else 0.0


def sc_storm(ctx, t, dur):
    off = _road_off(t)
    cam(ctx, kf(t, [(0, 1.25), (6.5, 1.36)]), 540, kf(t, [(0, 1230), (6.5, 1260)]))
    bg_night_road(ctx, t, off)
    lights = 1.0 if t < 2.55 else (0.0 if t < 5.2 else 1.0)
    if 2.55 <= t < 2.95:
        lights = 1.0 if int(t * 22) % 2 else 0.1
    rng = np.random.default_rng(int(t * FPS) * 7 + 3)
    if t < 3.9:
        overlay(ctx, (0.3, 0.45, 1), 0.10 * rng.random())
    s = 1.6
    car(ctx, 540, 1500, s, f=1, wheel=off / (46 * s), lights=lights, tail=lights)
    if t < 3.9:
        src = [(540 + x * s, 1500 + y * s) for x, y in ((-262, -60), (-240, -112), (-150, -120), (-98, -186), (0, -186),
                                                         (72, -186), (138, -122), (240, -110), (262, -60), (-168, -10),
                                                         (168, -10), (0, -45))]
        n = int(rng.integers(3, 8)) if int(t * FPS) % 2 == 0 else int(rng.integers(1, 4))
        lightning(ctx, rng, src, n, (540, 1500 - 100 * s))
    if 3.9 <= t < 5.2:
        overlay(ctx, (0, 0, 0), 0.96)
    elif t >= 5.2:
        overlay(ctx, (0, 0, 0), 0.96 * (1 - ease((t - 5.2) / 0.7)))
        overlay(ctx, (1, 1, 1), 0.6 * max(0.0, 1 - (t - 5.2) / 0.35))


def sc_future(ctx, t, dur):
    cy = kf(t, [(0, 1150), (1.9, 1130), (3.8, 560), (6.3, 500)])
    cam(ctx, kf(t, [(0, 1.2), (6.3, 1.12)]), 540, cy)
    bg_city(ctx, t)
    car(ctx, 130, 1500, 2.0, f=1, lights=0.6, tail=0.6)
    s = 1.45
    up = kf(t, [(0.9, 0), (1.9, 1)])
    P = pose(head=-0.32 * up, arm_l=(0.14 + 0.35 * up, 0.25), arm_r=(-0.10 + 0.45 * up, 0.25), lean=-0.06 * up)
    F = face(look=(lerp(-0.6, 0.3, up), lerp(0, -1.0, up)), wide=0.9 * up, blink=blinkv(t, [0.5, 4.8]))
    draw_char(ctx, 830, 1500 - 172 * s, P, HERO, F, f=1, s=s)
    if t < 0.9:
        overlay(ctx, (0.92, 0.84, 1.0), 1 - ease(t / 0.9))


def sc_2091(ctx, t, dur):
    c = kf(t, [(0, (540, 930)), (4.4, (540, 930)), (5.0, (640, 1080)), (6.8, (640, 1080)), (7.4, (480, 1030))])
    cam(ctx, kf(t, [(0, 1.32), (4.4, 1.25), (5.0, 1.12), (6.8, 1.12), (7.4, 1.25), (9.7, 1.32)]), *c)
    g0, g1 = 4.5, 7.2
    if t < g0:
        on = 1.0 if int(t * 4) % 2 == 0 else 0.15
    elif t < g1:
        on = 1.0
    else:
        on = max(0.12, 1 - ease((t - g1) / 0.6) * 0.88)
    press = kf(t, [(5.3, 0), (5.42, 1), (6.2, 1), (6.4, 0)])
    rng = np.random.default_rng(int(t * FPS) + 77)
    bg = (0.85 if rng.random() < 0.5 else 0.1) * (1 - (t - 5.42) / 0.7) if 5.42 < t < 6.12 else 0.0
    red = t > 7.15 and int(t * 3) % 2 == 0
    dashboard(ctx, t + 20, future=True, cover=1.0, press=press, btn_glow=bg, btn=(800, 1330), br=95,
              disp=(on, "2091"), batt=(0, red))
    if 4.55 < t < 6.9:
        tip = kf(t, [(4.55, (1400, 1850)), (5.2, (835, 1355)), (5.42, (812, 1338)), (6.2, (816, 1342)),
                     (6.9, (1400, 1850))])
        press_arm(ctx, tip, 0.85, come=(1500, 2200))
    if t > g1:
        overlay(ctx, (0, 0, 0), 0.25 * ease((t - g1) / 0.6))


def sc_alley(ctx, t, dur):
    z = kf(t, [(0, 1.08), (3.8, 1.1), (4.6, 1.85), (6.1, 1.95), (6.8, 1.85), (8.5, 1.95)])
    c = kf(t, [(0, (540, 1040)), (3.8, (540, 1040)), (4.6, (860, 900)), (6.1, (860, 890)), (6.8, (110, 900)),
               (8.5, (110, 890))])
    cam(ctx, z, *c)
    bg_city(ctx, t + 3, dark=0.28)
    # façade du garage
    ctx.rectangle(600, 300, 900, 1150); ctx.set_source_rgb(0.10, 0.07, 0.12); ctx.fill()
    ctx.set_source_rgba(1, 1, 1, 0.05); ctx.set_line_width(3)
    for yy in range(330, 1440, 60):
        ctx.move_to(600, yy); ctx.line_to(1500, yy); ctx.stroke()
    fl = 1.0 if int(t * 7) % 13 else 0.3
    ctx.move_to(625, 560); ctx.line_to(625, 1000); stroke_ink(ctx, (1, 0.4, 0.95), 12)
    glow(ctx, 625, 780, 260, (1, 0.3, 0.9), 0.35 * fl)
    fill_rect_grad(ctx, 690, 1060, 330, 380, (1, 0.78, 0.45), (0.85, 0.55, 0.28))
    ctx.rectangle(690, 860, 330, 200); ctx.set_source_rgb(0.25, 0.22, 0.25); ctx.fill()
    ctx.set_source_rgba(0, 0, 0, 0.4); ctx.set_line_width(4)
    for yy in range(875, 1060, 22):
        ctx.move_to(690, yy); ctx.line_to(1020, yy); ctx.stroke()
    ctx.rectangle(690, 860, 330, 580); ctx.set_source_rgb(*INK); ctx.set_line_width(14); ctx.stroke()
    g = cairo.LinearGradient(0, 1440, 0, 1800)
    g.add_color_stop_rgba(0, 1, 0.75, 0.4, 0.45); g.add_color_stop_rgba(1, 1, 0.75, 0.4, 0)
    ctx.move_to(690, 1440); ctx.line_to(1020, 1440); ctx.line_to(1250, 1800); ctx.line_to(480, 1800); ctx.set_source(g); ctx.fill()
    # le vieil homme dans l'embrasure
    so = 1.2
    Fo = face(blink=blinkv(t, [2.2, 5.3]), smile=kf(t, [(4.5, 0.0), (5.6, 0.35)]), look=(-0.5, 0))
    draw_char(ctx, 900, 1440 - 172 * so, pose(lean=0.1, arm_l=(0.05, 0.1), arm_r=(-0.05, 0.1)), OLD, Fo, f=-1, s=so)
    overlay_rect = None
    # la voiture poussée
    cxr = kf(t, [(0, -520), (3.4, 580)])
    car(ctx, cxr, 1450, 1.7, f=1, wheel=cxr / (46 * 1.7))
    s = 1.25
    hx = cxr - 1.7 * 262 - 50
    if t < 3.4:
        P = walk(cxr / (40 * s), 0.8)
        P["lean"] = 0.42; P["arm_l"] = (1.2, 0.25); P["arm_r"] = (1.25, 0.2)
    else:
        P = dict(STAND)
        touch = kf(t, [(6.5, 0), (7.1, 1), (8.0, 1)])
        P["arm_r"] = lerp(STAND["arm_r"], (2.4, 1.2), touch)
        P["head"] = -0.05 * touch
        P["over"] = touch > 0.3
    F = face(blink=blinkv(t, [3.9, 7.8]), look=(0.6, 0), brow=kf(t, [(6.4, 0), (7.0, -0.5)]),
             wide=kf(t, [(6.4, 0), (7.0, 0.6)]))
    draw_char(ctx, hx, 1450 - 172 * s, P, HERO, F, f=1, s=s)
    rain(ctx, t, -300, -500, 1700, 2600, 220, 12, speed=1700, slant=0.10, alpha=0.30)


def sc_meet(ctx, t, dur):
    cam(ctx, kf(t, [(0, 1.12), (1.8, 1.16), (4.3, 1.3), (8, 1.4)]),
        kf(t, [(0, 540), (4.3, 640), (8, 700)]), kf(t, [(0, 1060), (4.3, 1000), (8, 980)]))
    bg_garage(ctx, t, future=True)
    car(ctx, 400, 1410, 1.6, f=1, hood=0.75)
    s = 1.4
    gy = 1460 - 172 * s
    # vieil homme penché sur le moteur, puis il se redresse et sourit
    up = kf(t, [(1.7, 0), (2.4, 1)])
    talk = env_at(ENV["a10"], t - 4.3)
    P = pose(lean=lerp(0.55, 0.1, up), arm_l=lerp((0.85, 0.2), (0.05, 0.1), up), arm_r=lerp((0.9, 0.15), (-0.05, 0.1), up))
    point = kf(t, [(4.4, 0), (4.8, 1), (7.4, 1), (7.8, 0)])
    P["arm_r"] = lerp(P["arm_r"], (1.9 + 0.08 * math.sin(t * 10) * min(1, talk * 3), -0.35), point)
    Fo = face(look=lerp((-0.2, 0.8), (-0.9, -0.1), up), smile=kf(t, [(2.8, 0), (3.6, 0.85), (4.4, 0.45)]),
              open=talk, blink=blinkv(t, [0.9, 3.0, 6.0]), raise_=0.3 * point)
    draw_char(ctx, 950, gy, P, OLD, Fo, f=-1, s=s, hold=lambda c, J, sc, l: finger(c, J, sc) if (l == "front" and point > 0.6) else None)
    # le héros, méfiant
    Ph = pose(arm_l=(0.5, 1.9), arm_r=(0.55, 1.85))
    Fh = face(look=(0.8, 0), brow=kf(t, [(0, 0.3), (3.4, -0.35)]), wide=kf(t, [(6.2, 0), (6.7, 0.8)]),
              blink=blinkv(t, [1.4, 4.0]))
    draw_char(ctx, 120, gy, Ph, HERO, Fh, f=1, s=s)


def sc_reveal(ctx, t, dur):
    sh = (math.sin(t * 90) * 14 * (0.6 - t) / 0.6, math.cos(t * 77) * 10 * (0.6 - t) / 0.6) if t < 0.6 else (0, 0)
    cam(ctx, kf(t, [(0, 1.0), (4.7, 1.12)]), 560 + sh[0] + kf(t, [(2.0, 0), (4.7, 60)]), 900 + sh[1])
    fill_rect_grad(ctx, -200, -200, 840, 2400, (0.10, 0.16, 0.26), (0.04, 0.06, 0.10))
    fill_rect_grad(ctx, 540, -200, 900, 2400, (0.36, 0.24, 0.14), (0.12, 0.07, 0.05))
    glow(ctx, 790, 700, 600, (1, 0.7, 0.4), 0.18)
    glow(ctx, 260, 700, 500, (0.4, 0.6, 1), 0.12)
    s = 3.6
    Fh = face(wide=kf(t, [(0.4, 0), (0.8, 1)]), brow=-0.3, blink=blinkv(t, [3.2]), look=(0.5, 0),
              open=kf(t, [(0.5, 0), (0.9, 0.25), (2.0, 0.15)]))
    draw_char(ctx, 280, 900 + 212 * s, STAND, HERO, Fh, f=1, s=s)
    Fo = face(smile=kf(t, [(0.3, 0.2), (1.4, 0.6)]), blink=blinkv(t, [1.8, 4.0]), look=(-0.5, 0), raise_=0.3)
    draw_char(ctx, 810, 900 + 212 * s, pose(lean=0.06), OLD, Fo, f=-1, s=s)


def sc_battery(ctx, t):
    cam(ctx, 1.0 + 0.08 * t / 2.8, 540, 900)
    fill_rect_grad(ctx, -200, -200, 1500, 2400, (0.12, 0.12, 0.14), (0.04, 0.04, 0.05))
    rrect(ctx, 180, 620, 720, 560, 40); fill_ink(ctx, (0.05, 0.07, 0.06), 8)
    pul = 0.6 + 0.4 * math.sin(t * 5)
    rrect(ctx, 270, 760, 480, 260, 30); ctx.set_source_rgb(0.85, 0.9, 0.85); ctx.set_line_width(16); ctx.stroke()
    rrect(ctx, 750, 840, 50, 100, 10); ctx.set_source_rgb(0.85, 0.9, 0.85); ctx.fill()
    for k in range(5):
        rrect(ctx, 300 + k * 88, 790, 70, 200, 12)
        if k == 0:
            ctx.set_source_rgba(0.35, 1, 0.5, 0.4 + 0.6 * pul); ctx.fill()
        else:
            ctx.set_source_rgba(1, 1, 1, 0.06); ctx.fill()
    glow(ctx, 335, 890, 220, (0.3, 1, 0.45), 0.35 * pul)


def sc_keys(ctx, t):
    cam(ctx, kf(t, [(0, 1.2), (4.5, 1.32)]), 540, 1050)
    bg_garage(ctx, t + 9, future=True)
    car(ctx, 540, 1400, 1.6, f=1)
    s = 1.4
    gy = 1460 - 172 * s
    tk = 2.9  # « Il m'a tendu les clés » (5,66 s dans le segment)
    give = kf(t, [(tk, 0), (tk + 0.6, 1), (tk + 1.9, 1), (tk + 2.3, 0.4)])
    take = kf(t, [(tk + 0.7, 0), (tk + 1.2, 1), (tk + 2.0, 1), (tk + 2.4, 0.3)])
    swap = t > tk + 1.35
    Po = pose(lean=0.1, arm_r=lerp((-0.05, 0.1), (1.35, 0.05), give))
    Fo = face(look=(-0.8, kf(t, [(0.6, 0), (1.2, 0.5), (2.0, 0)])), smile=0.35, blink=blinkv(t, [1.0, 3.6]))
    sw = 0.5 * math.sin(t * 7) * math.exp(-max(0, t - tk - 0.6) * 1.5)

    def hold_o(c, J, sc, l):
        if l == "front" and give > 0.05 and not swap:
            keys(c, *J["arm_r"], sc, ang=sw)
    draw_char(ctx, 730, gy, Po, OLD, Fo, f=-1, s=s, hold=hold_o)
    Ph = pose(arm_r=lerp((-0.10, 0.2), (1.45, -0.1), take))
    Fh = face(look=(0.8, kf(t, [(0.6, 0), (1.2, 0.5), (2.0, 0)])), brow=-0.3, blink=blinkv(t, [1.6, 4.1]))

    def hold_h(c, J, sc, l):
        if l == "front" and swap:
            keys(c, *J["arm_r"], sc, ang=0.3 * math.sin(t * 6))
    draw_char(ctx, 330, gy, Ph, HERO, Fh, f=1, s=s, hold=hold_h)


def sc_last_words(ctx, t):
    cam(ctx, 1.0 + 0.05 * t, 560, 900)
    bg_garage(ctx, t + 12, future=True)
    overlay(ctx, (0.02, 0.02, 0.03), 0.4)
    talk = env_at(ENV["a13"], t - 0.05)
    F = face(open=talk, smile=0.45, blink=blinkv(t, [0.8]), wink=kf(t, [(2.6, 0), (2.75, 1), (3.0, 1), (3.15, 0)]),
             look=(-0.5, 0), raise_=0.2)
    draw_char(ctx, 600, 1560, pose(lean=0.05), OLD, F, f=-1, s=3.0)


def sc_seg10(ctx, t, dur):
    subcut(ctx, t, [(0, sc_battery), (2.75, sc_keys), (7.25, sc_last_words)], 0.3)


def sc_back(ctx, t):
    cam(ctx, 1.25 + 0.05 * t, 540, 1250)
    bg_night_road(ctx, t + 30, 0)
    car(ctx, 540, 1500, 1.6, f=1, lights=1, tail=1)
    rng = np.random.default_rng(int(t * FPS) + 5)
    if t < 1.2 and rng.random() < 0.6:
        src = [(540 + x * 1.6, 1500 + y * 1.6) for x, y in ((-262, -60), (0, -186), (262, -60), (138, -122))]
        lightning(ctx, rng, src, int(rng.integers(1, 3)), (540, 1350))
    overlay(ctx, (1, 1, 1), 0.85 * max(0.0, 1 - t / 0.5))


def sc_new_garage(ctx, t):
    # t = 0 à 2,35 s du segment ; le gamin entre ~4,6 s
    T = t + 2.35
    z = kf(T, [(2.35, 1.2), (6.2, 1.22), (7.2, 1.8), (8.1, 1.85), (8.8, 1.3), (10.4, 1.34)])
    c = kf(T, [(2.35, (560, 1060)), (6.2, (580, 1060)), (7.2, (820, 950)), (8.1, (820, 940)), (8.8, (560, 1040)),
               (10.4, (560, 1030))])
    cam(ctx, z, *c)
    bg_garage(ctx, T, sign=True)
    car(ctx, 600, 1370, 1.8, f=-1, col=(0.18, 0.30, 0.42))
    s = 1.45
    gy = 1440 - 172 * s
    wipe = math.sin(T * 6) * 0.3 if T < 4.6 else 0
    turn = kf(T, [(5.6, 0), (6.0, 1)])
    Ph = pose(arm_l=(0.8 + wipe, 0.9), arm_r=(0.75 - wipe, 1.0))
    Ph = mixp(Ph, STAND, turn)
    Fh = face(look=(lerp(0.2, 0.8, turn), lerp(0.6, 0, turn)), blink=blinkv(T, [3.2, 6.8, 9.4]),
              smile=kf(T, [(8.6, 0), (9.6, 0.35)]), raise_=kf(T, [(8.4, 0), (8.9, 0.6)]))
    draw_char(ctx, 300, gy, Ph, HERO_MECA, Fh, f=1, s=s)
    # le gamin
    kx = kf(T, [(4.6, 1250), (7.0, 820)])
    if 4.6 <= T < 7.0:
        Pk = walk((1250 - kx) / (26 * s), 1.0)
    else:
        Pk = dict(STAND)
    give = kf(T, [(8.3, 0), (8.8, 1)])
    Pk["arm_r"] = lerp(Pk["arm_r"], (1.45, 0.05), give)
    Fk = face(look=(-0.7, 0), blink=blinkv(T, [7.6, 9.8]), smile=0.15)
    if T > 4.5:
        draw_char(ctx, kx, 1440 - 172 * s * KID.k, Pk, KID, Fk, f=-1, s=s,
                  hold=lambda c, J, sc, l: bills(c, J["arm_r"][0] - 16 * sc, J["arm_r"][1], sc) if (l == "front" and give > 0.3) else None)


def sc_seg11(ctx, t, dur):
    subcut(ctx, t, [(0, sc_back), (2.35, sc_new_garage)], 0.3)


SCENES = [sc_title, sc_garage_buy, sc_seg2, sc_press, sc_storm, sc_future, sc_2091, sc_alley, sc_meet, sc_reveal,
          sc_seg10, sc_seg11, sc_end]


# ------------------------------------------------------------ rendu
def init():
    for k in ("a02", "a10", "a13"):
        ENV[k] = envelope(os.path.join(BOUTON, "audio", k + ".mp3"))


def seg_frame(k, t):
    seg = R.SEGMENTS[k]
    surf = cairo.ImageSurface(cairo.FORMAT_RGB24, W, H)
    ctx = cairo.Context(surf)
    ctx.set_source_rgb(0, 0, 0); ctx.paint()
    ctx.save(); SCENES[k](ctx, t, seg[1]); ctx.restore()
    surf.flush()
    arr = np.ndarray((H, W, 4), np.uint8, surf.get_data())[..., [2, 1, 0]].astype(np.float32)
    arr *= R.vignette()
    rng = np.random.default_rng(int(t * 1000) + k)
    arr += rng.normal(0, 3, (H // 4, W // 4, 1)).repeat(4, 0).repeat(4, 1)
    img = Image.fromarray(np.clip(arr, 0, 255).astype(np.uint8)).convert("RGBA")
    fx = seg[6]
    if fx.get("title"):
        R.draw_title(img, t, seg[1])
    if fx.get("end"):
        R.draw_end(img, t, seg[1])
    for (s0, s1, txt) in seg[7]:
        if s0 <= t < s1:
            R.draw_caption(img, txt, t - s0, s1 - t, y_center=CAP_Y)
    return img


def render(i):
    t = i / FPS
    act = [(k, t - R.STARTS[k]) for k in range(len(R.SEGMENTS)) if R.STARTS[k] <= t < R.STARTS[k] + R.SEGMENTS[k][1]]
    if not act:
        act = [(len(R.SEGMENTS) - 1, R.SEGMENTS[-1][1] - 1e-3)]
    if len(act) == 1:
        img = seg_frame(*act[0])
    else:
        a, b = act[0], act[1]
        img = Image.blend(seg_frame(*a), seg_frame(*b), ease(b[1] / XF))
    if t > R.TOTAL - 0.6:
        img = Image.blend(Image.new("RGBA", (W, H), (0, 0, 0, 255)), img, ease((R.TOTAL - t) / 0.6))
    return img.convert("RGB").tobytes()


def main():
    out = sys.argv[1]
    only = sys.argv[2] if len(sys.argv) > 2 else None
    if only:
        init()
        for s in only.split(","):
            Image.frombytes("RGB", (W, H), render(int(round(float(s) * FPS)))).save(os.path.join(HERE, f"s_{s}.jpg"), quality=85)
        return
    n = int(R.TOTAL * FPS)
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
    v4 = os.path.join(BOUTON, "bouton_rouge_v4.mp4")
    subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", tmp, "-i", v4, "-map", "0:v", "-map", "1:a",
                    "-c", "copy", "-movflags", "+faststart", "-shortest", out], check=True)
    os.remove(tmp)
    print("ok", out)


if __name__ == "__main__":
    main()
