import sys, math, numpy as np, cairo
sys.path.insert(0, '/tmp/claude-0/s/612544637456/scratchpad/stick')
from lib import *
from PIL import Image, ImageDraw, ImageFont, ImageFilter

BW, BH = 2560, 1440
surf = cairo.ImageSurface(cairo.FORMAT_RGB24, BW, BH); ctx = cairo.Context(surf)
g = cairo.LinearGradient(0, 0, 0, BH)
g.add_color_stop_rgb(0, 0.04, 0.02, 0.09); g.add_color_stop_rgb(0.55, 0.20, 0.09, 0.30); g.add_color_stop_rgb(1, 0.50, 0.24, 0.45)
ctx.set_source(g); ctx.paint()
rng = np.random.default_rng(8)
for _ in range(260):
    x, y = rng.uniform(0, BW), rng.uniform(0, BH * 0.6)
    ctx.arc(x, y, rng.uniform(0.8, 2.4), 0, 2 * PI); ctx.set_source_rgba(1, 1, 1, rng.uniform(0.15, 0.6)); ctx.fill()
for mx, my, mr in ((2150, 330, 110), (2330, 250, 45), (380, 300, 60)):
    glow(ctx, mx, my, mr * 3, (0.9, 0.75, 1), 0.22)
    ctx.arc(mx, my, mr, 0, 2 * PI); ctx.set_source_rgb(0.92, 0.85, 0.96); ctx.fill()
# deux couches de tours
for layer, (col, hmin, hmax, wmin, wmax, base, wa) in enumerate((((0.24, 0.12, 0.34), 380, 900, 90, 200, 1440, 0.5),
                                                                  ((0.11, 0.05, 0.17), 250, 620, 140, 300, 1440, 0.65))):
    x = -50
    while x < BW + 50:
        w = rng.uniform(wmin, wmax); h = rng.uniform(hmin, hmax)
        if 900 < x < 1660 and layer == 1:
            h *= 0.55
        top = base - h
        ctx.rectangle(x, top, w, h); ctx.set_source_rgb(*col); ctx.fill()
        for _ in range(int(w * h / (6000 if layer == 0 else 9000))):
            ctx.rectangle(x + rng.uniform(8, w - 16), top + rng.uniform(20, h - 10), 8, 12)
            c = (0.5, 0.95, 1) if rng.random() < 0.5 else (1, 0.65, 0.9)
            ctx.set_source_rgba(*c, wa * rng.uniform(0.5, 1)); ctx.fill()
        if layer == 1 and rng.random() < 0.6:
            nx, ny = x + rng.uniform(15, w - 110), top + rng.uniform(40, min(200, h - 80))
            c = [(1, 0.25, 0.75), (0.25, 0.9, 1)][int(rng.integers(2))]
            glow(ctx, nx + 45, ny + 30, 140, c, 0.3)
            rrect(ctx, nx, ny, 90, 60, 8); ctx.set_source_rgba(*c, 0.85); ctx.set_line_width(5); ctx.stroke()
        x += w + rng.uniform(10, 60)
for (px, py, s, gc, f) in ((260, 640, 0.9, (0.3, 0.95, 1), 1), (2300, 760, 0.8, (1, 0.35, 0.85), -1),
                          (520, 1050, 0.55, (1, 0.35, 0.85), 1), (2050, 1120, 0.5, (0.3, 0.95, 1), -1)):
    pod(ctx, px, py, s, (0.72, 0.74, 0.82), gc, f, 0.4)
# voile sombre au centre pour la lisibilité du texte
rg = cairo.RadialGradient(1280, 720, 100, 1280, 720, 900)
rg.add_color_stop_rgba(0, 0.03, 0.02, 0.06, 0.72); rg.add_color_stop_rgba(1, 0.03, 0.02, 0.06, 0)
ctx.set_source(rg); ctx.paint()
surf.flush()
arr = np.ndarray((BH, BW, 4), np.uint8, surf.get_data())[..., [2, 1, 0]].copy()
ban = Image.fromarray(arr).convert("RGBA")

# médaillon (logo)
logo = Image.open('profil_une_minute_ailleurs.png').convert("RGBA")
D = 360
lg = logo.resize((D, D), Image.LANCZOS)
m = Image.new("L", (D, D), 0); ImageDraw.Draw(m).ellipse((0, 0, D - 1, D - 1), fill=255)
halo = Image.new("RGBA", (D + 160, D + 160), (0, 0, 0, 0))
ImageDraw.Draw(halo).ellipse((80, 80, D + 80, D + 80), fill=(120, 220, 255, 200))
halo = halo.filter(ImageFilter.GaussianBlur(30))
lx, ly = 640, 720 - D // 2
ban.alpha_composite(halo, (lx - 80, ly - 80))
ban.paste(lg, (lx, ly), m)
ImageDraw.Draw(ban).ellipse((lx, ly, lx + D - 1, ly + D - 1), outline=(140, 230, 255, 255), width=6)

# texte
d = ImageDraw.Draw(ban)
f1 = ImageFont.truetype("/usr/share/fonts/opentype/inter/InterDisplay-Black.otf", 130)
f2 = ImageFont.truetype("/usr/share/fonts/opentype/inter/InterDisplay-Medium.otf", 46)
tx = 1060
def shadowed(xy, s, font, fill):
    sh = Image.new("RGBA", ban.size, (0, 0, 0, 0))
    ImageDraw.Draw(sh).text((xy[0] + 6, xy[1] + 8), s, font=font, fill=(0, 0, 0, 170))
    ban.alpha_composite(sh.filter(ImageFilter.GaussianBlur(8)))
    ImageDraw.Draw(ban).text(xy, s, font=font, fill=fill)
shadowed((tx, 534), "UNE MINUTE", f1, (245, 242, 236, 255))
shadowed((tx, 669), "AILLEURS", f1, (110, 225, 255, 255))
shadowed((tx + 5, 829), "Une histoire. Une minute. Un autre monde.", f2, (225, 215, 240, 255))
ban.convert("RGB").save('banniere_youtube_une_minute_ailleurs.png')
# aperçu des zones de sécurité
pv = ban.convert("RGB").copy(); dd = ImageDraw.Draw(pv)
dd.rectangle((507, 508, 2053, 931), outline=(255, 60, 60), width=6)
dd.rectangle((0, 509, 2560, 931), outline=(255, 220, 0), width=3)
pv.resize((1280, 720)).save('apercu_zones.jpg', quality=88)
for k in ['UNE MINUTE', 'AILLEURS']:
    print(k, d.textbbox((tx, 0), k, font=f1))
print(d.textbbox((tx + 5, 829), "Une histoire. Une minute. Un autre monde.", font=f2))
