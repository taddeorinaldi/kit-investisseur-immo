"""Petite musique joyeuse et malicieuse, 100 % synthétisée (0 crédit, libre de droits) : pizzicato + marimba + basse + shaker.
Usage : python3 musique_joyeuse.py sortie.wav [durée_s]"""
import sys, wave
import numpy as np
SR, BPM = 48000, 126
B = 60 / BPM


def hz(m): return 440 * 2 ** ((m - 69) / 12)


def pluck(m, d=.5, bright=1.0):
    t = np.arange(int(d * SR)) / SR; f = hz(m)
    return sum(a * np.sin(2 * np.pi * f * k * t) * np.exp(-t * (7 + 5 * k)) for k, a in ((1, 1), (2, .5 * bright), (3, .25 * bright), (4, .1))) * np.minimum(1, t / .002)


def marimba(m, d=.5):
    t = np.arange(int(d * SR)) / SR; f = hz(m)
    return (np.sin(2 * np.pi * f * t) * np.exp(-t * 7) + .3 * np.sin(2 * np.pi * 3.93 * f * t) * np.exp(-t * 28)) * np.minimum(1, t / .003)


def make(dur):
    n = int((dur + 1) * SR); L, R = np.zeros(n), np.zeros(n); rng = np.random.default_rng(7)

    def put(s, t0, g, pan=0.0):
        i = int(t0 * SR)
        if i >= n: return
        s = s[:n - i]; L[i:i + len(s)] += s * g * (1 - pan) ; R[i:i + len(s)] += s * g * (1 + pan)
    chords = [(60, 64, 67), (57, 60, 64), (65, 69, 72), (67, 71, 74)] * 2       # do – la m – fa – sol
    mel = [[72, None, 76, 79, None, 76, 72, None], [69, None, 72, 76, None, 72, 71, 69],
           [77, None, 76, 77, 81, None, 77, None], [79, 78, 79, None, 74, None, 71, None],
           [72, 76, 79, 84, None, 79, 76, None], [81, None, 79, 76, None, 72, 69, None],
           [77, 81, 84, None, 81, 77, 74, None], [79, None, 74, 71, 72, None, None, None]]
    for bar in range(int(dur / (4 * B)) + 1):
        c, m, t0 = chords[bar % 8], mel[bar % 8], bar * 4 * B
        for k in range(4):
            put(pluck(c[0] - 24 if k % 2 == 0 else c[2] - 24, .4, .5), t0 + k * B, .34)
            for x in c: put(pluck(x, .22), t0 + (k + .5) * B, .10, .35)            # contretemps
            sh = rng.normal(0, 1, int(.05 * SR)); sh = np.diff(sh, prepend=0) * np.exp(-np.arange(len(sh)) / (.012 * SR))
            put(sh, t0 + (k + .5) * B, .035, -.3)
            if k % 2:
                cl = rng.normal(0, 1, int(.09 * SR)) * np.exp(-np.arange(int(.09 * SR)) / (.018 * SR)); put(cl, t0 + k * B, .05)
        for k, x in enumerate(m):
            if x: put(marimba(x, .5), t0 + k * B / 2, .22, -.2)
    y = np.stack([L, R], 1)[:int(dur * SR)]; f = int(.03 * SR)
    y[:f] *= np.linspace(0, 1, f)[:, None]
    return y / np.abs(y).max() * .7


if __name__ == "__main__":
    y = make(float(sys.argv[2]) if len(sys.argv) > 2 else 48.0)
    with wave.open(sys.argv[1], "wb") as w:
        w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((y * 32767).astype(np.int16).tobytes())
