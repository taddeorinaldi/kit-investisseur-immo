"""Essai de style « couleur » pour Imagine… #7 (Voler… mais seulement quand tu éternues).
Ville de jour, couleurs saturées, personnages colorés. Usage : python3 style_test.py dossier"""
import math, os, sys
import cairo
from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__))
STUDIO = os.path.dirname(os.path.dirname(HERE))
sys.path.insert(0, os.path.join(STUDIO, "stick"))
from lib import *  # noqa

SUN = Look((1.0, 0.76, 0.12), legs=(0.18, 0.36, 0.78), hat="hair", hat_col=(0.42, 0.22, 0.08))
PINK = Look((0.95, 0.35, 0.55), legs=(0.30, 0.25, 0.55), hat="cap", hat_col=(0.15, 0.55, 0.85))
MINT = Look((0.20, 0.78, 0.62), legs=(0.20, 0.20, 0.30), hat="beanie", hat_col=(0.95, 0.45, 0.15))
LILA = Look((0.58, 0.40, 0.90), legs=(0.95, 0.60, 0.20), hat="hair", hat_col=(0.10, 0.08, 0.06))
HOUSES = [(0.98, 0.45, 0.42), (0.35, 0.80, 0.70), (1.0, 0.82, 0.30), (0.62, 0.52, 0.95), (0.40, 0.68, 0.98),
          (0.98, 0.60, 0.25)]


def hashf(k):
    return (math.sin(k * 127.1 + 311.7) * 43758.5453) % 1


def cloud(ctx, x, y, s, a=1.0):
    for dx, dy, r in ((-60, 0, 50), (0, -25, 65), (65, 0, 48), (25, 18, 52), (-30, 20, 45)):
        ctx.arc(x + dx * s, y + dy * s, r * s, 0, 2 * PI)
        ctx.new_sub_path()
    ctx.set_source_rgba(1, 1, 1, a); ctx.fill()


def sky(ctx, t, top=(0.25, 0.62, 1.0), bot=(0.70, 0.90, 1.0)):
    fill_rect_grad(ctx, -600, -800, 2300, 3200, top, bot)
    glow(ctx, 860, 260, 260, (1.0, 0.95, 0.6), 0.6)
    ctx.arc(860, 260, 90, 0, 2 * PI); ctx.set_source_rgb(1.0, 0.90, 0.35); ctx.fill()
    for k in range(6):
        cloud(ctx, ((k * 410 + t * 25) % 2000) - 400, 180 + 230 * hashf(k), 0.8 + 0.5 * hashf(k + 3), 0.95)


def town(ctx, gy=1450, t=0.0):
    # collines
    ctx.move_to(-600, gy - 80)
    for x in range(-600, 1800, 60):
        ctx.line_to(x, gy - 140 - 60 * math.sin(x * 0.006))
    ctx.line_to(1800, gy + 600); ctx.line_to(-600, gy + 600); ctx.close_path()
    ctx.set_source_rgb(0.45, 0.82, 0.40); ctx.fill()
    # maisons
    for k in range(8):
        x = -220 + k * 190
        w, h = 160, 190 + 70 * hashf(k)
        col = HOUSES[k % len(HOUSES)]
        rrect(ctx, x, gy - h, w, h, 10); fill_ink(ctx, col, 5)
        ctx.move_to(x - 15, gy - h + 4); ctx.line_to(x + w / 2, gy - h - 80); ctx.line_to(x + w + 15, gy - h + 4)
        ctx.close_path(); fill_ink(ctx, darken(col, 0.62), 5)
        for j in range(2):
            rrect(ctx, x + 22 + 70 * j, gy - h + 40, 46, 46, 6); fill_ink(ctx, (0.75, 0.92, 1.0), 4)
        rrect(ctx, x + 58, gy - 80, 44, 80, 6); fill_ink(ctx, darken(col, 0.5), 4)
    # trottoir + route
    fill_rect_grad(ctx, -600, gy, 2300, 60, (0.85, 0.82, 0.78), (0.75, 0.72, 0.68))
    fill_rect_grad(ctx, -600, gy + 60, 2300, 800, (0.32, 0.33, 0.38), (0.24, 0.25, 0.30))
    for x in range(-600, 1800, 160):
        rrect(ctx, x, gy + 200, 80, 14, 7); ctx.set_source_rgb(1, 0.95, 0.75); ctx.fill()


def burst(ctx, x, y, s, t):
    """Nuage d'éternuement + « ATCHOUM ! »"""
    for k in range(9):
        a = k * 2 * PI / 9 + 0.3
        r = (60 + 40 * hashf(k)) * s
        ctx.arc(x + math.cos(a) * r * 0.9, y + math.sin(a) * r * 0.5, (40 + 25 * hashf(k + 4)) * s, 0, 2 * PI)
        ctx.new_sub_path()
    ctx.set_source_rgba(1, 1, 1, 0.95); ctx.fill_preserve()
    ctx.set_source_rgba(0.6, 0.75, 0.95, 0.9); ctx.set_line_width(5); ctx.stroke()


