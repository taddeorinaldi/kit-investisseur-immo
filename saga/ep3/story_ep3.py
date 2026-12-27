# Story « CE SOIR · 19H » pour la saga ép. 3 (sans voix) : 3 extraits des clips Kling + titres.
# python3 story_ep3.py <dossier_clips> <sortie_muette.mp4> [heure]
import sys, os, math, subprocess
import numpy as np, cv2
from PIL import Image, ImageDraw, ImageFont

W, H, FPS, DUR = 1080, 1920, 30, 12.0
CLIPS, OUT = sys.argv[1:3]
HOUR = sys.argv[3] if len(sys.argv) > 3 else '19H'
HERE = os.path.dirname(os.path.abspath(__file__))
FONT = os.path.join(HERE, '..', 'fonts', 'Poppins-900.ttf')
YEL, GRN = (255, 214, 0), (60, 200, 70)

def txt(text, size, fill=(255, 255, 255), stroke=11):
    f = ImageFont.truetype(FONT, size); tw = f.getlength(text); asc, desc = f.getmetrics()
    im = Image.new('RGBA', (int(tw + 4 * stroke + 8), asc + desc + 4 * stroke), (0, 0, 0, 0))
    ImageDraw.Draw(im).text((2 * stroke + 4, 2 * stroke), text, font=f, fill=fill, stroke_width=stroke, stroke_fill=(0, 0, 0))
    return np.asarray(im).astype(np.float32) / 255

def panel(text, size, bg=(20, 14, 8), fg=(255, 236, 190), border=(214, 168, 70), pad=30):
    f = ImageFont.truetype(FONT, size); tw = f.getlength(text); asc, desc = f.getmetrics()
    w, h = int(tw + 2 * pad), int(asc + desc + pad * 1.2)
    im = Image.new('RGBA', (w + 12, h + 12), (0, 0, 0, 0)); d = ImageDraw.Draw(im)
    d.rounded_rectangle((6, 6, w + 6, h + 6), radius=18, fill=bg + (235,), outline=border + (255,), width=5)
    d.text((6 + pad, 6 + pad * 0.45), text, font=f, fill=fg)
    return np.asarray(im).astype(np.float32) / 255

def paste(img, ov, cx, cy, sc=1.0, al=1.0):
    if sc <= 0.02 or al <= 0: return
    if abs(sc - 1) > 1e-3: ov = cv2.resize(ov, (max(1, int(ov.shape[1] * sc)), max(1, int(ov.shape[0] * sc))))
    oh, ow = ov.shape[:2]; x0, y0 = int(cx - ow / 2), int(cy - oh / 2)
    xa, ya, xb, yb = max(0, x0), max(0, y0), min(W, x0 + ow), min(H, y0 + oh)
    o = ov[ya - y0:yb - y0, xa - x0:xb - x0]; a = o[..., 3:4] * al
    img[ya:yb, xa:xb] = img[ya:yb, xa:xb] * (1 - a) + o[..., :3] * a

def frames(name):
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', os.path.join(CLIPS, name + '.mp4'), '-vf', f'scale={W}:{H}',
                          '-r', str(FPS), '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-'], capture_output=True).stdout
    return np.frombuffer(raw, np.uint8).reshape(-1, H, W, 3)
K = {k: frames(k) for k in ('k01', 'k05', 'k10')}
SH = [(0.0, 'k01', 0.0, 1.0), (4.0, 'k05', 0.3, 1.0), (8.0, 'k10', 1.0, 1.0)]   # (début, clip, décalage, vitesse)
POP = [
 (0.0, DUR, txt('CE SOIR', 150), 540, 190, 'slam'),
 (0.0, DUR, txt('· ' + HOUR + ' ·', 150, fill=YEL), 540, 360, 'slam'),
 (0.4, DUR, panel('LA VIE DE BOB · ÉPISODE 3', 44), 540, 520, 'pop'),
 (1.0, 4.0, txt('SOUS SON BANDEAU ?', 92, fill=YEL), 540, 1560, 'pop'),
 (4.2, 8.0, txt('RIO, 1711', 120), 540, 1560, 'pop'),
 (8.3, DUR, txt('ET UN PERROQUET…', 96, fill=GRN), 540, 1560, 'pop'),
]
yy, xx = np.mgrid[0:H, 0:W].astype(np.float32)
VIG = np.clip(1 - 0.42 * (((xx - W / 2) / (W * 0.75)) ** 2 + ((yy - H / 2) / (H * 0.75)) ** 2), 0, 1)[..., None]

def frame(t):
    t0, k, off, spd = next(s for s in reversed(SH) if s[0] <= t)
    fr = K[k]; i = int(min(len(fr) - 1, (off + spd * (t - t0)) * FPS))
    img = fr[i].astype(np.float32) / 255
    z = 1.0 + 0.06 * (t - t0) / 4 + 0.05 * math.exp(-(t - t0) * 10)
    M = cv2.getRotationMatrix2D((W / 2, H / 2), 0, z)
    if k == 'k01': M[1, 2] += 400                                # le chapeau descend sous les titres
    img = cv2.warpAffine(img, M, (W, H), borderMode=cv2.BORDER_CONSTANT, borderValue=(0.03, 0.02, 0.02))
    band = np.clip(1 - yy / 700, 0, 1)[..., None] * 0.65          # haut assombri pour les titres
    img = img * (1 - band) * VIG
    for tc, *_ in SH[1:]:
        if abs(t - tc) < 0.1: img = cv2.blur(img, (int(10 + 120 * (1 - abs(t - tc) / 0.1)), 1))
    for a, b, ov, cx, cy, st in POP:
        if a <= t < b:
            dt = t - a
            sc = (1 + 0.15 * math.exp(-dt * 10)) if st == 'slam' else min(1, dt / 0.22) * (1 + 0.25 * math.sin(min(1, dt / 0.22) * math.pi))
            paste(img, ov, cx, cy, sc)
    if t > DUR - 0.5: img *= (DUR - t) / 0.5
    return np.clip(img, 0, 1)

p = subprocess.Popen(['ffmpeg', '-y', '-v', 'error', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', f'{W}x{H}', '-r', str(FPS), '-i', '-',
                      '-c:v', 'libx264', '-preset', 'medium', '-crf', '18', '-pix_fmt', 'yuv420p', OUT], stdin=subprocess.PIPE)
for f in range(int(DUR * FPS)):
    p.stdin.write((frame(f / FPS) * 255).astype(np.uint8).tobytes())
p.stdin.close(); p.wait(); print('ok')
