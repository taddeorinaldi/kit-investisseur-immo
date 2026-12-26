"""Minutage de l'épisode (sans Blender) : partagé par film3d.py (images) et montage.py (son, sous-titres)."""
FPS, TEMPO, GAP = 24, 1.05, .14
FIN = {"v01": 2.90, "v02": 4.80, "v03": 1.90, "v04": 6.56, "v05": 3.72, "v06": 4.42, "v07": 3.08, "v08": 4.64, "v09": 3.05}   # fin de la parole (s, clip d'origine)
START, _t = {}, 0.0
for k in FIN: START[k] = _t; _t += FIN[k] / TEMPO + GAP
QUEUE = 2.7                                  # suspense final, après la voix
TOTAL = round((_t + QUEUE) * FPS) / FPS
# plans : (nom, clip, début dans le clip d'origine)
_P = [("balcon", "v01", 0), ("place", "v01", 1.10), ("choc", "v01", 2.02), ("salon", "v02", 0), ("tel", "v02", 1.50), ("ecran", "v02", 3.42),
      ("presse", "v03", 0), ("miaou", "v03", 1.28), ("debat", "v04", 0), ("micro", "v04", .93), ("verre", "v04", 2.33), ("adversaire", "v04", 3.52), ("delire", "v04", 4.95),
      ("campagne", "v05", 0), ("mere", "v05", 2.10), ("score99", "v06", 0), ("score1", "v06", 2.58), ("trone", "v07", 0), ("carton", "v07", 2.0),
      ("bureau", "v08", 0), ("bouton", "v08", 1.45), ("pancarte", "v08", 2.86), ("regard", "v09", 0), ("patte", "v09", 1.98), ("clic", None, 0)]
PLANS = [(n, START[c] + a / TEMPO if c else _t - GAP + .75) for n, c, a in _P]
PLANS = [(n, max(0, a - (.04 if i else 0)), (PLANS[i + 1][1] - .04) if i + 1 < len(PLANS) else TOTAL) for i, (n, a) in enumerate(PLANS)]
N = round(TOTAL * FPS)
if __name__ == "__main__":
    print(TOTAL, N); [print(f"{n:11s} {a:6.2f} {b - a:5.2f}") for n, a, b in PLANS]
