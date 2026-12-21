# Fond sonore de l'épisode spécial : musique montée (music_edit.wav) + vrais bruitages ElevenLabs (liste « real » de sfx_tempete.json)
# python3 tp_fx.py sfx_tempete.json [sortie.wav]  -> audio/tp/bed.wav
import json, sys, subprocess, wave
import numpy as np
A = 'audio/tp/'; SR = 44100; MUS = 0.55
spec = json.load(open(sys.argv[1])); N = int(spec['total'] * SR) + 1
def dec(f):
    r = subprocess.run(['ffmpeg', '-v', 'error', '-i', f, '-f', 's16le', '-ac', '1', '-ar', str(SR), '-'], capture_output=True, check=True).stdout
    return np.frombuffer(r, np.int16).astype(np.float32) / 32768
bed = dec(A + 'music_edit.wav')[:N] * MUS; bed = np.pad(bed, (0, N - len(bed)))
cache = {}
for e in spec['real']:
    x = cache.setdefault(e['f'], dec(A + e['f'] + '.mp3'))
    seg = x[int(e['from'] * SR):int((e['from'] + e['dur']) * SR)].copy() * e['g']
    f = min(len(seg), int(0.4 * SR)); seg[-f:] *= np.linspace(1, 0, f)
    i = int(e['t'] * SR); n = min(len(seg), N - i); bed[i:i + n] += seg[:n]
print('pic', round(float(np.abs(bed).max()), 2))
w = wave.open(sys.argv[2] if len(sys.argv) > 2 else A + 'bed.wav', 'wb'); w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((np.clip(bed, -1, 1) * 32767).astype(np.int16).tobytes()); w.close()
