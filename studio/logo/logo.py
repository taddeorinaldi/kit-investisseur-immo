import sys, math, numpy as np, cairo
sys.path.insert(0, '/tmp/claude-0/s/612544637456/scratchpad/stick')
from lib import *

S = 1080
surf = cairo.ImageSurface(cairo.FORMAT_RGB24, S, S); ctx = cairo.Context(surf)
cx, cy, R = 540, 500, 390
# fond nuit
g = cairo.RadialGradient(cx, cy, 50, cx, cy, 800)
g.add_color_stop_rgb(0, 0.10, 0.07, 0.16); g.add_color_stop_rgb(1, 0.02, 0.02, 0.04)
ctx.set_source(g); ctx.paint()
rng = np.random.default_rng(3)
for _ in range(90):
    x, y = rng.uniform(0, S, 2)
    if math.hypot(x - cx, y - cy) > R + 40:
        ctx.arc(x, y, rng.uniform(0.8, 2.2), 0, 2 * PI); ctx.set_source_rgba(1, 1, 1, rng.uniform(0.2, 0.6)); ctx.fill()
# halo du portail
glow(ctx, cx, cy, R * 1.6, (0.55, 0.3, 1.0), 0.35)
# intérieur : un autre monde
ctx.save(); ctx.arc(cx, cy, R, 0, 2 * PI); ctx.clip()
gg = cairo.LinearGradient(0, cy - R, 0, cy + R)
gg.add_color_stop_rgb(0, 0.12, 0.05, 0.26); gg.add_color_stop_rgb(0.55, 0.45, 0.20, 0.55); gg.add_color_stop_rgb(1, 0.85, 0.45, 0.55)
ctx.rectangle(0, 0, S, S); ctx.set_source(gg); ctx.fill()
glow(ctx, cx + 170, cy - 190, 170, (1, 0.9, 1), 0.35)
ctx.arc(cx + 170, cy - 190, 52, 0, 2 * PI); ctx.set_source_rgb(0.95, 0.88, 0.98); ctx.fill()
ctx.arc(cx + 70, cy - 240, 22, 0, 2 * PI); ctx.set_source_rgb(0.85, 0.75, 0.92); ctx.fill()
for k, (bx, bw, bh) in enumerate([(-400, 70, 230), (-330, 50, 330), (-280, 90, 180), (-190, 40, 400), (-150, 80, 260),
                                  (-60, 60, 340), (10, 100, 220), (110, 45, 380), (160, 90, 280), (260, 60, 350), (320, 90, 200)]):
    top = cy + R - 40 - bh
    ctx.rectangle(cx + bx, top, bw, bh + 60); ctx.set_source_rgb(0.20, 0.09, 0.30); ctx.fill()
    for j in range(int(bh / 40)):
        if (j + k) % 3:
            ctx.rectangle(cx + bx + bw * 0.3, top + 20 + j * 38, 6, 9)
            ctx.set_source_rgba(*((0.5, 0.95, 1) if (j * k) % 2 else (1, 0.6, 0.9)), 0.7); ctx.fill()
pod(ctx, cx - 190, cy - 120, 0.55, (0.75, 0.78, 0.85), (0.3, 0.95, 1.0), 1, 0.3)
ctx.restore()
# cadran : 60 graduations, une minute allumée
ctx.arc(cx, cy, R, 0, 2 * PI); ctx.set_source_rgb(0.05, 0.04, 0.08); ctx.set_line_width(26); ctx.stroke()
for k in range(60):
    a = -PI / 2 + k * 2 * PI / 60
    lit = k < 12
    l0, l1 = (R + 22, R + (52 if k % 5 == 0 else 38))
    ctx.move_to(cx + math.cos(a) * l0, cy + math.sin(a) * l0); ctx.line_to(cx + math.cos(a) * l1, cy + math.sin(a) * l1)
    ctx.set_line_width(7 if k % 5 == 0 else 4); ctx.set_line_cap(cairo.LINE_CAP_ROUND)
    ctx.set_source_rgba(*((0.45, 0.95, 1.0) if lit else (0.75, 0.7, 0.85)), 1.0 if lit else 0.45); ctx.stroke()
ctx.arc(cx, cy, R, -PI / 2, -PI / 2 + 12 * 2 * PI / 60)
ctx.set_operator(cairo.OPERATOR_ADD)
for w, a in ((40, 0.12), (20, 0.3), (8, 0.9)):
    ctx.set_source_rgba(0.35, 0.9, 1.0, a); ctx.set_line_width(w); ctx.stroke_preserve()
ctx.new_path(); ctx.set_operator(cairo.OPERATOR_OVER)
ex = cx + math.cos(-PI / 2 + 12 * 2 * PI / 60) * R; ey = cy + math.sin(-PI / 2 + 12 * 2 * PI / 60) * R
glow(ctx, ex, ey, 70, (0.5, 0.95, 1), 0.8)
ctx.arc(cx, cy, R - 13, 0, 2 * PI); ctx.set_source_rgba(0.8, 0.7, 1, 0.5); ctx.set_line_width(3); ctx.stroke()
# épaules + tête
ctx.move_to(cx - 330, S + 20); ctx.curve_to(cx - 320, 900, cx - 200, 860, cx, 855)
ctx.curve_to(cx + 200, 860, cx + 320, 900, cx + 330, S + 20); ctx.close_path()
fill_ink(ctx, vgrad(ctx, 0, 850, 0, S, [(0, 0.16, 0.15, 0.19), (1, 0.06, 0.06, 0.08)]), 10)
ctx.move_to(cx, 855); ctx.line_to(cx, S); ctx.set_source_rgba(0, 0, 0, 0.5); ctx.set_line_width(6); ctx.stroke()
ctx.move_to(cx - 55, 870); ctx.line_to(cx + 55, 870); ctx.line_to(cx + 40, 830); ctx.line_to(cx - 40, 830); ctx.close_path()
fill_ink(ctx, (0.9, 0.89, 0.87), 8)
glow(ctx, cx, 600, 300, (0.6, 0.4, 1), 0.25)
draw_head(ctx, (cx, 615), 205, 1, face(look=(-0.1, 0.05)), Look(RED), 4.1)
surf.write_to_png('profil_une_minute_ailleurs.png')
