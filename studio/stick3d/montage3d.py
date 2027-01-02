"""Sons et mixage communs aux épisodes 3D (repris de chat_president_1/montage.py) : bruitages synthétisés, voix nettes au-dessus du reste."""
import json, math, os, subprocess, sys, tempfile, wave
import numpy as np
from PIL import Image
STUDIO = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); sys.path[:0] = [os.path.join(STUDIO, "bouton"), STUDIO]
import render as R
import musique_joyeuse as MJ
SR, NB = 48000, "\u00a0"
rng = np.random.default_rng(5); T = lambda d: np.arange(int(d * SR)) / SR


def band(z, lo, hi):
    F = np.fft.rfft(z); f = np.fft.rfftfreq(len(z), 1 / SR); F[(f < lo) | (f > hi)] = 0; y = np.fft.irfft(F, len(z)); return y / (np.abs(y).max() + 1e-9)


def bruit(d, lo, hi): return band(rng.normal(0, 1, int(d * SR)), lo, hi)
def sweep(d, f0, f1): return np.sin(2 * np.pi * np.cumsum(np.linspace(f0, f1, int(d * SR))) / SR)
def pop(): t = T(.22); return sweep(.22, 480, 1350) * np.exp(-t / .06) * .30
def tap(): t = T(.08); return bruit(.08, 700, 6000) * np.exp(-t / .010) * .45
def whoosh(d=.32): t = T(d); return bruit(d, 400, 6000) * np.sin(np.pi * t / d) ** 2 * .34
def thud(): t = T(.5); return (np.sin(2 * np.pi * 62 * t) * np.exp(-t / .12) + .8 * bruit(.5, 60, 900) * np.exp(-t / .06)) * .6
def crash(): t = T(.9); return (bruit(.9, 1800, 11000) * np.exp(-t / .09) + .4 * sum(np.sin(2 * np.pi * f * t) * np.exp(-t / .07) for f in (1900, 3100, 4700))) * .45
def ding(f=1320): t = T(.7); return (np.sin(2 * np.pi * f * t) + .4 * np.sin(2 * np.pi * f * 2.76 * t)) * np.exp(-t / .18) * .22
def boing(): t = T(.5); return np.sin(2 * np.pi * np.cumsum(210 + 260 * np.exp(-t / .08) + 40 * np.sin(2 * np.pi * 18 * t)) / SR) * np.exp(-t / .16) * .26


def voix(d, f0, f1, forms=((850, 1), (1250, .6), (2700, .2)), vib=6):   # voyelle synthétique
    t = T(d); f = np.interp(t / d, *zip(*f1)) * f0 if isinstance(f1, list) else np.linspace(f0, f1, len(t)); f = f * (1 + .015 * np.sin(2 * np.pi * vib * t)); ph = 2 * np.pi * np.cumsum(f) / SR; y = np.zeros(len(t))
    for k in range(1, 16):
        fk = k * f; y += np.sin(k * ph) * sum(g * np.exp(-((fk - F) / 260) ** 2) for F, g in forms) + .02 * np.sin(k * ph) / k
    return y / np.abs(y).max() * np.minimum(1, t / .04) * np.minimum(1, (d - t) / .08)


def miaou(d=.62, f0=520): return voix(d, f0, [(0, .8), (.3, 1.35), (.6, 1.2), (1, .7)], ((900, 1), (1700, .7), (3000, .25)))
def ronron(d): t = T(d); return bruit(d, 60, 420) * (.5 + .5 * np.sin(2 * np.pi * 25 * t)) ** 2 * np.sin(np.pi * t / d) ** .5


def foule_(d):   # « ouaaais ! » d'une foule
    y = .5 * bruit(d, 350, 2600)
    for _ in range(26):
        q = min(d - .02, rng.uniform(.5, 1.1)); a = rng.uniform(0, max(.01, d - q)); f = rng.choice([150, 190, 240, 300, 360, 420]) * rng.uniform(.9, 1.1); v = voix(q, f, f * rng.uniform(1.05, 1.35)); i = int(a * SR); m = min(len(v), len(y) - i); y[i:i + m] += .16 * v[:m]
    t = T(d)[:len(y)]; return y / np.abs(y).max() * np.minimum(1, t / .10) * np.minimum(1, (d - t) / .25)


def sirene(d): t = T(d); f = 620 + 260 * np.sin(2 * np.pi * 2.07 * t - 1.2); return np.tanh(2 * np.sin(2 * np.pi * np.cumsum(f) / SR)) * np.minimum(1, t / .03) * .30
def aboie(f0=260, d=.26): t = T(d); return voix(d, f0, [(0, 1.0), (.25, 1.5), (1, .7)], ((650, 1), (1100, .8), (2400, .3)), 0) * np.exp(-t / .12) + .25 * bruit(d, 300, 3000) * np.exp(-t / .05)
def grogne(d): t = T(d); return voix(d, 70, 62, ((300, 1), (650, .7), (1200, .3)), 0) * (.55 + .45 * np.sign(np.sin(2 * np.pi * 27 * t)) * .6) + .2 * bruit(d, 80, 700)


class Piste:
    def __init__(s, total): s.x = np.zeros(int((total + 1) * SR)); s.n = int(total * SR)
    def put(s, y, t, g=1.): i = int(max(0, t) * SR); m = min(len(y), len(s.x) - i); s.x[i:i + m] += y[:m] * g
    def fin(s): return np.clip(s.x[:s.n], -1, 1)


