"""Procedural stick-figure duel, 10 s @ 30 fps, rendered with PIL + numpy."""
import math, random, sys, os, wave
import numpy as np
from PIL import Image, ImageDraw, ImageFilter

W, H, SS, FPS, NFR = 1280, 720, 2, 30, 300
GROUND = 560
OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "frames")  # mkdir frames/ before running
rng = random.Random(7)

# ---------------------------------------------------------------- easing
def ease(kind, u):
    u = max(0.0, min(1.0, u))
    if kind == "lin": return u
    if kind == "in": return u * u * u
    if kind == "out": return 1 - (1 - u) ** 3
    if kind == "snap": return 1 - (1 - u) ** 5
    return u * u * (3 - 2 * u)  # io

STEP = ("f", "bs")
BASE = dict(x=0, air=0, rot=0, torso=8, uaf=30, laf=110, uab=-15, lab=15,
            ulf=22, llf=0, ulb=-22, llb=-6, w=160, f=1, bs=1)

def track(keys):
    """keys: list of (t, overrides, ease). Each key inherits the previous one."""
    out, cur = [], dict(BASE)
    for t, ov, e in keys:
        cur = dict(cur); cur.update(ov)
        out.append((t, cur, e))
    return out

def sample(trk, t):
    if t <= trk[0][0]: return dict(trk[0][1])
    for i in range(len(trk) - 1):
        t0, a, _ = trk[i]; t1, b, e = trk[i + 1]
        if t0 <= t < t1:
            u = ease(e, (t - t0) / (t1 - t0))
            return {k: (a[k] if k in STEP else a[k] + (b[k] - a[k]) * u) for k in a}
    return dict(trk[-1][1])

# ---------------------------------------------------------------- choreography
IDLE_R = dict(torso=8, uaf=30, laf=120, uab=-15, lab=10, ulf=22, llf=0, ulb=-22, llb=-6, w=165, air=0, rot=0)
RUN_A = dict(torso=45, uaf=-60, laf=-80, uab=-70, lab=-40, ulf=70, llf=10, ulb=-50, llb=-100, w=-100)
RUN_B = dict(torso=45, uaf=-55, laf=-75, uab=-60, lab=-30, ulf=-40, llf=-95, ulb=65, llb=5, w=-95)

R = track([
    (0.00, dict(RUN_A, x=-220), "lin"),
    (0.14, dict(RUN_B, x=-60), "lin"),
    (0.28, dict(RUN_A, x=110), "lin"),
    (0.42, dict(RUN_B, x=280), "lin"),
    (0.58, dict(torso=40, uaf=-50, laf=-40, uab=-80, lab=-60, ulf=75, llf=20, ulb=-60, llb=-100, w=-60, x=450, bs=1), "lin"),
    (0.66, dict(x=500, w=-70), "out"),
    (0.84, dict(torso=-8, uaf=150, laf=172, uab=-40, lab=-10, ulf=50, llf=5, ulb=-40, llb=-20, w=205, x=565), "snap"),
    (1.35, dict(IDLE_R, x=560, w=150), "io"),
    (1.80, dict(torso=15, uaf=120, laf=150, uab=140, lab=100, w=95, ulf=35, llf=-5, ulb=-35, llb=-15), "io"),  # guard up
    (2.22, dict(torso=5, uaf=150, laf=170, uab=150, lab=120, w=95, ulf=45, llf=-10, ulb=-40, llb=-25, x=575), "io"),
    (2.60, dict(torso=-15, x=410, uaf=40, laf=110, w=150, ulf=50, llf=10, ulb=-45, llb=-30), "out"),
    (3.00, dict(IDLE_R, x=420, torso=20), "io"),
    # dash + slow-motion forward flip slash
    (3.12, dict(RUN_A, x=520), "in"),
    (3.20, dict(torso=30, uaf=90, laf=95, uab=-60, lab=-20, ulf=90, llf=-40, ulb=40, llb=-60, w=90, air=50, x=610, rot=0, bs=-1), "lin"),
    (3.55, dict(x=780, rot=360, air=40), "lin"),
    (3.72, dict(torso=35, uaf=95, laf=110, uab=-70, lab=-60, ulf=75, llf=15, ulb=-60, llb=-100, w=-110, air=0, x=840, rot=360), "out"),
    (4.40, dict(x=845), "io"),
    # turn, jump, final chop
    (4.45, dict(f=-1, torso=20, uaf=30, laf=100, w=150, ulf=40, llf=0, ulb=-30, llb=-20), "io"),
    (4.75, dict(torso=40, ulf=85, llf=-10, ulb=-40, llb=-120, uaf=-30, laf=0, w=-150), "io"),
    (5.10, dict(torso=-10, ulf=100, llf=-20, ulb=50, llb=-60, uaf=175, laf=190, uab=160, lab=170, w=210, air=190, x=690, bs=-1), "out"),
    (5.32, dict(torso=55, uaf=70, laf=55, uab=60, lab=40, w=35, air=0, x=610, ulf=80, llf=15, ulb=-60, llb=-100), "in"),
    (6.10, dict(), "io"),
    (6.70, dict(IDLE_R, x=612, torso=4, uaf=25, laf=160, uab=-10, lab=5, w=178), "io"),
    (7.00, dict(torso=12, uaf=-20, laf=10, w=-120, bs=1), "io"),
    (7.16, dict(torso=18, uaf=75, laf=70, w=70), "snap"),
    (7.60, dict(torso=6, uaf=35, laf=150, uab=-12, lab=8, w=-145), "io"),
    (9.90, dict(), "io"),
])
for _, p, _ in R: pass
R[0][1]["f"] = 1

