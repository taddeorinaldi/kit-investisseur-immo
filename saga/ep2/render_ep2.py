# « La vie de Bob » épisode 2 — rendu « décor vivant » (images réalistes animées en code).
# python3 render_ep2.py <dossier_images> <words.json> <kling.mp4> <sortie_muette.mp4> [debut fin]
# Images : pNN.png (plans), cNN.png (détourages RGBA). Sortie 1080×1920, 30 i/s.
import sys, os, math, json, subprocess
import numpy as np, cv2
from PIL import Image, ImageDraw, ImageFont

W, H, FPS = 1080, 1920, 30
IMG, WORDS, KLING, OUT = sys.argv[1:5]
T0 = float(sys.argv[5]) if len(sys.argv) > 5 else 0.0
T1 = float(sys.argv[6]) if len(sys.argv) > 6 else None
HERE = os.path.dirname(os.path.abspath(__file__))
FONT = os.path.join(HERE, '..', 'fonts', 'Poppins-900.ttf')
FONT8 = os.path.join(HERE, '..', 'fonts', 'Poppins-800.ttf')
words = json.load(open(WORDS))
TOTAL = words['duration']
rng = np.random.default_rng(5)
YEL = (255, 214, 0)

# ---------------------------------------------------------------- plans
# cam: (zoom, cx, cy) au début et à la fin (cx, cy en fraction de l'image) ; fg: parallaxe du détourage
S = [
 dict(t=0.00, kind='kling'),
 dict(t=2.30, p='02', c='02', cam=[(1.12, .50, .44), (1.30, .48, .36)], fgz=.06, fx=['motes', 'warm']),
 dict(t=6.95, p='03', c='03', cam=[(1.05, .50, .50), (1.18, .52, .46)], fgz=.07, fx=['motes'],
      beats=[(9.16, (1.42, .62, .42))]),
 dict(t=13.05, p='04', cam=[(1.04, .50, .48), (1.22, .52, .52)], fx=['rock', 'glints']),
 dict(t=17.85, p='05', cam=[(1.30, .55, .60), (1.06, .50, .55)], fx=['flicker', 'sparkle', 'warm']),
 dict(t=22.10, p='06', c='06', cam=[(1.10, .50, .50), (1.22, .50, .46)], fgz=.10, fx=['smoke', 'embers', 'flicker', 'bounce'],
      flash=[23.35]),
 dict(t=27.62, p='07', c='07', cam=[(1.08, .45, .55), (1.30, .40, .52)], fgz=.05, fx=['flicker', 'dark', 'spark'],
      flash=[30.37], shake=[30.37]),
 dict(t=31.10, p='08', c='08', cam=[(1.05, .50, .50), (1.10, .48, .52)], fgz=.04, fx=['rock'],
      beats=[(32.47, (1.55, .36, .60))]),
 dict(t=34.30, p='09', cam=[(1.06, .45, .42), (1.25, .50, .50)], fx=['rock', 'glints'],
      puffs=[(36.98, .42, .475), (37.55, .50, .48), (37.95, .46, .47)]),
 dict(t=38.55, p='10', c='10', cam=[(1.06, .50, .50), (1.20, .50, .55)], fgz=.12, fx=['smoke', 'embers', 'bounce'],
      flash=[38.88, 39.70, 40.80], shake=[38.88, 39.70, 40.80]),
 dict(t=42.05, p='11', c='11', cam=[(1.04, .50, .50), (1.14, .55, .40)], fgz=.05, fx=['smoke', 'flicker'],
      flash=[44.10], shake=[44.10]),
 dict(t=45.60, p='11', c='11', cam=[(1.40, .60, .30), (1.55, .62, .28)], fgz=.04, fx=['smoke', 'flicker'],
      shake=[46.76]),
 dict(t=48.85, p='11', c='11', cam=[(1.25, .60, .32), (1.95, .64, .26)], fgz=.04, fx=['smoke'],
      flash=[49.08], shake=[49.08]),
 dict(t=50.70, p='12', c='12', cam=[(1.05, .50, .45), (1.22, .55, .32)], fgz=.03, fx=['motes', 'warm', 'toss']),
 dict(t=55.00, p='02', c='02', cam=[(1.35, .45, .38), (1.50, .44, .37)], fgz=.04, fx=['motes', 'warm']),
 dict(t=59.10, p='02', c='02', cam=[(1.70, .40, .36), (3.00, .37, .37)], fgz=.0, fx=['dark2']),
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

def bubble_img(text, size):
    f = ImageFont.truetype(FONT, size)
    tw = f.getlength(text); asc, desc = f.getmetrics(); pad = 34
    w, h = int(tw + 2 * pad), int(asc + desc + pad * 1.3)
    im = Image.new('RGBA', (w + 20, h + 70), (0, 0, 0, 0)); d = ImageDraw.Draw(im)
    d.rounded_rectangle((10, 10, w + 10, h + 10), radius=40, fill=(255, 255, 255, 250), outline=(0, 0, 0, 255), width=6)
    d.polygon([(60, h + 4), (130, h + 4), (55, h + 60)], fill=(255, 255, 255, 250), outline=(0, 0, 0, 255))
    d.line([(60, h + 8), (55, h + 60), (130, h + 8)], fill=(0, 0, 0, 255), width=6)
    d.rectangle((62, h + 2, 126, h + 9), fill=(255, 255, 255, 250))
    d.text((10 + pad, 10 + pad * 0.5), text, font=f, fill=(20, 20, 20))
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
POP = [
 (0.0, 2.85, txt_img('POURQUOI', 150, stroke=12), 540, 205, None, 'slam'),
 (0.0, 2.85, txt_img('BOB ?', 190, fill=YEL, stroke=13), 540, 375, None, 'slam'),
 (0.25, 2.85, panel_img('LA VIE DE BOB · ÉPISODE 2', 40), 540, 520, None, 'pop'),
 (7.21, 10.9, panel_img('ÉTÉ 1708', 64), 540, 300, None, 'pop'),
 (13.69, 17.8, panel_img('DE BREST AUX AÇORES', 58), 540, 300, None, 'pop'),
 (18.28, 22.0, txt_img("L'OR DU BRÉSIL", 104, fill=YEL, stroke=11), 540, 330, None, 'pop'),
 (32.47, 34.2, txt_img('RATÉ !', 150, fill=(255, 70, 50), stroke=12), 560, 240, None, 'slam'),
 (34.86, 38.4, panel_img('VELAS · 18 SEPTEMBRE 1708', 52), 540, 300, None, 'pop'),
 (44.10, 48.80, txt_img('BARTHÉLEMY', 120, stroke=11), 540, 330, 45.75, 'slam'),
 (46.76, 48.80, txt_img('BART…', 140, stroke=12), 540, 520, 47.67, 'slam'),
 (49.08, 50.70, txt_img('BOB !', 260, fill=YEL, stroke=16), 540, 420, None, 'slam'),
 (52.54, 54.95, txt_img('3 LETTRES', 120, fill=YEL, stroke=11), 540, 330, None, 'pop'),
 (57.85, 59.05, bubble_img('TON SURNOM À 12 ANS ?', 54), 520, 330, None, 'pop'),
 (60.34, 63.96, panel_img('ÉPISODE 3 : RIO', 70), 540, 300, None, 'pop'),
 (63.10, 63.96, button_img('ABONNE-TOI', 72), 540, 1080, None, 'pop'),
]

# ---------------------------------------------------------------- sous-titres (2–3 mots, mot clé en jaune)
SUBMAP = {('mille', 'sept', 'cent', 'huit.'): '1708.', ('dix-huit', 'septembre,'): '18 septembre,'}
NUM = {'Onze': '11', 'douze': '12'}
KEY = {'bob', 'barthélemy', 'boulets', '1708', 'duguay-trouin', 'açores', "l'or", 'brésil', 'poudre', 'étincelle',
       'saute', 'ratée', 'lingot', 'velas', 'são', 'jorge', 'cours', 'hurle', 'bart', 'trois', 'lettres', 'surnom',
       'commentaire', 'rio', 'œil', 'abonne-toi', '11', '12', 'navires', 'gargousses'}
toks = []
ws = words['words']; i = 0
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
        raw = x['text'].strip('.,?!:'); disp = raw.upper()
        parts.append((disp, YEL if raw.lower().rstrip('…') in KEY else (255, 255, 255)))
    if {p for p, _ in parts} <= {'BARTHÉLEMY', 'BART…'}: continue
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
N1 = noise(256, 10); N2 = noise(256, 5)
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
GRAIN = [rng.normal(0, 0.012, (H, W, 1)).astype(np.float32) for _ in range(6)]
P = rng.random((160, 4)).astype(np.float32)
SPK = rng.random((60, 3)).astype(np.float32)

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
    src = load(f"p{s['p']}.png") if s['p'] != '09' else load('p09_fix.png')
    d = dict(src=src)
    if s.get('c'):
        cut = load(f"c{s['c']}.png", rgba=True)
        a = cut[..., 3]
        d['bg'] = inpaint_bg(src, a); d['fg'] = cut[..., :3]; d['a'] = a
        ys, xs = np.nonzero(a > 0.5)
        d['anchor'] = (float(xs.mean()), float(ys.max()))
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
        z = 1.0 + (0.10 if t >= 1.20 else 0.0) + 0.04 * math.exp(-max(0, t - 1.2) * 10) * (t >= 1.2)
        if z > 1.001:
            M = cv2.getRotationMatrix2D((W / 2, H * 0.80), 0, z)
            img = cv2.warpAffine(img, M, (W, H), flags=cv2.INTER_LINEAR, borderMode=cv2.BORDER_REFLECT)
    else:
        d = prep(s); h0, w0 = d['src'].shape[:2]
        (z0, x0, y0), (z1, x1, y1) = s['cam']
        z, cx, cy = z0 + (z1 - z0) * e, x0 + (x1 - x0) * e, y0 + (y1 - y0) * e
        for tb, (zb, xb, yb) in s.get('beats', []):   # recadrage brusque sur un mot
            if t >= tb:
                v = ease(min(1, (t - tb) / 0.18)); z, cx, cy = z + (zb - z) * v, cx + (xb - cx) * v, cy + (yb - cy) * v
                punch = max(punch, 1 + 0.04 * math.exp(-(t - tb) * 12))
        z *= punch
        rot = 0.7 * math.sin(t * 1.3) if 'rock' in fx else 0.0
        M = cam_matrix(h0, w0, z, cx, cy, rot)
        M[0, 2] += shake; M[1, 2] += shake * 0.6
        base = d.get('bg', d['src'])
        img = cv2.warpAffine(base, M, (W, H), flags=cv2.INTER_LINEAR, borderMode=cv2.BORDER_REFLECT)
        flick = 1 + (0.06 * math.sin(t * 9.1) * math.sin(t * 3.3 + 1) if 'flicker' in fx else 0)
        img *= flick
        if 'smoke' in fx:
            s1 = smoke_layer(N1, 3.2, 38, 14, 0.42, t); s2 = smoke_layer(N2, 2.0, 70, -10, 0.32, t)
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
        if 'dark' in fx: img = img * (0.78 + 0.08 * math.sin(t * 7.3))
        if 'dark2' in fx: img = img * (VIG2 * (0.78 + 0.22 * (1 - e)) + (1 - VIG2) * (0.25 + 0.3 * (1 - e)))
        if fl > 0:
            img = img + min(1.2, fl) * np.float32([1.0, 0.72, 0.38]) * 0.5 * np.clip(1.2 - yy / H, 0, 1)[..., None]
        if 'embers' in fx:
            for x, y, v, zz in P[:110]:
                px = int((x * W + 30 * math.sin(t * 2 + y * 9)) % W); py = int((y * H - (60 + 140 * v) * t) % H)
                cv2.circle(img, (px, py), 1 + int(zz * 3), (1.0, float(0.72 + 0.2 * zz), 0.35), -1, lineType=cv2.LINE_AA)
        if 'motes' in fx:
            for x, y, v, zz in P[:70]:
                px = int((x * W + 40 * math.sin(t * 0.7 + y * 7)) % W); py = int((y * H - (12 + 25 * v) * t) % H)
                b = 0.5 + 0.5 * math.sin(t * 3 + x * 20)
                cv2.circle(img, (px, py), 1 + int(zz * 2), (1.0, 0.92, 0.7), -1, lineType=cv2.LINE_AA) if b > 0.4 else None
        if 'sparkle' in fx or 'glints' in fx:
            ylo, yhi = (0.45, 0.85) if 'sparkle' in fx else (0.35, 0.95)
            for x, y, ph in SPK:
                b = max(0, math.sin(t * 4 + ph * 30)) ** 8
                if b < 0.05: continue
                px, py = int(x * W), int((ylo + (yhi - ylo) * y) * H); L = int(6 + 26 * b)
                col = (1.0, 0.9, 0.55) if 'sparkle' in fx else (1.0, 1.0, 0.95)
                cv2.line(img, (px - L, py), (px + L, py), col, 2, cv2.LINE_AA); cv2.line(img, (px, py - L), (px, py + L), col, 2, cv2.LINE_AA)
                cv2.circle(img, (px, py), 3, col, -1, cv2.LINE_AA)
        if 'spark' in fx:                      # l'étincelle qui tombe vers la poudre
            sx, sy = 0.33 * W + 10 * math.sin(t * 5), (0.22 + 0.10 * e) * H
            g = np.exp(-(((xx - sx) ** 2 + (yy - sy) ** 2) / (2 * 22 ** 2)))[..., None]
            img = img + g * np.float32([1, .7, .3]) * (0.8 + 0.4 * math.sin(t * 31))
        img = img * VIG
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
