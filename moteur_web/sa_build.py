# Place les voix de « Pourquoi un sapin à Noël ? » sur une timeline unique -> sa_timing.js + pistes audio + bouches
# Attend dans audio/sa/ : bob.mp3, coco.mp3, bob_words.json (scribe, 0 crédit) et words_src.py (COCO = mots datés de Coco)
# Fin de chaque segment détectée sur l'audio (les nombres longs « 1718 » débordent le minutage du mot).
import json, subprocess, re, wave, importlib.util
import numpy as np
A = 'audio/sa/'; SR = 44100
spec = importlib.util.spec_from_file_location('w', A + 'words_src.py'); W = importlib.util.module_from_spec(spec); spec.loader.exec_module(W)
BOB = [(w['text'], w['start'], w['end']) for w in json.load(open(A + 'bob_words.json'))['words']]
# nombres dits en toutes lettres -> chiffres pour les sous-titres (le minutage va du 1er au dernier mot)
NB = '\u00a0'
GROUPS = [(['mille', 'cinq', 'cent', 'vingt', 'et', 'un'], '1521'), (['mille', 'cinq', 'cent', 'vingt-et-un'], '1521'),
          (['mille', 'six', 'cent', 'cinq'], '1605'), (['mille', 'huit', 'cent', 'cinquante-huit'], '1858'), (['mille', 'huit', 'cent', 'cinquante', 'huit'], '1858'),
          (['vingt-quatre'], '24'), (['vingt', 'quatre'], '24')]
def collapse(ws):
    out = []; i = 0
    while i < len(ws):
        for pat, rep in GROUPS:
            if [re.sub(r"[^\w'-]", '', w[0].lower()) for w in ws[i:i + len(pat)]] == pat:
                out.append((rep, ws[i][1], ws[i + len(pat) - 1][2])); i += len(pat); break
        else: out.append(ws[i]); i += 1
    return out
BOB = collapse(BOB)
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
    if isinstance(prv, tuple):           # coupe calée sur le vrai silence entre deux répliques de la même voix
        a = max(0, prv[1] - 0.04)
        if out: out[0]['s'] = min(out[0]['s'], a + 0.04)
        prv = None
    else: a = None
    k = int(real[0][1] / dt); lo_k = int(max(0, prv or 0) / dt); quiet = 0
    while k > lo_k:                      # on remonte tant qu'il y a du son (trous < 0,08 s tolérés)
        if env[k - 1] > thr: quiet = 0
        else:
            quiet += 1
            if quiet * dt >= 0.08: break
        k -= 1
    if a is None: a = max(prv, (k + quiet) * dt - 0.04, 0)
    if isinstance(nxt, tuple): nxt = min(nxt[1], nxt[0] + 0.12) + 0.02   # fin = début du silence (+0,1 s)
    lo, hi = int(real[-1][1] / dt), min(len(env) - 1, int(min(nxt, ws[-1][2] + 0.4) / dt))
    last = lo
    for k in range(lo, hi + 1):
        if env[k] > thr: last = k
    b = min(nxt - 0.02, (last + 1) * dt + 0.1)
    if out: out[-1]['e'] = max(out[-1]['e'], b - 0.1)   # le dernier mot dure jusqu'à la fin réelle du son
    return a, b, out
def build(T):
    X = {'bob': dec(A + 'bob.mp3', T), 'coco': dec(A + 'coco.mp3')}
    scale = lambda ws: [(t, s / T, e / T) for t, s, e in ws]
    segs = {'bob': split(scale(BOB)), 'coco': split(W.COCO)}
    order = ['bob', 'coco', 'bob', 'bob', 'bob', 'bob', 'bob', 'bob', 'coco', 'bob', 'bob', 'bob', 'bob', 'bob', 'bob', 'bob']
    PAUSE = {3: 0.1, 4: 0.2, 10: 0.2, 12: 0.35, 13: 0.2}
    CUT = {}                             # plus long silence entre la fin d'une réplique et le début de la suivante
    for who, ss in segs.items():
        env, dt = rms_env(X[who])
        for j in range(len(ss) - 1):
            r0 = [w for w in ss[j] if not re.fullmatch(PUN, w[0])][-1][1]
            r1 = [w for w in ss[j + 1] if not re.fullmatch(PUN, w[0])][0][2]
            best = (0, r0, r0); k0 = None
            for k in range(int(r0 / dt), int(r1 / dt) + 1):
                if env[k] < 0.02:
                    if k0 is None: k0 = k
                    if (k - k0 + 1) > best[0]: best = (k - k0 + 1, k0 * dt, (k + 1) * dt)
                else: k0 = None
            CUT[who, j] = best[1:]
    k = {'bob': 0, 'coco': 0}; src = []
    for who in order:
        if (who, k[who]) in SKIP: k[who] += 1          # réplique retirée au montage (trop long)
        src.append((who, segs[who][k[who]], k[who])); k[who] += 1
    t = 0.08; lines = []; words = {}; parts = []; bend = {}
    for i, (who, ws, j) in enumerate(src):
        nxt = CUT[who, j] if (who, j) in CUT else len(X[who]) / SR
        prv = CUT[who, j - 1] if j else 0.0
        a, b, out = seg_info(ws, X[who], nxt, prv); bend[who] = b
        if i: t += GAP + PAUSE.get(i, 0)
        d = b - a
        words[i] = [{'w': o['w'], 's': t + (o['s'] - a), 'e': t + (o['e'] - a)} for o in out]
        lines.append({'a': round(t, 3), 'd': round(d, 3)}); parts.append((who, a, b, t)); t += d
    return X, src, lines, words, parts, round(t + TAIL, 2)