IDLE_G = dict(torso=6, uaf=50, laf=110, uab=25, lab=70, ulf=22, llf=0, ulb=-24, llb=-8, w=125, air=0, rot=0, f=-1)
G = track([
    (0.00, dict(IDLE_G, x=725), "io"),
    (0.50, dict(uaf=70, laf=150, w=165, torso=-5), "io"),
    (0.74, dict(), "io"),
    (0.95, dict(x=870, torso=-45, uaf=-35, laf=-70, uab=125, lab=165, w=-120, ulf=45, llf=15, ulb=-10, llb=25, air=12), "snap"),
    (1.25, dict(x=905, torso=-10, uaf=30, laf=70, uab=20, lab=60, w=90, ulf=20, llf=0, ulb=-25, llb=-10, air=0), "io"),
    (1.60, dict(x=895, torso=38, ulf=85, llf=-10, ulb=-40, llb=-125, uaf=-40, laf=-15, uab=-60, lab=-30, w=-160), "io"),
    (1.92, dict(x=770, torso=15, ulf=105, llf=-20, ulb=70, llb=-70, uaf=170, laf=185, uab=165, lab=185, w=205, air=170), "out"),
    (2.22, dict(x=680, torso=45, uaf=95, laf=80, uab=80, lab=70, w=95, air=25, ulf=60, llf=-20, ulb=-20, llb=-60), "in"),
    (2.60, dict(x=880, torso=-10, air=0, uaf=50, laf=100, w=130, ulf=40, llf=5, ulb=-40, llb=-20), "out"),
    (3.00, dict(IDLE_G, x=880, torso=15), "io"),
    (3.15, dict(RUN_A, x=800, w=-120), "in"),
    (3.30, dict(RUN_B, x=700, uaf=80, laf=95, w=90), "lin"),
    (3.55, dict(torso=30, uaf=110, laf=100, w=100, ulf=70, llf=10, ulb=-55, llb=-90, x=560), "out"),
    (4.10, dict(x=550), "io"),
    (4.45, dict(torso=35, uaf=10, laf=0, uab=5, lab=0, w=0, ulf=0, llf=-90, ulb=0, llb=-90), "in"),  # to knees
    (5.32, dict(), "io"),
    (5.75, dict(torso=0, uaf=150, laf=170, uab=-150, lab=-170, w=200, ulf=10, llf=15, ulb=-5, llb=5, rot=-90, air=-80, x=540), "in"),
    (9.90, dict(), "io"),
])

CAM = [  # t, cx, cy, zoom
    (0.0, 560, 390, 1.00), (0.60, 620, 400, 1.12), (0.80, 660, 405, 1.22), (1.30, 690, 385, 1.0),
    (1.90, 720, 330, 0.92), (2.22, 640, 385, 1.22), (2.80, 650, 380, 0.95),
    (3.30, 690, 410, 1.38), (3.60, 700, 400, 1.15), (4.20, 700, 385, 1.0), (5.15, 660, 300, 0.88),
    (5.32, 590, 420, 1.30), (6.40, 585, 425, 1.12), (9.90, 590, 440, 1.32)]

