# Repeint en blanc les drapeaux tricolores (anachroniques en 1708) : bande rouge + bande bleue voisines.
import numpy as np, cv2
def fix_flags(rgb):
    """rgb : image uint8 RGB ; renvoie (image corrigée, nombre de drapeaux)."""
    hsv = cv2.cvtColor(rgb, cv2.COLOR_RGB2HSV_FULL).astype(np.float32)
    H = hsv[..., 0] * 360 / 256; S = hsv[..., 1] / 255; V = hsv[..., 2] / 255
    red = ((H < 14) | (H > 340)) & (S > 0.45) & (V > 0.4)
    bs = (H > 200) & (H < 255) & (S > 0.5) & (V > 0.25)
    bl = (H > 198) & (H < 262) & (S > 0.4) & (V > 0.22)
    white = (S < 0.22) & (V > 0.72)
    n, lab, st, _ = cv2.connectedComponentsWithStats(red.astype(np.uint8), 8)
    out = rgb.astype(np.float32); cnt = 0; sc = rgb.shape[1] / 1536
    for i in range(1, n):
        x, y, w, h, a = st[i]
        if a < 25 * sc * sc or w > 160 * sc or h > 160 * sc: continue
        X0 = max(0, x - int(2.6 * w) - 6); X1 = x + w + 4; Y0 = max(0, y - h // 2 - 8); Y1 = y + h + h // 2 + 8
        if bs[Y0:Y1, X0:X1].sum() < 0.4 * a: continue
        m = (bl[Y0:Y1, X0:X1] | red[Y0:Y1, X0:X1]).astype(np.uint8)
        m = cv2.morphologyEx(m, cv2.MORPH_CLOSE, np.ones((3, 3), np.uint8))
        m = cv2.dilate(m, np.ones((3, 3), np.uint8)).astype(bool)
        reg = out[Y0:Y1, X0:X1]
        wm = white[Y0:Y1, X0:X1] & ~m
        base = np.median(reg[wm], axis=0) if wm.sum() > 5 else np.array([240, 235, 225.])
        v = reg.max(axis=2); vn = v[m]
        shade = 0.9 + 0.1 * (vn - vn.min()) / (np.ptp(vn) + 1e-6)
        reg[m] = base[None, :] * shade[:, None]
        blur = cv2.GaussianBlur(reg, (3, 3), 0); reg[m] = blur[m]
        out[Y0:Y1, X0:X1] = reg; cnt += 1
    return np.clip(out, 0, 255).astype(np.uint8), cnt
