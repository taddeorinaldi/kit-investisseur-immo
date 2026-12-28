"""Story TikTok du 29/12 — teaser de « Mon chat est président » 2/4, avec les images 3D déjà calculées (0 crédit, sans voix).
Usage : python3 story.py dossier_images sortie.mp4"""
import os, subprocess, sys, tempfile
import numpy as np
from PIL import Image
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, os.path.join(os.path.dirname(os.path.dirname(HERE)), "stick3d"))
from montage3d import R, MJ, SR, ecrit, pop, ding, whoosh, thud, crash, boing, miaou, foule_, sirene, bruit

src, out = sys.argv[1], sys.argv[2]; FPS = 24; NB = "\u00a0"
va = lambda a, b: list(range(a, b + 1))
lent = lambda a, b: [i for i in range(a, b + 1) for _ in (0, 1)]
chat = lent(94, 107); titre = (chat + chat[::-1] + chat + chat[::-1])[:92]
PLANS = [("reveil", va(0, 26)), ("lit", va(27, 47)), ("pluie", va(142, 175)), ("patron", va(176, 209)),
         ("porte", va(330, 359)), ("prison", va(361, 379)), ("titre", titre)]     # ni l'avocat ni les chiens : on garde les gags pour l'épisode
IM, P = [], {}
for n, L in PLANS: P[n] = (len(IM) / FPS, (len(IM) + len(L)) / FPS); IM += L
TOTAL = len(IM) / FPS
SUBS = [("reveil", "Se lever avant midi" + NB + "?"), ("lit", "#Interdit" + NB + "!#"), ("pluie", "L'argent" + NB + "? #Fini.#"), ("patron", "Ta paye" + NB + "? *Croquettes" + NB + "!*"),
        ("porte", "Tu fermes *une porte" + NB + "?*"), ("prison", "#Aïe…#")]


def image(k):
    t = k / FPS; f = Image.open(f"{src}/f{IM[k]:04d}.jpg").convert("RGBA")
    for n, x in SUBS:
        a, b = P[n]
        if a <= t < b: R.draw_caption(f, x, t - a if a else 1, b - t, 1400, 78)
    T0 = P["titre"][0]
    if t < T0 and not P["lit"][0] <= t < P["lit"][1]: R.draw_caption(f, "CE SOIR 19H · #ÉPISODE 2#", 1, 9, 180, 46)
    elif t >= T0:
        R.draw_caption(f, "#MON CHAT# EST PRÉSIDENT", t - T0 + .05, 99, 170, 62)
        if t > T0 + .3: R.draw_caption(f, "ÉPISODE 2/4", t - T0 - .3, 99, 1450, 56)
        if t > T0 + .6: R.draw_caption(f, "*CE SOIR · 19H*", t - T0 - .6, 99, 1560, 84)
    return f.convert("RGB")


def son(f):
    x = np.zeros(int((TOTAL + 1) * SR)); p = lambda n, d=0.: P[n][0] + d

    def put(s, t, g=1.):
        i = int(max(0, t) * SR); m = min(len(s), len(x) - i); x[i:i + m] += s[:m] * g
    put(crash(), 0, 1.); put(thud(), 0, 1.1); put(miaou(), .45, .5); put(whoosh(), p("lit", -.1)); put(thud(), p("lit", .15), .9); put(boing(), p("lit", .17), .8)
    put(whoosh(), p("pluie", -.1)); put(foule_(1.4), p("pluie"), .35)
    for k in range(14): put(pop(), p("pluie", .55) + .06 * k, .25)
    put(bruit(1.4, 900, 5000) * np.linspace(.4, 1, int(1.4 * SR)), p("patron"), .16); put(boing(), p("patron", .6), .6)
    put(thud(), p("porte", .42), 1.); put(sirene(.7), p("porte", .5), .4); put(crash(), p("prison", .08), .7); put(thud(), p("prison", .08), 1.)
    put(foule_(3.2), p("titre"), .3); put(miaou(), p("titre", .1), .6); put(pop(), p("titre", .3)); put(ding(), p("titre", .6))
    m = MJ.make(TOTAL); m = m if m.ndim == 2 else np.repeat(m[:, None], 2, 1); n = int(TOTAL * SR); y = np.zeros((n, 2)); k = min(n, len(m))
    y[:k] = m[:k] * .5; y += x[:n, None] * .6; y *= np.minimum(1, (TOTAL - np.arange(n) / SR) / .6)[:, None]; ecrit(f, y / np.abs(y).max() * .9)


if __name__ == "__main__":
    a = os.path.join(tempfile.mkdtemp(), "s.wav"); son(a)
    ff = subprocess.Popen(["ffmpeg", "-y", "-loglevel", "error", "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", "1080x1920", "-r", str(FPS), "-i", "-", "-i", a, "-af", "loudnorm=I=-14:TP=-1.5:LRA=11",
                           "-c:v", "libx264", "-crf", "18", "-pix_fmt", "yuv420p", "-c:a", "aac", "-b:a", "192k", "-ar", "48000", "-movflags", "+faststart", "-shortest", out], stdin=subprocess.PIPE)
    for k in range(len(IM)): ff.stdin.write(image(k).tobytes())
    ff.stdin.close(); ff.wait(); print("ok", out, round(TOTAL, 2), P)