def cam_at(t):
    if t <= CAM[0][0]: return CAM[0][1:]
    for (t0, *a), (t1, *b) in zip(CAM, CAM[1:]):
        if t0 <= t < t1:
            u = ease("io", (t - t0) / (t1 - t0))
            return tuple(x + (y - x) * u for x, y in zip(a, b))
    return CAM[-1][1:]

SLOWMO = [(3.22, 3.52, 0.22)]
FREEZES = [(0.765, 5, "hit"), (2.22, 9, "impact"), (3.38, 3, "hit"), (5.32, 16, "final")]
# story-time events: (t, kind, args)
EVENTS = [
    (0.0, "sfx", "whoosh_long"), (0.66, "sfx", "whoosh"),
    (0.765, "blood", dict(who="G", ang=-35, spread=40, n=70, spd=900)), (0.765, "sfx", "hit"), (0.765, "shake", 18),
    (1.62, "sfx", "whoosh"), (2.05, "sfx", "whoosh"),
    (2.22, "sparks", dict(n=60)), (2.22, "sfx", "clash"), (2.22, "shake", 30),
    (3.12, "sfx", "whoosh_long"), (3.25, "sfx", "whoosh"),
    (3.38, "blood", dict(who="G", ang=-70, spread=70, n=110, spd=1000)), (3.38, "sfx", "hit"), (3.38, "shake", 14),
    (4.45, "sfx", "thud"), (4.90, "sfx", "whoosh_long"),
    (5.32, "blood", dict(who="G", ang=-80, spread=110, n=200, spd=1300)), (5.32, "sfx", "boom"), (5.32, "shake", 40),
    (5.75, "sfx", "thud"), (7.05, "sfx", "whoosh"),
    (7.12, "blood", dict(who="Rtip", ang=20, spread=30, n=25, spd=700)),
]

# ---------------------------------------------------------------- frame timeline
def build_timeline():
    frames, st = [], 0.0
    fr = sorted(FREEZES)
    while len(frames) < NFR:
        sp = 1.0
        for a, b, s in SLOWMO:
            if a <= st < b: sp = s
        nxt = st + sp / FPS
        if fr and fr[0][0] <= nxt:
            t, n, kind = fr.pop(0)
            for k in range(n):
                frames.append((t, (kind, k, n)))
            st = t
            continue
        st = nxt
        frames.append((st, None))
    return frames[:NFR]

# ---------------------------------------------------------------- skeleton
L_T, L_UA, L_LA, L_UL, L_LL, HR = 68, 38, 36, 46, 46, 17

def v(a, f):
    r = math.radians(a); return (math.sin(r) * f, math.cos(r))

def add(p, d, s=1.0): return (p[0] + d[0] * s, p[1] + d[1] * s)

def skel(p, kind):
    f = 1 if p["f"] > 0 else -1
    ca = lambda a: math.cos(math.radians(a))
    legh = max(L_UL * ca(p["ulf"]) + L_LL * ca(p["llf"]), L_UL * ca(p["ulb"]) + L_LL * ca(p["llb"]),
               L_UL * ca(p["ulf"]), L_UL * ca(p["ulb"]))
    hip = (p["x"], GROUND - legh - p["air"])
    tr = math.radians(p["torso"])
    td = (math.sin(tr) * f, -math.cos(tr))
    neck = add(hip, td, L_T); head = add(hip, td, L_T + HR + 3)
    pts = dict(hip=hip, neck=neck, head=head)
    for side in "fb":
        pts["e" + side] = add(neck, v(p["ua" + side], f), L_UA)
        pts["h" + side] = add(pts["e" + side], v(p["la" + side], f), L_LA)
        pts["k" + side] = add(hip, v(p["ul" + side], f), L_UL)
        pts["ft" + side] = add(pts["k" + side], v(p["ll" + side], f), L_LL)
    hand = pts["hf"]; wd = v(p["w"], f)
    if kind == "scythe":
        top = add(hand, wd, 112); pts["tail"] = add(hand, wd, -55); pts["top"] = top
        bd = v(p["w"] + 90 * (1 if p["bs"] > 0 else -1), f)
        spine, edge = [], []
        for i in range(13):
            s = i / 12
            sp_ = add(add(top, bd, 86 * s), wd, -34 * s * s)
            spine.append(sp_)
            edge.append(add(sp_, wd, -15 * (1 - s) ** 0.8 - 1.5))
        pts["blade"] = spine + edge[::-1]
        pts["trail_a"], pts["trail_b"] = add(top, bd, 20), spine[-1]
    else:
        pts["tail"] = add(hand, wd, -16); pts["guard"] = add(hand, wd, 9)
        pts["top"] = add(hand, wd, 112)
        n = (-wd[1], wd[0])
        g = pts["guard"]; t_ = pts["top"]
        pts["blade"] = [add(g, n, 4), add(add(t_, wd, -14), n, 4), t_, add(add(t_, wd, -14), n, -4), add(g, n, -4)]
        pts["trail_a"], pts["trail_b"] = add(hand, wd, 40), t_
    # whole-body rotation around hip
    th = math.radians(p["rot"]) * f
    c, s_ = math.cos(th), math.sin(th)
    def R_(q):
        dx, dy = q[0] - hip[0], q[1] - hip[1]
        return (hip[0] + dx * c - dy * s_, hip[1] + dx * s_ + dy * c)
    out = {}
    for k, q in pts.items():
        out[k] = [R_(x) for x in q] if k == "blade" else R_(q)
    out["f"] = f
    return out

