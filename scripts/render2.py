"""Video 2: 'Tomber dans les pommes' — Bob in an apple orchard."""
import json, math, os, subprocess, sys, random
import numpy as np
from PIL import Image, ImageDraw, ImageFont

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import render as R

HERE = os.path.dirname(os.path.abspath(__file__))
OW, OH, W, H, FPS = R.OW, R.OH, R.W, R.H, R.FPS
INK = R.INK
BOBX = 220            # Bob shifted right (feet at x=1000)
FEET = (1000, 2150)

SCENES = [
    dict(name="TOMBER DANS LES POMMES", sub="= S'ÉVANOUIR", cam=(900, 1300, 1.12),
         text="Ahoy, moussaillons ! Aujourd'hui, Capitaine Bob mène l'enquête : pourquoi on dit « tomber dans les pommes » ?"),
    dict(name="LA PÂMOISON", sub="= PISTE N°1 (DAUZAT, 1930)", cam=(720, 1150, 1.4),
         text="Première piste : la pâmoison. Au Moyen Âge, quand on s'évanouissait, on « tombait en pâmoison ». En 1930, un linguiste, Albert Dauzat, propose que les « pâmes » soient devenues des « pommes »."),
    dict(name="PROBLÈME", sub="= MOT OUBLIÉ DEPUIS LE XVe SIÈCLE", cam=(720, 1150, 1.4),
         text="Problème : ce mot n'était plus utilisé depuis le quinzième siècle. Difficile de déformer un mot que plus personne ne dit !"),
    dict(name="GEORGE SAND", sub="= « DANS LES POMMES CUITES »", cam=(720, 1150, 1.4),
         text="Deuxième piste : George Sand. En 1830, dans une lettre, la célèbre écrivaine raconte qu'elle est « un peu dans les pommes cuites ». Ça voulait dire : complètement épuisée. Toute molle… comme une compote."),
    dict(name="1889", sub="= L'EXPRESSION APPARAÎT", cam=(720, 1150, 1.4),
         text="Et l'expression « tomber dans les pommes », elle, apparaît vers 1889. Des pommes cuites à la chute dans les pommes, il n'y a qu'un pas."),
    dict(name="LE VERDICT", sub="= PISTE GEORGE SAND", cam=(720, 1150, 1.4),
         text="Alors, verdict ? Les spécialistes hésitent encore. Mais la piste George Sand tient la corde."),
    dict(name="CAPITAINE BOB", sub="= DANS LES POMMES", cam=(620, 1600, 1.15),
         text="Bon… avec toutes ces pommes, je me sens un peu… faible. Oh non… je crois que je vais… … tomber dans les pommes. Et toi, quelle expression bizarre veux-tu que Bob décortique ? Dis-le en commentaire !"),
]


def load_timeline():
    p = os.path.join(HERE, "timeline.json")
    if os.path.exists(p):
        return json.load(open(p))
    t, out = 0.4, []
    for sc in SCENES:
        ws = R.words_of(sc["text"])
        start, wl = t, []
        for w in ws:
            dd = 0.13 + 0.05 * len(w)
            wl.append([w, t, t + dd * 0.9])
            t += dd
            if w.endswith(("?", "!", ".", ",", ":", "»")):
                t += 0.22
        t += 0.45
        out.append(dict(start=start, end=t, words=wl))
    out[0]["start"] = 0.0
    for i in range(len(out) - 1):
        out[i]["end"] = out[i + 1]["start"]
    out[-1]["end"] += 1.0
    return out


TL = load_timeline()
MP = os.path.join(HERE, "mouth.npy")
if os.path.exists(MP):
    MOUTH = np.load(MP)
