# « La vie de Bob » épisode 3 (Rio, 1711) — rendu « décor vivant » (images réalistes animées en code + 3 clips Kling).
# python3 render_ep3.py <dossier_images> <words.json> <dossier_clips> <sortie_muette.mp4> [debut fin]   (clips : kNN.mp4)
# Images : pNN.png (plans), cNN.png (détourages RGBA). Sortie 1080×1920, 30 i/s.
import sys, os, math, json, subprocess
import numpy as np, cv2
from PIL import Image, ImageDraw, ImageFont

W, H, FPS = 1080, 1920, 30
IMG, WORDS, CLIPS, OUT = sys.argv[1:5]
KLING = None
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
T0 = float(sys.argv[5]) if len(sys.argv) > 5 else 0.0
T1 = float(sys.argv[6]) if len(sys.argv) > 6 else None
HERE = os.path.dirname(os.path.abspath(__file__))
FONT = os.path.join(HERE, '..', 'fonts', 'Poppins-900.ttf')
FONT8 = os.path.join(HERE, '..', 'fonts', 'Poppins-800.ttf')
words = json.load(open(WORDS))
TOTAL = round(words['duration'] + 0.45, 2)
rng = np.random.default_rng(5)
YEL = (255, 214, 0)

# ---------------------------------------------------------------- plans
# cam: (zoom, cx, cy) au début et à la fin (cx, cy en fraction de l'image) ; fg: parallaxe du détourage
S = [
 dict(t=0.00, kind='clip', k='k01', off=0, spd=1, cam=[(1.0, .50, .50), (1.06, .50, .48)], drop=1, beats=[(2.55, (1.22, .44, .36))]),
 dict(t=4.55, p='09', cam=[(1.04, .50, .45), (1.16, .52, .40)], fx=['water', 'clouds', 'warm']),
 dict(t=7.30, p='02', c='02', cam=[(1.06, .50, .55), (1.16, .52, .52)], fgz=.06, fx=['water', 'clouds', 'warm'], beats=[(9.16, (1.30, .30, .40))]),
 dict(t=11.45, p='03', cam=[(1.04, .55, .50), (1.18, .58, .46)], fx=['water', 'clouds', 'rays', 'warm'], sun=(.55, .26), rs=.18),
 dict(t=15.35, p='04', cam=[(1.04, .50, .50), (1.20, .58, .40)], fx=['clouds', 'warm'], beats=[(17.60, (1.32, .62, .36))]),
 dict(t=19.65, kind='clip', k='k05', off=0, spd=.85, cam=[(1.02, .50, .50), (1.10, .50, .52)], fx=['cool']),
 dict(t=23.50, p='06', cam=[(1.10, .45, .45), (1.26, .42, .42)], fx=['smoke', 'cool'], puffs=[(25.63, .40, .30), (26.11, .52, .33), (26.60, .30, .29)],
      flash=[25.63, 26.11, 26.60], shake=[25.63, 26.60]),
 dict(t=27.15, p='07', c='07', cam=[(1.06, .50, .55), (1.22, .50, .58)], fgz=.07, fx=['smoke', 'dark'], flash=[28.09, 29.29], shake=[28.09, 29.29], debris=28.09),
 dict(t=30.50, p='08', c='08', cam=[(1.10, .50, .40), (1.32, .52, .30)], fgz=.05, fx=['smoke', 'red'], red=33.34, shake=[30.62]),
 dict(t=34.05, p='09', cam=[(1.55, .42, .80), (1.35, .45, .74)], fx=['clouds', 'warm'], flash=[34.15]),
 dict(t=36.60, p='10', cam=[(1.02, .50, .52), (1.32, .36, .50)], fx=['rays', 'dust', 'warm'], sun=(.80, .30), rs=.26),
 dict(t=39.70, kind='clip', k='k10', off=0, spd=1, cam=[(1.25, .36, .50), (1.32, .36, .50)], fx=['warm']),
 dict(t=44.15, kind='clip', k='k10', off=4.5, spd=.1, cam=[(1.75, .37, .46), (1.95, .37, .45)], fx=['warm']),
 dict(t=46.40, p='11', c='11', cam=[(1.04, .48, .50), (1.14, .40, .44)], fgz=.05, fx=['rays', 'warm'], sun=(.55, .20), rs=.2, shake=[46.76]),
 dict(t=49.60, p='11', c='11', cam=[(1.40, .50, .38), (1.60, .52, .36)], fgz=.04, fx=['rays', 'warm'], sun=(.55, .20), rs=.2),
 dict(t=53.50, kind='clip', k='k01', off=1.5, spd=.6, cam=[(1.0, .50, .50), (1.06, .52, .50)], drop=1, fx=['warm']),
 dict(t=57.60, kind='clip', k='k10', off=.3, spd=.9, cam=[(1.20, .38, .50), (1.30, .37, .50)], fx=['warm']),
 dict(t=60.30, p='01', cam=[(1.0, .50, .50), (1.10, .56, .50)], drop=1, fx=['flicker', 'warm']),
]
for i, s in enumerate(S): s['t1'] = S[i + 1]['t'] if i + 1 < len(S) else TOTAL