# ---------------------------------------------------------------- drawing
class Cam:
    def __init__(self, cx, cy, z, shx=0, shy=0):
        self.cx, self.cy, self.z, self.shx, self.shy = cx, cy, z, shx, shy
    def __call__(self, q):
        return (((q[0] - self.cx) * self.z + W / 2 + self.shx) * SS, ((q[1] - self.cy) * self.z + H / 2 + self.shy) * SS)
    def s(self, d): return d * self.z * SS

def seg(d, cam, a, b, wd, col):
    A, B = cam(a), cam(b); r = cam.s(wd) / 2
    d.line([A, B], fill=col, width=int(round(r * 2)))
    for P in (A, B): d.ellipse([P[0] - r, P[1] - r, P[0] + r, P[1] + r], fill=col)

def draw_fig(d, cam, sk, body, wcol, kind, cape=None, hood=False, sil=None):
    if sil: body = wcol = sil
    lw = 10
    # back limbs slightly darker
    back = tuple(int(c * 0.72) for c in body) if not sil else body
    if cape and not sil:
        d.polygon([cam(q) for q in cape], fill=tuple(int(c * 0.55) for c in body))
    seg(d, cam, sk["hip"], sk["kb"], lw, back); seg(d, cam, sk["kb"], sk["ftb"], lw, back)
    seg(d, cam, sk["neck"], sk["eb"], lw - 1, back); seg(d, cam, sk["eb"], sk["hb"], lw - 1, back)
    # weapon
    seg(d, cam, sk["tail"], sk["top"], 6 if kind == "scythe" else 7, wcol)
    d.polygon([cam(q) for q in sk["blade"]], fill=wcol)
    if kind == "sword":
        n_ = cam(sk["guard"]); r = cam.s(9)
        d.ellipse([n_[0] - r, n_[1] - r, n_[0] + r, n_[1] + r], fill=wcol)
    seg(d, cam, sk["hip"], sk["neck"], lw + 1, body)
    seg(d, cam, sk["hip"], sk["kf"], lw, body); seg(d, cam, sk["kf"], sk["ftf"], lw, body)
    seg(d, cam, sk["neck"], sk["ef"], lw - 1, body); seg(d, cam, sk["ef"], sk["hf"], lw - 1, body)
    hc = cam(sk["head"]); r = cam.s(HR)
    if hood:
        f = sk["f"]; hx, hy = sk["head"]
        tip = (hx - f * 26, hy - 4)
        d.polygon([cam((hx - f * 4, hy - HR)), cam(tip), cam((hx - f * 8, hy + HR * 0.9))], fill=body)
    d.ellipse([hc[0] - r, hc[1] - r, hc[0] + r, hc[1] + r], fill=body)

def cape_pts(sk, vel):
    f = sk["f"]; n = sk["neck"]; hip = sk["hip"]
    sway = max(-1.0, min(1.0, -vel / 900.0))
    down = (hip[0] - n[0], hip[1] - n[1])
    tail = (hip[0] - f * 18 + sway * 55, hip[1] + 25 - abs(sway) * 20)
    mid = (n[0] + down[0] * 0.5 - f * 22 + sway * 30, n[1] + down[1] * 0.5)
    return [(n[0] + f * 4, n[1] - 4), (n[0] - f * 12, n[1]), mid, tail, (hip[0] - f * 2, hip[1] + 6), (hip[0] + f * 6, hip[1])]