else:  # synthetic flapping from estimated words
    n = int(TL[-1]["end"] * FPS) + 2
    MOUTH = np.zeros(n, int)
    for sc in TL:
        for w, s, e in sc["words"]:
            for f in range(int(s * FPS), int(e * FPS)):
                MOUTH[f] = 2 if (f // 3) % 2 == 0 else 1


# ------------------------------------------------------------------ décor
def apple(d, x, y, r, col=(214, 40, 40)):
    d.ellipse([x - r, y - r, x + r, y + r], fill=col, outline=INK, width=max(3, int(r * 0.12)))
    d.ellipse([x - r * 0.5, y - r * 0.55, x - r * 0.15, y - r * 0.2], fill=(250, 150, 150))
    d.line([(x, y - r), (x + r * 0.15, y - r * 1.35)], fill=(90, 55, 25), width=max(3, int(r * 0.12)))
    d.ellipse([x + r * 0.15, y - r * 1.4, x + r * 0.7, y - r * 1.1], fill=(70, 160, 60), outline=INK, width=3)


_BG = None
SHIP = None


def palm(d, x, y, h, lean=1.0):
    # curved trunk from (x, y) going up h px
    pts_l, pts_r = [], []
    for k in range(13):
        t = k / 12
        cx = x + lean * 120 * t * t
        cy = y - h * t
        w = 34 - 14 * t
        pts_l.append((cx - w, cy)); pts_r.append((cx + w, cy))
    d.polygon(pts_l + pts_r[::-1], fill=(150, 100, 50), outline=INK)
    d.line(pts_l, fill=INK, width=6); d.line(pts_r, fill=INK, width=6)
    for k in range(1, 12):
        d.line([pts_l[k], pts_r[k]], fill=(110, 70, 35), width=4)
    tx, ty = pts_l[-1][0] + 20, pts_l[-1][1]
    for ang in (-160, -120, -60, -20, 200, 20, 90):
        a = math.radians(ang)
        ex, ey = tx + 260 * math.cos(a), ty + 150 * math.sin(a) + 60
        mx, my = tx + 140 * math.cos(a), ty + 80 * math.sin(a) - 30
        nx, ny = -math.sin(a) * 45, math.cos(a) * 30
        d.polygon([(tx, ty), (mx + nx, my + ny), (ex, ey), (mx - nx, my - ny)], fill=(60, 165, 70), outline=INK)
        d.line([(tx, ty), (mx, my), (ex, ey)], fill=(40, 120, 50), width=5)
    for dx in (-22, 10, 30):
        d.ellipse([tx + dx - 22, ty + 10, tx + dx + 22, ty + 54], fill=(110, 70, 30), outline=INK, width=5)


def background():
    global _BG, SHIP
    if _BG is not None:
        return _BG
    im = Image.new("RGB", (W, H))
    d = ImageDraw.Draw(im)
    hor = 1150
    for y in range(hor):
        k = y / hor
        d.line([(0, y), (W, y)], fill=(int(R.lerp(110, 205, k)), int(R.lerp(190, 238, k)), int(R.lerp(240, 252, k))))
    d.rectangle([0, hor, W, 1560], fill=(30, 160, 190))
    d.line([(0, hor), (W, hor)], fill=(20, 120, 160), width=6)
    # Bob's ship anchored on the horizon
    ship = Image.open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "ship_layer.png"))
    ship = ship.crop(ship.getbbox())
    sh = 300
    ship = ship.resize((int(ship.width * sh / ship.height), sh), Image.LANCZOS)
    im.paste(ship, (860, hor - sh + 40), ship)
    d = ImageDraw.Draw(im)
    d.rectangle([840, hor + 30, 1440, hor + 60], fill=(30, 160, 190))
    # beach with wavy shoreline
    shore = [(0, 1480)] + [(x, 1470 + 30 * math.sin(x / 140)) for x in range(0, W + 20, 20)] + [(W, H), (0, H)]
    d.polygon(shore, fill=(240, 214, 150))
    d.line(shore[1:-2], fill=(250, 250, 245), width=18)
    d.line([(x, y + 14) for x, y in shore[1:-2]], fill=(200, 175, 115), width=5)
    rnd = random.Random(3)
    for i in range(140):
        x, y = rnd.uniform(0, W), rnd.uniform(1540, H)
        d.ellipse([x - 4, y - 3, x + 4, y + 3], fill=(215, 188, 125))
    # shells and a starfish
    R.star(d, 1180, 2360, 40, col=(240, 120, 90))
    d.pieslice([300, 2380, 370, 2440], 180, 360, fill=(250, 220, 220), outline=INK, width=5)
    # palms
    palm(d, 170, 1700, 900, lean=0.6)
    palm(d, 1250, 1600, 650, lean=-0.8)
    # sign post + beam (right)
    d.rectangle([1300, 250, 1380, 1640], fill=(120, 76, 36), outline=INK, width=8)
    d.rectangle([260, 300, 1400, 350], fill=(110, 70, 32), outline=INK, width=8)
    _BG = im
    return im


