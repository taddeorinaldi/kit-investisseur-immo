"""« La ville des râleurs » en blocs — son (0 crédit : voix déjà faites, musique et bruitages synthétisés) + sous-titres de 1 à 3 mots.
Usage : python3 montage_blocs.py son dossier            -> dossier/son.wav (+ voix.wav, reste.wav)
        python3 montage_blocs.py video dossier_images son.wav sortie.mp4"""
import glob, json, os, re, subprocess, sys
from PIL import Image
H = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, os.path.dirname(H))
import montage as M
import musique_energie as ME
R, P, B, G, TOTAL = M.R, M.P, M.B, M.G0, M.TOTAL
Y, NB = 1480, "\u00a0"


def courts():
    """Regroupe les mots prononcés par 1 à 3 (≤ 15 signes) ; couleurs reprises de M.SUBS."""
    mots = json.load(open(os.path.join(os.path.dirname(H), "audio", "mots.json"))); L = []
    nu = lambda x: re.sub(r"[^\w’'-]", "", x).lower()
    for c, W in mots.items():
        col, k = [], ""
        for a, x in M.SUBS[c]:
            for w in x.split():
                if w[0] in "*#": k = w[0]
                if nu(w): col.append((nu(w), k))
                if k and w[-1] == k: k = ""
        toks = []
        for w, a, b in W:
            if nu(w): toks.append([w, a, b])
            elif toks: toks[-1][0] += NB + w
        toks = [t for t in toks if t[1] >= M.SUBS[c][0][0] - .1]; assert len(toks) == len(col), (c, toks, col)
        g = []
        for (w, a, b), (n, k) in zip(toks, col):
            if g and g[-1][3] == k and len(g[-1][0]) + len(w) < 15 and g[-1][0].count(" ") < 2 and g[-1][0][-1] not in ".,!?…" and a - g[-1][2] < .3: g[-1][0] += " " + w; g[-1][2] = b
            else: g.append([w, a, b, k])
        for x in g: x[0] = x[3] + x[0] + x[3]
        i = 0
        while i < len(g):                                                      # jamais moins d'un quart de seconde à l'écran
            if (g[i + 1][1] if i + 1 < len(g) else M.FIN[c]) - g[i][1] < .36 * M.TEMPO and len(g) > 1:
                V = [j for j in (i - 1, i) if 0 <= j < len(g) - 1 and g[j][0].strip("*#")[-1] not in ".!?…" and len(re.sub("[*#]", "", g[j][0] + g[j + 1][0])) < 19]
                if V: j = min(V, key=lambda j: len(g[j][0] + g[j + 1][0])); g[j:j + 2] = [[g[j][0] + " " + g[j + 1][0], g[j][1], g[j + 1][2], ""]]; i = max(0, j - 1); continue
            i += 1
        for i, (w, a, b, k) in enumerate(g):
            fin = g[i + 1][1] - .03 if i + 1 < len(g) else M.FIN[c] + .06
            L.append((M.START[c] + max(0, a - .04) / M.TEMPO if L else 0, M.START[c] + fin / M.TEMPO, re.sub(r"([*#]) \1", " ", w)))
    return L


CAPS = courts()


def habille(im, t):
    f = im.convert("RGBA")
    for a, b, x in CAPS:
        if a <= t < b: R.draw_caption(f, x, t - a if a > 0 else 1, 9, Y, 92)        # pas de fondu de sortie : les mots s'enchaînent sec
    for a, b, x in M.JOURS:
        if a <= t < b: R.draw_caption(f, x, t - a, b - t, Y, 112)
    if t < 4: R.draw_caption(f, "LA VILLE DES RÂLEURS", 1, 4 - t, 120, 44)
    g = G + 1.25
    if G + .15 < t < g: R.draw_caption(f, "Et toi, tu râles *pour quoi ?*", t - G - .15, g - t, 1400, 70)
    if t >= g: R.draw_caption(f, "#Grmbl…#", t - g, 9, 1385, 92)
    if t > G + .15: R.draw_caption(f, "Nouvelle histoire très bientôt · *abonne-toi*", t - G - .15, 9, 1540, 44)
    return f.convert("RGB")


if __name__ == "__main__":
    if sys.argv[1] == "son":
        d = sys.argv[2]; z, q = P["zut"], P["deluge"]
        parties = [(0, P["sourires"], 1), (P["sourires"], P["saufoi"], .7), (P["saufoi"], P["jours"], 1), (P["jours"], P["cherche"], .4), (P["cherche"], P["genoux"] + .25, 1), (P["genoux"] + .25, P["souris"], .25), (P["souris"], z, .8), (P["pizza"], P["colere"], .25), (q, TOTAL, 1)]
        env = [(0, 1), (z - .05, 1), (z, 0), (P["pizza"] - .02, 0), (P["pizza"], .7), (P["colere"] - .05, .7), (P["colere"], 0), (q - .02, 0), (q, 1.1), (G, 1.1), (G + .1, 1.5), (TOTAL - .25, 1.5), (TOTAL, .5)]
        M.son(os.path.join(d, "son.wav"), os.path.join(os.path.dirname(H), "audio"), M.START, M.TEMPO, TOTAL, M.bruitages(), env, d, M.START["v10"] + M.FIN["v10"] / M.TEMPO, lambda D: ME.make(D, parties), float(sys.argv[3]) if len(sys.argv) > 3 else .10)
    elif sys.argv[1] == "video":
        src, son, out = sys.argv[2:5]; F = sorted(glob.glob(src + "/f*.jpg"))
        ff = subprocess.Popen(["ffmpeg", "-y", "-v", "error", "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", "1080x1920", "-r", "30", "-i", "-", "-i", son, "-map", "0:v", "-map", "1:a", "-c:v", "libx264", "-crf", "18", "-preset", "fast", "-pix_fmt", "yuv420p", "-c:a", "aac", "-b:a", "192k", "-movflags", "+faststart", out], stdin=subprocess.PIPE)
        for i, f in enumerate(F): ff.stdin.write(habille(Image.open(f), i / 30).tobytes())
        ff.stdin.close(); ff.wait(); print(len(F), "images", round(len(F) / 30, 2), "s")
    else: [print(f"{a:6.2f} {b - a:5.2f} {x}") for a, b, x in CAPS]