# ---------------------------------------------------------------- textes à l'écran
def txt_img(text, size, fill=(255, 255, 255), stroke=10, font=FONT, colors=None):
    f = ImageFont.truetype(font, size)
    parts = colors or [(text, fill)]
    widths = [f.getbbox(p)[2] - f.getbbox(p)[0] for p, _ in parts]
    sp = f.getbbox(' ')[2]
    tw = sum(f.getlength(p) for p, _ in parts) + sp * (len(parts) - 1)
    asc, desc = f.getmetrics()
    im = Image.new('RGBA', (int(tw + 4 * stroke + 8), asc + desc + 4 * stroke), (0, 0, 0, 0))
    d = ImageDraw.Draw(im); x = 2 * stroke + 4
    for p, col in parts:
        d.text((x, 2 * stroke), p, font=f, fill=col, stroke_width=stroke, stroke_fill=(0, 0, 0))
        x += f.getlength(p) + sp
    return np.asarray(im).astype(np.float32) / 255

def panel_img(text, size, bg=(20, 14, 8), fg=(255, 236, 190), pad=28, border=(214, 168, 70)):
    f = ImageFont.truetype(FONT, size)
    tw = f.getlength(text); asc, desc = f.getmetrics()
    w, h = int(tw + 2 * pad), int(asc + desc + pad * 1.2)
    im = Image.new('RGBA', (w + 12, h + 12), (0, 0, 0, 0)); d = ImageDraw.Draw(im)
    d.rounded_rectangle((6, 6, w + 6, h + 6), radius=18, fill=bg + (235,), outline=border + (255,), width=5)
    d.text((6 + pad, 6 + pad * 0.45), text, font=f, fill=fg)
    return np.asarray(im).astype(np.float32) / 255

def bubble_img(text, size, edge=(0, 0, 0), ink=(20, 20, 20)):
    f = ImageFont.truetype(FONT, size)
    tw = f.getlength(text); asc, desc = f.getmetrics(); pad = 34
    w, h = int(tw + 2 * pad), int(asc + desc + pad * 1.3)
    im = Image.new('RGBA', (w + 20, h + 70), (0, 0, 0, 0)); d = ImageDraw.Draw(im)
    d.rounded_rectangle((10, 10, w + 10, h + 10), radius=40, fill=(255, 255, 255, 250), outline=edge + (255,), width=8)
    d.polygon([(60, h + 4), (130, h + 4), (55, h + 60)], fill=(255, 255, 255, 250), outline=edge + (255,))
    d.line([(60, h + 8), (55, h + 60), (130, h + 8)], fill=edge + (255,), width=8)
    d.rectangle((62, h + 2, 126, h + 9), fill=(255, 255, 255, 250))
    d.text((10 + pad, 10 + pad * 0.5), text, font=f, fill=ink)
    return np.asarray(im).astype(np.float32) / 255