def apple_pile(d, t, tf=None):
    d.rounded_rectangle([60, 1900, 760, 2330], radius=20, fill=(170, 118, 64), outline=INK, width=8)
    for yy in (2010, 2120, 2230):
        d.line([(70, yy), (750, yy)], fill=(118, 78, 38), width=6)
    for a in fallers():
        if tf is not None and a[3]:
            continue  # drawn in front of Bob by apples_in_motion
        apple(d, a[0], a[1], 46, a[2])


def apples_in_motion(d, tf):
    for a in fallers():
        if a[3]:
            x, y = apple_pos(a, tf)
            apple(d, x, y, 46, a[2])


def draw_dynamic_bg(d, t):
    for row, y in enumerate((1220, 1300, 1390)):
        ph = t * (1.2 + row * 0.4) + row
        for x0 in range(-200, W + 200, 170):
            x = x0 + 40 * math.sin(ph) + row * 60
            if 840 < x < 1440 and y < 1260:
                continue
            d.arc([x, y - 12, x + 70, y + 12], 200, 340, fill=(225, 248, 255), width=5)
    for i, (cx, cy, s) in enumerate(((250, 200, 1.0), (1000, 120, 0.8), (650, 520, 0.6))):
        x = (cx + t * (22 + 8 * i)) % (W + 600) - 300
        for dx, dy, r in ((0, 0, 70), (70, -30, 85), (150, 0, 70), (75, 25, 70)):
            rr = r * s
            d.ellipse([x + dx * s - rr, cy + dy * s - rr, x + dx * s + rr, cy + dy * s + rr], fill=(250, 252, 255))


# ------------------------------------------------------------------ props
def scroll(d, x, y, s=1.0):
    w, h = 300 * s, 380 * s
    d.rounded_rectangle([x - w / 2, y - h / 2, x + w / 2, y + h / 2], radius=int(20 * s), fill=(245, 235, 205), outline=INK, width=7)
    for k in range(6):
        yy = y - h / 2 + 90 * s + k * 42 * s
        d.line([(x - w / 2 + 30 * s, yy), (x + w / 2 - (30 + (k % 3) * 30) * s, yy)], fill=(150, 130, 100), width=6)
    f = ImageFont.truetype(R.SERIF, int(52 * s))
    d.text((x - w / 2 + 30 * s, y - h / 2 + 18 * s), "1830", font=f, fill=(90, 50, 30))
    # quill
    d.polygon([(x + w / 2 - 10, y + h / 2 - 40), (x + w / 2 + 120 * s, y - h / 2 - 40 * s), (x + w / 2 + 160 * s, y - h / 2 - 10 * s), (x + w / 2 + 20, y + h / 2 - 20)], fill=(250, 250, 250), outline=INK)


def compote(d, x, y, s=1.0):
    d.ellipse([x - 150 * s, y - 70 * s, x + 150 * s, y + 10 * s], fill=(235, 190, 110), outline=INK, width=7)
    d.chord([x - 160 * s, y - 120 * s, x + 160 * s, y + 140 * s], 0, 180, fill=(80, 140, 210), outline=INK, width=8)
    for k in range(4):
        d.arc([x - 90 * s + k * 40 * s, y - 70 * s, x - 40 * s + k * 40 * s, y - 30 * s], 200, 340, fill=(200, 140, 60), width=6)


