"""Video 3: 'Pourquoi le drapeau pirate est noir ?' — Bob on the ramparts of a seaside fort."""
import json, math, os, subprocess, sys, random
import numpy as np
from PIL import Image, ImageDraw, ImageFont

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import render as R

HERE = os.path.dirname(os.path.abspath(__file__))
OW, OH, W, H, FPS = R.OW, R.OH, R.W, R.H, R.FPS
INK = R.INK
BOBX = 60             # Bob's feet at x = 840
POLE_X = 1150         # flagpole on the rampart
FLAG_TOP, FLAG_LOW = 860, 1720

SCENES = [
    dict(name="LE DRAPEAU PIRATE", sub="= POURQUOI NOIR ?", cam=(860, 1300, 1.12),
         text="Ahoy, moussaillons ! Aujourd'hui, Capitaine Bob attaque un fort… et vous explique pourquoi le drapeau pirate est noir !"),
    dict(name="DRAPEAU NOIR", sub="= RENDEZ-VOUS, ET VOUS VIVREZ", cam=(650, 1150, 1.4),
         text="Le drapeau noir, c'était un message très simple : rendez-vous, et on vous laisse la vie sauve. Les pirates préféraient éviter la bagarre : un combat, ça abîme le bateau… et le butin."),
    dict(name="DRAPEAU ROUGE", sub="= PAS DE QUARTIER", cam=(650, 1150, 1.4),
         text="Mais si l'équipage d'en face résistait, on hissait le drapeau rouge. Et là, c'était : pas de quartier. Personne ne serait épargné."),
    dict(name="JOLLY ROGER", sub="= « JOLI ROUGE » ?", cam=(650, 1150, 1.4),
         text="D'ailleurs, le nom anglais du drapeau, Jolly Roger, viendrait peut-être du français : le « joli rouge » !"),
    dict(name="EMANUEL WYNN", sub="= PREMIÈRE TÊTE DE MORT (1700)", cam=(650, 1150, 1.4),
         text="Le premier drapeau à tête de mort connu ? Celui d'Emanuel Wynn, un pirate français, en 1700. Tête de mort, os croisés… et un sablier, pour dire : votre temps est compté."),
    dict(name="LA RUSE", sub="= UN FAUX DRAPEAU", cam=(650, 1150, 1.4),
         text="Autre ruse : les pirates ne le hissaient pas tout le temps. Ils naviguaient sous un faux drapeau… et sortaient le noir au dernier moment. Surprise !"),
    dict(name="CAPITAINE BOB", sub="= CONQUÉRANT DU FORT ?", cam=(1000, 1350, 1.12),
         text="Bon, assez parlé. Ce fort est à moi ! Hop… et voilà mon drapeau tout en haut ! … Quoi ?! Qui a remis le drapeau du fort ?! Et toi, quel drapeau pirate tu aurais choisi ? Dis-le en commentaire !"),
]

