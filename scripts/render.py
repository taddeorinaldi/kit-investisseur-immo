import json, math, os, subprocess, sys, random
import numpy as np
ENV = np.load(os.path.join(os.path.dirname(os.path.abspath(__file__)), "env.npy"))
MOUTH = np.load(os.path.join(os.path.dirname(os.path.abspath(__file__)), "mouth.npy"))
from PIL import Image, ImageDraw, ImageFont

OW, OH = 720, 1280
S = 2
W, H = OW * S, OH * S
FPS = 30
HERE = os.path.dirname(os.path.abspath(__file__))
SERIF = "/usr/share/fonts/truetype/dejavu/DejaVuSerif-Bold.ttf"
CAPF = "/usr/share/fonts/truetype/google-fonts/Poppins-Bold.ttf"
INK = (26, 22, 20)

SCENES = [
    dict(name="CAPITAINE BOB", sub="= PIRATE", text="Ahoy, moussaillon ! Moi, c'est Capitaine Bob. Et chaque morceau de ma tenue a une raison d'être.",
         cam=(780, 1350, 1.15)),
    dict(name="LE BANDEAU", sub="= VISION DE NUIT ?", text="Le bandeau ? Selon une théorie, il gardait un œil habitué au noir. Quand on descendait dans la cale sombre, on le changeait d'œil… et hop, on y voyait direct !",
         cam=(780, 1120, 2.0)),
    dict(name="BOUCLE D'OR", sub="= FRAIS D'ENTERREMENT", text="La boucle d'oreille en or ? On raconte qu'elle servait à payer son propre enterrement, si on finissait échoué sur une plage.",
         cam=(900, 1200, 2.1)),
    dict(name="JAMBE DE BOIS", sub="= ASSURANCE", text="La jambe de bois ? Perdre une jambe au combat, c'était courant. Mais certains équipages avaient une vraie assurance : une jambe droite pouvait valoir six cents pièces de huit !",
         cam=(860, 1900, 1.8)),
    dict(name="LE PERROQUET", sub="= MARCHANDISE", text="Le perroquet ? Des oiseaux exotiques, ramenés des tropiques… qui se revendaient une fortune en Europe.",
         cam=(640, 1280, 2.0)),
    dict(name="LE TRICORNE", sub="= GOUTTIÈRE", text="Le tricorne ? Ses bords relevés évacuaient la pluie… loin de la figure.",
         cam=(780, 980, 1.6)),
    dict(name="LE BANDEAU", sub="= ???", sub2="= JUSTE POUR LE STYLE", text="Et mon bandeau, alors ? … Bon. En vrai, moi, c'est juste pour le style.",
         cam=(780, 1150, 1.9)),
]


def words_of(text):
    return [w for w in text.replace("…", " ").split() if any(c.isalnum() for c in w)]


def load_timeline():
    """Return list of scenes with start/end and words [(w, s, e)] in global seconds."""
    tl_path = os.path.join(HERE, "timeline.json")
    if os.path.exists(tl_path):
        return json.load(open(tl_path))
    # Estimate: ~2.7 words/s plus pauses
    t = 0.3
    out = []
    for sc in SCENES:
        ws = words_of(sc["text"])
        start = t
        wl = []
        for w in ws:
            d = 0.16 + 0.055 * len(w)
            wl.append([w, t, t + d * 0.9])
            t += d
            if w.endswith(("?", "!", ".", ",", ":")):
                t += 0.25
        t += 0.5
        out.append(dict(start=start - (0.3 if not out else 0), end=t, words=wl))
    for i in range(len(out) - 1):
        out[i]["end"] = out[i + 1]["start"]
    out[0]["start"] = 0.0
    return out


def ease(x):
    x = max(0.0, min(1.0, x))
    return x * x * (3 - 2 * x)


def lerp(a, b, k):
    return a + (b - a) * k


# ---------------------------------------------------------------- background
_BG = None


