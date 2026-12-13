"""Bibliothèque de dessin pour le dessin animé « Le bouton rouge » (personnages bâtons, décors)."""
import math, subprocess
import numpy as np
import cairo

W, H, FPS = 1080, 1920, 30
PI = math.pi
INK = (0.06, 0.06, 0.07)
SKIN = (0.96, 0.95, 0.92)
CAR = (0.46, 0.11, 0.13)
RED = (0.66, 0.13, 0.13)


# ------------------------------------------------------------ outils
def clamp(x, a=0.0, b=1.0):
    return a if x < a else b if x > b else x


def ease(x):
    x = clamp(x)
    return 0.5 - 0.5 * math.cos(PI * x)


def lerp(a, b, k):
    if isinstance(a, (tuple, list)):
        return tuple(lerp(x, y, k) for x, y in zip(a, b))
    return a + (b - a) * k


def kf(t, keys):
    """Images clés [(t, valeur), ...] avec transitions adoucies."""
    if t <= keys[0][0]:
        return keys[0][1]
    for (t0, v0), (t1, v1) in zip(keys, keys[1:]):
        if t < t1:
            return lerp(v0, v1, ease((t - t0) / (t1 - t0)))
    return keys[-1][1]


def mixp(a, b, k):
    return {key: (lerp(a[key], b[key], k) if not isinstance(a[key], bool) else b[key]) for key in a}


def posekf(t, keys):
    if t <= keys[0][0]:
        return dict(keys[0][1])
    for (t0, v0), (t1, v1) in zip(keys, keys[1:]):
        if t < t1:
            return mixp(v0, v1, ease((t - t0) / (t1 - t0)))
    return dict(keys[-1][1])


def blinkv(t, times, d=0.16):
    c = 0.0
    for b in times:
        x = (t - b) / d
        if 0 <= x <= 1:
            c = max(c, 1 - abs(2 * x - 1))
    return c


