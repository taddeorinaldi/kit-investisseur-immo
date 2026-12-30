#!/bin/bash
# rendu.sh <dossier_travail> <largeur> <dossier_images> <nb_images> [pas] : 30 i/s, 4 processus, reprend là où il s'est arrêté
cd "$1" || exit 1; W=$2; O=$3; N=$4; P=${5:-1}; mkdir -p "$O"
for w in 0 1 2 3; do L=$(python3 -c "
import os
print(','.join(f'f{i:04d}:{i/30:.5f}' for i in list(range(0,$N,$P))[$w::4] if not os.path.exists(f'$O/f{i:04d}.jpg')))")
[ -n "$L" ] && PAGE=/scene.html V=1 node rendu.js "$W" "$O" "$L" > "$O.w$w.log" 2>&1 & done; wait
grep -hE "ERR|LOG" "$O".w*.log | head -5; ls "$O" | wc -l
