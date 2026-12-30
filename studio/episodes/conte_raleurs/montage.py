"""Conte n°1 « La ville des râleurs » — montage. Usage : python3 montage.py dossier_images sortie.mp4 [pas]"""
import os, sys, tempfile
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path[:0] = [HERE, os.path.join(HERE, "..", "..", "stick3d")]
from temps import FPS, TEMPO, START, FIN, TOTAL, N, PLANS
from montage3d import *  # noqa: F401,F403
P = {n: a for n, a, b in PLANS}; B = {n: b for n, a, b in PLANS}; S = 1 / TEMPO
SUBS = {
    "v01": [(0, "Imagine *une ville*"), (1.04, "où, dès que *tu râles…*"), (2.32, "#il pleut sur toi !#")],
    "v02": [(0, "Ton café est froid ?"), (1.39, "*Averse.*"), (2.24, "Ton bus est en retard ?"), (3.60, "*Orage.*"), (4.56, "C'est lundi ?"), (5.36, "#Tsunami !#")],
    "v03": [(0, "Alors tout le monde"), (1.12, "*sourit.*"), (1.84, "Tout le temps."), (2.64, "Même chez *le dentiste.*")],
    "v04": [(0, "#Sauf toi.#"), (.88, "Toi, tu es *le pire râleur*"), (2.44, "de la ville."), (3.20, "Tu dors avec"), (3.92, "*des palmes.*")],
    "v05": [(0, "Un matin,"), (.68, "on te met *dehors.*"), (1.80, "Et là…"), (2.72, "*grand soleil !*")],
    "v06": [(2.0, "Les fleurs *sèchent.*"), (4.32, "Les vaches donnent"), (5.16, "#du lait en poudre.#")],
    "v07": [(0, "Alors toute la ville"), (1.24, "vient *te chercher.*"), (2.32, "#À genoux !#"), (3.33, "Pitié…"), (4.48, "#râle !#")],
    "v08": [(0, "Mais pour"), (.40, "la première fois,"), (1.32, "on a *besoin de toi.*"), (2.60, "Alors toi…"), (3.92, "*tu souris.*")],
    "v09": [(0, "#Zut.#"), (.96, "Heureusement…"), (2.08, "quelqu'un a fini"), (2.80, "#ta pizza.#")],
    "v10": [(0, "Depuis, *quand il pleut…*"), (1.96, "toute la ville"), (2.72, "te dit *merci.*")],
}
CAPS = sous_titres(SUBS, START, FIN, TEMPO); CAPS = [(a, b, x) for a, b, x in CAPS if x]
JOURS = [(P["jours"], P["jours"] + .42 * S, "JOUR 1"), (P["jours"] + .42 * S, P["jours"] + 1.12 * S, "JOUR 30"), (P["jours"] + 1.12 * S, B["jours"], "#JOUR 365#")]
G0 = P["grmbl"]


def habille(im, t):
    f = im.convert("RGBA")
    for a, b, x in CAPS:
        if a <= t < b: R.draw_caption(f, x, t - a if a > 0 else 1, b - t, 1400, 78)
    for a, b, x in JOURS:
        if a <= t < b: R.draw_caption(f, x, t - a, b - t, 1400, 104)
    if t < 5.0: R.draw_caption(f, "LA VILLE DES RÂLEURS", 1, 5.0 - t, 165, 46)
    if t > G0 + 1.35: R.draw_caption(f, "#Grmbl…#", t - G0 - 1.35, 9, 1400, 84)
    if t > G0 + .25: R.draw_caption(f, "Nouvelle histoire très bientôt · *abonne-toi*", t - G0 - .25, 9, 1535, 44)
    return f.convert("RGB")


def tonnerre(d=1.1): t = T(d); return (bruit(d, 40, 420) * np.exp(-t / .35) + .7 * bruit(d, 900, 9000) * np.exp(-t / .05)) * .75
def splash(d=.7): t = T(d); return (bruit(d, 500, 7000) * np.exp(-t / .16) + .5 * bruit(d, 90, 600) * np.exp(-t / .10)) * .6
def averse(d): t = T(d); return bruit(d, 1400, 9000) * np.minimum(1, t / .05) * np.minimum(1, (d - t) / .12) * .5
def ouin(d=.5, f0=170): return voix(d, f0, [(0, .8), (.3, 1.2), (1, .6)], ((500, 1), (900, .6), (2300, .2)), 9)


