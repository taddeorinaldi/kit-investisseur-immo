"""Story TikTok du 03/01 — teaser du conte « La ville des râleurs », avec les images de la version blocs (conte_raleurs/blocs/, 30 i/s) (0 crédit, sans voix).
Usage : python3 story.py dossier_images sortie.mp4"""
import os, subprocess, sys, tempfile
import numpy as np
from PIL import Image
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, os.path.join(os.path.dirname(os.path.dirname(HERE)), "stick3d"))

from montage3d import R, SR, ecrit, pop, ding, whoosh, thud, crash, boing, bruit
import musique_energie as ME

src, out = sys.argv[1], sys.argv[2]; FPS = 30; NB = "\u00a0"
va = lambda a, b: list(range(a, b + 1))
titre = va(348, 401)     # jamais d'images à l'envers : la pluie remonterait
PLANS = [("douche", va(0, 29)), ("rale", va(32, 80)), ("cafe", va(88, 133)), ("bus", va(143, 189)), ("lundi", va(192, 230)), ("titre", titre)]     # ni le soleil ni la pizza : on garde la suite pour la vidéo
IM, P = [], {}
for n, L in PLANS: P[n] = (len(IM) / FPS, (len(IM) + len(L)) / FPS); IM += L
TOTAL = len(IM) / FPS
SUBS = [("douche", "Ici, *si tu râles…*"), ("rale", "#il pleut sur toi" + NB + "!#"), ("cafe", "Café froid" + NB + "? *Averse.*"), ("bus", "Bus en retard" + NB + "? *Orage.*"), ("lundi", "Et *le lundi…* #aïe" + NB + "!#")]


def image(k):
    t = k / FPS; f = Image.open(f"{src}/f{IM[k]:04d}.jpg").convert("RGBA")
    for n, x in SUBS:
        a, b = P[n]
        if a <= t < b: R.draw_caption(f, x, t - a if a else 1, 9, 1480, 84)
    T0 = P["titre"][0]
    if t < T0: R.draw_caption(f, "CE SOIR 19H · #NOUVELLE HISTOIRE#", 1, 9, 120, 46)
    else:
        R.draw_caption(f, "LA VILLE DES #RÂLEURS#", t - T0 + .05, 99, 130, 66)
        if t > T0 + .3: R.draw_caption(f, "*CE SOIR · 19H*", t - T0 - .3, 99, 1500, 84)
    return f.convert("RGB")


def son(f):
    x = np.zeros(int((TOTAL + 1) * SR)); p = lambda n, d=0.: P[n][0] + d

    def put(s, t, g=1.):
        i = int(max(0, t) * SR); m = min(len(s), len(x) - i); x[i:i + m] += s[:m] * g

    def eau(a, b, g): put(bruit(b - a, 1400, 9000) * .5, a, g)
    put(crash(), 0, .8); put(thud(), 0, 1.1); put(boing(), .5, .5); eau(0, 1.0, .3); put(whoosh(), p("rale", -.1)); put(pop(), p("rale", .1)); put(crash(), p("rale", .7), .5); eau(p("rale", .7), P["rale"][1], .25)
    put(ding(1760), p("cafe"), .6); put(crash(), p("cafe", .9), .5); eau(p("cafe", .85), P["cafe"][1], .25); put(whoosh(), p("bus", -.1)); put(thud(), p("bus", .85), 1.2); put(crash(), p("bus", .85), .8); eau(p("bus", .85), P["bus"][1], .25)
    put(ding(392), p("lundi"), .9); put(thud(), p("lundi", 1.0), 1.); put(bruit(.9, 60, 900) * np.linspace(0, 1, int(.9 * SR)) ** 2, p("lundi", .4), .5)
    eau(p("titre"), TOTAL, .12); put(pop(), p("titre")); put(ding(), p("titre", .3))
    m = ME.make(TOTAL); n = int(TOTAL * SR); y = np.zeros((n, 2)); k = min(n, len(m))
    y[:k] = m[:k] * .5; y += x[:n, None] * .6; y *= np.minimum(1, (TOTAL - np.arange(n) / SR) / .6)[:, None]; ecrit(f, y / np.abs(y).max() * .9)


if __name__ == "__main__":
    a = os.path.join(tempfile.mkdtemp(), "s.wav"); son(a)
    ff = subprocess.Popen(["ffmpeg", "-y", "-loglevel", "error", "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", "1080x1920", "-r", str(FPS), "-i", "-", "-i", a, "-af", "loudnorm=I=-14:TP=-1.5:LRA=11,aresample=48000,alimiter=limit=0.75:attack=2:release=50:level=0",
                           "-c:v", "libx264", "-crf", "18", "-pix_fmt", "yuv420p", "-c:a", "aac", "-b:a", "192k", "-ar", "48000", "-movflags", "+faststart", "-shortest", out], stdin=subprocess.PIPE)
    for k in range(len(IM)): ff.stdin.write(image(k).tobytes())
    ff.stdin.close(); ff.wait(); print("ok", out, round(TOTAL, 2), P)
