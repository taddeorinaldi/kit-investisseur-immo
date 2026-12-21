#!/bin/bash
# Mixage de l'épisode spécial : voix + (musique et vrais bruitages + bruitages de synthèse) baissés sous la voix, -14 LUFS
set -e; A=audio/tp
ffmpeg -y -hide_banner -loglevel error -i $A/voices.wav -i $A/bed.wav -i $A/sfx.wav -filter_complex \
 "[0:a]aformat=sample_rates=44100:channel_layouts=mono,asplit=2[v][key];[1:a]aformat=sample_rates=44100:channel_layouts=mono[b1];[2:a]aformat=sample_rates=44100:channel_layouts=mono,volume=0.9[b2];[b1][b2]amix=inputs=2:normalize=0[b];[b][key]sidechaincompress=threshold=0.02:ratio=6:attack=10:release=300[bd];[v][bd]amix=inputs=2:normalize=0:duration=first,loudnorm=I=-14:TP=-1.5:LRA=11,aresample=44100,volume=1.5dB" \
 -ac 2 $A/mix.wav
ffmpeg -y -hide_banner -loglevel error -i tempete_silent.mp4 -i $A/mix.wav -map 0:v -map 1:a -c:v copy -c:a aac -b:a 192k -shortest tempete_final.mp4
echo ok
