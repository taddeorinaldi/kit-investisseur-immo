#!/bin/bash
# Rendu de tout l'épisode : 4 calculs en parallèle, un nouveau Blender par morceau de plan. Reprend là où il s'est arrêté.
# Usage : rendu.sh python_avec_bpy dossier largeur [pas] [plans séparés par des virgules]
cd "$(dirname "$0")"; mkdir -p "$2"
python3 - "${4:-1}" "${5:-}" <<'PY' | xargs -P4 -L1 bash -c '"$0" -W ignore film3d.py "$1" "$2" "$3" 1 >> "$1/log.txt" 2>&1' "$1" "$2" "$3"
import sys; from math import ceil
sys.path.insert(0, "."); from temps import PLANS, FPS, N
pas, noms = int(sys.argv[1]), [x for x in sys.argv[2].split(",") if x]
for n, a, b in PLANS:
    if noms and n not in noms: continue
    i, j = ceil(a * FPS - 1e-6), min(N, ceil(b * FPS - 1e-6)); i += -i % pas
    L = list(range(i, j, pas))
    for k in range(0, len(L), 14): print(f"{L[k]}:{L[min(len(L), k + 14) - 1] + 1}:{pas}")
PY
ls "$2"/f*.jpg | wc -l
