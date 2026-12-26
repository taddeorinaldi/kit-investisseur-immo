"""« Mon chat est président » 1/4 — montage : images 3D + sous-titres + titre + bruitages synthétisés + musique joyeuse + voix (Pierre).
Usage : python3 montage.py dossier_images sortie.mp4 [pas]     (pas = 3 pour l'essai basse résolution)"""
import glob, json, math, os, subprocess, sys, tempfile, wave
import numpy as np
from PIL import Image
HERE = os.path.dirname(os.path.abspath(__file__)); STUDIO = os.path.dirname(os.path.dirname(HERE))
sys.path[:0] = [HERE, os.path.join(STUDIO, "bouton"), STUDIO]
from temps import FPS, TEMPO, START, FIN, TOTAL, N, PLANS
import render as R
import musique_joyeuse as MJ
P = {n: (a, b) for n, a, b in PLANS}; SR = 48000
NB = "\u00a0"
# sous-titres : (début dans le clip d'origine, texte) ; *jaune* #rouge#
SUBS = {
    "v01": [(0, "Ton chat vient d'être"), (.90, "élu *président.*"), (2.05, "De tout #le pays !#")],
    "v02": [(0, "Tout commence"), (.54, "par un #accident :#"), (1.55, "il marche sur"), (2.22, "*ton téléphone…*"), (3.40, "et il s'inscrit"), (4.26, "#aux élections.#")],
    "v03": [(0, "Son programme ?"), (1.30, "*Miaou.*")],
    "v04": [(0, "Au grand débat,"), (.93, "il pousse *le micro.*"), (2.33, "Puis *le verre d'eau.*"), (3.52, "Puis #son adversaire.#"), (4.98, "La foule est"), (5.70, "*en délire !*")],
    "v05": [(0, "Toi, tu fais campagne"), (1.33, "#contre lui.#"), (2.12, "Même ta mère"), (2.98, "vote *pour le chat.*")],
    "v06": [(0, "Résultat :"), (1.00, "*99 pour cent.*"), (2.60, "Le 1 pour cent…"), (4.02, "#c'est toi.#")],
    "v07": [(0, "On lui offre"), (.62, "*un trône en or.*"), (2.05, "Il choisit #le carton.#")],
    "v08": [(0, "Mais sur son bureau,"), (1.18, "il y a un gros"), (1.98, "#bouton rouge.#"), (2.88, "Avec écrit :"), (3.90, "#ne pas toucher.#")],
    "v09": [(0, "Il te regarde"), (.74, "*dans les yeux…*"), (2.0, "et il lève"), (2.54, "#la patte.#")],
}
CAPS = []
for c, L in SUBS.items():
    for i, (a, x) in enumerate(L):
        b = L[i + 1][0] if i + 1 < len(L) else FIN[c] + .12
        CAPS.append((START[c] + max(0, a - (.04 if i else 0)) / TEMPO, START[c] + (b - (.04 if i + 1 < len(L) else 0)) / TEMPO, x.replace(" ?", NB + "?").replace(" !", NB + "!").replace(" :", NB + ":")))
CLIC = P["clic"][0] + .62; ALARME = CLIC + .42


def habille(im, t):
    """Sous-titres vers y = 1400 (au-dessus de la légende TikTok), petit titre en haut au début, invitation à la fin."""
    f = im.convert("RGBA")
    for a, b, x in CAPS:
        if a <= t < b: R.draw_caption(f, x, t - a if a > 0 else 1, b - t, 1400, 78)
    if t < 4.2: R.draw_caption(f, "MON CHAT EST PRÉSIDENT · 1/4", 1, 4.2 - t, 165, 42)
    if t > ALARME + .12: R.draw_caption(f, "La suite dans 2 jours · *abonne-toi*", t - ALARME - .12, 9, 1535, 46)
    return f.convert("RGB")


# ------------------------------------------------------------ bruitages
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


def bruitages():
    x = np.zeros(int((TOTAL + 1) * SR)); p = lambda n, d=0.: P[n][0] + d

    def put(s, t, g=1.):
        i = int(max(0, t) * SR); m = min(len(s), len(x) - i); x[i:i + m] += s[:m] * g
    put(foule_(2.7), 0, .30); put(ding(), .02); put(whoosh(), p("place", -.12)); put(boing(), p("choc"), .8)
    put(whoosh(.45), p("salon", .32)); put(thud(), p("salon", .80), .55)
    for k in range(7): put(tap(), p("tel", .12 + .25 * k), .55)
    put(whoosh(), p("ecran", -.1), .6); put(pop(), p("ecran", .32)); put(ding(1568), p("ecran", .44)); put(ding(2093), p("ecran", .54), .8); put(foule_(.9), p("ecran", .5), .16)
    for k in range(9): put(tap(), p("presse", .04 + .125 * k), .7)
    put(pop(), p("miaou")); put(miaou(), p("miaou", .10), .16)
    put(whoosh(), p("debat", -.1), .7); put(ding(988), p("debat", .05)); put(whoosh(), p("micro", .50)); put(thud(), p("micro", 1.10), .7); put(sweep(.35, 2400, 2700) * np.sin(np.pi * T(.35) / .35), p("micro", 1.12), .07)
    put(whoosh(), p("verre", .38)); put(crash(), p("verre", .98), .9); put(boing(), p("adversaire", .26)); put(whoosh(.5), p("adversaire", .45)); put(thud(), p("adversaire", .92), 1.3)
    put(foule_(1.75), p("delire"), .42)
    for k in range(6): put(tap(), p("campagne", .1 + .314 * k), .5)
    put(whoosh(), p("mere", .15), .6); put(tap(), p("mere", .95)); put(ding(1175), p("mere", 1.0), .8); put(boing(), p("mere", .58), .6)
    put(sweep(1.15, 220, 980) * np.sin(np.pi * T(1.15) / 1.15) ** .5, p("score99", .45), .10); put(ding(1568), p("score99", 1.0)); put(foule_(.95), p("score99", 1.45), .26)
    put(sweep(.5, 520, 160) * np.exp(-T(.5) / .25), p("score1", .02), .22); put(pop(), p("score1", .06)); put(boing(), p("score1", 1.4), .6)
    put(ding(1319), p("trone", .05)); put(ding(1760), p("trone", .20)); [put(tap(), p("trone", .2 + .25 * k), .4) for k in range(6)]; put(thud(), p("carton", .02), .6); put(pop(), p("carton", .06)); put(ronron(1.0), p("carton", .25), .22)
    put(whoosh(.4), p("bureau", -.1), .6); put(thud(), p("bouton", .45), .8); put(ding(740), p("bouton", .45)); put(whoosh(), p("pancarte", -.06)); put(boing(), p("pancarte", .16), .7)
    for a in (.05, .55, 1.05, 1.5): put(np.sin(2 * np.pi * 55 * T(.22)) * np.exp(-T(.22) / .07), p("regard", a), .32)   # battements de cœur
    put(sweep(2.3, 90, 640) * (T(2.3) / 2.3) ** 2, CLIC - 2.35, .16); put(bruit(2.3, 900, 7000) * (T(2.3) / 2.3) ** 3, CLIC - 2.35, .10)
    put(tap(), CLIC, 2.6); put(thud(), CLIC + .01, 2.0); put(sirene(TOTAL - CLIC - .10), CLIC + .14, .72); return np.clip(x[:int(TOTAL * SR)], -1, 1)


