#!/bin/bash
# Mixage « Avoir le cerveau en compote » : voix + bruitages/musique (baissés sous la voix), -14 LUFS, puis image
set -e; A=audio/cc
ffmpeg -y -hide_banner -loglevel error -i $A/voices.wav -i $A/sfx.wav -filter_complex \
 "[0:a]aformat=sample_rates=44100:channel_layouts=mono,asplit=2[v][key];[1:a]aformat=sample_rates=44100:channel_layouts=mono,volume=0.9[s];[s][key]sidechaincompress=threshold=0.03:ratio=4:attack=15:release=250[sd];[v][sd]amix=inputs=2:normalize=0:duration=first,loudnorm=I=-14:TP=-1.5:LRA=11,aresample=44100,volume=1.4dB" \
 -ac 2 $A/mix.wav
ffmpeg -y -hide_banner -loglevel error -i cerveau_silent.mp4 -i $A/mix.wav -map 0:v -map 1:a -c:v copy -c:a aac -b:a 192k -shortest cerveau_final.mp4
echo ok
