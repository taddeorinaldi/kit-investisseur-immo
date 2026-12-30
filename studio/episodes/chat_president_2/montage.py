"""« Mon chat est président » 2/4 — montage. Usage : python3 montage.py dossier_images sortie.mp4 [pas]"""
import os, sys, tempfile
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path[:0] = [HERE, os.path.join(HERE, "..", "..", "stick3d")]
from temps import FPS, TEMPO, START, FIN, TOTAL, N, PLANS
import montage3d as M
from montage3d import *  # noqa: F401,F403
P = {n: a for n, a, b in PLANS}; REVEIL = P["chiens"] + .62
SUBS = {
    "v01": [(0, "Interdit de"), (.86, "*se réveiller*"), (1.22, "avant *midi !*"), (2.12, "C'est #la loi.#"), (3.05, "Et le président…"), (4.02, "c'est *ton chat.*")],
    "v02": [(0, "Loi numéro deux :"), (1.40, "l'argent,"), (2.04, "#c'est fini.#"), (2.95, "Ton patron te paye"), (3.70, "*en croquettes.*")],
    "v03": [(0, "Loi numéro trois :"), (1.40, "les maisons"), (2.04, "deviennent *des cartons.*"), (3.55, "Avec vue"), (4.10, "*sur le canapé.*")],
    "v04": [(0, "Et si tu fermes"), (.82, "*une porte ?*"), (1.66, "#Prison.#"), (2.48, "#Dix ans.#")],
    "v05": [(0, "Tu demandes"), (.62, "*un avocat.*"), (1.66, "C'est *un chat.*"), (2.68, "#Il dort.#")],
    "v06": [(0, "#Le pire ?#"), (.98, "Le pays n'a jamais été"), (2.36, "*aussi heureux.*")],
    "v07": [(0, "Mais cette nuit,"), (.98, "dans *le noir…*"), (2.26, "des milliers d'yeux"), (3.22, "*s'allument.*"), (4.10, "Et ce ne sont"), (4.66, "#pas des chats.#")],
}
CAPS = sous_titres(SUBS, START, FIN, TEMPO)


def habille(im, t):
    f = im.convert("RGBA")
    for a, b, x in CAPS:
        if a <= t < b: R.draw_caption(f, x, t - a if a > 0 else 1, b - t, 1400, 78)
    if t < 4.2: R.draw_caption(f, "MON CHAT EST PRÉSIDENT · 2/4", 1, 4.2 - t, 165, 42)
    if t > REVEIL + .35: R.draw_caption(f, "La suite très bientôt · *abonne-toi*", t - REVEIL - .35, 9, 1535, 46)
    return f.convert("RGB")


def bruitages():
    s = Piste(TOTAL); put = s.put; p = lambda n, d=0.: P[n] + d
    put(crash(), 0, 1.0); put(thud(), 0, 1.1); put(ding(2093), 0, .9); put(ding(1568), .10, .7); [put(tap(), .22 + .09 * k, .5) for k in range(5)]; put(miaou(.4, 600), .30, .16)
    put(boing(), p("lit", .10), .8); put(thud(), p("lit", .16), .7)
    for n in ("tampon", "loi2", "loi3"): put(thud(), p(n, .14), 1.1); put(tap(), p(n, .14), 1.4); put(whoosh(), p(n, .16), .7); put(ding(988), p(n, .32), .8)
    put(foule_(1.5), p("president"), .24); put(pop(), p("president", 1.0)); put(ding(1760), p("president", 1.05), .8)
    put(foule_(1.3), p("pluie"), .22); [put(tap(), p("pluie", .05 + .06 * k), .28 + .1 * (k % 3)) for k in range(22)]; put(whoosh(), p("pluie"), .6)
    [put(tap(), p("patron", .04 + .05 * k), .35 + .1 * (k % 3)) for k in range(26)]; put(bruit(1.3, 900, 5000) * .10, p("patron"))
    for t0 in (.34, .72, .96, 1.16, 1.29): put(thud(), p("cartons", t0), .5)
    put(whoosh(), p("cartons", 1.30), .7); put(thud(), p("cartons", 1.54), .8); put(boing(), p("cartons", 1.56), .6)
    put(pop(), p("canape", .05)); put(ronron(1.1), p("canape", .15), .20)
    put(sweep(.45, 240, 420) * np.sin(PI_ * T(.45) / .45) * .10, p("porte", .30)); put(thud(), p("porte", .77), .9); put(sirene(.45), p("porte", .84), .17); put(pop(), p("porte", .98))
    put(whoosh(.2), p("prison", -.04)); put(crash(), p("prison", .12), .45); put(thud(), p("prison", .12), .9); put(ding(392), p("prison", .13), 1.2); put(ding(587), p("dixans", .05)); put(boing(), p("dixans", .05), .6)
    put(pop(), p("maitre", .05)); put(miaou(.45, 430), p("maitre", .30), .14); put(ding(1319), p("maitre", .10), .6); put(thud(), p("dort", .30), .9); put(ronron(.6), p("dort", .32), .3)
    put(ding(494), p("pire"), .8); put(foule_(1.9), p("heureux"), .36)
    put(sweep(.8, 420, 120) * np.exp(-T(.8) / .4) * .14, p("nuit")); [put(ding(2349 + 40 * (k % 2)) * .12, p("nuit", .3 + .22 * k), 1) for k in range(9)]                       # grillons
    r = np.random.default_rng(3); [put(pop(), p("yeux", .08 + 1.25 * q), .14 + .10 * q) for q in np.sort(r.random(26))]
    [put(np.sin(2 * np.pi * 55 * T(.22)) * np.exp(-T(.22) / .07), p("frisson", a), .4) for a in (.05, .45, .85)]; put(grogne(1.5), p("frisson", .35), .16); put(grogne(.55), p("chiens", .05), .6)
    for k, (a, f, g) in enumerate(((0, 250, .85), (.42, 235, .75), (.95, 330, .30), (1.10, 280, .30), (1.32, 410, .24), (1.45, 260, .34), (1.70, 350, .24), (1.85, 300, .22))): put(aboie(f), REVEIL + a, g)
    put(crash(), REVEIL, .6); put(thud(), REVEIL, 1.4); put(miaou(.7, 760), REVEIL + .06, .26); return s.fin()


PI_ = 3.141592653589793
if __name__ == "__main__":
    src, out, pas = sys.argv[1], sys.argv[2], int(sys.argv[3]) if len(sys.argv) > 3 else 1
    d = tempfile.mkdtemp(); a = os.path.join(d, "son.wav"); n0 = P["nuit"]; env = [(0, 1), (n0 - .1, 1), (n0 + .3, .22), (P["yeux"], .22), (P["yeux"] + .3, 0), (TOTAL, 0)]
    son(a, os.path.join(HERE, "audio"), START, TEMPO, TOTAL, bruitages(), env, d); video(src, out, a, N, FPS, habille, pas)
