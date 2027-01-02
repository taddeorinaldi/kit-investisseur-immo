"""Musique de cartoon électro très entraînante, 100 % synthétisée (0 crédit, originale). 150 BPM, la mineur.
make(durée, parties) ; parties = [(début s, fin s, énergie 0..1)] : chaque partie repart sur un premier temps. Usage : python3 musique_energie.py sortie.wav [durée]"""
import sys, wave
import numpy as np
from scipy.signal import butter, sosfilt
SR, BPM = 48000, 150; B = 60 / BPM
T = lambda d: np.arange(int(d * SR)) / SR
hz = lambda m: 440 * 2 ** ((m - 69) / 12)
flt = lambda x, f, k: sosfilt(butter(2, f, k, fs=SR, output="sos"), x)
rng = np.random.default_rng(5)
def scie(f, t, n=12): return sum(np.sin(2 * np.pi * f * k * t) / k for k in range(1, n + 1) if f * k < 15000)
def kick(): t = T(.3); return np.tanh(1.8 * np.sin(2 * np.pi * np.cumsum(50 + 130 * np.exp(-t * 42)) / SR) * np.exp(-t * 9)) + .3 * flt(rng.normal(0, 1, len(t)), 3000, "hp") * np.exp(-t * 220)
def clap(): t = T(.22); return flt(rng.normal(0, 1, len(t)), [900, 5200], "bp") * sum(np.where(t >= o, np.exp(-(t - o) * q), 0) for o, q in ((0, 160), (.012, 160), (.024, 24)))
def hat(o=0): t = T(.16 if o else .05); return flt(rng.normal(0, 1, len(t)), 7500, "hp") * np.exp(-t * (22 if o else 75))
def basse(m, d): t = T(d); return np.tanh(1.5 * flt(scie(hz(m), t), 850, "lp")) * np.minimum(1, t / .004) * np.minimum(1, (d - t) / .02) + .7 * np.sin(2 * np.pi * hz(m) * t) * np.exp(-t * 3)
def cuivre(m, d):
    t = T(d); x = sum(scie(hz(m) * q, t, 9) for q in (.996, 1, 1.004)) / 3; return flt(x, 3600, "lp") * np.minimum(1, t / .012) * np.exp(-t * 5) * np.minimum(1, (d - t) / .02)
def tete(m, d):
    t = T(d); f = hz(m); v = 2 * np.pi * np.cumsum(f * (1 + .006 * np.sin(2 * np.pi * 6 * t) * np.clip((t - .1) * 8, 0, 1))) / SR
    return (np.sin(v) + .5 * np.sin(2 * v) * np.exp(-t * 9) + .33 * np.sin(3 * v) + .2 * np.sin(5 * v)) * np.minimum(1, t / .004) * np.exp(-t * 3.2) * np.minimum(1, (d - t) / .02)
# accords : lam – fa – do – sol ; riff en croches (None = silence), repris à l'octave
ACC = [(45, (57, 60, 64)), (41, (57, 60, 65)), (48, (55, 60, 64)), (43, (55, 59, 62))]
RIFF = [[76, None, 76, 74, 76, None, 81, None], [77, None, 76, 74, 72, None, 69, 72], [76, None, 79, None, 84, 83, 79, None], [74, 76, 74, 71, 67, None, 71, 74],
        [76, None, 76, 74, 76, None, 81, 83], [84, None, 83, 81, 77, None, 81, None], [79, 76, 79, 84, None, 88, 84, None], [83, None, 86, None, 83, 79, 80, None]]


def make(dur, parties=None):
    n = int((dur + 2) * SR); m, k_, duck = np.zeros((n, 2)), np.zeros((n, 2)), np.ones(n); C = {}

    def put(buf, f, a, t0, g, pan=0.):
        x = C.setdefault((f.__name__,) + a, f(*a)); i = int(t0 * SR)
        if 0 <= i < n: x = x[:n - i]; buf[i:i + len(x), 0] += x * g * (1 - pan); buf[i:i + len(x), 1] += x * g * (1 + pan)
    for a, b, e in parties or [(0, dur, 1)]:
        for s in range(int(np.ceil((b - a) / (B / 2) - .02))):                       # une croche à la fois
            t, q, bar = a + s * B / 2, s % 8, s // 8; bas, acc = ACC[bar % 4]
            if e > .45 and q % 2 == 0:
                put(k_, kick, (), t, .62); i = int(t * SR); d = T(.19); j = min(n, i + len(d)); duck[i:j] = np.minimum(duck[i:j], (.35 + .65 * (d / .19) ** 1.4)[:j - i])
            if e > .3 and q in (2, 6): put(k_, clap, (), t, .34)
            if q % 2: put(k_, hat, (1,), t, .13 * (.5 + .5 * e), .2)
            [put(k_, hat, (0,), t + h * B / 4, .07, -.3) for h in (0, 1) if e > .6]
            put(m, basse, (bas if q not in (3, 7) else bas + 12, B / 2 * .9), t, .22 if q % 2 or e < .5 else .13)
            if q in (0, 3, 6) and e > .3: [put(m, cuivre, (x, .34), t, .10, p) for x, p in zip(acc, (-.5, 0, .5))]
            x = RIFF[bar % 8][q]
            if x: put(m, tete, (x, .36), t, .15 * (.6 + .4 * e), .12); e > .8 and put(m, tete, (x + 12, .3), t, .045, -.35)
        if e > .6 and b - a > 6 * B: [put(k_, clap, (), b - B + h * B / 4, .12 + .06 * h) for h in range(4)]        # relance
    y = (m * duck[:, None] + k_)[:int(dur * SR)]; y = np.tanh(1.15 * y / np.abs(y).max() * 1.6); f = int(.004 * SR); y[:f] *= np.linspace(0, 1, f)[:, None]
    return y / np.abs(y).max() * .8


if __name__ == "__main__":
    y = make(float(sys.argv[2]) if len(sys.argv) > 2 else 40.0)
    with wave.open(sys.argv[1], "wb") as w: w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((y * 32767).astype(np.int16).tobytes())