def bruitages():
    s = Piste(TOTAL); put = s.put; p = lambda n, d=0.: P[n] + d; pl = lambda n, a, b=None, g=.16: put(averse((B[n] if b is None else P[n] + b) - P[n] - a), P[n] + a, g)
    put(splash(), 0, 1.1); put(thud(), 0, .9); put(averse(.7), .05, .24); put(ouin(.4, 200), .12, .10); put(pop(), p("rale", .28), .8); put(grogne(.7), p("rale", .05), .18); put(splash(), p("rale", .92), .7); pl("rale", .90)
    put(ouin(.5, 150), p("cafe", .15), .10); put(ding(1760), p("cafe", .05), .6); put(pop(), p("cafe", 1.05)); put(splash(), p("cafe", 1.27), .9); pl("cafe", 1.25)
    put(sweep(.9, 95, 180) * np.exp(-T(.9) / .5) * .25, p("bus", .25)); [put(tap(), p("bus", .08 + .12 * k), .6) for k in range(7)]; put(tonnerre(), p("bus", 1.22), .7); pl("bus", 1.2)
    put(whoosh(), p("lundi")); put(ding(392), p("lundi", .16), .9); put(bruit(1.2, 60, 900) * np.linspace(0, 1, int(1.2 * SR)) ** 2 * .7, p("lundi", .35), .6); put(splash(.7), p("lundi", 1.25), .6)
    [put(ding(f), p("sourires", .08 * k), .5) for k, f in enumerate((1047, 1319, 1568))]; put(boing(), p("sourires", 1.05), .8); put(thud(), p("pot", .24), 1.0); put(ding(2093), p("pot", .26), .7)
    put(np.sin(2 * np.pi * np.cumsum(820 + 130 * np.sin(2 * np.pi * 7 * T(1.05))) / SR) * .10 * np.minimum(1, T(1.05) / .1) + bruit(1.05, 2500, 8000) * .10, p("dentiste", .05), .8)
    put(thud(), p("saufoi"), .9); pl("saufoi", 0); pl("pire", 0); put(grogne(1.4), p("pire", .25), .15); put(tonnerre(.7), p("pire", .8), .5); [put(tap(), p("pire", .1 + .14 * k), .4) for k in range(12)]
    pl("palmes", 0, g=.12); [put(pop(), p("palmes", .15 + .16 * k), .35) for k in range(7)]; put(splash(.4), p("palmes", .35), .5); put(splash(.5), p("palmes", 1.1), .5)
    put(thud(), p("dehors", .12), 1.3); put(sweep(1.2, 900, 260) * .10 * np.minimum(1, (1.2 - T(1.2)) / .2), p("dehors", .16)); put(whoosh(.5), p("dehors", .5), .6)
    put(foule_(1.2), p("soleil", .72), .34); [put(ding(f), p("soleil", .72 + .07 * k), .8) for k, f in enumerate((1047, 1319, 1568, 2093))]
    for k, a in enumerate((0, .42 * S, 1.12 * S)): put(pop(), p("jours", a)); put(ding((1568, 1175, 784)[k]), p("jours", a), .8)
    put(sweep(.6, 700, 200) * np.exp(-T(.6) / .3) * .18, p("fleurs", .5)); [put(pop(), p("fleurs", .5 + .16 * k), .5) for k in range(7)]; put(ding(2637), p("fleurs", 1.62), .6)
    put(voix(.9, 118, [(0, .9), (.4, 1.1), (1, .8)], ((350, 1), (700, .7), (2000, .15)), 5), p("vache", .02), .16); put(splash(.6), p("vache", .90), .6); put(boing(), p("vache", .92), .6)
    [put(tap(), p("cherche", .05 + .09 * k), .4 + .03 * k) for k in range(21)]; put(foule_(1.9), p("cherche"), .16); put(thud(), p("genoux", .26), 1.4); put(boing(), p("pitie", .05), .4); put(ouin(.6, 260), p("pitie", .25), .10)
    [put(ding(f), p("besoin", .9 + .12 * k), .5) for k, f in enumerate((1047, 1319, 1568))]; put(ding(2093), p("souris", 1.0), .7); put(pop(), p("souris", 1.33), 1.2); put(sweep(.5, 500, 1200) * np.exp(-T(.5) / .3) * .10, p("souris", .85))
    put(thud(), p("zut"), 1.2); put(ding(247), p("zut"), 1.4); put(whoosh(), p("pizza"), .5); put(pop(), p("pizza", 1.0), .9); put(miaou(.45, 480), p("pizza", 1.10), .14)
    put(sweep(.8, 160, 620) * np.linspace(.2, 1, int(.8 * SR)) * .14, p("colere")); put(tonnerre(1.3), p("deluge", -.12), .8); put(foule_(1.7), p("deluge", .1), .18); pl("deluge", 0, g=.12); put(tonnerre(.8), p("deluge", .62), .28)
    pl("merci", 0, g=.10); put(foule_(1.3), p("merci", .1), .14); [put(pop(), p("merci", .05 + .07 * k), .6) for k in range(4)]
    pl("grmbl", 0, .62, .22); [put(ding(f), G0 + .60 + .08 * k, .9) for k, f in enumerate((1047, 1319, 1568, 2093))]; put(tonnerre(.8), G0 + 1.35, .8); put(grogne(.8), G0 + 1.40, .40); put(averse(TOTAL - G0 - 1.4), G0 + 1.4, .30); return s.fin()


if __name__ == "__main__":
    src, out, pas = sys.argv[1], sys.argv[2], int(sys.argv[3]) if len(sys.argv) > 3 else 1
    d = tempfile.mkdtemp(); a = os.path.join(d, "son.wav"); z, q = P["zut"], P["deluge"]; env = [(0, 1), (P["fleurs"], 1), (P["fleurs"] + .3, .55), (P["cherche"], .55), (P["cherche"] + .2, 1), (z - .05, 1), (z, 0), (P["pizza"], 0), (P["pizza"] + .2, .5), (P["colere"], .5), (P["colere"] + .4, 0), (q - .02, 0), (q, .75), (P["grmbl"], .75), (P["grmbl"] + .1, 1.1), (TOTAL - .5, 1.1), (TOTAL, .3)]
    son(a, os.path.join(HERE, "audio"), START, TEMPO, TOTAL, bruitages(), env, d, START["v10"] + FIN["v10"] / TEMPO + .12); video(src, out, a, N, FPS, habille, pas)
