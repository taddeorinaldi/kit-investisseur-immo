#!/bin/bash
# apercu.sh <dossier_travail> <nom_neuf> <largeur> <tuiles> <t1,t2,...> : planche de quelques images (prendre un nom neuf à chaque fois)
cd "$1" || exit 1; d=$2; mkdir "$d" || exit 1; IFS=, read -ra T <<< "$5"
for w in 0 1 2 3; do L=""; for((i=w;i<${#T[@]};i+=4)); do L+=",$(printf p%02d $i):${T[$i]}"; done; [ -n "$L" ] && PAGE=/scene.html V=1 timeout 100 node rendu.js "$3" "$d" "${L:1}" > "$d.$w.log" 2>&1 & done; wait
grep -hE "ERR|LOG" "$d".*.log | sort -u | head; ffmpeg -v error -y -pattern_type glob -i "$d/p*.jpg" -vf "tile=$4" -frames:v 1 "$d.png"; grep -h " ms " "$d".0.log | tail -2