SKIP = set()   # répliques retirées au montage (aucune pour l'instant)
T = 1.0; GAP = 0.2; TAIL = 1.7
X, src, lines, words, parts, total = build(T)
print('total à vitesse normale', total)
if total > 64.6:
    bob_len = sum(p[2] - p[1] for p in parts if p[0] == 'bob')
    T = round(min(1.12, bob_len / (bob_len - (total - 64.3))), 3)
    X, src, lines, words, parts, total = build(T); print('Bob accéléré x', T, '-> total', total)
def write(path, buf):
    w = wave.open(path, 'wb'); w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((np.clip(buf, -1, 1) * 32767).astype(np.int16).tobytes()); w.close()
NUM = {'1521': 'mille cinq cent vingt et un', '1605': 'mille six cent cinq', '1858': 'mille huit cent cinquante-huit', '24': 'vingt-quatre'}
def spoken(w): return re.sub(r'\d+', lambda m: NUM.get(m.group(0), m.group(0)), w)

# ---------- recalage des mots sur le son ----------
# Le minutage d'ElevenLabs dérive parfois de 0,1 à 0,3 s (mots étirés sur un silence « … », nombres).
# On repère les zones où la voix sonne vraiment, on range chaque mot dans la zone la plus proche (dans l'ordre),
# puis on répartit les mots de chaque zone selon leur nombre de syllabes.
VOWG = re.compile(r"[aàâäeéèêëiîïoôöuùûüyœæ]+")
def nsyl(w):
    t = re.sub(r"[^a-zàâäéèêëîïôöùûüçœæ' -]", "", spoken(w).lower()); g = VOWG.findall(t)
    n = len(g) - (1 if len(g) > 1 and re.search(r"(e|es|ent)$", t.split()[-1] if t.split() else "") else 0)
    return max(1, n)
def voiced(buf, thr=0.03, gap=0.12, minlen=0.06):
    hop = SR // 100; n = len(buf) // hop; r = np.sqrt((buf[:n * hop].reshape(n, hop) ** 2).mean(1))
    on = r > thr; reg = []; s0 = None
    for i, v in enumerate(on):
        if v and s0 is None: s0 = i
        if not v and s0 is not None: reg.append([s0 / 100, i / 100]); s0 = None
    if s0 is not None: reg.append([s0 / 100, n / 100])
    m = []
    for a, b in reg:
        if m and a - m[-1][1] < gap: m[-1][1] = b
        else: m.append([a, b])
    return [r_ for r_ in m if r_[1] - r_[0] >= minlen]
def realign(buf, groups):
    R = voiced(buf)
    for ws in groups:                       # une réplique à la fois : ses zones sont entre son début et sa fin
        if not ws: continue
        a0, b0 = ws[0]['s'] - 0.25, ws[-1]['e'] + 0.25
        Z = [z for z in R if z[1] > a0 and z[0] < b0]
        if not Z: continue
        k = 0; assign = []
        for w in ws:
            mid = (w['s'] + w['e']) / 2
            best = min(range(k, len(Z)), key=lambda j: 0 if Z[j][0] <= mid <= Z[j][1] else min(abs(mid - Z[j][0]), abs(mid - Z[j][1])))
            k = best; assign.append(best)
        for j, z in enumerate(Z):
            idx = [i for i, a in enumerate(assign) if a == j]
            if not idx: continue
            tot = sum(nsyl(ws[i]['w']) for i in idx); t = z[0]; span = z[1] - z[0]
            for i in idx:
                d = span * nsyl(ws[i]['w']) / tot; ws[i]['s'] = round(t, 3); ws[i]['e'] = round(t + d, 3); t += d
def vrms(x):
    h = 441; n = len(x) // h; r = np.sqrt((x[:n * h].reshape(n, h) ** 2).mean(1)); v = r[r > 0.02]; return np.sqrt((v ** 2).mean())
N = int(total * SR) + 1; tracks = {}; mouths = {}
for who in ['bob', 'coco']:
    buf = np.zeros(N, np.float32)
    for w_, a, b, d in parts:
        if w_ != who: continue
        x = X[who][int(a * SR):int(b * SR)].copy(); f = min(len(x), int(0.02 * SR)); x[:f] *= np.linspace(0, 1, f); x[-f:] *= np.linspace(1, 0, f)
        if who != 'bob': x *= min(REF / vrms(x), 0.93 / np.abs(x).max())   # chaque réplique de Coco au niveau de Bob
        i = int(round(d * SR)); n = min(len(x), N - i); buf[i:i + n] += x[:n]
    def vrms(x):
        h = 441; n = len(x) // h; r = np.sqrt((x[:n * h].reshape(n, h) ** 2).mean(1)); v = r[r > 0.02]; return np.sqrt((v ** 2).mean())
    if who == 'bob': REF = vrms(buf)
    write(A + f'track_{who}.wav', buf); tracks[who] = buf
    realign(buf, [words[i] for i in range(len(src)) if src[i][0] == who])
    ws = [{'text': spoken(w['w']), 'type': 'word', 'start': w['s'], 'end': w['e']} for i in range(len(src)) if src[i][0] == who for w in words[i]]
    json.dump({'words': ws}, open(A + f'words_{who}.json', 'w'))
    if who != 'bob': mouths[who] = {'voice': A + f'track_{who}.wav', 'words': A + f'words_{who}.json'}
json.dump(mouths, open(A + 'mouths.json', 'w'))
write(A + 'voices.wav', sum(tracks.values()))
open('sa_timing.js', 'w').write('window.SA_T = ' + json.dumps({'lines': lines, 'words': {str(k): v for k, v in words.items()}, 'total': total, 'tempo': T}, ensure_ascii=False) + ';\n')
print('lignes', [(i, l['a'], round(l['a'] + l['d'], 2)) for i, l in enumerate(lines)])
