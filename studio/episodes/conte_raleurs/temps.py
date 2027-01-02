"""Minutage du conte « La ville des râleurs » (sans Blender) : partagé par film3d.py (images) et montage.py (son, sous-titres)."""
FPS, TEMPO, GAP = 30, 1.24, .05   # dessin animé du 30 déc. : 24, 1.10, .10
FIN = {"v01": 3.35, "v02": 6.12, "v03": 3.84, "v04": 4.72, "v05": 3.75, "v06": 6.24, "v07": 5.05, "v08": 4.64, "v09": 3.60, "v10": 3.60}   # fin de la parole (s, clip d'origine)
START, _t = {}, 0.0
for k in FIN: START[k] = _t; _t += FIN[k] / TEMPO + GAP
QUEUE = 2.45                                 # dernier gag, après la voix
TOTAL = round((_t + QUEUE) * FPS) / FPS
_P = [("douche", "v01", 0), ("rale", "v01", 1.30), ("cafe", "v02", 0), ("bus", "v02", 2.24), ("lundi", "v02", 4.52),
      ("sourires", "v03", 0), ("pot", "v03", 1.84), ("dentiste", "v03", 2.64), ("saufoi", "v04", 0), ("pire", "v04", .88), ("palmes", "v04", 3.20),
      ("dehors", "v05", 0), ("soleil", "v05", 1.80), ("jours", "v06", 0), ("fleurs", "v06", 2.0), ("vache", "v06", 4.30),
      ("cherche", "v07", 0), ("genoux", "v07", 2.30), ("pitie", "v07", 3.32), ("besoin", "v08", 0), ("souris", "v08", 2.60),
      ("zut", "v09", 0), ("pizza", "v09", .94), ("colere", "v09", 2.76), ("deluge", "v10", 0), ("merci", "v10", 1.94), ("grmbl", None, 0)]
PLANS = [(n, START[c] + a / TEMPO if c else _t - GAP + .10) for n, c, a in _P]
PLANS = [(n, max(0, a - (.04 if i else 0)), (PLANS[i + 1][1] - .04) if i + 1 < len(PLANS) else TOTAL) for i, (n, a) in enumerate(PLANS)]
N = round(TOTAL * FPS)
if __name__ == "__main__":
    print(TOTAL, N); [print(f"{n:11s} {a:6.2f} {b - a:5.2f}") for n, a, b in PLANS]
