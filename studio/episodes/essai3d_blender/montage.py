"""Son synthétisé (0 crédit) + assemblage de l'essai 3D. Usage : python3 montage.py dossier_images sortie.mp4"""
import os, subprocess, sys, tempfile, wave
import numpy as np
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", ".."))
import musique_joyeuse as M
SR, DUR, T1, T2 = 48000, 5.0, 1.25, 2.5
BOOM = T1 + 0.125
rng = np.random.default_rng(4); n = int(DUR * SR); x = np.zeros(n); T = lambda d: np.arange(int(d * SR)) / SR


def band(z, lo, hi):
    F = np.fft.rfft(z); f = np.fft.rfftfreq(len(z), 1 / SR); F[(f < lo) | (f > hi)] = 0; y = np.fft.irfft(F, len(z)); return y / (np.abs(y).max() + 1e-9)


def put(s, t, g):
    i = int(t * SR); m = min(len(s), n - i); x[i:i + m] += s[:m] * g


def ah(d, f0):   # petite voix de dessin animé : « ah… »
    t = T(d); f = f0 * (1 + .25 * t / d) * (1 + .015 * np.sin(2 * np.pi * 7 * t)); ph = 2 * np.pi * np.cumsum(f) / SR
    v = sum(np.sin(k * ph) * np.exp(-((k * f0 - 850) / 600) ** 2 - .05 * k) for k in range(1, 14))
    return (v / np.abs(v).max() * .7 + .3 * band(rng.normal(0, 1, len(t)), 900, 3500)) * np.sin(np.pi * t / d) ** .6


put(ah(.32, 260), .12, .22); put(ah(.55, 330), .55, .34)
t = T(.5); put(band(rng.normal(0, 1, len(t)), 1100, 9000) * np.minimum(1, t / .004) * np.exp(-t / .10), BOOM, .9)      # TCHOUM
put(np.sin(2 * np.pi * np.cumsum(170 - 120 * t) / SR) * np.exp(-t / .16), BOOM, .8)
t = T(1.0); put(band(rng.normal(0, 1, len(t)), 60, 900) * np.exp(-t / .22), BOOM + .01, .55)                               # toit
for k in range(16):                                                                                                       # tuiles
    t = T(.09); put(np.sin(2 * np.pi * rng.uniform(700, 1900) * t) * np.exp(-t / .018), BOOM + .25 + rng.random() * .85, .12)
t = T(DUR - BOOM); w = band(rng.normal(0, 1, len(t)), 250, 1800)                                                          # vent
put(w * (.35 + .25 * np.sin(2 * np.pi * .9 * t)) * np.minimum(1, t / .5), BOOM, .28)
t = T(.7); put(np.sin(2 * np.pi * np.cumsum(300 + 900 * t / .7) / SR) * np.sin(np.pi * t / .7), BOOM + .05, .16)           # sifflet qui monte
t = T(.6); put(band(rng.normal(0, 1, len(t)), 500, 4000) * np.sin(np.pi * t / .6) ** 2, T2 - .25, .4)                      # passage au vol
mu = M.make(DUR); env = np.interp(np.arange(n) / SR, [0, 1.0, BOOM, BOOM + .5, DUR - .5, DUR], [.30, .22, .12, .42, .42, 0])
y = np.stack([x, x], 1) + mu[:n] * env[:, None]; y = np.tanh(y * 1.1); y = y / np.abs(y).max() * .85
wav = os.path.join(tempfile.mkdtemp(), "son.wav")
with wave.open(wav, "wb") as f: f.setnchannels(2); f.setsampwidth(2); f.setframerate(SR); f.writeframes((y * 32767).astype(np.int16).tobytes())
subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-framerate", "24", "-i", os.path.join(sys.argv[1], "f%03d.png"), "-i", wav,
                "-c:v", "libx264", "-preset", "slow", "-crf", "16", "-pix_fmt", "yuv420p", "-af", "loudnorm=I=-14:TP=-1.5:LRA=11", "-ar", "48000",
                "-c:a", "aac", "-b:a", "192k", "-movflags", "+faststart", "-shortest", sys.argv[2]], check=True)
print("ok", sys.argv[2])
