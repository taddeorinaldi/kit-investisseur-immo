"""Minutage de l'épisode 2 (sans Blender) : partagé par film3d.py (images) et montage.py (son, sous-titres)."""
FPS, TEMPO, GAP = 24, 1.05, .12
FIN = {"v01": 4.64, "v02": 4.32, "v03": 4.78, "v04": 2.98, "v05": 3.22, "v06": 2.98, "v07": 5.22}   # fin de la parole (s, clip d'origine)
START, _t = {}, 0.0
for k in FIN: START[k] = _t; _t += FIN[k] / TEMPO + GAP
QUEUE = 2.7                                  # suspense final, après la voix
TOTAL = round((_t + QUEUE) * FPS) / FPS
# plans : (nom, clip, début dans le clip d'origine)
_P = [("reveil", "v01", 0), ("lit", "v01", 1.20), ("tampon", "v01", 2.12), ("president", "v01", 3.05),
      ("loi2", "v02", 0), ("pluie", "v02", 1.40), ("patron", "v02", 2.95), ("loi3", "v03", 0), ("cartons", "v03", 1.40), ("canape", "v03", 3.55),
      ("porte", "v04", 0), ("prison", "v04", 1.66), ("dixans", "v04", 2.48), ("avocat", "v05", 0), ("maitre", "v05", 1.66), ("dort", "v05", 2.68),
      ("pire", "v06", 0), ("heureux", "v06", .98), ("nuit", "v07", 0), ("yeux", "v07", 2.26), ("frisson", "v07", 4.10), ("chiens", None, 0)]
PLANS = [(n, START[c] + a / TEMPO if c else _t - GAP + .10) for n, c, a in _P]
PLANS = [(n, max(0, a - (.04 if i else 0)), (PLANS[i + 1][1] - .04) if i + 1 < len(PLANS) else TOTAL) for i, (n, a) in enumerate(PLANS)]
N = round(TOTAL * FPS)
if __name__ == "__main__":
    print(TOTAL, N); [print(f"{n:11s} {a:6.2f} {b - a:5.2f}") for n, a, b in PLANS]