def stamp_x(d, x, y, r):
    d.line([(x - r, y - r), (x + r, y + r)], fill=(210, 30, 30), width=int(r * 0.25))
    d.line([(x - r, y + r), (x + r, y - r)], fill=(210, 30, 30), width=int(r * 0.25))


def check(d, x, y, r):
    d.line([(x - r, y), (x - r * 0.3, y + r * 0.7), (x + r, y - r * 0.8)], fill=(40, 160, 70), width=int(r * 0.28), joint="curve")


def word_box(d, txt, x, y, size, col=(255, 255, 255)):
    R.big_text(d, txt, x, y, size, col=col)


def draw_props(d, i, ts, dur):
    k = ts / dur
    PX, PY = 560, 1150  # prop area (left, above the pile)
    if i == 1:
        p = R.pop(ts - dur * 0.80)
        if p:
            word_box(d, "PÂMES", PX, PY - 120, int(110 * p))
            d.line([(PX, PY - 40), (PX, PY + 50)], fill=INK, width=14)
            d.polygon([(PX - 35, PY + 40), (PX + 35, PY + 40), (PX, PY + 90)], fill=INK)
            word_box(d, "POMMES", PX, PY + 160, int(110 * p), col=(255, 120, 110))
    if i == 2:
        word_box(d, "PÂMES", PX, PY, 120)
        p = R.pop(ts - dur * 0.21)
        if p:
            stamp_x(d, PX, PY, 150 * p)
        p2 = R.pop(ts - dur * 0.41)
        if p2:
            word_box(d, "XVe s.", PX, PY + 230, int(90 * p2), col=(255, 230, 80))
    if i == 3:
        p = R.pop(ts - dur * 0.25)
        if p:
            scroll(d, PX - 30, PY, 0.9 * p)
        p2 = R.pop(ts - dur * 0.84)
        if p2:
            compote(d, PX + 40, PY + 330, 0.8 * p2)
    if i == 4:
        word_box(d, "1889", PX, PY - 180, 150, col=(255, 230, 80))
        p = R.pop(ts - dur * 0.62)
        if p:
            compote(d, PX - 130, PY + 60, 0.55 * p)
            d.line([(PX - 20, PY + 40), (PX + 80, PY + 40)], fill=INK, width=14)
            d.polygon([(PX + 70, PY + 10), (PX + 70, PY + 70), (PX + 120, PY + 40)], fill=INK)
            apple(d, PX + 190, PY + 40, 60 * p)
    if i == 5:
        word_box(d, "PÂMES", PX, PY - 120, 90)
        word_box(d, "GEORGE SAND", PX, PY + 120, 80)
        p = R.pop(ts - dur * 0.25)
        if p:
            stamp_x(d, PX, PY - 120, 90 * p)
        p2 = R.pop(ts - dur * 0.63)
        if p2:
            check(d, PX + 300, PY + 110, 70 * p2)



# ------------------------------------------------------------------ expressions
SCHED = {
    0: [(0.00, "up", "up"), (0.25, None, "up"), (0.72, "chin", None)],
    1: [(0.00, None, None), (0.25, "point", "up"), (0.80, "up", "up"), (0.92, "point", "up")],
    2: [(0.00, "chin", "angry"), (0.18, "point", "angry"), (0.55, "shrug", "sad")],
    3: [(0.00, "chin", None), (0.22, "point", "up"), (0.62, None, None), (0.84, "shrug", "sad")],
    4: [(0.00, "point", "up"), (0.62, "point", None)],
    5: [(0.00, "chin", "angry"), (0.61, "up", "up")],
}


def expression(i, ts, dur, t):
    st = {}
    pose, brows = None, None
    for f, p, b in SCHED.get(i, []):
        if ts >= f * dur:
            pose, brows = p, b
    if pose:
        st["pose"] = pose
    if brows:
        st["brows"] = brows
    # blink every ~3.3 s
    if (t % 3.3) < 0.12:
        st["blink"] = True
    # little hop when the sign lands and when arms go up
    hop = 0.0
    if ts < 0.45:
        hop = 45 * math.sin(math.pi * ts / 0.45)
    if pose == "up":
        hop = max(hop, 25 * abs(math.sin(t * 6)))
    return st, hop


