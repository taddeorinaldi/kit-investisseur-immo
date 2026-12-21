# Épisode spécial « Bob contre le Capitaine fantôme » : place les voix, monte la musique -> tp_timing.js + pistes audio + bouches
# Attend dans audio/tp/ : bob.mp3, coco.mp3, music.mp3 (eleven_music_v2_5) et les mots datés d'ElevenLabs (ci-dessous).
import json, subprocess, re, wave
import numpy as np
A = 'audio/tp/'; SR = 44100; TOTAL = 30.9
# mots datés renvoyés par ElevenLabs (creative_get_flow_run_status), en secondes dans chaque prise
BOBW = [("Rends-moi", 0.16, 0.56), ("Coco,", 0.64, 1.04), ("sac", 1.2, 1.36), ("d'os", 1.44, 1.76), ("!", 1.84, 1.867),
        ("Debout…", 2.64, 3.2), ("la", 3.733, 3.76), ("tempête", 3.84, 4.4), ("!", 4.88, 4.891),
        ("Feu", 5.36, 5.52), ("ou", 5.6, 5.68), ("glace,", 5.76, 6.32), ("le", 6.36, 6.4), ("prochain", 6.48, 6.72), ("pouvoir", 6.8, 7.2), ("?", 7.6, 7.68),
        ("Abonne-toi,", 7.76, 8.32), ("moussaillon", 8.36, 8.88), ("!", 8.96, 9.28)]
COCOW = [("Croâ", 0.16, 0.64), ("!", 1.04, 1.08), ("Frimeur", 1.12, 1.84), ("!", 2.0, 2.16)]
# répliques : (voix, début et fin dans la prise, instant où commence le son dans la vidéo, gain)
LINES = [('bob', 0.04, 1.95, 0.08, 1.0), ('bob', 2.50, 3.42, 10.94, 2.2), ('bob', 3.50, 4.62, 12.16, 1.0),
         ('coco', 0.08, 1.95, 23.62, 1.0), ('bob', 5.20, 9.10, 26.11, 1.0)]
def dec(f):
    r = subprocess.run(['ffmpeg', '-v', 'error', '-i', f, '-f', 's16le', '-ac', '1', '-ar', str(SR), '-'], capture_output=True, check=True).stdout
    return np.frombuffer(r, np.int16).astype(np.float32) / 32768
def write(path, buf):
    w = wave.open(path, 'wb'); w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((np.clip(buf, -1, 1) * 32767).astype(np.int16).tobytes()); w.close()
def vrms(x):
    h = 441; n = len(x) // h; r = np.sqrt((x[:n * h].reshape(n, h) ** 2).mean(1)); v = r[r > 0.01]; return np.sqrt((v ** 2).mean())
X = {'bob': dec(A + 'bob.mp3'), 'coco': dec(A + 'coco.mp3')}; W = {'bob': BOBW, 'coco': COCOW}
N = int(TOTAL * SR) + 1; tracks = {w: np.zeros(N, np.float32) for w in X}; words = {}; lines = []
REF = vrms(X['bob'][int(0.04 * SR):int(1.95 * SR)])
for i, (who, a, b, d, g) in enumerate(LINES):
    x = X[who][int(a * SR):int(b * SR)].copy(); f = int(0.03 * SR); x[:f] *= np.linspace(0, 1, f); x[-f:] *= np.linspace(1, 0, f)
    x *= g
    if who == 'coco': x *= min(REF / vrms(x), 0.93 / np.abs(x).max())
    i0 = int(round(d * SR)); tracks[who][i0:i0 + len(x)] += x[:N - i0]
    sh = d - a; ws = []
    for t_, s, e in W[who]:
        if s < a or s > b: continue
        if re.fullmatch(r"[!?…:;,.]+", t_) and ws: ws[-1]['w'] += ' ' + t_; continue
        ws.append({'w': t_, 's': round(s + sh, 3), 'e': round(e + sh, 3)})
    words[i] = ws; lines.append({'a': ws[0]['s'], 'd': round(ws[-1]['e'] - ws[0]['s'], 3)})
mouths = {}
for who, buf in tracks.items():
    write(A + f'track_{who}.wav', buf)
    ws = [{'text': w['w'], 'type': 'word', 'start': w['s'], 'end': w['e']} for i in words if LINES[i][0] == who for w in words[i]]
    json.dump({'words': ws}, open(A + f'words_{who}.json', 'w'))
    if who != 'bob': mouths[who] = {'voice': A + f'track_{who}.wav', 'words': A + f'words_{who}.json'}
json.dump(mouths, open(A + 'mouths.json', 'w'))
write(A + 'voices.wav', tracks['bob'] + tracks['coco'])
# ---------- musique : le combat (3,9 -> 13,7 s), puis on saute au silence (18,0 s) et on garde la fin ----------
M = dec(A + 'music.mp3'); xf = int(0.25 * SR)
p1 = M[int(3.9 * SR):int(13.7 * SR) + xf].copy(); p2 = M[int(18.0 * SR) - xf:].copy()
fade = np.linspace(1, 0, xf); p1[-xf:] *= fade; p2[:xf] *= fade[::-1]
mus = np.concatenate([p1[:-xf], p1[-xf:] + p2[:xf], p2[xf:]])
out = np.zeros(N, np.float32); n = min(N, len(mus)); out[:n] = mus[:n]
k = int(0.6 * SR); out[N - k:] *= np.linspace(1, 0, k)
write(A + 'music_edit.wav', out)
open('tp_timing.js', 'w').write('window.TP_T = ' + json.dumps({'lines': lines, 'words': {str(k): v for k, v in words.items()}, 'total': TOTAL}, ensure_ascii=False) + ';\n')
print('répliques', [(i, l['a'], round(l['a'] + l['d'], 2)) for i, l in enumerate(lines)], 'musique', round(len(mus) / SR, 2), 's')
print('niveaux (dB) bob', round(20 * np.log10(vrms(tracks['bob'])), 1), 'coco', round(20 * np.log10(vrms(tracks['coco'])), 1))