def sous_titres(SUBS, START, FIN, TEMPO):
    """SUBS : {clip: [(début dans le clip d'origine, texte)]} ; *jaune* #rouge#."""
    C = []
    for c, L in SUBS.items():
        for i, (a, x) in enumerate(L):
            der = i + 1 == len(L); b = FIN[c] + .10 if der else L[i + 1][0]
            C.append((START[c] + max(0, a - (.04 if i else 0)) / TEMPO, START[c] + (b - (0 if der else .04)) / TEMPO, x.replace(" ?", NB + "?").replace(" !", NB + "!").replace(" :", NB + ":")))
    return C


def ecrit(f, y):
    y = y if y.ndim == 2 else np.repeat(y[:, None], 2, 1)
    with wave.open(f, "wb") as w: w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((np.clip(y, -1, 1) * 32767).astype(np.int16).tobytes())



def rms(f):
    x = np.frombuffer(subprocess.run(["ffmpeg", "-loglevel", "error", "-i", f, "-ac", "1", "-ar", "16000", "-f", "s16le", "-"], capture_output=True).stdout, np.int16) / 32768; x = x[np.abs(x) > .01]
    return 20 * math.log10(math.sqrt((x ** 2).mean()))


def son(out, audio, START, TEMPO, TOTAL, fx_, env, stems=None, fin=None, musique=None, vol=0.20):
    """Répliques au même niveau ; musique (enveloppe env = [(t, gain)]) et bruitages s'effacent sous la voix. stems = dossier : écrit aussi voix.wav et reste.wav (contrôle) ; fin = fin de la dernière parole, pour ne pas mesurer le gag muet qui suit."""
    d = tempfile.mkdtemp(); fx, mu = os.path.join(d, "fx.wav"), os.path.join(d, "mu.wav"); ecrit(fx, fx_); m = (musique or MJ.make)(TOTAL); m = m if m.ndim == 2 else np.repeat(m[:, None], 2, 1)
    ecrit(mu, m * np.interp(np.arange(len(m)) / SR, *zip(*env))[:, None]); args, ch = ["ffmpeg", "-y", "-loglevel", "error"], []
    for n, (c, a) in enumerate(START.items()):
        f = os.path.join(audio, c + ".mp3"); args += ["-i", f]; ms = round(a * 1000)
        ch.append(f"[{n}:a]atempo={TEMPO},aresample={SR},aformat=channel_layouts=stereo,volume={-17 - rms(f):.2f}dB,adelay={ms}|{ms}[v{n}]")
    n = len(START); args += ["-i", mu, "-i", fx]; st = f"aresample={SR},aformat=channel_layouts=stereo"
    fc = ";".join(ch) + ";" + "".join(f"[v{i}]" for i in range(n)) + (f"amix=inputs={n}:normalize=0,acompressor=threshold=0.13:ratio=2.5:attack=5:release=90,apad,atrim=0:{TOTAL},asplit=3[vo][s1][s2]"
        f";[{n}:a]{st},volume={vol}[mu];[mu][s1]sidechaincompress=threshold=0.03:ratio=4:attack=20:release=350[md]"
        f";[{n + 1}:a]{st},volume=0.42[fx];[fx][s2]sidechaincompress=threshold=0.022:ratio=9:attack=4:release=160[fd]")
    subprocess.run(args + ["-filter_complex", fc + ";[vo][md][fd]amix=inputs=3:normalize=0,volume=8.4dB,alimiter=limit=0.72:attack=3:release=60:level=0[a]", "-map", "[a]", "-ar", str(SR), out], check=True)
    if stems:
        v, r = os.path.join(stems, "voix.wav"), os.path.join(stems, "reste.wav"); subprocess.run(args + ["-filter_complex", fc + ";[md][fd]amix=inputs=2:normalize=0[r]", "-map", "[vo]", v, "-map", "[r]", r], check=True)
        rd = lambda f: np.frombuffer(subprocess.run(["ffmpeg", "-loglevel", "error", "-i", f, "-ac", "1", "-ar", "16000", "-f", "s16le", "-"], capture_output=True).stdout, np.int16) / 32768
        V, Q = rd(v), rd(r); L = list(START.items()) + [("", fin or TOTAL)]
        for (c, a), (_, b) in zip(L, L[1:]): i, j = int(a * 16000), int(min(b - .12, a + 5.0) * 16000); print(c, "voix au-dessus du reste :", round(10 * math.log10((V[i:j] ** 2).mean() / (Q[i:j] ** 2).mean()), 1), "dB")


def video(src, out, wav, N, FPS, habille, pas=1):
    ff = subprocess.Popen(["ffmpeg", "-y", "-loglevel", "error", "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", "1080x1920", "-r", str(FPS / pas), "-i", "-", "-i", wav, "-c:v", "libx264", "-preset", "medium" if pas == 1 else "veryfast",
                           "-crf", "17" if pas == 1 else "24", "-pix_fmt", "yuv420p", "-c:a", "aac", "-b:a", "192k", "-movflags", "+faststart", "-shortest", out], stdin=subprocess.PIPE); manque = 0; im = Image.new("RGB", (1080, 1920))
    for i in range(0, N, pas):
        f = os.path.join(src, f"f{i:04d}.jpg")
        if os.path.exists(f): im = Image.open(f).convert("RGB").resize((1080, 1920), Image.LANCZOS)
        else: manque += 1
        ff.stdin.write(habille(im, i / FPS).tobytes())
    ff.stdin.close(); ff.wait(); print("ok", out, "images manquantes :", manque)