def button_img(text, size):
    f = ImageFont.truetype(FONT, size)
    tw = f.getlength(text); asc, desc = f.getmetrics(); pad = 40
    w, h = int(tw + 2 * pad), int(asc + desc + pad)
    im = Image.new('RGBA', (w + 12, h + 12), (0, 0, 0, 0)); d = ImageDraw.Draw(im)
    d.rounded_rectangle((6, 6, w + 6, h + 6), radius=h // 2, fill=(230, 30, 40, 255), outline=(255, 255, 255, 255), width=6)
    d.text((6 + pad, 6 + pad * 0.4), text, font=f, fill=(255, 255, 255))
    return np.asarray(im).astype(np.float32) / 255

# (début, fin, image, x centre, y centre, rayé à t, style d'apparition)
GRN = (60, 200, 70); RED = (255, 70, 50)
POP = [
 (0.0, 2.50, txt_img('SOUS SON', 132, stroke=12), 540, 150, None, 'slam2'),
 (0.0, 2.50, txt_img('BANDEAU ?', 156, fill=YEL, stroke=13), 540, 305, None, 'slam2'),
 (0.30, 2.50, panel_img('LA VIE DE BOB · ÉPISODE 3', 40), 540, 1700, None, 'pop'),
 (4.62, 7.25, panel_img('RIO DE JANEIRO · 1711', 62), 540, 300, None, 'pop'),
 (7.40, 11.40, txt_img('BOB, 15 ANS', 110, fill=YEL, stroke=11), 540, 300, None, 'pop'),
 (9.16, 11.40, panel_img('SAINT-MALO', 58), 540, 450, None, 'pop'),
 (12.84, 15.30, txt_img('15 NAVIRES', 120, stroke=11), 540, 290, None, 'slam'),
 (14.44, 15.30, txt_img('6 000 HOMMES', 120, fill=YEL, stroke=11), 540, 440, None, 'slam'),
 (15.40, 19.60, panel_img('DUGUAY-TROUIN', 62), 540, 290, None, 'pop'),
 (16.41, 19.60, txt_img('DÉLIVRER', 116, fill=YEL, stroke=11), 540, 450, None, 'pop'),
 (17.60, 19.60, txt_img('LES PRISONNIERS', 92, stroke=10), 540, 580, None, 'pop'),
 (19.86, 23.45, panel_img('12 SEPTEMBRE 1711', 64), 540, 300, None, 'pop'),
 (25.63, 27.10, txt_img('FEU !', 170, fill=RED, stroke=13), 560, 300, None, 'slam'),
 (28.09, 30.45, txt_img('BOUM !', 190, fill=RED, stroke=14), 540, 300, None, 'slam'),
 (35.43, 36.55, txt_img('RIO EST PRISE !', 104, fill=YEL, stroke=11), 540, 300, None, 'slam'),
 (34.15, 36.55, panel_img('21 SEPTEMBRE 1711', 56), 540, 470, None, 'pop'),
 (37.04, 39.65, panel_img('UNE MAISON VIDE…', 60), 540, 300, None, 'pop'),
 (39.83, 40.80, bubble_img('LADRÃO !', 92, edge=GRN), 720, 330, None, 'pop'),
 (40.84, 42.20, bubble_img('LADRÃO !!', 104, edge=GRN), 700, 330, None, 'pop'),
 (42.28, 44.10, txt_img('LADRÃO', 120, fill=GRN, stroke=11), 540, 290, None, 'slam'),
 (42.60, 44.10, txt_img('= VOLEUR !', 120, fill=YEL, stroke=11), 540, 440, None, 'slam'),
 (44.39, 46.35, txt_img('VERT', 120, fill=GRN, stroke=11), 540, 290, None, 'pop'),
 (45.56, 46.35, txt_img('AILES ROUGES', 104, fill=RED, stroke=11), 540, 430, None, 'pop'),
 (46.76, 48.40, txt_img('AÏE !', 170, fill=RED, stroke=13), 760, 300, None, 'slam'),
 (51.49, 53.45, txt_img('− 1 ŒIL', 130, fill=RED, stroke=12), 540, 290, None, 'slam'),
 (52.79, 53.45, txt_img('+ 1 COCO', 140, fill=GRN, stroke=12), 540, 450, None, 'slam'),
 (53.55, 57.55, bubble_img("L'ŒIL OU LE PERROQUET ?", 62), 540, 200, None, 'pop'),
 (57.65, 60.25, txt_img('ENVOIE ÇA', 112, stroke=11), 540, 290, None, 'pop'),
 (58.33, 60.25, txt_img('À TON POTE BAVARD', 84, fill=YEL, stroke=9), 540, 430, None, 'pop'),
 (60.33, 64.45, panel_img("ÉPISODE 4 : LA BOUCLE D'OREILLE", 46), 540, 230, None, 'pop'),
 (62.93, 64.45, button_img('ABONNE-TOI', 80), 540, 1660, None, 'pop'),
]

# ---------------------------------------------------------------- sous-titres (2–3 mots, mot clé en jaune)
SUBMAP = {('mille', 'sept', 'cent', 'onze.'): '1711.', ('six', 'mille'): '6 000', ('Voleur',): '« VOLEUR »'}
NUM = {'douze': '12', 'quinze': '15', 'Neuf': '9'}
KEY = {'bandeau', 'trou…', 'rio', '1711', '15', 'saint-malo', 'duguay-trouin', 'brésil', '6 000', 'délivrer', '12', 'brouillard',
       'canons', 'boulet', 'explose', 'éclat', "l'œil", 'rouge', '9', 'voix…', '« voleur »', 'perroquet', 'mordu', 'œil…', 'coco',
       "l'œil", 'mot', 'pote', 'boucle', 'abonne-toi'}
toks = []
ws = [x for x in words['words'] if x.get('who') != 'coco']; i = 0
while i < len(ws):
    hit = False
    for k, v in SUBMAP.items():
        if tuple(x['text'] for x in ws[i:i + len(k)]) == k:
            toks.append(dict(text=v, start=ws[i]['start'], end=ws[i + len(k) - 1]['end'])); i += len(k); hit = True; break
    if not hit:
        x = dict(ws[i]); x['text'] = NUM.get(x['text'], x['text']); toks.append(x); i += 1
chunks = []; cur = []
for j, x in enumerate(toks):
    cur.append(x)
    nxt = toks[j + 1] if j + 1 < len(toks) else None
    endp = x['text'][-1] in '.,?!…:' or (nxt and nxt['start'] - x['end'] > 0.3)
    if len(cur) >= 3 or endp or (len(cur) == 2 and len(cur[0]['text'] + cur[1]['text']) > 14) or nxt is None:
        chunks.append(cur); cur = []
SUBS = []
for k, c in enumerate(chunks):
    t0 = c[0]['start']; t1 = c[-1]['end'] + 0.12
    if k + 1 < len(chunks): t1 = min(t1 + 0.25, chunks[k + 1][0]['start'])
    parts = []
    for x in c:
        raw = x['text'].strip('.,?!:'); disp = raw.upper() if not raw.startswith('«') else raw
        parts.append((disp, YEL if raw.lower().rstrip('…') in KEY else (255, 255, 255)))
    SUBS.append((t0, t1, txt_img(' '.join(p for p, _ in parts), 88, stroke=9, font=FONT, colors=parts)))

# ---------------------------------------------------------------- outils d'image
def load(name, rgba=False):
    im = Image.open(os.path.join(IMG, name)).convert('RGBA' if rgba else 'RGB')
    return np.asarray(im).astype(np.float32) / 255

def inpaint_bg(src, alpha):
    h0, w0 = src.shape[:2]
    m = (alpha > 0.05).astype(np.uint8) * 255
    m = cv2.dilate(m, np.ones((41, 41), np.uint8))
    sm = 0.25
    small = cv2.resize((src * 255).astype(np.uint8), None, fx=sm, fy=sm, interpolation=cv2.INTER_AREA)
    ms = cv2.resize(m, (small.shape[1], small.shape[0]), interpolation=cv2.INTER_NEAREST)
    fill = cv2.inpaint(small, ms, 9, cv2.INPAINT_TELEA)
    fill = cv2.GaussianBlur(fill, (0, 0), 3)
    fill = cv2.resize(fill, (w0, h0), interpolation=cv2.INTER_CUBIC).astype(np.float32) / 255
    mk = cv2.GaussianBlur(m.astype(np.float32) / 255, (0, 0), 6)[..., None]
    return src * (1 - mk) + fill * mk

def cam_matrix(h0, w0, z, cx, cy, rot=0.0):
    k = H / h0 * z
    k = max(k, W / w0 * 1.001)
    tx = W / 2 - cx * w0 * k; ty = H / 2 - cy * h0 * k
    tx = min(0, max(W - w0 * k, tx)); ty = min(0, max(H - h0 * k, ty))
    M = np.float32([[k, 0, tx], [0, k, ty]])
    if rot:
        R = cv2.getRotationMatrix2D((W / 2, H / 2), rot, 1.0 + abs(rot) * 0.02)
        M = (np.vstack([R, [0, 0, 1]]) @ np.vstack([M, [0, 0, 1]]))[:2].astype(np.float32)
    return M

def fg_matrix(M, anchor, s, d):
    A = np.float32([[s, 0, anchor[0] * (1 - s) + d[0]], [0, s, anchor[1] * (1 - s) + d[1]], [0, 0, 1]])
    return (np.vstack([M, [0, 0, 1]]) @ A)[:2].astype(np.float32)

def noise(sz, sig):
    n = rng.random((sz, sz)).astype(np.float32)
    n = cv2.GaussianBlur(np.tile(n, (3, 3)), (0, 0), sig)[sz:2 * sz, sz:2 * sz]
    return (n - n.min()) / (n.max() - n.min())
N1 = noise(256, 10); N2 = noise(256, 5); N3 = noise(256, 3)
TILE = {}
def smoke_layer(N, sc, vx, vy, amp, t):
    k = int(256 * sc)
    key = (id(N), k)
    if key not in TILE: TILE[key] = np.tile(cv2.resize(N, (k, k)), (H // k + 2, W // k + 2))
    big = TILE[key]; ox, oy = int(vx * t) % k, int(vy * t) % k
    return np.clip((big[oy:oy + H, ox:ox + W] - 0.45) * 2.2, 0, 1) * amp
yy, xx = np.mgrid[0:H, 0:W].astype(np.float32)
VIG = np.clip(1 - 0.42 * (((xx - W / 2) / (W * 0.75)) ** 2 + ((yy - H / 2) / (H * 0.75)) ** 2), 0, 1)[..., None]
VIG2 = np.clip(1 - 1.1 * (((xx - W / 2) / (W * 0.7)) ** 2 + ((yy - H * 0.45) / (H * 0.6)) ** 2), 0, 1)[..., None]
DEB = rng.random((26, 4)).astype(np.float32)
DROP = 360
GRAIN = [rng.normal(0, 0.012, (H, W, 1)).astype(np.float32) for _ in range(6)]
P = rng.random((160, 4)).astype(np.float32)
SPK = rng.random((60, 3)).astype(np.float32)

def scroll(N, sc, vx, vy, t):
    k = int(256 * sc); key = (id(N), k)
    if key not in TILE: TILE[key] = np.tile(cv2.resize(N, (k, k)), (H // k + 2, W // k + 2))
    ox, oy = int(vx * t) % k, int(vy * t) % k
    return TILE[key][oy:oy + H, ox:ox + W]
RAYN = rng.random(720).astype(np.float32)
RAYN = cv2.GaussianBlur(np.tile(RAYN, 3)[None, :], (0, 0), 3)[0, 720:1440]
def rays(sx, sy, t, strength):
    ang = (np.arctan2(yy - sy, xx - sx) / (2 * np.pi) * 720 + t * 6) % 720
    r = np.sqrt((xx - sx) ** 2 + (yy - sy) ** 2)
    v = RAYN[ang.astype(np.int32) % 720]; v = np.clip((v - 0.45) * 3, 0, 1)
    return (v * np.exp(-r / (H * 0.55)) * strength)[..., None]
RAYCACHE = {}
def handheld(t):
    return (5 * math.sin(t * 0.9) + 3 * math.sin(t * 2.3 + 1), 4 * math.sin(t * 1.1 + 2) + 2 * math.sin(t * 2.9), 0.25 * math.sin(t * 0.7 + 0.5))
CUTS = []

def paste(img, ov, cx, cy, sc=1.0, alpha=1.0):
    if sc <= 0.02 or alpha <= 0: return
    oh, ow = ov.shape[:2]
    if abs(sc - 1) > 1e-3: ov = cv2.resize(ov, (max(1, int(ow * sc)), max(1, int(oh * sc))), interpolation=cv2.INTER_LINEAR)
    oh, ow = ov.shape[:2]
    x0, y0 = int(cx - ow / 2), int(cy - oh / 2)
    xa, ya, xb, yb = max(0, x0), max(0, y0), min(W, x0 + ow), min(H, y0 + oh)
    if xa >= xb or ya >= yb: return
    o = ov[ya - y0:yb - y0, xa - x0:xb - x0]
    a = o[..., 3:4] * alpha
    img[ya:yb, xa:xb] = img[ya:yb, xa:xb] * (1 - a) + o[..., :3] * a

def pop_scale(dt, style):
    if dt < 0: return 0
    if style == 'slam2':  # accroche : lisible dès la 1re image
        return 1 + 0.12 * math.exp(-dt * 10)
    if style == 'slam':  # arrive grand puis se pose
        return 1 + 1.2 * math.exp(-dt * 14) if dt < 0.5 else 1.0
    u = min(1, dt / 0.22)
    return u * (1 + 0.25 * math.sin(u * math.pi))

def ease(u): return u * u * (3 - 2 * u)

# ---------------------------------------------------------------- préparation des plans
cache = {}
def prep(s):
    key = (s['p'], s.get('c'))
    if key in cache: return cache[key]
    src = load(f"p{s['p']}.png")
    d = dict(src=src)
    if s.get('c'):
        cut = load(f"c{s['c']}.png", rgba=True)
        a = cut[..., 3].copy()
        n, lab, st, _ = cv2.connectedComponentsWithStats((a > 0.15).astype(np.uint8), 8)
        if n > 2:
            keep = [i for i in range(1, n) if st[i, 4] > 0.25 * st[1:, 4].max()]
            m = np.isin(lab, keep).astype(np.uint8)
            m = cv2.dilate(m, np.ones((15, 15), np.uint8)).astype(np.float32)
            a *= m; cut[..., 3] = a
        d['bg'] = inpaint_bg(src, a); d['fg'] = cut[..., :3]; d['a'] = a
        ys, xs = np.nonzero(a > 0.5)
        d['anchor'] = (float(xs.mean()), float(ys.max()))
    hsv = cv2.cvtColor((src * 255).astype(np.uint8), cv2.COLOR_RGB2HSV_FULL).astype(np.float32)
    Hh, Ss, Vv = hsv[..., 0] * 360 / 256, hsv[..., 1] / 255, hsv[..., 2] / 255
    wm = ((Hh > 165) & (Hh < 230) & (Ss > 0.22) & (Vv > 0.18)).astype(np.float32)
    wm[: int(0.25 * src.shape[0])] = 0                      # pas le ciel
    if 'a' in d: wm *= (d['a'] < 0.05)
    d['water'] = cv2.GaussianBlur(cv2.morphologyEx(wm, cv2.MORPH_OPEN, np.ones((9, 9), np.uint8)), (0, 0), 4)
    sky = ((Vv > 0.55) & (Ss < 0.45) & ((Hh > 180) & (Hh < 240) | (Ss < 0.12))).astype(np.float32)
    sky[int(0.40 * src.shape[0]):] = 0
    d['sky'] = cv2.GaussianBlur(cv2.morphologyEx(sky, cv2.MORPH_OPEN, np.ones((15, 15), np.uint8)), (0, 0), 6)
    if 'a' in d: d['sky'] *= (cv2.dilate(d['a'], np.ones((25, 25), np.uint8)) < 0.05)
    cache[key] = d
    return d

kl = None
def kling_frames():
    global kl
    if kl is None:
        cmd = ['ffmpeg', '-v', 'error', '-i', KLING, '-vf', f'scale={W}:{H}:force_original_aspect_ratio=increase,crop={W}:{H}',
               '-r', str(FPS), '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-']
        raw = subprocess.run(cmd, capture_output=True).stdout
        kl = np.frombuffer(raw, np.uint8).reshape(-1, H, W, 3)
    return kl

# ---------------------------------------------------------------- clips Kling (un seul en mémoire à la fois)
CL = {}; FLOW = {}; CFPS = {}
DIS = cv2.DISOpticalFlow_create(cv2.DISOPTICAL_FLOW_PRESET_MEDIUM)
def clip_frames(name):
    if name not in CL:
        CL.clear(); FLOW.clear()
        path = os.path.join(CLIPS, name + '.mp4')
        wh = subprocess.run(['ffprobe', '-v', 'error', '-select_streams', 'v:0', '-show_entries', 'stream=width,height', '-of', 'csv=p=0', path],
                            capture_output=True, text=True).stdout.strip().split(',')
        cw, ch = int(wh[0]), int(wh[1])
        fr_s = subprocess.run(['ffprobe', '-v', 'error', '-select_streams', 'v:0', '-show_entries', 'stream=r_frame_rate', '-of', 'csv=p=0', path],
                              capture_output=True, text=True).stdout.strip().split('/')
        CFPS[name] = float(fr_s[0]) / float(fr_s[1] if len(fr_s) > 1 else 1)
        raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', path, '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-'], capture_output=True).stdout
        fr = np.frombuffer(raw, np.uint8).reshape(-1, ch, cw, 3)
        CL[name] = fr
    return CL[name]
def clip_img(s, lt):
    fr = clip_frames(s['k']); n = len(fr)
    fi = float(np.clip((s.get('off', 0) + s.get('spd', 1) * lt) * CFPS[s['k']], 0, n - 1))
    i0 = int(fi); i1 = min(i0 + 1, n - 1); a = fi - i0
    f0 = fr[i0].astype(np.float32) / 255
    if a < 0.04 or i1 == i0: return f0
    f1 = fr[i1].astype(np.float32) / 255
    key = (s['k'], i0)
    if key not in FLOW:                      # image intermédiaire par flux optique (ralenti fluide)
        g0 = cv2.cvtColor(cv2.resize(fr[i0], None, fx=.5, fy=.5), cv2.COLOR_RGB2GRAY)
        g1 = cv2.cvtColor(cv2.resize(fr[i1], None, fx=.5, fy=.5), cv2.COLOR_RGB2GRAY)
        fl = DIS.calc(g0, g1, None)
        FLOW[key] = cv2.resize(fl, (f0.shape[1], f0.shape[0])) * 2
        if len(FLOW) > 4: FLOW.pop(next(iter(FLOW)))
    fl = FLOW[key]; ch, cw = f0.shape[:2]
    gy, gx = np.mgrid[0:ch, 0:cw].astype(np.float32)
    w0 = cv2.remap(f0, gx - a * fl[..., 0], gy - a * fl[..., 1], cv2.INTER_LINEAR, borderMode=cv2.BORDER_REFLECT)
    w1 = cv2.remap(f1, gx + (1 - a) * fl[..., 0], gy + (1 - a) * fl[..., 1], cv2.INTER_LINEAR, borderMode=cv2.BORDER_REFLECT)
    return w0 * (1 - a) + w1 * a

# ---------------------------------------------------------------- rendu d'une image
def frame(t):
    s = next(x for x in reversed(S) if x['t'] <= t + 1e-6)
    lt = t - s['t']; dur = s['t1'] - s['t']; u = min(1, lt / dur); e = ease(u)
    fx = s.get('fx', [])
    # secousse et flash
    shake = 0.0
    for ts in s.get('shake', []):
        if t >= ts: shake += 18 * math.exp(-(t - ts) * 6) * math.sin((t - ts) * 75)
    fl = sum(math.exp(-(t - tf) * 7) for tf in s.get('flash', []) if t >= tf)
    punch = 1 + 0.05 * math.exp(-lt * 12)       # petit coup de zoom à chaque changement de plan
    if s.get('kind') == 'kling':
        kf = kling_frames(); i = min(len(kf) - 1, int(lt * FPS))
        img = kf[i].astype(np.float32) / 255
        z = 1.0 + 0.10 * ease(min(1.0, max(0.0, (t - 0.9) / 0.6)))   # poussée douce (plus de saut de zoom)
        if z > 1.001:
            M = cv2.getRotationMatrix2D((W / 2, H * 0.80), 0, z)
            img = cv2.warpAffine(img, M, (W, H), flags=cv2.INTER_LINEAR, borderMode=cv2.BORDER_REFLECT)
    else:
        if s.get('kind') == 'clip':
            csrc = clip_img(s, lt); d = {}; h0, w0 = csrc.shape[:2]
        else:
            csrc = None; d = prep(s); h0, w0 = d['src'].shape[:2]
        (z0, x0, y0), (z1, x1, y1) = s['cam']
        z, cx, cy = z0 + (z1 - z0) * e, x0 + (x1 - x0) * e, y0 + (y1 - y0) * e
        for tb, (zb, xb, yb) in s.get('beats', []):   # recadrage brusque sur un mot
            if t >= tb:
                v = ease(min(1, (t - tb) / 0.18)); z, cx, cy = z + (zb - z) * v, cx + (xb - cx) * v, cy + (yb - cy) * v
                punch = max(punch, 1 + 0.04 * math.exp(-(t - tb) * 12))
        z *= punch
        hx, hy, hr = handheld(t)
        rot = (0.7 * math.sin(t * 1.3) if 'rock' in fx else 0.0) + hr
        M = cam_matrix(h0, w0, z * 1.02, cx, cy, rot)
        M[0, 2] += shake + hx; M[1, 2] += shake * 0.6 + hy
        base = csrc if csrc is not None else d.get('bg', d['src'])
        if s.get('drop'): M[1, 2] += DROP
        img = cv2.warpAffine(base, M, (W, H), flags=cv2.INTER_LINEAR, borderMode=cv2.BORDER_REPLICATE)
        if s.get('drop'):
            top = cv2.resize(img[DROP:DROP + 120], (W, DROP + 120), interpolation=cv2.INTER_LINEAR)
            top = cv2.GaussianBlur(top, (0, 0), 25) * 0.45
            g = np.clip((yy[:DROP + 120] - (DROP - 60)) / 180, 0, 1)[..., None]
            img[:DROP + 120] = top * (1 - g) + img[:DROP + 120] * g
        if 'water' in fx or 'clouds' in fx or 'splash' in fx:
            mapx = xx.copy(); mapy = yy.copy(); moved = False
            if 'water' in fx:
                Wm = cv2.warpAffine(d['water'], M, (W, H), flags=cv2.INTER_LINEAR)
                if Wm.max() > 0.05:
                    n1 = scroll(N3, 1.2, 40, 14, t) - 0.5; n2 = scroll(N2, 0.8, -25, 30, t) - 0.5
                    depth = np.clip(yy / H, 0.25, 1.0)
                    mapx += (n1 * 9) * Wm * depth; mapy += (np.sin(yy * 0.11 - t * 4.0) * 2.2 + n2 * 7) * Wm * depth
                    moved = True
            if 'clouds' in fx:
                Sm = cv2.warpAffine(d['sky'], M, (W, H), flags=cv2.INTER_LINEAR)
                mapx -= Sm * (12 * lt); mapy += Sm * (scroll(N1, 3.0, 10, 0, t) - 0.5) * 6; moved = True
            if 'splash' in fx:
                sp = np.clip((xx / W - 0.55) * 4, 0, 1) * np.clip(1 - yy / (H * 0.5), 0, 1)
                bright = (img.mean(axis=2) > 0.72).astype(np.float32)
                sp = cv2.GaussianBlur(sp * bright, (0, 0), 5)
                mapy += (scroll(N2, 0.6, 0, 160, t) - 0.5) * 22 * sp; mapx += (scroll(N3, 0.5, 0, 120, t) - 0.5) * 12 * sp; moved = True
            if moved: img = cv2.remap(img, mapx, mapy, cv2.INTER_LINEAR, borderMode=cv2.BORDER_REFLECT)
            if 'water' in fx and Wm.max() > 0.05:      # reflets du soleil qui scintillent sur la houle
                gl = np.clip((scroll(N3, 0.7, 55, 20, t) - 0.62) * 5, 0, 1) * Wm * np.clip(img.mean(axis=2) - 0.35, 0, 1) * 1.4
                img = img + gl[..., None] * np.float32([1.0, 0.97, 0.9])
        flick = 1 + (0.06 * math.sin(t * 9.1) * math.sin(t * 3.3 + 1) if 'flicker' in fx else 0)
        img *= flick
        if 'smoke' in fx:
            s1 = smoke_layer(N1, 4.5, 28, 10, 0.50, t); s2 = smoke_layer(N2, 2.6, 55, -8, 0.36, t)
            sm = np.clip(s1 + s2 * 0.6, 0, 1)[..., None] * (1 + 1.2 * min(1, fl))
            img = img * (1 - sm * 0.5) + np.array([0.95, 0.86, 0.72], np.float32) * sm * 0.62
        for tp, px, py in s.get('puffs', []):          # tirs du fort : flash + bouffée de fumée
            if t >= tp:
                q = t - tp; X, Y = M @ np.float32([px * w0, py * h0, 1])
                r = 24 + 190 * (1 - math.exp(-q * 2.5)); al = math.exp(-q * 0.9)
                g = np.exp(-(((xx - X - 40 * q) ** 2 + (yy - Y + 30 * q) ** 2) / (2 * r * r)))[..., None]
                img = img * (1 - g * 0.8 * al) + np.float32([0.88, 0.86, 0.82]) * g * 0.8 * al
                if q < 0.25:
                    gf = np.exp(-(((xx - X) ** 2 + (yy - Y) ** 2) / (2 * 30 ** 2)))[..., None]
                    img = img + gf * np.float32([1, .75, .35]) * (1 - q / 0.25) * 1.5
        if 'fg' in d:
            sfg = 1 + s.get('fgz', 0.05) * e
            dyb = -abs(math.sin(t * math.pi * 2.6)) * 14 if 'bounce' in fx else 0
            if 'toss' in fx: dyb = -abs(math.sin(t * math.pi * 1.4)) * 30
            Mf = fg_matrix(M, d['anchor'], sfg, (0, dyb / max(1e-3, M[0, 0])))
            Mf[0, 2] += shake * 0.5; Mf[1, 2] += shake * 0.3
            F = cv2.warpAffine(d['fg'], Mf, (W, H), flags=cv2.INTER_LINEAR, borderMode=cv2.BORDER_CONSTANT)
            A = cv2.warpAffine(d['a'], Mf, (W, H), flags=cv2.INTER_LINEAR, borderMode=cv2.BORDER_CONSTANT)[..., None]
            img = img * (1 - A) + F * flick * A
        if 'smoke' in fx:
            s3 = smoke_layer(N1, 4.0, -25, 8, 0.16, t)[..., None]
            img = img * (1 - s3 * 0.4) + np.float32([0.95, 0.86, 0.72]) * s3 * 0.42
        if 'warm' in fx: img = img * np.float32([1.04, 1.0, 0.94])
        if 'cool' in fx: img = img * np.float32([0.94, 0.99, 1.06])
        if 'red' in fx:                         # l'œil : voile rouge qui monte, pulsé comme un cœur
            hb = 0.5 + 0.5 * math.sin(t * 2 * math.pi * 1.2) ** 8
            rv = 0.10 + 0.22 * e + 0.08 * hb
            if t >= s['red']: rv = min(0.62, rv + 0.35 * ease(min(1, (t - s['red']) / 0.5)))
            rv = rv * (1 - VIG2[..., 0:1] * 0.6)
            img = img * (1 - rv) + np.float32([0.55, 0.02, 0.02]) * rv
        if 'debris' in s and t >= s['debris']:      # éclats de bois projetés vers la caméra
            q = t - s['debris']
            for k in range(26):
                ang = DEB[k, 0] * 2 * math.pi; sp = 500 + 1400 * DEB[k, 1]
                px = W * (0.30 + 0.25 * DEB[k, 2]) + math.cos(ang) * sp * q; py = H * 0.42 + math.sin(ang) * sp * q + 900 * q * q
                ln = 18 + 50 * DEB[k, 3] * (1 + 2 * q); al = max(0.0, 1 - q / 1.3)
                if al <= 0: continue
                cv2.line(img, (int(px), int(py)), (int(px - math.cos(ang) * ln), int(py - math.sin(ang) * ln)),
                         (0.36 * al + 0.1, 0.24 * al + 0.07, 0.12 * al + 0.04), int(5 + 9 * DEB[k, 3]), cv2.LINE_AA)
        if 'dark' in fx: img = img * (0.78 + 0.08 * math.sin(t * 7.3))
        if 'dark2' in fx: img = img * (VIG2 * (0.78 + 0.22 * (1 - e)) + (1 - VIG2) * (0.25 + 0.3 * (1 - e)))
        if fl > 0:
            img = img + min(1.2, fl) * np.float32([1.0, 0.72, 0.38]) * 0.5 * np.clip(1.2 - yy / H, 0, 1)[..., None]
        if 'rays' in fx:
            sx, sy = s['sun'][0] * W, s['sun'][1] * H
            ry = rays(sx, sy, t, s.get('rs', 0.32 if 'smoke' in fx else 0.22))
            img = img + ry * np.float32([1.0, 0.86, 0.62]) * (1 + 0.5 * min(1, fl))
        if 'dust' in fx:                       # poussière en suspension, floue, seulement dans la lumière
            du = np.clip((scroll(N3, 0.35, 6, -14, t) - 0.7) * 4, 0, 1)[..., None]
            img = img + du * 0.10 * rays(s['sun'][0] * W, s['sun'][1] * H, 0, 3.0)
        if 'spark' in fx:                      # l'étincelle qui tombe vers la poudre, avec sa traînée
            for k in range(6):
                tk = t - k * 0.03; sx = M[0, 0] * 0.36 * w0 + M[0, 2] + 8 * math.sin(tk * 5); sy = M[1, 1] * (0.14 + 0.08 * ease(min(1, (tk - s['t']) / dur))) * h0 + M[1, 2]
                rr = 14 - 2 * k
                g = np.exp(-(((xx - sx) ** 2 + (yy - sy) ** 2) / (2 * rr ** 2)))[..., None]
                img = img + g * np.float32([1, .7, .3]) * (0.9 + 0.3 * math.sin(t * 31)) * (1 - k / 6)
        # étalonnage ciné + halo sur les hautes lumières
        sm4 = cv2.resize(img, (W // 4, H // 4), interpolation=cv2.INTER_AREA)
        bl = cv2.GaussianBlur(np.clip(sm4 - 0.72, 0, 1), (0, 0), 6)
        img = img + cv2.resize(bl, (W, H), interpolation=cv2.INTER_LINEAR) * 0.55
        lum = img.mean(axis=2, keepdims=True)
        img = img + (np.float32([-0.02, 0.0, 0.03]) * (1 - lum) + np.float32([0.03, 0.01, -0.03]) * lum)
        img = (img - 0.5) * 1.06 + 0.5
        img = img * VIG
    for k, sh in enumerate(S[1:], 1):              # filé horizontal de part et d'autre de chaque coupe
        dc = t - sh['t']
        if abs(dc) < 0.1:
            v = 1 - abs(dc) / 0.1; L = int(10 + 140 * v)
            img = cv2.blur(img, (L, 1))
            sgn = 1 if k % 2 else -1
            Mw = np.float32([[1, 0, sgn * (-dc / 0.1) * 120 * v], [0, 1, 0]])
            img = cv2.warpAffine(img, Mw, (W, H), borderMode=cv2.BORDER_REFLECT)
            break
    # titres, panneaux, sous-titres
    for t0, t1, ov, cx, cy, strike, style in POP:
        if t0 <= t < t1:
            sc = pop_scale(t - t0, style); out = min(1, (t1 - t) / 0.12)
            paste(img, ov, cx, cy, sc * (0.6 + 0.4 * out), out)
            if strike and t >= strike:
                v = min(1, (t - strike) / 0.15); oh, ow = ov.shape[:2]
                xa = int(cx - ow / 2 + 20); xb = int(xa + (ow - 40) * v)
                cv2.line(img, (xa, int(cy + 6)), (xb, int(cy - 10)), (0.0, 0.0, 0.0), 30, cv2.LINE_AA)
                cv2.line(img, (xa, int(cy + 6)), (xb, int(cy - 10)), (0.92, 0.12, 0.1), 18, cv2.LINE_AA)
    for t0, t1, ov in SUBS:
        if t0 <= t < t1:
            dt = t - t0; sc = 1 + 0.12 * math.exp(-dt * 20)
            paste(img, ov, W / 2, 1420, sc * min(1.0, 1010 / ov.shape[1]))
            break
    if t > TOTAL - 0.9: img = img * max(0.0, (TOTAL - t) / 0.9)
    img = img + GRAIN[int(t * FPS) % len(GRAIN)]
    return np.clip(img, 0, 1)

# ---------------------------------------------------------------- sortie
if os.environ.get('STILLS'):   # STILLS="3.0,10.5" : images de contrôle au lieu de la vidéo
    for ts in os.environ['STILLS'].split(','):
        Image.fromarray((frame(float(ts)) * 255).astype(np.uint8)).save(f'{OUT}_{float(ts):05.2f}.jpg', quality=88)
    sys.exit()
t_end = T1 if T1 else TOTAL
nf = int(round((t_end - T0) * FPS))
p = subprocess.Popen(['ffmpeg', '-y', '-v', 'error', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', f'{W}x{H}', '-r', str(FPS), '-i', '-',
                      '-c:v', 'libx264', '-preset', 'medium', '-crf', '18', '-pix_fmt', 'yuv420p', OUT], stdin=subprocess.PIPE)
for f in range(nf):
    t = T0 + f / FPS
    p.stdin.write((frame(t) * 255).astype(np.uint8).tobytes())
    if f % 150 == 0: print(f'{t:.1f}s', flush=True)
p.stdin.close(); p.wait()
print('ok', nf)