def starburst(d, c, rmin, rmax, n, col, seed):
    rr = random.Random(seed); pts = []
    for i in range(n * 2):
        a = (i + rr.random() * 0.6) / (n * 2) * 2 * math.pi
        rad = rr.uniform(*rmax) if i % 2 == 0 else rr.uniform(*rmin)
        pts.append((c[0] + math.cos(a) * rad * SS, c[1] + math.sin(a) * rad * SS))
    d.polygon(pts, fill=col)

# ---------------------------------------------------------------- particles
class Part:
    __slots__ = ("x", "y", "vx", "vy", "r", "col", "g", "life", "kind")

def spawn_blood(parts, origin, ang, spread, n, spd):
    for _ in range(n):
        a = math.radians(ang + rng.uniform(-spread, spread) / 2)
        s = spd * rng.uniform(0.25, 1.0)
        p = Part(); p.kind = "blood"
        p.vx, p.vy = math.cos(a) * s, math.sin(a) * s
        pre = rng.uniform(0.0, 0.09)
        p.x, p.y = origin[0] + p.vx * pre, origin[1] + p.vy * pre
        p.r = rng.uniform(1.8, 5.5); p.col = rng.choice([(170, 0, 12), (140, 0, 8), (200, 10, 20)])
        p.g = 1900; p.life = 9
        parts.append(p)

def spawn_sparks(parts, origin, n):
    for _ in range(n):
        a = rng.uniform(0, 2 * math.pi); s = rng.uniform(300, 1400)
        p = Part(); p.kind = "spark"
        p.vx, p.vy = math.cos(a) * s, math.sin(a) * s
        p.x, p.y = origin; p.r = rng.uniform(1.5, 3); p.col = (255, 250, 220); p.g = 600
        p.life = rng.uniform(0.15, 0.4); parts.append(p)

# ---------------------------------------------------------------- audio
SR = 44100
def synth(sfx_list, total):
    out = np.zeros(int(SR * total) + SR)
    nr = np.random.default_rng(3)
    def place(sig, t):
        i = int(t * SR); out[i:i + len(sig)] += sig[: len(out) - i]
    def env(n, a, d):
        e = np.ones(n); na = int(a * SR); e[:na] = np.linspace(0, 1, na); e[na:] *= np.exp(-np.linspace(0, d, n - na)); return e
    def bp(x, lo, hi):
        X = np.fft.rfft(x); fr = np.fft.rfftfreq(len(x), 1 / SR); X[(fr < lo) | (fr > hi)] = 0; return np.fft.irfft(X, len(x))
    for t, kind in sfx_list:
        if kind in ("whoosh", "whoosh_long"):
            dur = 0.35 if kind == "whoosh" else 0.6; n = int(dur * SR)
            x = bp(nr.standard_normal(n), 400, 5000)
            e = np.sin(np.linspace(0, np.pi, n)) ** 2
            place(x * e * 0.25, t)
        elif kind == "hit":
            n = int(0.5 * SR); tt = np.arange(n) / SR
            thump = np.sin(2 * np.pi * (90 * tt - 60 * tt ** 2)) * np.exp(-tt * 9)
            slash = bp(nr.standard_normal(n), 1500, 9000) * np.exp(-tt * 18)
            wet = bp(nr.standard_normal(n), 200, 1200) * np.exp(-tt * 7) * 0.5
            place(thump * 0.9 + slash * 0.5 + wet * 0.4, t)
        elif kind == "clash":
            n = int(1.4 * SR); tt = np.arange(n) / SR
            ring = sum(np.sin(2 * np.pi * f_ * tt) * a for f_, a in [(1320, .3), (2210, .25), (3170, .2), (4630, .12), (887, .2)])
            ring *= np.exp(-tt * 3.5)
            crack = bp(nr.standard_normal(n), 2000, 12000) * np.exp(-tt * 25)
            boom = np.sin(2 * np.pi * 60 * tt) * np.exp(-tt * 6)
            place(ring * 0.5 + crack * 0.7 + boom * 0.8, t)
        elif kind == "thud":
            n = int(0.4 * SR); tt = np.arange(n) / SR
            place(np.sin(2 * np.pi * (70 * tt - 30 * tt ** 2)) * np.exp(-tt * 12) * 0.7
                  + bp(nr.standard_normal(n), 80, 600) * np.exp(-tt * 20) * 0.4, t)
        elif kind == "boom":
            n = int(2.8 * SR); tt = np.arange(n) / SR
            sub = np.sin(2 * np.pi * (75 * tt - 12 * tt ** 2)) * np.exp(-tt * 1.6)
            crack = bp(nr.standard_normal(n), 1000, 14000) * np.exp(-tt * 10)
            rumble = bp(nr.standard_normal(n), 30, 300) * np.exp(-tt * 1.8)
            place(sub * 1.0 + crack * 0.9 + rumble * 0.9, t)
    # low tension drone + pulse
    tt = np.arange(len(out)) / SR
    drone = (np.sin(2 * np.pi * 55 * tt) * 0.12 + np.sin(2 * np.pi * 82.4 * tt) * 0.06) * (0.6 + 0.4 * np.sin(2 * np.pi * 0.5 * tt))
    out += drone * np.clip(1 - np.maximum(tt - 9.0, 0), 0, 1)
    for k in np.arange(0, 5.2, 0.5):
        n = int(0.25 * SR); t2 = np.arange(n) / SR
        place(np.sin(2 * np.pi * (60 * t2 - 40 * t2 ** 2)) * np.exp(-t2 * 14) * 0.35, k)
    out = out[: int(SR * total)]
    out = np.tanh(out * 1.2) * 0.85
    return (out * 32767).astype(np.int16)

