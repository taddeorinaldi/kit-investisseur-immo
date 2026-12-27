#!/bin/bash
# Mixage final : voix + musique (sidechain, ~16 dB sous la voix) + bruitages, -14 LUFS.
# ./mix.sh <video_muette.mp4> <voix.wav> <musique.wav> <sfx.wav> <sortie.mp4>
set -e
ffmpeg -y -v error -i "$1" -i "$2" -i "$3" -i "$4" -filter_complex \
"[1:a]aformat=channel_layouts=stereo,asplit=2[v][vk];\
[2:a]aformat=channel_layouts=stereo,volume=0.42[m];\
[m][vk]sidechaincompress=threshold=0.03:ratio=4:attack=30:release=400[md];\
[3:a]aformat=channel_layouts=stereo,volume=0.55[s];\
[v][md][s]amix=inputs=3:normalize=0:duration=first,alimiter=limit=0.95,loudnorm=I=-14:TP=-1.5:LRA=11,aresample=48000[a]" \
-map 0:v -map "[a]" -c:v libx264 -preset medium -b:v 9M -maxrate 12M -bufsize 18M -pix_fmt yuv420p \
-c:a aac -b:a 192k -movflags +faststart -shortest "$5"
