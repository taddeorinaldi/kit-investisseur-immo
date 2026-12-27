"""Story TikTok du 27/12 — teaser de « Mon chat est président » 1/4, avec les images 3D déjà calculées (0 crédit, sans voix).
Usage : python3 story.py dossier_images sortie.mp4"""
import os, subprocess, sys, tempfile
import numpy as np
from PIL import Image
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, os.path.join(os.path.dirname(HERE), "chat_president_1"))
import montage as M
from montage import R, MJ, SR, pop, tap, whoosh, thud, crash, ding, boing, miaou, foule_

src, out = sys.argv[1], sys.argv[2]; FPS = 24; NB = "\u00a0"
va = lambda a, b: list(range(a, b + 1))
lent = lambda a, b: [i for i in range(a, b + 1) for _ in (0, 1)]
foule = lent(344, 378); titre = (foule + foule[::-1])[:88]
PLANS = [("balcon", va(0, 23)), ("choc", va(47, 67)), ("tel", va(110, 146)), ("ecran", va(149, 180)), ("micro", va(252, 280)),
         ("verre", va(284, 307)), ("adversaire", lent(309, 319) + [319] * 8), ("titre", titre)]     # on coupe avant la chute du gag
IM, P, t = [], {}, 0
for n, L in PLANS: P[n] = (len(IM) / FPS, (len(IM) + len(L)) / FPS); IM += L
TOTAL = len(IM) / FPS
SUBS = [("balcon", "balcon", "Ton chat devient…"), ("choc", "choc", "#président" + NB + "?!#"), ("tel", "tel", "Il marche sur *ton téléphone…*"), ("ecran", "ecran", "et il est #candidat" + NB + "!#"),
        ("micro", "micro", "Au débat, il pousse *le micro…*"), ("verre", "verre", "puis *le verre d'eau…*"), ("adversaire", "adversaire", "#et ensuite" + NB + "?#")]


def image(k):
    t = k / FPS; f = Image.open(f"{src}/f{IM[k]:04d}.jpg").convert("RGBA")
    for a, b, x in SUBS:
        a, b = P[a][0], P[b][1]
        if a <= t < b: R.draw_caption(f, x, t - a if a else 1, b - t, 1400, 78)
    T0 = P["titre"][0]
    if t < P["adversaire"][0]: R.draw_caption(f, "CE SOIR 19H · #NOUVELLE SÉRIE#", 1, 9, 215, 46)
    elif t >= T0:
        R.draw_caption(f, "#MON CHAT# EST PRÉSIDENT", t - T0 + .05, 99, 170, 62)
        if t > T0 + .3: R.draw_caption(f, "ÉPISODE 1/4", t - T0 - .3, 99, 1450, 56)
        if t > T0 + .6: R.draw_caption(f, "*CE SOIR · 19H*", t - T0 - .6, 99, 1560, 84)
    return f.convert("RGB")


def son(f):
    x = np.zeros(int((TOTAL + 1) * SR)); p = lambda n, d=0.: P[n][0] + d

    def put(s, t, g=1.):
        i = int(max(0, t) * SR); m = min(len(s), len(x) - i); x[i:i + m] += s[:m] * g
    put(foule_(1.8), 0, .3); put(ding(), .02); put(boing(), p("choc"), .8); put(whoosh(), p("tel", -.1))
    for k in range(5): put(tap(), p("tel", .15 + .25 * k), .55)
    put(pop(), p("ecran", .5)); put(ding(), p("ecran", .55)); put(miaou(), p("ecran", .75), .5)
    put(whoosh(), p("micro", .5)); put(crash(), p("micro", 1.05), .5); put(whoosh(), p("verre", .3)); put(crash(), p("verre", .8), .6)
    put(boing(), p("adversaire", .05), .7); put(foule_(3.2), p("titre"), .35); put(pop(), p("titre", .02)); put(pop(), p("titre", .6))
    m = MJ.make(TOTAL); m = m if m.ndim == 2 else np.repeat(m[:, None], 2, 1); n = int(TOTAL * SR); y = np.zeros((n, 2)); k = min(n, len(m))
    y[:k] = m[:k] * .5; y += x[:n, None] * .6; y *= np.minimum(1, (TOTAL - np.arange(n) / SR) / .6)[:, None]; M.ecrit(f, y / np.abs(y).max() * .9)


if __name__ == "__main__":
    a = os.path.join(tempfile.mkdtemp(), "s.wav"); son(a)
    ff = subprocess.Popen(["ffmpeg", "-y", "-loglevel", "error", "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", "1080x1920", "-r", str(FPS), "-i", "-", "-i", a, "-af", "loudnorm=I=-14:TP=-1.5:LRA=11",
                           "-c:v", "libx264", "-crf", "18", "-pix_fmt", "yuv420p", "-c:a", "aac", "-b:a", "192k", "-ar", "48000", "-movflags", "+faststart", "-shortest", out], stdin=subprocess.PIPE)
    for k in range(len(IM)): ff.stdin.write(image(k).tobytes())
    ff.stdin.close(); ff.wait(); print("ok", out, round(TOTAL, 2), P)