def speed_lines(ctx, x, y, n=10, L=300, ang=PI / 2, col=(1, 1, 1), a=0.8):
    for k in range(n):
        dx = (k - n / 2) * 26
        ctx.move_to(x + dx, y + 80 + 40 * hashf(k)); ctx.line_to(x + dx, y + 80 + L * (0.6 + 0.4 * hashf(k + 2)))
        ctx.set_source_rgba(*col, a); ctx.set_line_width(7); ctx.set_line_cap(cairo.LINE_CAP_ROUND); ctx.stroke()


def bubble(ctx, x, y, txt, size=64, col=(1, 0.3, 0.3)):
    ctx.save(); ctx.translate(x, y); ctx.rotate(-0.12)
    text(ctx, txt, 3, 4, size, (0.1, 0.1, 0.15))
    text(ctx, txt, 0, 0, size, col)
    ctx.restore()


def frame_a(ctx):
    """Image 0 : tu éternues et tu décolles à travers les nuages."""
    sky(ctx, 0)
    ctx.save(); cam(ctx, 1.0, 540, 960)
    town(ctx, 1750)
    speed_lines(ctx, 540, 900, 12, 520)
    P = pose(lean=-0.05, arm_l=(2.9, 0.1), arm_r=(2.7, 0.2), leg_l=(0.2, 0.5), leg_r=(-0.1, 0.4))
    draw_char(ctx, 540, 900, P, SUN, face(wide=1.0, open=0.6, brow=0.4, look=(0, -0.8)), f=1, s=1.25)
    burst(ctx, 520, 1170, 1.4, 0)
    bubble(ctx, 520, 1180, "ATCHOUM !", 70)
    # un pigeon interloqué
    ctx.restore()


def frame_b(ctx):
    """Toute la ville poivre son petit-déjeuner pour aller au travail."""
    sky(ctx, 3, (0.95, 0.55, 0.65), (1.0, 0.85, 0.55))
    town(ctx, 1550)
    for j, (L, x, y, s) in enumerate(((PINK, 230, 700, 0.8), (MINT, 760, 520, 0.9), (LILA, 450, 1050, 1.0),
                                      (SUN, 880, 980, 0.75))):
        P = pose(lean=1.2, arm_l=(2.8, 0.1), arm_r=(2.5, 0.2), leg_l=(-0.3, 0.2), leg_r=(-0.5, 0.3))
        burst(ctx, x - 140 * s, y + 30 * s, 0.6 * s, j)
        draw_char(ctx, x, y, P, L, face(smile=0.7, look=(0.8, 0)), f=1, s=s)
    bubble(ctx, 540, 380, "ATCHOUM !", 54, (1, 0.95, 0.3))


def frame_c(ctx):
    """Rebondissement absurde : il n'y a plus de poivre… sauf sur la Lune."""
    fill_rect_grad(ctx, -600, -800, 2300, 3200, (0.08, 0.05, 0.25), (0.30, 0.15, 0.50))
    for k in range(80):
        ctx.arc(1080 * hashf(k), 1920 * hashf(k + 50), 2 + 3 * hashf(k + 9), 0, 2 * PI)
        ctx.set_source_rgba(1, 1, 0.9, 0.5 + 0.5 * hashf(k + 7)); ctx.fill()
    ctx.arc(540, 1650, 600, 0, 2 * PI); fill_ink(ctx, (0.85, 0.85, 0.80), 6)
    for k in range(7):
        ctx.arc(200 + 120 * k, 1300 + 70 * hashf(k), 30 + 30 * hashf(k + 1), 0, 2 * PI)
        ctx.set_source_rgba(0.6, 0.6, 0.58, 0.8); ctx.fill()
    # la poivrière géante plantée sur la Lune
    rrect(ctx, 420, 650, 240, 420, 60); fill_ink(ctx, (0.85, 0.25, 0.25), 7)
    ctx.arc(540, 650, 120, PI, 2 * PI); fill_ink(ctx, (0.75, 0.75, 0.80), 7)
    for k in range(5):
        ctx.arc(480 + 30 * k, 590, 8, 0, 2 * PI); ctx.set_source_rgb(0.1, 0.1, 0.1); ctx.fill()
    text(ctx, "POIVRE", 540, 880, 56, (1, 1, 1))
    draw_char(ctx, 790, 1080, pose(arm_r=(2.6, 0.3)), SUN, face(smile=0.8, wide=0.5), f=-1, s=0.9)
    glow(ctx, 540, 860, 360, (1, 0.5, 0.4), 0.25)


def main():
    out = sys.argv[1]
    os.makedirs(out, exist_ok=True)
    ims = []
    for name, fn in (("a", frame_a), ("b", frame_b), ("c", frame_c)):
        surf = cairo.ImageSurface(cairo.FORMAT_RGB24, W, H)
        ctx = cairo.Context(surf)
        fn(ctx)
        p = os.path.join(out, f"style_{name}.png"); surf.write_to_png(p)
        ims.append(Image.open(p).convert("RGB").resize((360, 640)))
    m = Image.new("RGB", (360 * 3 + 20, 640), (255, 255, 255))
    for i, im in enumerate(ims):
        m.paste(im, (i * 370, 0))
    m.save(os.path.join(out, "style_planche.jpg"), quality=88)


if __name__ == "__main__":
    main()