def ecrit(f, y):
    y = y if y.ndim == 2 else np.repeat(y[:, None], 2, 1)
    with wave.open(f, "wb") as w: w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((np.clip(y, -1, 1) * 32767).astype(np.int16).tobytes())


def son(out):
    """Répliques au même niveau ; musique et bruitages s'effacent sous la voix ; la musique s'arrête net au clic."""
    d = tempfile.mkdtemp(); fx, mu = os.path.join(d, "fx.wav"), os.path.join(d, "mu.wav"); ecrit(fx, bruitages()); m = MJ.make(TOTAL); t = np.arange(len(m)) / SR
    ecrit(mu, m * np.interp(t, [0, P["regard"][0], P["regard"][0] + .4, CLIC - .02, CLIC, TOTAL], [1, 1, .35, .35, 0, 0])[:, None])

    def rms(f):
        x = np.frombuffer(subprocess.run(["ffmpeg", "-loglevel", "error", "-i", f, "-ac", "1", "-ar", "16000", "-f", "s16le", "-"], capture_output=True).stdout, np.int16) / 32768; x = x[np.abs(x) > .01]
        return 20 * math.log10(math.sqrt((x ** 2).mean()))
    args, ch = ["ffmpeg", "-y", "-loglevel", "error"], []
    for n, (c, a) in enumerate(START.items()):
        f = os.path.join(HERE, "audio", c + ".mp3"); args += ["-i", f]; ms = round(a * 1000)
        ch.append(f"[{n}:a]atempo={TEMPO},aresample={SR},aformat=channel_layouts=stereo,volume={-17 - rms(f):.2f}dB,adelay={ms}|{ms}[v{n}]")
    n = len(START); args += ["-i", mu, "-i", fx]; st = f"aresample={SR},aformat=channel_layouts=stereo"
    fc = ";".join(ch) + ";" + "".join(f"[v{i}]" for i in range(n)) + (f"amix=inputs={n}:normalize=0,acompressor=threshold=0.13:ratio=2.5:attack=5:release=90,apad,atrim=0:{TOTAL},asplit=3[vo][s1][s2]"
        f";[{n}:a]{st},volume=0.20[mu];[mu][s1]sidechaincompress=threshold=0.03:ratio=4:attack=20:release=350[md]"
        f";[{n + 1}:a]{st},volume=0.42[fx];[fx][s2]sidechaincompress=threshold=0.022:ratio=9:attack=4:release=160[fd]"
        ";[vo][md][fd]amix=inputs=3:normalize=0,volume=8.4dB,alimiter=limit=0.72:attack=3:release=60:level=0[a]")
    subprocess.run(args + ["-filter_complex", fc, "-map", "[a]", "-ar", str(SR), out], check=True)


if __name__ == "__main__":
    src, out, pas = sys.argv[1], sys.argv[2], int(sys.argv[3]) if len(sys.argv) > 3 else 1
    a = os.path.join(tempfile.mkdtemp(), "son.wav"); son(a)
    ff = subprocess.Popen(["ffmpeg", "-y", "-loglevel", "error", "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", "1080x1920", "-r", str(FPS / pas), "-i", "-", "-i", a, "-c:v", "libx264", "-preset", "medium" if pas == 1 else "veryfast", "-crf", "17" if pas == 1 else "24",
                           "-pix_fmt", "yuv420p", "-c:a", "aac", "-b:a", "192k", "-movflags", "+faststart", "-shortest", out], stdin=subprocess.PIPE)
    manque = 0
    for i in range(0, N, pas):
        f = os.path.join(src, f"f{i:04d}.jpg")
        if os.path.exists(f): im = Image.open(f).convert("RGB").resize((1080, 1920), Image.LANCZOS)
        else: manque += 1
        ff.stdin.write(habille(im, i / FPS).tobytes())
    ff.stdin.close(); ff.wait(); print("ok", out, "images manquantes :", manque)