# finale event fractions (scene 6), tuned to the voice later
EV = dict(pull=0.222, top=0.393, swap=0.441, guard=0.45)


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
else:
    n = int(TL[-1]["end"] * FPS) + 2
    MOUTH = np.zeros(n, int)
    for sc in TL:
        for w, s, e in sc["words"]:
            for f in range(int(s * FPS), int(e * FPS)):
                MOUTH[f] = 2 if (f // 3) % 2 == 0 else 1

STONE = (170, 165, 155)
STONE_D = (135, 130, 122)
STONE_L = (195, 190, 180)


# ------------------------------------------------------------------ décor
def bricks(d, x0, y0, x1, y1, bh=70, bw=150, col=STONE, line=STONE_D):
    d.rectangle([x0, y0, x1, y1], fill=col)
    y, row = y0, 0
    while y < y1:
        d.line([(x0, y), (x1, y)], fill=line, width=5)
        off = (row % 2) * bw / 2
        x = x0 - off
        while x < x1:
            if x > x0:
                d.line([(x, y), (x, min(y + bh, y1))], fill=line, width=5)
            x += bw
        y += bh
        row += 1


def crenels(d, x0, x1, y, mw=110, gap=80, mh=90, col=STONE):
    x = x0
    while x < x1:
        d.rectangle([x, y - mh, min(x + mw, x1), y], fill=col, outline=INK, width=7)
        x += mw + gap


def fort_flag(d, x, y, w=300, h=190, wave=0.0, flip=False):
    # generic fort banner: blue with a yellow tower (invented emblem)
    pts_t, pts_b = [], []
    for i in range(9):
        k = i / 8
        kk = (1 - k) if flip else k
        dy = 14 * math.sin(wave - kk * 5) * kk
        pts_t.append((x + k * w, y + dy))
        pts_b.append((x + k * w, y + h + dy))
    d.polygon(pts_t + pts_b[::-1], fill=(40, 80, 170), outline=INK)
    d.line(pts_t + pts_b[::-1] + [pts_t[0]], fill=INK, width=6)
    mx, my = x + w * 0.5, y + h * 0.5 + 14 * math.sin(wave - 2.5) * 0.5
    d.rectangle([mx - 40, my - 30, mx + 40, my + 55], fill=(250, 210, 70), outline=INK, width=4)
    for dx in (-40, -8, 24):
        d.rectangle([mx + dx, my - 55, mx + dx + 16, my - 30], fill=(250, 210, 70), outline=INK, width=4)
    d.rectangle([mx - 14, my + 15, mx + 14, my + 55], fill=(40, 80, 170))


def pirate_flag(d, x, y, w=300, h=190, wave=0.0, flip=False, col=(20, 20, 22), skull=True, hourglass=False):
    pts_t, pts_b = [], []
    for i in range(9):
        k = i / 8
        kk = (1 - k) if flip else k
        dy = 14 * math.sin(wave - kk * 5) * kk
        pts_t.append((x + k * w, y + dy))
        pts_b.append((x + k * w, y + h + dy))
    d.polygon(pts_t + pts_b[::-1], fill=col, outline=INK)
    d.line(pts_t + pts_b[::-1] + [pts_t[0]], fill=INK, width=6)
    if not skull:
        return
    s = h / 190
    mx, my = x + w * (0.38 if hourglass else 0.5), y + h * 0.45 + 14 * math.sin(wave - 2.5) * 0.5
    bone = (240, 240, 235)
    for sg in (-1, 1):
        d.line([(mx - 75 * s, my + 55 * s * sg + 15 * s), (mx + 75 * s, my - 55 * s * sg + 15 * s)], fill=bone, width=int(16 * s))
    d.ellipse([mx - 45 * s, my - 55 * s, mx + 45 * s, my + 25 * s], fill=bone)
    d.rectangle([mx - 25 * s, my + 10 * s, mx + 25 * s, my + 40 * s], fill=bone)
    d.ellipse([mx - 30 * s, my - 30 * s, mx - 8 * s, my - 6 * s], fill=col)
    d.ellipse([mx + 8 * s, my - 30 * s, mx + 30 * s, my - 6 * s], fill=col)
    if hourglass:
        hx, hy = x + w * 0.78, y + h * 0.5
        d.polygon([(hx - 30 * s, hy - 50 * s), (hx + 30 * s, hy - 50 * s), (hx - 30 * s, hy + 50 * s), (hx + 30 * s, hy + 50 * s)], fill=bone)


_BG = None


def background():
    global _BG
    if _BG is not None:
        return _BG
    im = Image.new("RGB", (W, H))
    d = ImageDraw.Draw(im)
    hor = 1200
    for y in range(hor):
        k = y / hor
        d.line([(0, y), (W, y)], fill=(int(R.lerp(110, 205, k)), int(R.lerp(185, 236, k)), int(R.lerp(238, 252, k))))
    d.rectangle([0, hor, W, 1700], fill=(30, 150, 185))
    d.line([(0, hor), (W, hor)], fill=(20, 115, 155), width=6)
    # Bob's ship anchored offshore (left)
    ship = Image.open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "ship_layer.png"))
    ship = ship.crop(ship.getbbox())
    sh = 260
    ship = ship.resize((int(ship.width * sh / ship.height), sh), Image.LANCZOS)
    im.paste(ship, (40, hor - sh + 40), ship)
    d = ImageDraw.Draw(im)
    d.rectangle([20, hor + 30, 40 + ship.width + 20, hor + 60], fill=(30, 150, 185))
    # round tower (right)
    tx0, tx1, ttop = 1060, 1440, 420
    bricks(d, tx0, ttop, tx1, 1700, bh=80, bw=170)
    d.line([(tx0, ttop), (tx0, 1700)], fill=INK, width=8)
    crenels(d, tx0 - 20, tx1 + 20, ttop, mw=100, gap=70, mh=100)
    d.rectangle([tx0 - 20, ttop - 10, tx1 + 20, ttop + 30], fill=STONE_D, outline=INK, width=7)
    # arrow slit + window
    d.rounded_rectangle([1225, 700, 1265, 880], radius=20, fill=(40, 35, 35), outline=INK, width=5)
    # beam for the hanging sign, fixed to the tower
    d.rectangle([260, 300, 1100, 350], fill=(110, 70, 32), outline=INK, width=8)
    d.polygon([(1060, 350), (1100, 350), (1060, 470)], fill=(110, 70, 32), outline=INK)
    # parapet behind Bob
    bricks(d, 0, 1520, 1060, 1720, bh=65, bw=150)
    crenels(d, -40, 1060, 1520, mw=150, gap=110, mh=110)
    d.line([(0, 1720), (W, 1720)], fill=INK, width=8)
    # rampart walkway (flagstones)
    d.rectangle([0, 1720, W, H], fill=(185, 175, 160))
    y, gap = 1720, 90
    while y < H:
        d.line([(0, y), (W, y)], fill=(150, 140, 125), width=6)
        off = (y // gap) % 2 * 180
        for x in range(off, W, 360):
            d.line([(x, y), (x, y + gap)], fill=(150, 140, 125), width=5)
        gap = int(gap * 1.15)
        y += gap
    # cannon + cannonballs (left foreground)
    d.polygon([(130, 2000), (560, 1880), (590, 1990), (160, 2110)], fill=(60, 60, 65), outline=INK)
    d.line([(130, 2000), (560, 1880), (590, 1990), (160, 2110), (130, 2000)], fill=INK, width=8)
    d.ellipse([540, 1870, 620, 2000], fill=(45, 45, 50), outline=INK, width=7)
    d.ellipse([565, 1905, 600, 1965], fill=(15, 15, 18))
    d.rectangle([160, 2040, 520, 2160], fill=(140, 92, 45), outline=INK, width=7)
    for wx in (230, 450):
        d.ellipse([wx - 75, 2090, wx + 75, 2240], fill=(120, 76, 36), outline=INK, width=8)
        d.ellipse([wx - 18, 2147, wx + 18, 2183], fill=INK)
    for bx, by in ((640, 2240), (740, 2240), (690, 2165), (100, 2300)):
        d.ellipse([bx - 48, by - 48, bx + 48, by + 48], fill=(35, 35, 40), outline=INK, width=6)
        d.ellipse([bx - 30, by - 32, bx - 12, by - 14], fill=(110, 110, 120))
    # flagpole on the rampart
    d.rectangle([POLE_X - 14, FLAG_TOP - 40, POLE_X + 14, 2150], fill=(120, 76, 36), outline=INK, width=6)
    d.ellipse([POLE_X - 26, FLAG_TOP - 70, POLE_X + 26, FLAG_TOP - 18], fill=(225, 185, 70), outline=INK, width=6)
    d.rectangle([POLE_X - 60, 2130, POLE_X + 60, 2180], fill=STONE_D, outline=INK, width=6)
    _BG = im
    return im


def draw_dynamic_bg(d, t):
    for i, (cx, cy, s) in enumerate(((250, 200, 1.0), (900, 130, 0.8), (600, 560, 0.6))):
        x = (cx + t * (22 + 8 * i)) % (W + 600) - 300
        for dx, dy, r in ((0, 0, 70), (70, -30, 85), (150, 0, 70), (75, 25, 70)):
            rr = r * s
            d.ellipse([x + dx * s - rr, cy + dy * s - rr, x + dx * s + rr, cy + dy * s + rr], fill=(250, 252, 255))
    for row, y in enumerate((1260, 1330, 1400)):
        ph = t * (1.2 + row * 0.4) + row
        for x0 in range(-200, 1100, 170):
            x = x0 + 40 * math.sin(ph) + row * 60
            if y < 1250 and x < 700:
                continue
            d.arc([x, y - 12, x + 70, y + 12], 200, 340, fill=(225, 248, 255), width=5)


def guard(d, x, y, p=1.0, grin=True):
    """A fort guard popping up from behind the tower's crenels."""
    if p <= 0:
        return
    s = p
    d.ellipse([x - 120 * s, y - 120 * s, x + 120 * s, y + 120 * s], fill=(248, 225, 205), outline=INK, width=8)
    # morion helmet
    d.chord([x - 140 * s, y - 230 * s, x + 140 * s, y + 10 * s], 180, 360, fill=(200, 205, 215), outline=INK, width=8)
    d.line([(x - 190 * s, y - 108 * s), (x + 190 * s, y - 108 * s)], fill=INK, width=int(26 * s))
    d.line([(x - 185 * s, y - 108 * s), (x + 185 * s, y - 108 * s)], fill=(200, 205, 215), width=int(14 * s))
    d.line([(x, y - 235 * s), (x, y - 150 * s)], fill=INK, width=int(12 * s))
    for ex in (-45, 45):
        d.ellipse([x + ex * s - 13 * s, y - 40 * s, x + ex * s + 13 * s, y - 8 * s], fill=INK)
    d.arc([x - 80 * s, y + 10 * s, x + 80 * s, y + 40 * s], 190, 350, fill=(90, 50, 30), width=int(16 * s))  # moustache
    if grin:
        d.chord([x - 50 * s, y + 25 * s, x + 50 * s, y + 85 * s], 0, 180, fill=(250, 250, 250), outline=INK, width=5)


# ------------------------------------------------------------------ props
def word_box(d, txt, x, y, size, col=(255, 255, 255)):
    R.big_text(d, txt, x, y, size, col=col)


def chest(d, x, y, s=1.0):
    d.rectangle([x - 120 * s, y - 40 * s, x + 120 * s, y + 90 * s], fill=(140, 92, 45), outline=INK, width=7)
    d.chord([x - 120 * s, y - 120 * s, x + 120 * s, y + 40 * s], 180, 360, fill=(160, 105, 50), outline=INK, width=7)
    d.rectangle([x - 20 * s, y - 30 * s, x + 20 * s, y + 20 * s], fill=(225, 185, 70), outline=INK, width=4)
    for k in range(5):
        R.coin(d, x - 80 * s + k * 40 * s, y - 60 * s - (k % 2) * 15 * s, 26 * s)


def draw_props(d, i, ts, dur, t):
    PX, PY = 470, 1080
    wave = t * 4
    if i == 1:
        p = R.pop(ts - dur * 0.105)
        if p:
            pirate_flag(d, PX - 150 * p, PY - 230, 300 * p, 190 * p, wave)
        p2 = R.pop(ts - dur * 0.42)
        if p2:
            word_box(d, "VIE SAUVE", PX, PY + 70, int(84 * p2), col=(140, 230, 120))
        p3 = R.pop(ts - dur * 0.894)
        if p3:
            chest(d, PX, PY + 280, 0.9 * p3)
    if i == 2:
        p = R.pop(ts - dur * 0.382)
        if p:
            pirate_flag(d, PX - 150 * p, PY - 230, 300 * p, 190 * p, wave, col=(200, 30, 35), skull=False)
        p2 = R.pop(ts - dur * 0.638)
        if p2:
            word_box(d, "PAS DE QUARTIER", PX, PY + 70, int(58 * p2), col=(255, 110, 100))
    if i == 3:
        word_box(d, "JOLI ROUGE", PX, PY - 140, 96, col=(255, 110, 100))
        p = R.pop(ts - dur * 0.429)
        if p:
            d.line([(PX, PY - 70), (PX, PY + 20)], fill=INK, width=14)
            d.polygon([(PX - 35, PY + 10), (PX + 35, PY + 10), (PX, PY + 60)], fill=INK)
            word_box(d, "JOLLY ROGER", PX, PY + 130, int(96 * p))
    if i == 4:
        word_box(d, "1700", PX, PY - 300, 140, col=(255, 230, 80))
        p = R.pop(ts - dur * 0.528)
        if p:
            pirate_flag(d, PX - 190 * p, PY - 170, 380 * p, 220 * p, wave, hourglass=True)
        p2 = R.pop(ts - dur * 0.859)
        if p2:
            word_box(d, "TIC TAC…", PX, PY + 150, int(84 * p2))
    if i == 5:
        swap = ts > dur * 0.646
        if not swap:
            # innocent white flag with a blue stripe
            pts = [(PX - 150, PY - 200), (PX + 150, PY - 200), (PX + 150, PY - 10), (PX - 150, PY - 10)]
            d.polygon(pts, fill=(245, 245, 240), outline=INK)
            d.line(pts + [pts[0]], fill=INK, width=6)
            d.rectangle([PX - 150, PY - 125, PX + 150, PY - 85], fill=(60, 110, 200))
            word_box(d, "INNOCENT", PX, PY + 70, 70, col=(200, 230, 255))
        else:
            pirate_flag(d, PX - 150, PY - 200, 300, 190, wave)
            p = R.pop(ts - dur * 0.646)
            word_box(d, "SURPRISE !", PX, PY + 70, int(96 * p))


# ------------------------------------------------------------------ expressions
SCHED = {
    0: [(0.00, "up", "up"), (0.25, None, "up"), (0.54, "point", "angry")],
    1: [(0.00, "point", None), (0.42, "up", "up"), (0.53, "shrug", None), (0.89, "point", "up")],
    2: [(0.00, "chin", "angry"), (0.38, "point", "angry"), (0.64, "up", "angry"), (0.85, None, "angry")],
    3: [(0.00, "chin", "up"), (0.43, "point", "up")],
    4: [(0.00, "chin", None), (0.53, "point", "up"), (0.86, "shrug", "angry")],
    5: [(0.00, "chin", "angry"), (0.33, "point", None), (0.88, "up", "up")],
}


def expression(i, ts, dur, t):
    st, pose, brows = {}, None, None
    for f, p, b in SCHED.get(i, []):
        if ts >= f * dur:
            pose, brows = p, b
    if pose:
        st["pose"] = pose
    if brows:
        st["brows"] = brows
    if (t % 3.3) < 0.12:
        st["blink"] = True
    hop = 45 * math.sin(math.pi * ts / 0.45) if ts < 0.45 else 0.0
    if pose == "up":
        hop = max(hop, 25 * abs(math.sin(t * 6)))
    return st, hop


def bob_layer(st, t):
    lay = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    R.draw_bob(ImageDraw.Draw(lay), st, t)
    return lay


# ------------------------------------------------------------------ frame
def frame(i, t):
    sc, tl = SCENES[i], TL[i]
    start, end = tl["start"], tl["end"]
    dur, ts = end - start, t - start
    im = background().copy()
    d = ImageDraw.Draw(im)
    draw_dynamic_bg(d, t)
    wave = t * 4
    # flag on the rampart pole
    fy = FLAG_TOP
    flag_kind = "fort"
    if i == 6:
        f_pull, f_top, f_swap = EV["pull"] * dur, EV["top"] * dur, EV["swap"] * dur
        if ts < f_pull:
            flag_kind = "fort"
        elif ts < f_top:
            flag_kind = "pirate"
            fy = R.lerp(FLAG_LOW, FLAG_TOP, R.ease((ts - f_pull) / (f_top - f_pull)))
        elif ts < f_swap:
            flag_kind = "pirate"
        else:
            flag_kind = "fort"
    if flag_kind == "fort":
        fort_flag(d, POLE_X + 14, fy, w=260, h=170, wave=wave)
    else:
        pirate_flag(d, POLE_X + 14, fy, w=260, h=170, wave=wave)
    # guard peeking from behind the tower crenel (scene 6)
    if i == 6 and ts > EV["guard"] * dur:
        gp = R.ease((ts - EV["guard"] * dur) / 0.4)
        gy = R.lerp(560, 330, gp)
        guard(d, 1310, gy, 0.75)
        # tower merlon in front of the guard's chin
        d.rectangle([1200, 320, 1420, 430], fill=STONE, outline=INK, width=7)
        if gp >= 1:
            wv = 40 * math.sin(ts * 10)
            d.line([(1210, 330), (1140 + wv, 200)], fill=INK, width=16)
            d.ellipse([1110 + wv, 160, 1170 + wv, 220], fill=(248, 225, 205), outline=INK, width=5)
    # sign
    s = R.sign_image(sc["name"], sc["sub"])
    drop = R.ease(ts / 0.35)
    yoff = R.lerp(-650, 0, drop) + (18 * math.sin(ts * 18) * math.exp(-ts * 5) if ts > 0.35 else 0)
    ang = 7 * math.sin(ts * 4.0) * math.exp(-ts * 1.6) + 0.8 * math.sin(ts * 1.7)
    rs = s.rotate(ang, resample=Image.BICUBIC, expand=True, center=(s.width / 2, 0))
    im.paste(rs, (int(680 - rs.width / 2), int(345 + yoff - (rs.height - s.height) / 2)), rs)
    d = ImageDraw.Draw(im)
    # Bob
    fi = int(round(t * FPS))
    m = int(MOUTH[fi]) if fi < len(MOUTH) else 0
    st = {"mouth_open": m > 0, "mouth_level": m}
    ex, hop = expression(i, ts, dur, t)
    st.update(ex)
    if i == 6:
        f_pull, f_top, f_swap = EV["pull"] * dur, EV["top"] * dur, EV["swap"] * dur
        if ts < f_pull:
            st.update(pose="point", brows="angry")
        elif ts < f_top:
            st.update(pose="up", brows="angry")
            hop = 0
        elif ts < f_swap:
            st.update(pose="up", brows="up")
            hop = 30 * abs(math.sin(t * 7))
        else:
            st.update(pose="shrug", brows="angry", sweat=True)
            hop = 0
            if ts > f_swap + 2.63:
                st.update(pose="chin", brows="sad", sweat=False)
    lay = bob_layer(st, t)
    im.paste(lay, (BOBX, -int(hop)), lay)
    d = ImageDraw.Draw(im)
    # rope from Bob's raised hand to the pole while hoisting
    if i == 6 and EV["pull"] * dur <= ts < EV["top"] * dur:
        hx_, hy_ = 780 + BOBX, 2150 - 1000 - int(hop)
        d.line([(hx_ + 330, hy_ - 160), (POLE_X, fy + 20)], fill=(150, 110, 60), width=8)
    if i == 6 and EV["top"] * dur <= ts < EV["swap"] * dur:
        R.big_text(d, "VICTOIRE !", 470, 1150, int(110 * (R.pop(ts - EV["top"] * dur) or 1)), col=(255, 230, 80))
    if i == 6 and ts >= EV["swap"] * dur:
        R.big_text(d, "?!", 380, 1100, int(170 * (R.pop(ts - EV["swap"] * dur) or 1)), col=(255, 255, 255))
    draw_props(d, i, ts, dur, t)
    # camera
    tx, ty, tz = sc["cam"]
    if i == 0:
        k1 = R.ease(ts / dur)
    elif i == 6:
        k1 = 0.0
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