# ---------------------------------------------------------------- main loop
def main(only=None):
    tl = build_timeline()
    bg = Image.new("RGB", (W * SS, H * SS))
    g = np.linspace(0, 1, H * SS)[:, None]
    arr = np.zeros((H * SS, W * SS, 3), np.float32)
    for i, (a, b) in enumerate(zip((226, 226, 228), (196, 196, 199))):
        arr[..., i] = a + (b - a) * g
    yy, xx = np.mgrid[0:H * SS, 0:W * SS]
    vig = 1 - 0.25 * (((xx / (W * SS) - 0.5) ** 2 + (yy / (H * SS) - 0.5) ** 2) * 2.2)
    bg_arr = (arr * vig[..., None]).clip(0, 255).astype(np.uint8)

    parts, splats, sfx = [], [], []
    shake, chroma, prev_st, flash = 0.0, 0.0, -1e-6, 0.0
    fired = set()
    for fi, (st, fz) in enumerate(tl):
        dt = max(0.0, st - prev_st)
        pr, pg = sample(R, st), sample(G, st)
        sr_, sg_ = skel(pr, "scythe"), skel(pg, "sword")
        # events
        for ei, (et, kind, arg) in enumerate(EVENTS):
            if ei in fired or not (prev_st < et <= st or (et == 0 and fi == 0)): continue
            fired.add(ei)
            if kind == "sfx": sfx.append((fi / FPS, arg))
            elif kind == "shake": shake = max(shake, arg)
            elif kind == "blood":
                if arg["who"] == "Rtip":
                    o = sr_["trail_b"]; ang = 180 - arg["ang"] if sr_["f"] < 0 else arg["ang"]
                    spawn_blood(parts, o, ang, arg["spread"], arg["n"], arg["spd"])
                else:
                    o = ((sg_["neck"][0] + sg_["hip"][0]) / 2, (sg_["neck"][1] + sg_["hip"][1]) / 2)
                    ang = arg["ang"] if sg_["f"] < 0 else 180 - arg["ang"]
                    spawn_blood(parts, o, ang, arg["spread"], arg["n"], arg["spd"])
                    spawn_blood(parts, o, ang + 180 - 40, 50, arg["n"] // 5, arg["spd"] * 0.5)
            elif kind == "sparks":
                o = ((sr_["top"][0] + sg_["top"][0]) / 2, (sr_["top"][1] + sg_["top"][1]) / 2)
                spawn_sparks(parts, o, arg["n"])
        # physics
        for p in parts:
            p.vy += p.g * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.life -= dt
            if p.kind == "blood" and p.y >= GROUND - 2 + rng.uniform(-6, 10) and p.vy > 0:
                splats.append((p.x, min(p.y, GROUND + 14), p.r * rng.uniform(1.4, 3.4), p.r * rng.uniform(0.35, 0.7), p.col)); p.life = -1
        parts = [p for p in parts if p.life > 0 and p.y < GROUND + 200]

        if only is not None and fi not in only:
            prev_st = st; shake *= 0.84; continue

        cx, cy, z = cam_at(st)
        if fz is None or fz[0] != "impact":
            shake *= 0.84
        shx, shy = rng.uniform(-1, 1) * shake, rng.uniform(-1, 1) * shake
        cam = Cam(cx, cy, z, shx, shy)
        impact = fz is not None and ((fz[0] == "impact" and fz[1] >= 1) or (fz[0] == "final" and 2 <= fz[1] < 8))
        whiteflash = fz is not None and fz[0] == "final" and fz[1] < 2
        if fz and fz[0] == "final" and fz[1] == 8: chroma, flash = 14, 0.7

        if impact:
            k = fz[1]
            alt = k % 2 == 0
            red, blk = (212, 12, 22), (8, 8, 10)
            img = Image.new("RGB", (W * SS, H * SS), red if alt else blk)
            d = ImageDraw.Draw(img)
            ip = cam(((sr_["top"][0] + sg_["top"][0]) / 2, (sr_["top"][1] + sg_["top"][1]) / 2)) if fz[0] == "impact" else cam(sg_["neck"])
            starburst(d, ip, (30, 140), (500, 1300), 22, blk if alt else red, seed=k + fi)
            silc = (245, 245, 245) if alt else blk
            for sk, kind, hood in ((sg_, "sword", False), (sr_, "scythe", True)):
                draw_fig(d, cam, sk, None, None, kind, hood=hood, sil=silc)
        elif whiteflash:
            img = Image.new("RGB", (W * SS, H * SS), (255, 255, 255))
        else:
            img = Image.fromarray(bg_arr.copy())
            d = ImageDraw.Draw(img, "RGBA")
            # floor line & blood pool
            gy = cam((0, GROUND))[1]
            d.rectangle([0, gy, W * SS, H * SS], fill=(0, 0, 0, 14))
            if st > 5.5:
                grow = min(1.0, (st - 5.5) / 2.5)
                pc = cam((sg_["hip"][0] - 10, GROUND + 4)); rx, ry = cam.s(30 + 110 * grow), cam.s(5 + 9 * grow)
                d.ellipse([pc[0] - rx, pc[1] - ry, pc[0] + rx, pc[1] + ry], fill=(135, 0, 8, 255))
            for (x, y, a, b, col) in splats:
                P = cam((x, y)); ra, rb = cam.s(a), cam.s(b)
                d.ellipse([P[0] - ra, P[1] - rb, P[0] + ra, P[1] + rb], fill=col + (255,))
            # shadows
            for sk in (sr_, sg_):
                hgt = max(0, GROUND - 95 - sk["hip"][1])
                P = cam((sk["hip"][0], GROUND + 2)); rx = cam.s(46 * max(0.3, 1 - hgt / 300)); ry = cam.s(7)
                d.ellipse([P[0] - rx, P[1] - ry, P[0] + rx, P[1] + ry], fill=(0, 0, 0, 45))
            # speed lines during dashes
            if 0.0 <= st < 0.62 or 3.05 <= st < 3.6:
                lr = random.Random(fi)
                for _ in range(26):
                    y = lr.uniform(0.1, 0.9) * H * SS; x0 = lr.uniform(-0.2, 1) * W * SS; ln = lr.uniform(150, 600) * SS
                    d.line([(x0, y), (x0 + ln, y)], fill=(255, 255, 255, lr.randint(70, 160)), width=lr.randint(2, 5))
            # trails
            trail = Image.new("RGBA", img.size, (0, 0, 0, 0)); td = ImageDraw.Draw(trail)
            core = Image.new("RGBA", img.size, (0, 0, 0, 0)); cd = ImageDraw.Draw(core)
            for trk, kind, col, ca in ((R, "scythe", (230, 20, 30), 1.0), (G, "sword", (40, 40, 48), 0.35)):
                N, win = 14, 0.11
                samp = [skel(sample(trk, max(0, st - win * i / N)), kind) for i in range(N + 1)]
                for i in range(N):
                    a0, b0, a1, b1 = samp[i]["trail_a"], samp[i]["trail_b"], samp[i + 1]["trail_a"], samp[i + 1]["trail_b"]
                    mv = math.dist(b0, b1)
                    if mv < 3 or mv > 260 or samp[i]["f"] != samp[i + 1]["f"]: continue
                    al = int(255 * ca * (1 - i / N) ** 1.3)
                    td.polygon([cam(a0), cam(b0), cam(b1), cam(a1)], fill=col + (al,))
                    m0 = (a0[0] + (b0[0] - a0[0]) * .55, a0[1] + (b0[1] - a0[1]) * .55)
                    m1 = (a1[0] + (b1[0] - a1[0]) * .55, a1[1] + (b1[1] - a1[1]) * .55)
                    if kind == "scythe": cd.polygon([cam(m0), cam(b0), cam(b1), cam(m1)], fill=(255, 255, 255, int(al * 0.9)))
            glow = trail.resize((W // 4, H // 4), Image.BILINEAR).filter(ImageFilter.GaussianBlur(5)).resize(img.size, Image.BILINEAR)
            img.paste(glow, (0, 0), glow)
            img.paste(trail, (0, 0), trail)
            img.paste(core, (0, 0), core)
            d = ImageDraw.Draw(img, "RGBA")
            # characters
            vel_r = (sample(R, st)["x"] - sample(R, max(0, st - 0.05))["x"]) / 0.05 * sr_["f"]
            draw_fig(d, cam, sg_, (92, 92, 98), (22, 22, 26), "sword")
            draw_fig(d, cam, sr_, (196, 18, 28), (18, 18, 20), "scythe", cape=cape_pts(sr_, vel_r), hood=True)
            # final beam
            if 5.25 <= st and fi < NFR and st < 5.9 and not (fz and fz[0] == "final" and fz[1] < 8):
                pass
            # particles
            for p in parts:
                P = cam((p.x, p.y)); r = cam.s(p.r)
                if p.kind == "blood":
                    Q = cam((p.x - p.vx * 0.012, p.y - p.vy * 0.012))
                    d.line([P, Q], fill=p.col + (255,), width=max(1, int(r * 1.6)))
                    d.ellipse([P[0] - r, P[1] - r, P[0] + r, P[1] + r], fill=p.col + (255,))
                else:
                    Q = cam((p.x - p.vx * 0.02, p.y - p.vy * 0.02))
                    d.line([P, Q], fill=(255, 245, 200, 255), width=max(2, int(r)))
            # final slash beam across the screen
            if fz and fz[0] == "final" and fz[1] >= 8:
                k = fz[1] - 8
                c = cam(sg_["neck"]); ang = math.radians(-28)
                dx, dy = math.cos(ang) * 3000, math.sin(ang) * 3000
                beam = Image.new("RGBA", img.size, (0, 0, 0, 0)); bd = ImageDraw.Draw(beam)
                wdt = int(SS * (34 - k * 4))
                if wdt > 0:
                    bd.line([(c[0] - dx, c[1] - dy), (c[0] + dx, c[1] + dy)], fill=(255, 40, 60, 200), width=wdt * 2)
                    bd.line([(c[0] - dx, c[1] - dy), (c[0] + dx, c[1] + dy)], fill=(255, 255, 255, 255), width=wdt)
                    bg_ = beam.resize((W // 4, H // 4), Image.BILINEAR).filter(ImageFilter.GaussianBlur(6)).resize(img.size, Image.BILINEAR)
                    img.paste(bg_, (0, 0), bg_); img.paste(beam, (0, 0), beam)

        frame = np.asarray(img.resize((W, H), Image.LANCZOS)).astype(np.float32)
        if chroma > 0.5:
            s = int(chroma)
            frame[..., 0] = np.roll(frame[..., 0], s, axis=1); frame[..., 2] = np.roll(frame[..., 2], -s, axis=1)
            frame[..., 1] = np.roll(frame[..., 1], s // 3, axis=0)
        if flash > 0.01:
            frame = frame + (255 - frame) * flash
        t_real = fi / FPS
        if t_real > 9.3:
            frame *= max(0.0, 1 - (t_real - 9.3) / 0.6)
        if t_real < 0.15:
            frame *= t_real / 0.15
        Image.fromarray(frame.clip(0, 255).astype(np.uint8)).save(f"{OUT}/f_{fi:04d}.png", compress_level=1)
        chroma *= 0.78; flash *= 0.75
        prev_st = st
    if only is None:
        a = synth(sfx, NFR / FPS)
        with wave.open(os.path.join(os.path.dirname(OUT), "audio.wav"), "wb") as w:
            w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes(a.tobytes())
    print("story end", tl[-1][0], "frames", len(tl))

if __name__ == "__main__":
    only = set(int(x) for x in sys.argv[1].split(",")) if len(sys.argv) > 1 else None
    main(only)
