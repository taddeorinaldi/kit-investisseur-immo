# Démo « décor vivant » : image réaliste + détourage -> effet de profondeur, fumée, lumière, flash de canon.
# python3 parallax_demo.py test.png cut.png out_frames_dir
import sys, os, math
import numpy as np, cv2
from PIL import Image

W, H, FPS, DUR = 1080, 1920, 30, 5.0
src = np.asarray(Image.open(sys.argv[1]).convert('RGB')).astype(np.float32) / 255
cut = np.asarray(Image.open(sys.argv[2]).convert('RGBA')).astype(np.float32) / 255
out = sys.argv[3]; os.makedirs(out, exist_ok=True)
h0, w0 = src.shape[:2]
alpha = cut[..., 3]
fg = cut[..., :3]

# 1) Décor sans le garçon : on bouche le trou (inpainting) sur un masque élargi
m = (alpha > 0.05).astype(np.uint8) * 255
m = cv2.dilate(m, np.ones((41, 41), np.uint8))
sm = 0.25
small = cv2.resize((src * 255).astype(np.uint8), None, fx=sm, fy=sm, interpolation=cv2.INTER_AREA)
msmall = cv2.resize(m, (small.shape[1], small.shape[0]), interpolation=cv2.INTER_NEAREST)
fill = cv2.inpaint(small, msmall, 9, cv2.INPAINT_TELEA)
fill = cv2.GaussianBlur(fill, (0, 0), 3)
fill = cv2.resize(fill, (w0, h0), interpolation=cv2.INTER_CUBIC).astype(np.float32) / 255
mk = cv2.GaussianBlur(m.astype(np.float32) / 255, (0, 0), 6)[..., None]
bg = src * (1 - mk) + fill * mk

# 2) Bruit de fumée (tileable) et particules
rng = np.random.default_rng(3)
def noise(sz, sig):
    n = rng.random((sz, sz)).astype(np.float32)
    n = cv2.GaussianBlur(np.tile(n, (3, 3)), (0, 0), sig)[sz:2 * sz, sz:2 * sz]
    return (n - n.min()) / (n.max() - n.min())
N1 = noise(256, 10); N2 = noise(256, 5)
smoke_col = np.array([1.0, 0.86, 0.66], np.float32)
P = rng.random((140, 4)).astype(np.float32)  # x, y, vitesse, taille

def place(img, scale, dx, dy):
    """Image source (h0,w0) -> cadre W×H, échelle 'scale' (1 = la hauteur remplit le cadre), décalage en px du cadre."""
    k = H / h0 * scale
    M = np.float32([[k, 0, W / 2 - w0 * k / 2 + dx], [0, k, H / 2 - h0 * k / 2 + dy]])
    return cv2.warpAffine(img, M, (W, H), flags=cv2.INTER_CUBIC, borderMode=cv2.BORDER_REFLECT)

yy, xx = np.mgrid[0:H, 0:W].astype(np.float32)
vig = 1 - 0.45 * (((xx - W / 2) / (W * 0.75)) ** 2 + ((yy - H / 2) / (H * 0.75)) ** 2)
vig = np.clip(vig, 0, 1)[..., None]
FLASH = 2.9
nf = int(DUR * FPS)
for f in range(nf):
    t = f / FPS; u = t / DUR
    ease = u * u * (3 - 2 * u)
    shake = 0.0
    if t > FLASH: shake = 14 * math.exp(-(t - FLASH) * 5) * math.sin((t - FLASH) * 70)
    # décor : glisse lentement vers la gauche et se rapproche à peine (loin = lent)
    B = place(bg, 1.10 + 0.03 * ease, 40 - 90 * ease + shake, shake * 0.6)
    # lumière qui vacille (sabord) + flash du canon
    flick = 1 + 0.05 * math.sin(t * 9.1) * math.sin(t * 3.3 + 1)
    fl = math.exp(-max(0, t - FLASH) * 6) if t >= FLASH else 0
    B = B * flick
    # fumée derrière le garçon : deux couches qui dérivent
    def smoke_layer(N, sc, vx, vy, amp):
        k = int(256 * sc)
        tile = cv2.resize(N, (k, k))
        ox, oy = int(vx * t) % k, int(vy * t) % k
        big = np.tile(tile, (H // k + 2, W // k + 2))[oy:oy + H, ox:ox + W]
        return np.clip((big - 0.45) * 2.2, 0, 1) * amp
    s1 = smoke_layer(N1, 3.2, 38, 14, 0.45) * (0.35 + 0.65 * (yy / H)[..., ]) ** 0  # couche large
    s2 = smoke_layer(N2, 2.0, 70, -10, 0.35)
    s = np.clip(s1 + s2 * 0.6, 0, 1)[..., None] * (1 + 1.5 * fl)
    B = B * (1 - s * 0.55) + smoke_col * s * 0.75
    B = B + fl * np.array([1.0, 0.7, 0.35], np.float32) * 0.45 * np.clip(1.15 - yy / (H * 0.7), 0, 1)[..., None] * np.clip(xx / W * 1.4, 0, 1)[..., None]
    # garçon : se rapproche plus vite (près = rapide) + rebond de course
    bounce = -abs(math.sin(t * math.pi * 2.6)) * 10
    sc = 1.10 + 0.10 * ease
    F = place(fg, sc, 40 - 40 * ease + shake * 1.4, bounce + 60 * ease + shake)
    A = place(alpha, sc, 40 - 40 * ease + shake * 1.4, bounce + 60 * ease + shake)[..., None]
    img = B * (1 - A) + F * A * (1 + 0.25 * fl)
    # fumée légère devant + braises qui montent
    s3 = smoke_layer(N1, 4.0, -25, 8, 0.18)[..., None]
    img = img * (1 - s3 * 0.4) + smoke_col * s3 * 0.45
    for x, y, v, z in P:
        px = int((x * W + 30 * math.sin(t * 2 + y * 9)) % W); py = int((y * H - (60 + 140 * v) * t) % H)
        r = 1 + int(z * 3)
        cv2.circle(img, (px, py), r, (1.0, float(0.72 + 0.2 * z), 0.35), -1, lineType=cv2.LINE_AA)
    img = img * vig
    img = img + rng.normal(0, 0.012, (H, W, 1)).astype(np.float32)   # grain
    Image.fromarray((np.clip(img, 0, 1) * 255).astype(np.uint8)).save(f'{out}/f{f:04d}.png')
print('ok', nf)
