# Place les voix du « code des pirates » sur une timeline unique -> rg_timing.js + pistes audio + bouches
# Fin de chaque segment détectée sur l'audio (les nombres longs « 1718 » débordent le minutage du mot).
import json, subprocess, re, wave, importlib.util
import numpy as np
A = 'audio/rg/'; SR = 44100
spec = importlib.util.spec_from_file_location('w', A + 'words_src.py'); W = importlib.util.module_from_spec(spec); spec.loader.exec_module(W)
BOB = [(w['text'], w['start'], w['end']) for w in json.load(open(A + 'bob_words.json'))['words']]
PUN = r"[!?…:;,.»«]+"
def dec(f, tempo=1.0):
    af = ['-af', f'atempo={tempo}'] if tempo != 1 else []
    r = subprocess.run(['ffmpeg', '-v', 'error', '-i', f, *af, '-f', 's16le', '-ac', '1', '-ar', str(SR), '-'], capture_output=True, check=True).stdout
    return np.frombuffer(r, np.int16).astype(np.float32) / 32768
def split(words):
    segs = [[]]
    for w in words:
        if w[0] == '[pause]': segs.append([]); continue
        if w[0].startswith('[') or w[0].endswith(']'): continue
        segs[-1].append(w)
    return [s for s in segs if s]
def rms_env(x, hop=441):
    n = len(x) // hop; return np.sqrt((x[:n * hop].reshape(n, hop) ** 2).mean(1)), hop / SR
def seg_info(ws, x, nxt, prv=0.0):
    out = []
    for t, s, e in ws:
        if re.fullmatch(PUN, t) and out: out[-1]['w'] += ' ' + t; continue
        out.append({'w': t, 's': s, 'e': e})
    real = [w for w in ws if not re.fullmatch(PUN, w[0])]
    env, dt = rms_env(x); thr = 0.02
    k = int(real[0][1] / dt); lo_k = int(max(0, prv) / dt); quiet = 0
    while k > lo_k:                      # on remonte tant qu'il y a du son (trous < 0,08 s tolérés)
        if env[k - 1] > thr: quiet = 0
        else:
            quiet += 1
            if quiet * dt >= 0.08: break
        k -= 1
    a = max(prv, (k + quiet) * dt - 0.04, 0)
    lo, hi = int(real[-1][1] / dt), min(len(env) - 1, int(min(nxt, ws[-1][2] + 0.4) / dt))
    last = lo
    for k in range(lo, hi + 1):
        if env[k] > thr: last = k
    b = min(nxt - 0.02, (last + 1) * dt + 0.1)
    if out: out[-1]['e'] = max(out[-1]['e'], b - 0.1)   # le dernier mot dure jusqu'à la fin réelle du son
    return a, b, out
def build(T):
    X = {'bob': dec(A + 'bob.mp3', T), 'coco': dec(A + 'coco.mp3'), 'qm': dec(A + 'qm.mp3')}
    scale = lambda ws: [(t, s / T, e / T) for t, s, e in ws]
    segs = {'bob': split(scale(BOB)), 'coco': split(W.COCO), 'qm': split(W.QM)}
    order = ['bob', 'coco', 'bob', 'bob', 'bob', 'qm', 'bob', 'bob', 'bob', 'bob', 'qm', 'bob', 'bob', 'bob', 'bob', 'bob', 'bob']
    PAUSE = {4: 0.12, 7: 0.12, 9: 0.12, 11: 0.12, 13: 0.3, 15: 0.12}
    k = {'bob': 0, 'coco': 0, 'qm': 0}; src = []
    for who in order: src.append((who, segs[who][k[who]], k[who])); k[who] += 1
    t = 0.12; lines = []; words = {}; parts = []; bend = {}
    for i, (who, ws, j) in enumerate(src):
        nxt = segs[who][j + 1][0][1] if j + 1 < len(segs[who]) else len(X[who]) / SR
        prv = (bend[who] + 0.02) if who in bend else 0.0
        a, b, out = seg_info(ws, X[who], nxt, prv); bend[who] = b
        if i: t += 0.22 + PAUSE.get(i, 0)
        d = b - a
        words[i] = [{'w': o['w'], 's': t + (o['s'] - a), 'e': t + (o['e'] - a)} for o in out]
        lines.append({'a': round(t, 3), 'd': round(d, 3)}); parts.append((who, a, b, t)); t += d
    return X, src, lines, words, parts, round(t + 2.2, 2)
T = 1.0
X, src, lines, words, parts, total = build(T)
print('total à vitesse normale', total)
if total > 64.6:
    bob_len = sum(p[2] - p[1] for p in parts if p[0] == 'bob')
    T = round(min(1.12, bob_len / (bob_len - (total - 64.3))), 3)
    X, src, lines, words, parts, total = build(T); print('Bob accéléré x', T, '-> total', total)
open('rg_timing.js', 'w').write('window.RG_T = ' + json.dumps({'lines': lines, 'words': {str(k): v for k, v in words.items()}, 'total': total, 'tempo': T}, ensure_ascii=False) + ';\n')
def write(path, buf):
    w = wave.open(path, 'wb'); w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((np.clip(buf, -1, 1) * 32767).astype(np.int16).tobytes()); w.close()
NUM = {'20': 'vingt', '1721': 'mille sept cent vingt et un', '1718': 'mille sept cent dix-huit', '1724': 'mille sept cent vingt-quatre', '800': 'huit cents', '1': 'un', '3': 'trois', '4': 'quatre', '8': 'huit', '9': 'neuf'}
def spoken(w): return re.sub(r'\d+', lambda m: NUM.get(m.group(0), m.group(0)), w)
N = int(total * SR) + 1; tracks = {}; mouths = {}
for who in ['bob', 'coco', 'qm']:
    buf = np.zeros(N, np.float32)
    for w_, a, b, d in parts:
        if w_ != who: continue
        x = X[who][int(a * SR):int(b * SR)].copy(); f = min(len(x), int(0.02 * SR)); x[:f] *= np.linspace(0, 1, f); x[-f:] *= np.linspace(1, 0, f)
        i = int(round(d * SR)); n = min(len(x), N - i); buf[i:i + n] += x[:n]
    write(A + f'track_{who}.wav', buf); tracks[who] = buf
    ws = [{'text': spoken(w['w']), 'type': 'word', 'start': w['s'], 'end': w['e']} for i in range(17) if src[i][0] == who for w in words[i]]
    json.dump({'words': ws}, open(A + f'words_{who}.json', 'w'))
    if who != 'bob': mouths[who] = {'voice': A + f'track_{who}.wav', 'words': A + f'words_{who}.json'}
json.dump(mouths, open(A + 'mouths.json', 'w'))
write(A + 'voices.wav', sum(tracks.values()))
print('lignes', [(i, l['a'], round(l['a'] + l['d'], 2)) for i, l in enumerate(lines)])