def background():
    global _BG
    if _BG is not None:
        return _BG
    im = Image.new("RGB", (W, H))
    d = ImageDraw.Draw(im)
    hor = 1180
    for y in range(hor):
        k = y / hor
        d.line([(0, y), (W, y)], fill=(int(lerp(120, 205, k)), int(lerp(190, 236, k)), int(lerp(235, 250, k))))
    # sea
    d.rectangle([0, hor, W, 1500], fill=(28, 140, 178))
    d.line([(0, hor), (W, hor)], fill=(20, 110, 150), width=6)
    # distant island
    d.ellipse([1000, hor - 70, 1500, hor + 60], fill=(70, 150, 90), outline=INK, width=6)
    d.rectangle([990, hor, 1510, hor + 70], fill=(28, 140, 178))
    d.line([(1180, hor - 60), (1200, hor - 170)], fill=INK, width=8)
    d.ellipse([1130, hor - 210, 1270, hor - 150], fill=(60, 140, 70), outline=INK, width=5)
    # deck planks
    d.rectangle([0, 1560, W, H], fill=(170, 118, 64))
    y = 1560
    gap = 70
    while y < H:
        d.line([(0, y), (W, y)], fill=(118, 78, 38), width=6)
        off = (y // gap) % 2 * 240
        for x in range(off, W, 480):
            d.line([(x, y), (x, y + gap)], fill=(118, 78, 38), width=5)
        gap = int(gap * 1.12)
        y += gap
    # bulwark (railing)
    d.rectangle([0, 1300, W, 1560], fill=(139, 90, 43), outline=INK, width=8)
    for yy in (1385, 1470):
        d.line([(0, yy), (W, yy)], fill=(105, 66, 30), width=6)
    d.rectangle([0, 1270, W, 1320], fill=(107, 66, 32), outline=INK, width=8)
    # barrels
    for bx, by, s in ((1200, 1760, 1.0), (1320, 1840, 0.9)):
        bw, bh = 170 * s, 230 * s
        d.rounded_rectangle([bx, by, bx + bw, by + bh], radius=40, fill=(150, 95, 45), outline=INK, width=8)
        for k in (0.22, 0.78):
            d.line([(bx + 6, by + bh * k), (bx + bw - 6, by + bh * k)], fill=(80, 80, 85), width=12)
    # rope coil
    d.ellipse([90, 2150, 380, 2260], fill=(205, 170, 110), outline=INK, width=8)
    d.ellipse([160, 2180, 310, 2230], outline=(150, 115, 70), width=6)
    # mast + beam
    d.rectangle([150, -10, 250, 1600], fill=(120, 76, 36), outline=INK, width=8)
    d.rectangle([140, 300, 1400, 350], fill=(110, 70, 32), outline=INK, width=8)
    _BG = im
    return im


def draw_dynamic_bg(d, t):
    # clouds
    for i, (cx, cy, s) in enumerate(((300, 230, 1.0), (1100, 160, 0.8), (700, 520, 0.7))):
        x = (cx + t * (25 + 10 * i)) % (W + 600) - 300
        for dx, dy, r in ((0, 0, 70), (70, -30, 85), (150, 0, 70), (75, 25, 70)):
            rr = r * s
            d.ellipse([x + dx * s - rr, cy + dy * s - rr, x + dx * s + rr, cy + dy * s + rr], fill=(250, 252, 255))
    # waves
    for row, y in enumerate((1220, 1255, 1290)):
        ph = t * (1.2 + row * 0.4) + row
        for x0 in range(-200, W + 200, 160):
            x = x0 + 40 * math.sin(ph) + (row * 60)
            d.arc([x, y - 12, x + 70, y + 12], 200, 340, fill=(220, 245, 255), width=5)
    # flag on mast top (waving)
    pts_top, pts_bot = [], []
    for i in range(9):
        k = i / 8
        x = 250 + k * 330
        wv = 18 * math.sin(t * 4 - k * 5) * k
        pts_top.append((x, 70 + wv))
        pts_bot.append((x, 280 + wv))
    d.polygon(pts_top + pts_bot[::-1], fill=(20, 20, 22), outline=INK)
    mx, my = pts_top[4][0], (pts_top[4][1] + pts_bot[4][1]) / 2
    d.ellipse([mx - 42, my - 50, mx + 42, my + 25], fill=(240, 240, 235))
    d.rectangle([mx - 25, my + 10, mx + 25, my + 42], fill=(240, 240, 235))
    d.ellipse([mx - 28, my - 25, mx - 6, my - 3], fill=(20, 20, 22))
    d.ellipse([mx + 6, my - 25, mx + 28, my - 3], fill=(20, 20, 22))
    for sgn in (-1, 1):
        d.line([(mx - 70, my + 50 * sgn + 15), (mx + 70, my - 50 * sgn + 15)], fill=(240, 240, 235), width=16)


# ---------------------------------------------------------------- sign
_SIGN_CACHE = {}


def fit_font(path, text, maxw, size):
    while size > 20:
        f = ImageFont.truetype(path, size)
        if f.getbbox(text)[2] <= maxw:
            return f
        size -= 4
    return ImageFont.truetype(path, size)


def sign_image(name, sub):
    key = (name, sub)
    if key in _SIGN_CACHE:
        return _SIGN_CACHE[key]
    sw, sh = 940, 520
    im = Image.new("RGBA", (sw, sh), (0, 0, 0, 0))
    d = ImageDraw.Draw(im)
    bx0, by0, bx1, by1 = 70, 90, sw - 70, 290
    # chains
    for x in (bx0 + 80, bx1 - 80):
        d.line([(x, 0), (x, by0)], fill=(60, 60, 60), width=10)
    d.rectangle([bx0, by0, bx1, by1], fill=(92, 56, 28), outline=INK, width=8)
    d.rectangle([bx0 + 16, by0 + 16, bx1 - 16, by1 - 16], outline=(212, 168, 74), width=7)
    f = fit_font(SERIF, name, bx1 - bx0 - 90, 118)
    bb = d.textbbox((0, 0), name, font=f)
    d.text(((sw - (bb[2] - bb[0])) / 2 - bb[0], (by0 + by1) / 2 - (bb[1] + bb[3]) / 2), name, font=f,
           fill=(244, 230, 200), stroke_width=4, stroke_fill=(40, 24, 10))
    # plaque
    px0, py0, px1, py1 = 140, 340, sw - 140, 450
    for x in (px0 + 70, px1 - 70):
        d.line([(x, by1), (x, py0)], fill=(60, 60, 60), width=7)
    d.rectangle([px0, py0, px1, py1], fill=(240, 228, 200), outline=INK, width=6)
    f2 = fit_font(SERIF, sub, px1 - px0 - 50, 56)
    bb = d.textbbox((0, 0), sub, font=f2)
    d.text(((sw - (bb[2] - bb[0])) / 2 - bb[0], (py0 + py1) / 2 - (bb[1] + bb[3]) / 2), sub, font=f2, fill=(60, 40, 25))
    _SIGN_CACHE[key] = im
    return im


def paste_sign(im, name, sub, t_since):
    s = sign_image(name, sub)
    # drop in from above with bounce, then damped swing
    drop = ease(t_since / 0.35)
    yoff = lerp(-650, 0, drop) + (18 * math.sin(t_since * 18) * math.exp(-t_since * 5) if t_since > 0.35 else 0)
    ang = 7 * math.sin(t_since * 4.0) * math.exp(-t_since * 1.6) + 0.8 * math.sin(t_since * 1.7)
    r = s.rotate(ang, resample=Image.BICUBIC, expand=True, center=(s.width / 2, 0))
    cx, top = 820, 345
    im.paste(r, (int(cx - r.width / 2), int(top + yoff - (r.height - s.height) / 2)), r)


# ---------------------------------------------------------------- Bob
def draw_bob(d, st, t):
    fx, fy = 780, 2150
    bob_y = 8 * math.sin(t * 3.2)  # idle breathing
    hx, hy = fx, fy - 1000 + bob_y
    k = st
    # legs
    hip_y = hy + 700
    d.line([(hx - 70, hip_y - 10), (hx - 80, fy)], fill=INK, width=22)
    d.ellipse([hx - 140, fy - 25, hx - 50, fy + 20], fill=INK)
    # peg leg
    d.polygon([(hx + 45, hip_y - 10), (hx + 105, hip_y - 10), (hx + 92, fy), (hx + 62, fy)], fill=(160, 110, 60), outline=INK)
    d.line([(hx + 45, hip_y - 10), (hx + 62, fy)], fill=INK, width=7)
    d.line([(hx + 105, hip_y - 10), (hx + 92, fy)], fill=INK, width=7)
    d.ellipse([hx + 55, fy - 18, hx + 100, fy + 12], fill=(120, 80, 40), outline=INK, width=6)
    # coat
    sh_y = hy + 175
    coat = [(hx - 130, sh_y), (hx + 130, sh_y), (hx + 200, hip_y + 30), (hx - 200, hip_y + 30)]
    d.polygon(coat, fill=(155, 34, 38), outline=INK)
    d.line(coat + [coat[0]], fill=INK, width=10)
    # straps (X) + buckle
    d.line([(hx - 120, sh_y + 10), (hx + 165, hip_y)], fill=(90, 55, 25), width=26)
    d.line([(hx + 120, sh_y + 10), (hx - 165, hip_y)], fill=(90, 55, 25), width=26)
    cx_, cy_ = hx, (sh_y + 10 + hip_y) / 2 + 20
    d.rectangle([cx_ - 30, cy_ - 30, cx_ + 30, cy_ + 30], fill=(225, 185, 70), outline=INK, width=6)
    for by in (sh_y + 120, sh_y + 380):
        d.ellipse([hx - 14 + 70, by - 14, hx + 14 + 70, by + 14], fill=(225, 185, 70), outline=INK, width=4)
    # arms (poses: None, "up", "point", "chin", "shrug"; legacy arm_up)
    pose = k.get("pose")
    skin = (240, 220, 200)
    def hand(x, y):
        d.ellipse([x - 35, y - 35, x + 35, y + 35], fill=skin, outline=INK, width=6)
    def arm(pts):
        d.line(pts, fill=INK, width=20, joint="curve")
        hand(*pts[-1])
    sw = 10 * math.sin(t * 2.5)
    wave = 30 * math.sin(t * 12)
    LS, RS = (hx - 125, sh_y + 30), (hx + 125, sh_y + 30)
    if k.get("arm_up"):
        d.line([(hx - 120, sh_y + 30), (hx - 310, hy + 60), (hx - 290, hy - 130)], fill=INK, width=20, joint="curve")
    elif pose == "up":
        arm([LS, (hx - 290, hy + 60), (hx - 330 + wave, hy - 160)])
    elif pose == "point":
        # pointing finger (skin-coloured, drawn under the hand so no black stroke crosses it)
        d.rounded_rectangle([hx - 548, hy + 154 + sw, hx - 470, hy + 180 + sw], radius=13, fill=skin, outline=INK, width=5)
        arm([LS, (hx - 300, hy + 230), (hx - 470, hy + 170 + sw)])
    elif pose == "shrug":
        arm([LS, (hx - 300, hy + 330), (hx - 360, hy + 170)])
    else:
        arm([LS, (hx - 233, hy + 480 + sw)])
    if pose == "up":
        arm([RS, (hx + 290, hy + 60), (hx + 330 - wave, hy - 160)])
    elif pose == "shrug":
        arm([RS, (hx + 300, hy + 330), (hx + 360, hy + 170)])
    elif pose == "chin":
        d.line([RS, (hx + 270, hy + 380)], fill=INK, width=20)
    else:
        arm([RS, (hx + 235, hy + 475)])
    # head
    r = 178
    d.ellipse([hx - r, hy - r, hx + r, hy + r], fill=(248, 236, 222), outline=INK, width=10)
    # beard
    d.chord([hx - r + 4, hy - r + 30, hx + r - 4, hy + r + 70], 10, 170, fill=(30, 26, 24))
    for i in range(7):
        bx = hx - 130 + i * 43
        d.polygon([(bx, hy + 150), (bx + 22, hy + 222), (bx + 44, hy + 150)], fill=(30, 26, 24))
    # mouth
    if k.get("mouth_open"):
        if k.get("mouth_level", 2) >= 2:
            d.ellipse([hx - 60, hy + 70, hx + 60, hy + 160], fill=(120, 30, 35), outline=(250, 250, 250), width=8)
            d.rectangle([hx - 45, hy + 72, hx + 45, hy + 92], fill=(250, 250, 250))
        else:
            d.ellipse([hx - 55, hy + 82, hx + 55, hy + 128], fill=(120, 30, 35), outline=(250, 250, 250), width=8)
    elif k.get("sheepish"):
        d.line([(hx - 60, hy + 105), (hx - 20, hy + 95), (hx + 20, hy + 110), (hx + 60, hy + 98)], fill=(250, 250, 250), width=10)
    else:
        d.arc([hx - 60, hy + 50, hx + 60, hy + 120], 20, 160, fill=(250, 250, 250), width=10)
    # eyes & patch
    lx, rx, ey = hx - 72, hx + 72, hy - 12
    patch = k.get("patch", "L")
    def eye(x):
        if k.get("blink") and not k.get("ko"):
            d.line([(x - 22, ey + 4), (x + 22, ey + 4)], fill=INK, width=10)
            return
        if k.get("ko"):
            d.line([(x - 24, ey - 24), (x + 24, ey + 24)], fill=INK, width=12)
            d.line([(x - 24, ey + 24), (x + 24, ey - 24)], fill=INK, width=12)
            return
        d.ellipse([x - 17, ey - 22, x + 17, ey + 22], fill=INK)
        d.ellipse([x - 6, ey - 14, x + 4, ey - 4], fill=(255, 255, 255))
    def patch_at(x, y):
        far = hx + r - 8 if x < hx else hx - r + 8
        near = hx - r + 8 if x < hx else hx + r - 8
        d.line([(near, y - 70), (x, y)], fill=INK, width=9)
        d.line([(x, y), (far, y + 60)], fill=INK, width=9)
        d.ellipse([x - 52, y - 46, x + 52, y + 50], fill=(18, 18, 20))
        d.ellipse([x - 30, y - 30, x - 8, y - 14], fill=(70, 70, 75))
    if patch == "L":
        eye(rx); patch_at(lx, ey)
    elif patch == "R":
        eye(lx); patch_at(rx, ey)
    else:  # lifted to forehead: both eyes visible and perfectly fine
        eye(lx); eye(rx)
    # earring
    d.ellipse([hx + r - 22, hy + 25, hx + r + 30, hy + 85], outline=(230, 180, 40), width=11)
    # tricorne
    HU = 38  # hat raised to free the forehead for eyebrows
    hat = [(hx - 250, hy - 105 - HU), (hx - 165, hy - 265 - HU), (hx, hy - 210 - HU), (hx + 165, hy - 265 - HU), (hx + 250, hy - 105 - HU), (hx, hy - 60 - HU)]
    d.polygon(hat, fill=(25, 22, 24))
    d.line(hat + [hat[0]], fill=(212, 168, 74), width=12, joint="curve")
    d.ellipse([hx - 38, hy - 170 - HU, hx + 38, hy - 110 - HU], fill=(240, 240, 235), outline=INK, width=5)
    d.ellipse([hx - 22, hy - 156 - HU, hx - 6, hy - 140 - HU], fill=INK)
    d.ellipse([hx + 6, hy - 156 - HU, hx + 22, hy - 140 - HU], fill=INK)
    # eyebrows (drawn last so the hat never hides them)
    sad = k.get("sheepish")
    brow = k.get("brows")
    for x, sgn in ((lx, -1), (rx, 1)):
        if (patch == "L" and x == lx) or (patch == "R" and x == rx):
            continue
        if sad or brow == "sad":
            d.line([(x - 36, ey - 62 if sgn > 0 else ey - 40), (x + 36, ey - 40 if sgn > 0 else ey - 62)], fill=INK, width=13)
        elif brow == "up":
            d.arc([x - 42, ey - 92, x + 42, ey - 48], 200, 340, fill=INK, width=13)
        elif brow == "angry":
            d.line([(x - 40, ey - 34 if sgn > 0 else ey - 64), (x + 40, ey - 64 if sgn > 0 else ey - 34)], fill=INK, width=15)
        else:
            d.line([(x - 35, ey - 50), (x + 35, ey - 46)], fill=INK, width=12)
    if pose == "chin":
        d.line([(hx + 270, hy + 380), (hx + 90, hy + 190)], fill=INK, width=20)
        hand(hx + 80, hy + 180)
    # parrot on left shoulder (faces left)
    px, py = hx - 150, sh_y - 20
    nod = 10 * max(0, math.sin(t * (9 if k.get("parrot_excited") else 2.2)))
    d.polygon([(px + 20, py + 40), (px - 10, py + 170), (px - 40, py + 40)], fill=(40, 90, 200), outline=INK)
    d.ellipse([px - 55, py - 70, px + 55, py + 70], fill=(60, 170, 70), outline=INK, width=8)
    d.ellipse([px - 55, py - 30, px + 10, py + 50], fill=(220, 50, 45), outline=INK, width=6)
    hpx, hpy = px + 15, py - 100 + nod
    d.ellipse([hpx - 50, hpy - 50, hpx + 50, hpy + 50], fill=(60, 170, 70), outline=INK, width=8)
    d.polygon([(hpx - 35, hpy - 15), (hpx - 85, hpy + 5), (hpx - 40, hpy + 30)], fill=(250, 200, 40), outline=INK)
    d.ellipse([hpx - 17, hpy - 25, hpx + 5, hpy - 3], fill=INK)
    # patch held in raised hand
    if patch == "up":
        hxp, hyp = hx - 290, hy - 40
        d.line([(hxp - 45, hy - 135), (hxp, hyp - 30), (hxp + 45, hy - 135)], fill=INK, width=8)
        d.ellipse([hxp - 50, hyp - 44, hxp + 50, hyp + 48], fill=(18, 18, 20))
        d.ellipse([hxp - 35, hy - 165, hxp + 35, hy - 95], fill=(240, 220, 200), outline=INK, width=6)
    # sweat drop
    if k.get("sweat"):
        sx, sy = hx + r - 20, hy - 120
        d.polygon([(sx, sy - 45), (sx - 25, sy + 5), (sx + 25, sy + 5)], fill=(140, 200, 250))
        d.ellipse([sx - 25, sy - 20, sx + 25, sy + 30], fill=(140, 200, 250), outline=INK, width=4)
    return hx, hy


# ---------------------------------------------------------------- props
def star(d, x, y, r, col=(255, 236, 120)):
    pts = []
    for i in range(8):
        rr = r if i % 2 == 0 else r * 0.35
        a = i * math.pi / 4 - math.pi / 2
        pts.append((x + rr * math.cos(a), y + rr * math.sin(a)))
    d.polygon(pts, fill=col, outline=INK)


def coin(d, x, y, r=34):
    d.ellipse([x - r, y - r * 0.8, x + r, y + r * 0.8], fill=(240, 190, 50), outline=INK, width=6)
    d.ellipse([x - r * 0.55, y - r * 0.45, x + r * 0.55, y + r * 0.45], outline=(200, 140, 30), width=5)


def pop(ts, dur=0.25):
    if ts < 0:
        return 0
    x = min(1, ts / dur)
    return 1 + 0.25 * math.sin(x * math.pi) if x < 1 else 1


def big_text(d, txt, x, y, size, col=(255, 230, 80)):
    f = ImageFont.truetype(CAPF, size)
    bb = d.textbbox((0, 0), txt, font=f)
    d.text((x - (bb[2] - bb[0]) / 2, y - (bb[3] - bb[1]) / 2), txt, font=f, fill=col, stroke_width=10, stroke_fill=INK)


def draw_props(d, i, ts, dur, hx, hy):
    k = ts / dur
    if i == 2:  # earring sparkle + tombstone
        for j, (ox, oy) in enumerate(((60, -20), (-10, 90), (80, 110))):
            s = 20 + 14 * math.sin(ts * 6 + j * 2)
            star(d, hx + 178 + ox, hy + 55 + oy, s)
        p = pop(ts - dur * 0.55)
        if p:
            tx, ty = 1180, 1950
            w, h = 150 * p, 200 * p
            d.rounded_rectangle([tx - w / 2, ty - h, tx + w / 2, ty], radius=int(60 * p), fill=(160, 160, 165), outline=INK, width=8)
            big_text(d, "RIP", tx, ty - h * 0.6, int(56 * p), col=(80, 80, 85))
    if i == 3:
        p = pop(ts - dur * 0.78)
        if p:
            for j in range(6):
                coin(d, 1000 + (j % 3) * 62, 2120 - (j // 3) * 45 - (j % 2) * 10, 38 * p)
            big_text(d, "600", 1060, 1960, int(120 * p))
    if i == 4:
        p = pop(ts - dur * 0.78)
        if p:
            for j in range(5):
                a = ts * 2 + j * 1.256
                coin(d, hx - 135 + 190 * math.cos(a), hy + 100 + 130 * math.sin(a), 32 * p)
    if i == 5 and k > 0.35:
        rnd = random.Random(7)
        for j in range(40):
            x0 = rnd.uniform(450, 1110)
            sp = rnd.uniform(900, 1300)
            y = (rnd.uniform(0, 1500) + ts * sp) % 1500 - 100
            # drops hitting hat slide outward off brim
            if 820 < y + 200 and abs(x0 - hx) < 250 and y > hy - 330:
                side = -1 if x0 < hx else 1
                y2 = hy - 100 + (y - (hy - 330)) * 1.3
                x0 = hx + side * 255
                d.line([(x0, y2), (x0, y2 + 40)], fill=(120, 180, 240), width=8)
            elif y < hy - 300 or abs(x0 - hx) > 260:
                d.line([(x0, y), (x0 - 6, y + 50)], fill=(120, 180, 240), width=7)


# ---------------------------------------------------------------- captions
_CF = None


def caption(im, word):
    global _CF
    if _CF is None:
        _CF = ImageFont.truetype(CAPF, 64)
    d = ImageDraw.Draw(im)
    bb = d.textbbox((0, 0), word, font=_CF, stroke_width=7)
    d.text((OW / 2 - (bb[2] - bb[0]) / 2 - bb[0], OH * 0.66 - (bb[3] - bb[1]) / 2 - bb[1]), word, font=_CF,
           fill=(255, 255, 255), stroke_width=7, stroke_fill=(0, 0, 0))


# ---------------------------------------------------------------- frame
def frame(i, sc, t_global, tl):
    start, end = tl["start"], tl["end"]
    dur = end - start
    ts = t_global - start
    im = background().copy()
    d = ImageDraw.Draw(im)
    draw_dynamic_bg(d, t_global)
    # sign
    if i == 6 and ts > dur * 0.72:
        paste_sign(im, sc["name"], sc["sub2"], ts - dur * 0.72)
    else:
        paste_sign(im, sc["name"], sc["sub"], ts)
    d = ImageDraw.Draw(im)
    # character state
    speaking = None
    for w, s, e in tl["words"]:
        if s - 0.03 <= t_global <= e + 0.05:
            speaking = w
    last_word = None
    for w, s, e in tl["words"]:
        if t_global >= s - 0.02:
            last_word = w
    if tl["words"] and t_global > tl["words"][-1][2] + 0.6:
        last_word = None
    fi = int(round(t_global * FPS))
    loud = ENV[fi] if fi < len(ENV) else 0.0
    prev = ENV[fi - 2] if 2 <= fi < len(ENV) + 2 and fi - 2 < len(ENV) else 0.0
    m = int(MOUTH[fi]) if fi < len(MOUTH) else 0
    st = {"mouth_open": m > 0, "mouth_level": m}
    if i == 1 and ts > dur * 0.78:
        st["patch"] = "R"
    if i == 4:
        st["parrot_excited"] = ts > dur * 0.78
    if i == 6:
        if ts > dur * 0.33:
            st.update(patch="up", arm_up=True, sweat=True, sheepish=not st["mouth_open"])
    hx, hy = draw_bob(d, st, t_global)
    draw_props(d, i, ts, dur, hx, hy)
    if i == 6 and ts > dur * 0.33:
        big_text(d, "!!!", hx + 230, hy - 300, 130, col=(255, 255, 255))
    if i == 1 and dur * 0.76 < ts < dur * 0.92:
        big_text(d, "HOP !", hx, hy - 390, 110)
    # camera
    tx, ty, tz = sc["cam"]
    k1 = ease((ts - dur * 0.38) / 0.6)
    if i == 0:
        k1 = ease(ts / dur)
    if i == 6:
        k1 = ease((ts - dur * 0.30) / 0.5)
    z = lerp(1.0, tz, k1) * (1 + 0.012 * ts)
    cx = lerp(W / 2, tx, k1)
    cy = lerp(H / 2, ty, k1)
    cw, ch = W / z, H / z
    cx = min(max(cx, cw / 2), W - cw / 2)
    cy = min(max(cy, ch / 2), H - ch / 2)
    z = max(z, 1.0)
    cw, ch = W / z, H / z
    cx = min(max(cx, cw / 2), W - cw / 2)
    cy = min(max(cy, ch / 2), H - ch / 2)
    box = (max(0.0, cx - cw / 2), max(0.0, cy - ch / 2), min(float(W), cx + cw / 2), min(float(H), cy + ch / 2))
    out = im.resize((OW, OH), Image.LANCZOS, box=box)
    if last_word and os.environ.get('CAPTIONS') == '1':
        caption(out, last_word)
    # quick fade-in at very start
    if t_global < 0.25:
        out = Image.blend(Image.new("RGB", (OW, OH)), out, t_global / 0.25)
    return out


def render_scene(i):
    tl = load_timeline()[i]
    sc = SCENES[i]
    n = int(round((tl["end"] - tl["start"]) * FPS))
    os.makedirs(os.path.join(HERE, "scenes"), exist_ok=True)
    tmp = os.path.join(HERE, "scenes", f"s{i}.tmp.mp4")
    outp = os.path.join(HERE, "scenes", f"s{i}.mp4")
    p = subprocess.Popen(["ffmpeg", "-v", "error", "-y", "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", f"{OW}x{OH}",
                          "-r", str(FPS), "-i", "-", "-c:v", "libx264", "-crf", "18", "-preset", "veryfast",
                          "-pix_fmt", "yuv420p", tmp], stdin=subprocess.PIPE)
    start_f = int(round(tl["start"] * FPS))
    for f in range(n):
        t = (start_f + f) / FPS
        p.stdin.write(frame(i, sc, t, tl).tobytes())
    p.stdin.close()
    if p.wait() == 0:
        os.replace(tmp, outp)
    return outp


def still(i, frac, path):
    tl = load_timeline()[i]
    t = tl["start"] + (tl["end"] - tl["start"]) * frac
    frame(i, SCENES[i], t, tl).save(path)


if __name__ == "__main__":
    if sys.argv[1] == "still":
        still(int(sys.argv[2]), float(sys.argv[3]), sys.argv[4])
    elif sys.argv[1] == "scene":
        print(render_scene(int(sys.argv[2])))