# ------------------------------------------------------------------ apples knocked off the pile
FALLERS = None


def fallers():
    global FALLERS
    if FALLERS is None:
        rnd = random.Random(42)
        rows = [(1880, 11, 60, 700), (1810, 9, 110, 650), (1745, 7, 170, 600), (1690, 5, 240, 530)]
        pts = []
        for y, n, x0, x1 in rows:
            for j in range(n):
                x = x0 + (x1 - x0) * (j + 0.5) / n + rnd.uniform(-12, 12)
                col = (214, 40, 40) if rnd.random() > 0.25 else (150, 200, 60)
                pts.append((x, y + rnd.uniform(-10, 10), col))
        r2 = random.Random(7)
        FALLERS = []
        for k, (x, y, col) in enumerate(pts):
            moving = y < 1830  # the two top rows tumble down
            vx = (1 if x > 410 else -1) * r2.uniform(260, 560)
            vy = r2.uniform(-750, -350)
            ground = r2.uniform(2360, 2500)
            delay = r2.uniform(0.0, 0.12)
            FALLERS.append((x, y, col, moving, vx, vy, ground, delay))
    return FALLERS


def apple_pos(a, tf):
    x, y, col, moving, vx, vy, ground, delay = a
    if not moving or tf <= delay:
        return x, y
    tt, dt = tf - delay, 1 / 60
    px, py, ux, uy = x, y, vx, vy
    steps = int(tt / dt)
    for _ in range(steps):
        uy += 2600 * dt
        px += ux * dt
        py += uy * dt
        floor = ground if (px < 40 or px > 780 or py > 1905) else 1860
        if py > floor:
            py = floor
            if abs(uy) > 150:
                uy = -uy * 0.38
                ux *= 0.7
            else:
                uy, ux = 0, ux * 0.985
    return px, py

# ------------------------------------------------------------------ Bob layer
def bob_layer(st, t):
    lay = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    ld = ImageDraw.Draw(lay)
    R.draw_bob(ld, st, t)
    return lay