def envelope(path):
    raw = subprocess.run(["ffmpeg", "-loglevel", "error", "-i", path, "-ac", "1", "-ar", "16000",
                          "-f", "s16le", "-"], capture_output=True, check=True).stdout
    a = np.frombuffer(raw, np.int16).astype(np.float32) / 32768
    hop = 16000 // FPS
    rms = np.array([np.sqrt(np.mean(a[i * hop:(i + 1) * hop] ** 2) + 1e-9) for i in range(len(a) // hop)])
    rms = rms / (np.percentile(rms, 90) + 1e-6)
    out, v = [], 0.0
    for r in rms:
        target = clamp((r - 0.12) / 0.8)
        v = v + (target - v) * (0.7 if target > v else 0.35)
        out.append(v)
    return np.array(out)


def env_at(env, t):
    i = int(t * FPS)
    return float(env[i]) if 0 <= i < len(env) else 0.0


# ------------------------------------------------------------ primitives
def rrect(ctx, x, y, w, h, r):
    ctx.new_sub_path()
    ctx.arc(x + w - r, y + r, r, -PI / 2, 0)
    ctx.arc(x + w - r, y + h - r, r, 0, PI / 2)
    ctx.arc(x + r, y + h - r, r, PI / 2, PI)
    ctx.arc(x + r, y + r, r, PI, 1.5 * PI)
    ctx.close_path()


def vgrad(ctx, x0, y0, x1, y1, stops):
    g = cairo.LinearGradient(x0, y0, x1, y1)
    for s in stops:
        g.add_color_stop_rgba(*s) if len(s) == 5 else g.add_color_stop_rgb(*s)
    return g


def fill_rect_grad(ctx, x, y, w, h, c0, c1):
    ctx.rectangle(x, y, w, h)
    ctx.set_source(vgrad(ctx, 0, y, 0, y + h, [(0, *c0), (1, *c1)]))
    ctx.fill()


def glow(ctx, x, y, r, rgb, a, add=True):
    if a <= 0.002 or r <= 1:
        return
    g = cairo.RadialGradient(x, y, 0, x, y, r)
    g.add_color_stop_rgba(0, *rgb, a)
    g.add_color_stop_rgba(0.35, *rgb, a * 0.45)
    g.add_color_stop_rgba(1, *rgb, 0)
    if add:
        ctx.set_operator(cairo.OPERATOR_ADD)
    ctx.set_source(g)
    ctx.arc(x, y, r, 0, 2 * PI)
    ctx.fill()
    ctx.set_operator(cairo.OPERATOR_OVER)


def stroke_ink(ctx, col, w, ink_w=None, ink=INK):
    ctx.set_line_cap(cairo.LINE_CAP_ROUND)
    ctx.set_line_join(cairo.LINE_JOIN_ROUND)
    ctx.set_source_rgb(*ink)
    ctx.set_line_width(ink_w if ink_w else w + 7)
    ctx.stroke_preserve()
    ctx.set_source_rgb(*col)
    ctx.set_line_width(w)
    ctx.stroke()


def fill_ink(ctx, col, lw=5, alpha=1.0):
    if isinstance(col, (tuple, list)):
        ctx.set_source_rgba(*col[:3], alpha)
    else:
        ctx.set_source(col)
    ctx.fill_preserve()
    ctx.set_source_rgb(*INK)
    ctx.set_line_width(lw)
    ctx.set_line_join(cairo.LINE_JOIN_ROUND)
    ctx.stroke()


def text(ctx, s, x, y, size, col, bold=True, font="Inter Display", center=True, alpha=1.0):
    ctx.select_font_face(font, cairo.FONT_SLANT_NORMAL,
                         cairo.FONT_WEIGHT_BOLD if bold else cairo.FONT_WEIGHT_NORMAL)
    ctx.set_font_size(size)
    ext = ctx.text_extents(s)
    if center:
        x -= ext.width / 2 + ext.x_bearing
        y -= ext.height / 2 + ext.y_bearing
    ctx.move_to(x, y)
    ctx.set_source_rgba(*col, alpha)
    ctx.show_text(s)


def cam(ctx, z, cx, cy):
    ctx.translate(W / 2, H / 2)
    ctx.scale(z, z)
    ctx.translate(-cx, -cy)


def darken(c, k):
    return tuple(v * k for v in c)


# ------------------------------------------------------------ personnages
class Look:
    def __init__(self, body, legs=(0.13, 0.13, 0.16), hat=None, hat_col=(0.10, 0.10, 0.11), old=False, k=1.0,
                 stripe=False):
        self.body, self.legs, self.hat, self.hat_col, self.old, self.k, self.stripe = body, legs, hat, hat_col, old, k, stripe


HERO = Look(RED, hat="beanie", stripe=True)
HERO_MECA = Look((0.30, 0.38, 0.48), legs=(0.26, 0.32, 0.42), hat="beanie")
KID = Look(RED, hat="beanie", k=0.74, stripe=True)
GARA = Look((0.30, 0.38, 0.48), legs=(0.26, 0.32, 0.42), hat="cap", hat_col=(0.22, 0.25, 0.30))
OLD = Look((0.38, 0.17, 0.12), legs=(0.16, 0.14, 0.14), hat="beanie", hat_col=(0.13, 0.13, 0.14), old=True)


def pose(**kw):
    p = dict(lean=0.0, head=0.0, arm_l=(0.14, 0.18), arm_r=(-0.10, 0.20), leg_l=(0.07, 0.03),
             leg_r=(-0.07, 0.03), bob=0.0)
    p.update(kw)
    return p


STAND = pose()


def walk(ph, a=1.0, base=None):
    s = math.sin(ph)
    p = dict(base or STAND)
    p["leg_l"] = (0.42 * a * s, a * (0.08 + 0.75 * max(0.0, math.cos(ph))))
    p["leg_r"] = (-0.42 * a * s, a * (0.08 + 0.75 * max(0.0, -math.cos(ph))))
    p["arm_l"] = (-0.38 * a * s, 0.30 + 0.15 * a * max(0.0, -s))
    p["arm_r"] = (0.38 * a * s, 0.30 + 0.15 * a * max(0.0, s))
    p["bob"] = -7 * a * (1 - abs(s)) + 3 * a
    p["lean"] = p.get("lean", 0.0) + 0.05 * a
    return p


def face(**kw):
    f = dict(blink=0.0, smile=0.0, open=0.0, brow=0.0, look=(0.0, 0.0), wide=0.0, wink=0.0, raise_=0.0)
    f.update(kw)
    return f


def _d(a, f):
    return (f * math.sin(a), math.cos(a))


def _add(p, d, l):
    return (p[0] + d[0] * l, p[1] + d[1] * l)


def draw_char(ctx, x, y, P, L, F=None, f=1, s=1.0, hold=None):
    """x, y = hanches. f = +1 regarde à droite, -1 à gauche. hold(ctx, main_loin, main_près, échelle)."""
    F = F or face()
    s = s * L.k
    T, UA, FA, TH, SH, HR, NK, LW = 150 * s, 72 * s, 66 * s, 88 * s, 86 * s, 50 * s, 12 * s, 15 * s
    hip = (x, y + P["bob"] * s)
    lean = P["lean"]
    up = (f * math.sin(lean), -math.cos(lean))
    neck = _add(hip, up, T)
    sh = _add(hip, up, T * 0.9)
    ha = lean + P["head"]
    hc = _add(neck, (f * math.sin(ha), -math.cos(ha)), NK + HR)
    J = {"hip": hip, "neck": neck, "sh": sh, "head": hc, "hr": HR}

    def leg(key, col):
        a, kn = P[key]
        knee = _add(hip, _d(a, f), TH)
        ank = _add(knee, _d(a - kn, f), SH)
        ctx.move_to(*hip); ctx.line_to(*knee); ctx.line_to(*ank)
        stroke_ink(ctx, col, LW, LW + 7 * s ** 0.5)
        ctx.move_to(ank[0] - f * 4 * s, ank[1]); ctx.line_to(ank[0] + f * 20 * s, ank[1] + 2 * s)
        stroke_ink(ctx, (0.08, 0.08, 0.09), LW * 1.15, LW * 1.15 + 6 * s ** 0.5)
        J[key] = ank

    def arm(key, col):
        a, el = P[key]
        elb = _add(sh, _d(a, f), UA)
        hand = _add(elb, _d(a + el, f), FA)
        ctx.move_to(*sh); ctx.line_to(*elb); ctx.line_to(*hand)
        stroke_ink(ctx, col, LW, LW + 7 * s ** 0.5)
        if L.stripe:
            ctx.move_to(*_add(sh, _d(a, f), UA * 0.15)); ctx.line_to(*elb)
            ctx.set_source_rgba(0.95, 0.93, 0.9, 0.85); ctx.set_line_width(LW * 0.22); ctx.stroke()
        ctx.arc(hand[0], hand[1], 9.5 * s, 0, 2 * PI)
        fill_ink(ctx, SKIN, 3 * s ** 0.7)
        J[key] = hand
        J[key + "_dir"] = _d(a + el, f)

    far_body = darken(L.body, 0.72)
    leg("leg_l", darken(L.legs, 0.75))
    arm("arm_l", far_body)
    ctx.move_to(*hip); ctx.line_to(*neck)
    stroke_ink(ctx, L.body, LW * 1.35, LW * 1.35 + 7 * s ** 0.5)
    leg("leg_r", L.legs)
    if hold:
        hold(ctx, J, s, "back")
    if P.get("over"):
        draw_head(ctx, hc, HR, f, F, L, s)
        arm("arm_r", L.body)
    else:
        arm("arm_r", L.body)
        draw_head(ctx, hc, HR, f, F, L, s)
    if hold:
        hold(ctx, J, s, "front")
    return J


def draw_head(ctx, hc, HR, f, F, L, s):
    x, y = hc
    g = cairo.RadialGradient(x - HR * 0.35, y - HR * 0.4, HR * 0.1, x, y, HR * 1.05)
    g.add_color_stop_rgb(0, 1, 1, 0.99)
    g.add_color_stop_rgb(1, 0.84, 0.83, 0.82)
    ctx.arc(x, y, HR, 0, 2 * PI)
    fill_ink(ctx, g, max(2.5, 5.5 * s ** 0.8))
    lw = max(1.5, HR * 0.07)
    ex0 = x + f * HR * 0.20
    lx, ly = F["look"]
    eyes = [(ex0 - HR * 0.30 + lx * HR * 0.1, y - HR * 0.02 + ly * HR * 0.1),
            (ex0 + HR * 0.30 + lx * HR * 0.1, y - HR * 0.02 + ly * HR * 0.1)]
    er = HR * 0.115 * (1 + 0.35 * F["wide"])
    # rides & barbe du vieil homme
    if L.old:
        rng = np.random.default_rng(11)
        ctx.set_source_rgba(0.45, 0.45, 0.47, 0.9)
        for _ in range(120):
            a = rng.uniform(0.15 * PI, 0.85 * PI); r = HR * math.sqrt(rng.uniform(0.25, 0.9))
            px, py = x + math.cos(a) * r, y + math.sin(a) * r * 0.95
            if py > y + HR * 0.22:
                ctx.arc(px, py, max(0.8, HR * 0.018), 0, 2 * PI); ctx.fill()
        ctx.set_source_rgba(0.25, 0.25, 0.27, 0.8); ctx.set_line_width(lw * 0.55)
        for k in range(2):
            yy = y - HR * (0.26 - k * 0.09)
            ctx.move_to(x - HR * 0.35 + f * HR * 0.15, yy)
            ctx.curve_to(x - HR * 0.1, yy - HR * 0.04, x + HR * 0.1, yy + HR * 0.04, x + HR * 0.35 + f * HR * 0.15, yy)
            ctx.stroke()
        for ex, ey in eyes:
            ctx.arc(ex, ey + HR * 0.14, HR * 0.12, 0.15 * PI, 0.85 * PI); ctx.stroke()
    # yeux
    for i, (ex, ey) in enumerate(eyes):
        c = F["blink"]
        if F["wink"] and i == (1 if f > 0 else 0):
            c = max(c, F["wink"])
        ctx.set_source_rgb(*INK)
        if c > 0.75:
            ctx.set_line_width(lw * 0.8); ctx.set_line_cap(cairo.LINE_CAP_ROUND)
            ctx.move_to(ex - er * 1.2, ey); ctx.curve_to(ex - er * 0.4, ey + er * 0.6, ex + er * 0.4, ey + er * 0.6, ex + er * 1.2, ey)
            ctx.stroke()
        else:
            ctx.save(); ctx.translate(ex, ey); ctx.scale(1, 1.18 * (1 - c)); ctx.arc(0, 0, er, 0, 2 * PI); ctx.restore(); ctx.fill()
            if F["wide"] > 0.3:
                ctx.set_source_rgb(1, 1, 1); ctx.arc(ex - er * 0.3, ey - er * 0.35, er * 0.25, 0, 2 * PI); ctx.fill()
    # sourcils
    br = F["brow"]
    show = L.old or abs(br) > 0.05 or F["wide"] > 0.05 or F["raise_"] > 0.05
    if show:
        ctx.set_source_rgb(*((0.5, 0.5, 0.52) if L.old else INK))
        ctx.set_line_width(lw * (1.25 if L.old else 0.95)); ctx.set_line_cap(cairo.LINE_CAP_ROUND)
        lift = HR * (0.30 + 0.10 * F["wide"] + 0.08 * F["raise_"])
        for i, (ex, ey) in enumerate(eyes):
            side = -1 if i == 0 else 1
            inner_dy = br * HR * 0.10
            outer_dy = -br * HR * 0.03
            ctx.move_to(ex - side * HR * 0.03, ey - lift + inner_dy)
            ctx.line_to(ex + side * HR * 0.17, ey - lift + outer_dy)
            ctx.stroke()
    # bouche
    mx, my = x + f * HR * 0.20, y + HR * 0.44
    op = F["open"]
    if op > 0.06:
        ctx.save(); ctx.translate(mx, my + HR * 0.02); ctx.scale(1, (0.06 + 0.30 * op) / 0.2)
        ctx.arc(0, 0, HR * 0.2, 0, 2 * PI); ctx.restore()
        fill_ink(ctx, (0.33, 0.07, 0.08), lw * 0.7)
        if op > 0.45:
            ctx.save(); ctx.translate(mx, my + HR * (0.02 + 0.10 * op)); ctx.scale(1, 0.45)
            ctx.arc(0, 0, HR * 0.11, PI, 2 * PI); ctx.restore()
            ctx.set_source_rgb(0.75, 0.33, 0.33); ctx.fill()
    else:
        sm = F["smile"]
        ctx.move_to(mx - HR * 0.2, my - sm * HR * 0.03)
        ctx.curve_to(mx - HR * 0.07, my + sm * HR * 0.16, mx + HR * 0.07, my + sm * HR * 0.16, mx + HR * 0.2, my - sm * HR * 0.03)
        ctx.set_source_rgb(*INK); ctx.set_line_width(lw * 0.85); ctx.set_line_cap(cairo.LINE_CAP_ROUND); ctx.stroke()
    # chapeaux
    if L.hat:
        hcol = L.hat_col
        cut = 0.32 if L.hat == "beanie" else 0.42
        ctx.save()
        ctx.arc(x, y, HR * 1.06, 0, 2 * PI); ctx.clip()
        ctx.rectangle(x - HR * 1.2, y - HR * 1.3, HR * 2.4, HR * (1.3 - cut))
        ctx.set_source_rgb(*hcol); ctx.fill()
        if L.hat == "beanie":
            ctx.rectangle(x - HR * 1.2, y - HR * (cut + 0.22), HR * 2.4, HR * 0.22)
            ctx.set_source_rgb(*[min(1, c * 1.5 + 0.03) for c in hcol]); ctx.fill()
            ctx.set_source_rgba(0, 0, 0, 0.45); ctx.set_line_width(max(1, HR * 0.03))
            for k in range(-9, 10):
                xx = x + k * HR * 0.11
                ctx.move_to(xx, y - HR * (cut + 0.21)); ctx.line_to(xx, y - HR * (cut + 0.01)); ctx.stroke()
            ctx.set_source_rgba(1, 1, 1, 0.10); ctx.set_line_width(max(1, HR * 0.025))
            for k in range(-6, 7):
                xx = x + k * HR * 0.16
                ctx.move_to(xx, y - HR * 1.1); ctx.line_to(xx + HR * 0.05, y - HR * (cut + 0.26)); ctx.stroke()
        ctx.restore()
        # contour du bonnet
        ctx.save()
        ctx.arc(x, y, HR * 1.06, 0, 2 * PI); ctx.clip()
        ctx.move_to(x - HR * 1.2, y - HR * cut); ctx.line_to(x + HR * 1.2, y - HR * cut)
        ctx.set_source_rgb(*INK); ctx.set_line_width(max(2, HR * 0.07)); ctx.stroke()
        ctx.restore()
        ctx.arc(x, y, HR * 1.06, PI + math.asin(min(1, cut / 1.06)) * 0 + 0.02 * 0, 2 * PI)
        ctx.new_path()
        a0 = PI + math.asin(cut / 1.06); a1 = 2 * PI - math.asin(cut / 1.06)
        ctx.arc(x, y, HR * 1.06, a0, a1)
        ctx.set_source_rgb(*INK); ctx.set_line_width(max(2.5, 5.5 * s ** 0.8)); ctx.stroke()
        if L.hat == "cap":
            ctx.move_to(x + f * HR * 0.35, y - HR * 0.42)
            ctx.curve_to(x + f * HR * 0.9, y - HR * 0.48, x + f * HR * 1.25, y - HR * 0.40, x + f * HR * 1.32, y - HR * 0.34)
            ctx.line_to(x + f * HR * 0.35, y - HR * 0.30); ctx.close_path()
            fill_ink(ctx, darken(hcol, 0.8), max(2, HR * 0.06))


# ------------------------------------------------------------ objets
def bills(ctx, x, y, s, ang=0.0):
    ctx.save(); ctx.translate(x, y); ctx.rotate(ang)
    for k in range(3):
        ctx.save(); ctx.rotate(-0.12 + k * 0.12)
        rrect(ctx, -26 * s, -12 * s, 52 * s, 24 * s, 3 * s)
        fill_ink(ctx, (0.45, 0.66, 0.42), 2.5 * s)
        ctx.restore()
    ctx.arc(0, 0, 6 * s, 0, 2 * PI); ctx.set_source_rgba(0.2, 0.35, 0.2, 0.8); ctx.fill()
    ctx.restore()


def keys(ctx, x, y, s, ang=0.0, glow_a=0.6):
    ctx.save(); ctx.translate(x, y); ctx.rotate(ang)
    ctx.arc(0, 0, 9 * s, 0, 2 * PI); ctx.set_source_rgb(0.7, 0.7, 0.72); ctx.set_line_width(3 * s); ctx.stroke()
    ctx.move_to(-3 * s, 8 * s); ctx.line_to(-6 * s, 48 * s)
    stroke_ink(ctx, (0.80, 0.72, 0.45), 6 * s, 10 * s)
    rrect(ctx, 2 * s, 12 * s, 16 * s, 26 * s, 5 * s)
    fill_ink(ctx, (0.85, 0.15, 0.12), 2.5 * s)
    glow(ctx, 10 * s, 25 * s, 45 * s, (1, 0.2, 0.15), glow_a)
    ctx.restore()


def car(ctx, x, gy, s, f=1, col=CAR, wheel=0.0, lights=0.0, hood=0.0, tail=0.0, dirt=True):
    ctx.save(); ctx.translate(x, gy); ctx.scale(f * s, s)
    lw = 6 / s ** 0.5
    if lights > 0:
        g = cairo.LinearGradient(250, 0, 900, 0)
        g.add_color_stop_rgba(0, 1, 0.95, 0.75, 0.42 * lights)
        g.add_color_stop_rgba(1, 1, 0.95, 0.75, 0)
        ctx.move_to(250, -98); ctx.line_to(950, -190); ctx.line_to(950, 30); ctx.line_to(250, -80)
        ctx.set_source(g); ctx.fill()
    # ombre
    ctx.save(); ctx.translate(0, 2); ctx.scale(1, 0.08); ctx.arc(0, 0, 300, 0, 2 * PI); ctx.restore()
    ctx.set_source_rgba(0, 0, 0, 0.45); ctx.fill()
    body = [(-262, -42), (-264, -96), (-238, -114), (-150, -120), (-98, -186), (72, -186), (138, -122),
            (238, -112), (262, -92), (262, -42)]
    if hood > 0:
        body = body[:6] + [(138, -122), (140, -112), (238, -108), (262, -92), (262, -42)]
    ctx.move_to(*body[0])
    for p in body[1:]:
        ctx.line_to(*p)
    ctx.close_path()
    g = vgrad(ctx, 0, -186, 0, -40, [(0, *[min(1, c * 1.35) for c in col]), (0.55, *col), (1, *darken(col, 0.7))])
    fill_ink(ctx, g, lw)
    # vitres
    for poly in ([(-142, -124), (-93, -178), (-10, -178), (-10, -124)], [(4, -124), (4, -178), (66, -178), (122, -124)]):
        ctx.move_to(*poly[0])
        for p in poly[1:]:
            ctx.line_to(*p)
        ctx.close_path()
        fill_ink(ctx, vgrad(ctx, 0, -178, 0, -124, [(0, 0.55, 0.62, 0.70), (1, 0.22, 0.27, 0.33)]), lw * 0.8)
    ctx.set_source_rgba(1, 1, 1, 0.18); ctx.set_line_width(5)
    ctx.move_to(-70, -170); ctx.line_to(-95, -132); ctx.stroke()
    # portières, poignée, bas de caisse
    ctx.set_source_rgba(0, 0, 0, 0.55); ctx.set_line_width(3)
    for xx in (-148, -2, 128):
        ctx.move_to(xx, -120); ctx.line_to(xx, -50); ctx.stroke()
    ctx.set_source_rgba(0.85, 0.85, 0.85, 0.7); rrect(ctx, 20, -108, 22, 6, 3); ctx.fill()
    rrect(ctx, -105, -108, 22, 6, 3); ctx.fill()
    ctx.set_source_rgba(1, 1, 1, 0.12); ctx.set_line_width(4)
    ctx.move_to(-255, -88); ctx.line_to(255, -86); ctx.stroke()
    if dirt:
        rng = np.random.default_rng(4)
        ctx.set_source_rgba(0.15, 0.08, 0.05, 0.35)
        for _ in range(25):
            ctx.arc(rng.uniform(-240, 240), rng.uniform(-75, -45), rng.uniform(2, 6), 0, 2 * PI); ctx.fill()
    # pare-chocs
    for bx in (-268, 236):
        rrect(ctx, bx, -60, 32, 16, 5); fill_ink(ctx, (0.25, 0.25, 0.27), 3)
    # phares
    rrect(ctx, 240, -104, 22, 14, 4)
    fill_ink(ctx, lerp((0.55, 0.55, 0.5), (1, 0.97, 0.8), lights), 3)
    if lights > 0:
        glow(ctx, 252, -97, 70, (1, 0.95, 0.75), 0.8 * lights)
    rrect(ctx, -266, -104, 12, 20, 3)
    fill_ink(ctx, lerp((0.45, 0.08, 0.08), (1, 0.15, 0.1), tail), 3)
    if tail > 0:
        glow(ctx, -262, -94, 60, (1, 0.1, 0.05), 0.6 * tail)
    # capot ouvert
    if hood > 0:
        ctx.rectangle(140, -112, 110, 16); ctx.set_source_rgb(0.12, 0.12, 0.13); ctx.fill()
        ctx.set_source_rgb(0.35, 0.35, 0.37)
        for ex in (165, 200, 228):
            ctx.arc(ex, -110, 9, 0, 2 * PI); ctx.fill()
        ctx.save(); ctx.translate(138, -122); ctx.rotate(-hood)
        rrect(ctx, 0, -8, 125, 12, 5); fill_ink(ctx, darken(col, 1.1), lw); ctx.restore()
    # roues
    for wx in (-168, 168):
        ctx.arc(wx, -46, 56, PI, 2 * PI); ctx.set_source_rgb(0.05, 0.04, 0.04); ctx.fill()
        ctx.arc(wx, -46, 46, 0, 2 * PI); fill_ink(ctx, (0.10, 0.10, 0.11), lw)
        ctx.arc(wx, -46, 26, 0, 2 * PI); fill_ink(ctx, (0.58, 0.58, 0.60), 3)
        ctx.set_source_rgb(0.25, 0.25, 0.27); ctx.set_line_width(4)
        for k in range(5):
            a = wheel + k * 2 * PI / 5
            ctx.move_to(wx, -46); ctx.line_to(wx + math.cos(a) * 24, -46 + math.sin(a) * 24); ctx.stroke()
        ctx.arc(wx, -46, 6, 0, 2 * PI); ctx.set_source_rgb(0.2, 0.2, 0.2); ctx.fill()
    ctx.restore()


def pod(ctx, x, y, s, col, gcol, f=1, t=0.0):
    """Voiture volante."""
    ctx.save(); ctx.translate(x, y); ctx.scale(f * s, s)
    glow(ctx, 0, 34, 150, gcol, 0.55 + 0.2 * math.sin(t * 6))
    ctx.save(); ctx.scale(1, 0.32); ctx.arc(0, 0, 150, 0, 2 * PI); ctx.restore()
    fill_ink(ctx, vgrad(ctx, 0, -48, 0, 48, [(0, *[min(1, c * 1.4) for c in col]), (1, *darken(col, 0.6))]), 5)
    ctx.save(); ctx.translate(25, -22); ctx.scale(1, 0.55); ctx.arc(0, 0, 70, PI, 2 * PI); ctx.restore()
    ctx.close_path()
    fill_ink(ctx, (0.55, 0.85, 0.95), 4, 0.85)
    ctx.set_source_rgb(*gcol)
    rrect(ctx, -110, 20, 220, 9, 4); ctx.fill()
    glow(ctx, -148, -2, 30, (1, 0.2, 0.3), 0.8)
    ctx.restore()


def bolt_pts(rng, x, y, ang, length, out, depth=0):
    pts = [(x, y)]
    for _ in range(max(3, int(length / 14))):
        ang += rng.normal(0, 0.55)
        st = rng.uniform(9, 19)
        x += math.cos(ang) * st; y += math.sin(ang) * st
        pts.append((x, y))
        if depth < 2 and rng.random() < 0.12:
            bolt_pts(rng, x, y, ang + rng.choice([-1, 1]) * rng.uniform(0.4, 1.1), length * rng.uniform(0.25, 0.5),
                     out, depth + 1)
    out.append((pts, depth))


def lightning(ctx, rng, sources, n, center):
    bolts = []
    for _ in range(n):
        x, y = sources[rng.integers(len(sources))]
        ang = math.atan2(y - center[1], x - center[0]) + rng.normal(0, 0.9)
        bolt_pts(rng, x, y, ang, rng.uniform(80, 280), bolts)
    ctx.set_operator(cairo.OPERATOR_ADD)
    ctx.set_line_cap(cairo.LINE_CAP_ROUND); ctx.set_line_join(cairo.LINE_JOIN_ROUND)
    for w, a, c in ((26, 0.10, (0.35, 0.55, 1)), (11, 0.30, (0.5, 0.7, 1)), (3.5, 1.0, (0.92, 0.96, 1))):
        for pts, d in bolts:
            ctx.move_to(*pts[0])
            for p in pts[1:]:
                ctx.line_to(*p)
            ctx.set_source_rgba(*c, a)
            ctx.set_line_width(max(1, w - d * w * 0.3))
            ctx.stroke()
    ctx.set_operator(cairo.OPERATOR_OVER)


def rain(ctx, t, x0, y0, w, h, n, seed, speed=1500, slant=0.12, alpha=0.3, length=(35, 80), lw=2.0):
    rng = np.random.default_rng(seed)
    ctx.set_line_width(lw); ctx.set_line_cap(cairo.LINE_CAP_ROUND)
    for _ in range(n):
        px, py, v, L, b = rng.uniform(0, w), rng.uniform(0, h), rng.uniform(0.7, 1.2) * speed, rng.uniform(*length), rng.uniform(0.4, 1)
        yy = (py + v * t) % (h + L) - L
        xx = (px + v * t * slant) % w
        ctx.move_to(x0 + xx, y0 + yy); ctx.line_to(x0 + xx + L * slant, y0 + yy + L)
        ctx.set_source_rgba(0.80, 0.85, 0.95, alpha * b); ctx.stroke()