def frame(i, t):
    sc, tl = SCENES[i], TL[i]
    start, end = tl["start"], tl["end"]
    dur, ts = end - start, t - start
    im = background().copy()
    d = ImageDraw.Draw(im)
    draw_dynamic_bg(d, t)
    # sign (dropped from the beam) — custom position
    s = R.sign_image(sc["name"], sc["sub"])
    drop = R.ease(ts / 0.35)
    yoff = R.lerp(-650, 0, drop) + (18 * math.sin(ts * 18) * math.exp(-ts * 5) if ts > 0.35 else 0)
    ang = 7 * math.sin(ts * 4.0) * math.exp(-ts * 1.6) + 0.8 * math.sin(ts * 1.7)
    rs = s.rotate(ang, resample=Image.BICUBIC, expand=True, center=(s.width / 2, 0))
    im.paste(rs, (int(830 - rs.width / 2), int(345 + yoff - (rs.height - s.height) / 2)), rs)
    d = ImageDraw.Draw(im)
    fi = int(round(t * FPS))
    m = int(MOUTH[fi]) if fi < len(MOUTH) else 0
    st = {"mouth_open": m > 0, "mouth_level": m}
    ex, hop = expression(i, ts, dur, t)
    st.update(ex)
    if i == 4 or i == 3:
        pass
    # final scene: wobble then fall back into the apples
    angle = 0.0
    if i == 6:
        f_wob, f_fall, f_land = 0.21, 0.53, 0.57
        if ts > dur * f_wob:
            angle = 6 * math.sin((ts - dur * f_wob) * 7) * min(1, (ts - dur * f_wob) / 1.5)
        if ts > dur * f_fall:
            k = R.ease((ts - dur * f_fall) / max(0.01, dur * (f_land - f_fall)))
            angle = R.lerp(angle, 48, k)
            st["sweat"] = True
        if ts > dur * f_land:
            st["ko"] = True
            angle = 48 + 3 * math.sin((ts - dur * f_land) * 20) * math.exp(-(ts - dur * f_land) * 4)
        else:
            st["sweat"] = ts > dur * f_wob
            if ts > dur * f_wob:
                st["brows"] = "sad"
                st["pose"] = "shrug"
    # pile behind Bob only while he stands; after landing Bob lies on top
    lay = bob_layer(st, t)
    lay_off = (BOBX, -int(hop))
    if angle:
        pad = Image.new("RGBA", (W + 800, H), (0, 0, 0, 0))
        pad.paste(lay, (800, 0))
        lay = pad.rotate(angle, resample=Image.BICUBIC, center=(780 + 800, 2150))
        lay_off = (BOBX - 800, -int(hop))
    tf = (ts - dur * 0.57) if (i == 6 and ts > dur * 0.57) else None
    apple_pile(d, t, tf)
    im.paste(lay, lay_off, lay)
    d = ImageDraw.Draw(im)
    if tf is not None:
        apples_in_motion(d, tf)
    if i == 6 and ts > dur * 0.57:
        # bouncing apples + stars over the head
        tl_ = ts - dur * 0.57
        for j in range(4):
            a = tl_ * 3 + j * 1.57
            R.star(d, 257 + 130 * math.cos(a), 1180 + 45 * math.sin(a), 26)
        R.big_text(d, "POUF !", 820, 1250, int(130 * (R.pop(tl_) or 1)), col=(255, 230, 80))
    draw_props(d, i, ts, dur)
    # camera
    tx, ty, tz = sc["cam"]
    if i == 0:
        k1 = R.ease(ts / dur)
    elif i == 6:
        k1 = R.ease((ts - dur * 0.47) / 0.8)
    else:
        k1 = R.ease((ts - dur * 0.30) / 0.6)
    z = max(1.0, R.lerp(1.0, tz, k1) * (1 + (0 if i == 6 else 0.01) * ts))
    cx, cy = R.lerp(W / 2, tx, k1), R.lerp(H / 2, ty, k1)
    cw, ch = W / z, H / z
    cx = min(max(cx, cw / 2), W - cw / 2)
    cy = min(max(cy, ch / 2), H - ch / 2)
    box = (max(0.0, cx - cw / 2), max(0.0, cy - ch / 2), min(float(W), cx + cw / 2), min(float(H), cy + ch / 2))
    out = im.resize((OW, OH), Image.LANCZOS, box=box)
    if t < 0.25:
        pass  # no fade-in (hook)
    if i == 6 and t > end - 0.6:
        out = Image.blend(out, Image.new("RGB", (OW, OH)), min(1, (t - (end - 0.6)) / 0.6))
    return out


def render_scene(i):
    tl = TL[i]
    n = int(round((tl["end"] - tl["start"]) * FPS))
    os.makedirs(os.path.join(HERE, "scenes"), exist_ok=True)
    tmp = os.path.join(HERE, "scenes", f"s{i}.tmp.mp4")
    outp = os.path.join(HERE, "scenes", f"s{i}.mp4")
    p = subprocess.Popen(["ffmpeg", "-v", "error", "-y", "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", f"{OW}x{OH}",
                          "-r", str(FPS), "-i", "-", "-c:v", "libx264", "-crf", "18", "-preset", "veryfast",
                          "-pix_fmt", "yuv420p", tmp], stdin=subprocess.PIPE)
    s0 = int(round(tl["start"] * FPS))
    for f in range(n):
        p.stdin.write(frame(i, (s0 + f) / FPS).tobytes())
    p.stdin.close()
    if p.wait() == 0:
        os.replace(tmp, outp)
    return outp


if __name__ == "__main__":
    if sys.argv[1] == "still":
        i, fr = int(sys.argv[2]), float(sys.argv[3])
        tl = TL[i]
        frame(i, tl["start"] + (tl["end"] - tl["start"]) * fr).save(sys.argv[4])
    elif sys.argv[1] == "scene":
        print(render_scene(int(sys.argv[2])))
    elif sys.argv[1] == "dur":
        print(TL[-1]["end"])
