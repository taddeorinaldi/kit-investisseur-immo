# « La dernière bataille de Barbe Noire » : découpe les prises ElevenLabs en répliques et les place sur la timeline.
# Entrées : audio/oc/voice_chunks.json + audio/oc/<morceau>.mp3   Sorties : oc_timing.js, audio/oc/track_bob.wav,
# track_coco.wav, voices.wav, words_bob.json, words_coco.json, mouths.json
# Les répliques d'un morceau sont séparées par des [pause] : on choisit, parmi les silences, ceux qui tombent
# le plus près des frontières attendues (proportionnelles au nombre de syllabes) et qui sont les plus longs.
import json, subprocess, re, wave
import numpy as np
A = 'audio/oc/'; SR = 44100
CH = json.load(open(A + 'voice_chunks.json'))
LINES = json.loads(subprocess.check_output(['node', '-e', "global.window={};const fs=require('fs');eval(fs.readFileSync('oc_lines.js','utf8')+';console.log(JSON.stringify(LINES.map(l=>({id:l.id,who:l.who,text:l.text,chap:l.chap||null,chap2:l.chap2||null}))))')"]))
LID = {L['id']: i for i, L in enumerate(LINES)}
def dec(f):
    r = subprocess.run(['ffmpeg', '-v', 'error', '-i', f, '-f', 's16le', '-ac', '1', '-ar', str(SR), '-'], capture_output=True, check=True).stdout
    return np.frombuffer(r, np.int16).astype(np.float32) / 32768
VOWG = re.compile(r"[aàâäeéèêëiîïoôöuùûüyœæ]+")
def nsyl(w):
    t = re.sub(r"[^a-zàâäéèêëîïôöùûüçœæ' -]", "", w.lower()); g = VOWG.findall(t)
    n = len(g) - (1 if len(g) > 1 and re.search(r"(e|es|ent)$", t.split()[-1] if t.split() else "") else 0)
    return max(1, n)
def words_of(text):
    toks = text.replace('« ', '«').replace(' »', '»').split()
    out = []
    for tk in toks:
        if re.fullmatch(r"[!?…:;,.»«]+", tk) and out: out[-1] += ' ' + tk
        else: out.append(tk)
    return out
def voiced(buf, thr, gap=0.1, minlen=0.05):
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
    return [z for z in m if z[1] - z[0] >= minlen]

def segment(buf, ids):
    pk = np.percentile(np.abs(buf), 99.5); R = voiced(buf, thr=max(0.008, 0.04 * pk))
    syl = [sum(nsyl(w) for w in words_of(LINES[LID[i]]['text'])) for i in ids]
    a0, b0 = R[0][0], R[-1][1]; tot = sum(syl); vt = sum(z[1] - z[0] for z in R)
    # temps « voisé » cumulé -> position attendue des frontières
    def vpos(frac):
        target = frac * vt; acc = 0
        for z in R:
            if acc + (z[1] - z[0]) >= target: return z[0] + (target - acc)
            acc += z[1] - z[0]
        return b0
    exp = [vpos(sum(syl[:k + 1]) / tot) for k in range(len(ids) - 1)]
    G = [(R[j][1], R[j + 1][0]) for j in range(len(R) - 1)]   # silences candidats
    n, m = len(ids) - 1, len(G)
    if n == 0: return [(a0, b0)], R
    sc = lambda k, g: 4.0 * min(G[g][1] - G[g][0], 0.9) - abs((G[g][0] + G[g][1]) / 2 - exp[k]) / 1.2
    best = np.full((n, m), -1e9); arg = np.zeros((n, m), int)
    for g in range(m): best[0, g] = sc(0, g)
    for k in range(1, n):
        run = -1e9; ra = -1
        for g in range(m):
            if g - 1 >= 0 and best[k - 1, g - 1] > run: run = best[k - 1, g - 1]; ra = g - 1
            if ra >= 0: best[k, g] = run + sc(k, g); arg[k, g] = ra
    g = int(np.argmax(best[n - 1])); cuts = [g]
    for k in range(n - 1, 0, -1): g = arg[k, g]; cuts.append(g)
    cuts = cuts[::-1]
    segs = []; s = a0
    for g in cuts: segs.append((s, G[g][0])); s = G[g][1]
    segs.append((s, b0))
    return segs, R

def word_times(R, a, b, ws):
    Z = [[max(z[0], a), min(z[1], b)] for z in R if z[1] > a and z[0] < b]
    if not Z: Z = [[a, b]]
    vt = sum(z[1] - z[0] for z in Z); syl = [nsyl(w) for w in ws]; tot = sum(syl)
    def at(frac):
        target = frac * vt; acc = 0
        for z in Z:
            if acc + (z[1] - z[0]) >= target - 1e-9: return z[0] + (target - acc)
            acc += z[1] - z[0]
        return Z[-1][1]
    out = []; c = 0
    for w, sy in zip(ws, syl):
        s = at(c / tot); c += sy; e = at(c / tot); out.append([w, s, e])
    return out

# ---------- découpe par le minutage mot à mot d'ElevenLabs (audio/oc/wj/<morceau>.json) ----------
ISW = lambda t: bool(re.search(r"[A-Za-zÀ-ÿœæ0-9]", t))
def spoken(tok):   # vrai mot prononcé (ni balise [..], ni ponctuation seule)
    return ISW(tok) and not tok.startswith('[') and not tok.endswith(']')
def rms_env(buf):
    hop = SR // 100; n = len(buf) // hop
    return np.sqrt((buf[:n * hop].reshape(n, hop) ** 2).mean(1))
clips = {}
for C in CH:
    buf = dec(A + C['name'] + '.mp3'); dur = len(buf) / SR
    W = [w for w in json.load(open(A + 'wj/' + C['name'] + '.json'))['words'] if spoken(w['text'])]
    parts = re.split(r"\[long pause\]|\[pause\]", C['prompt'])
    cnt = [sum(1 for tk in pt.split() if spoken(tk)) for pt in parts]
    assert len(parts) == len(C['ids']) and sum(cnt) == len(W), (C['name'], len(parts), len(C['ids']), sum(cnt), len(W))
    env = rms_env(buf); thr = max(0.006, 0.03 * np.percentile(np.abs(buf), 99.5))
    groups = []; k = 0
    for c in cnt: groups.append(W[k:k + c]); k += c
    # points de coupe : le creux d'énergie entre la fin d'une réplique et le début de la suivante
    cutp = [0.0]
    for g1, g2 in zip(groups, groups[1:]):
        e1, s2 = g1[-1]['end'], g2[0]['start']
        lo, hi = min(e1, s2) - 0.12, s2 + 0.02
        lo = max(lo, g1[-1]['start'] + 0.05)
        f0, f1 = int(lo * 100), max(int(lo * 100) + 1, int(hi * 100))
        cutp.append((f0 + int(np.argmin(env[f0:f1]))) / 100 + 0.005)
    cutp.append(dur)
    segs = []
    for j, (i, ww) in enumerate(zip(C['ids'], groups)):
        L0, L1 = cutp[j], cutp[j + 1]
        f0, f1 = int(L0 * 100), int(L1 * 100)
        on = np.nonzero(env[f0:f1] > thr)[0]
        a = max(L0, (f0 + on[0]) / 100 - 0.03) if len(on) else ww[0]['start']
        b = min(L1, (f0 + on[-1] + 1) / 100 + 0.06) if len(on) else min(L1, ww[-1]['end'])
        segs.append((a, b))
        a0, b0 = a, b
        disp = words_of(LINES[LID[i]]['text']); real = [d for d in disp if ISW(d)]
        if len(real) == len(ww):
            it = iter(ww); ws = []
            for d in disp:
                if ISW(d): w = next(it); ws.append([d, w['start'], min(w['end'], b)])
                else: ws.append([d, ws[-1][2] if ws else a, ws[-1][2] if ws else a])
        else:
            print('  ! mots différents', i, len(real), len(ww)); ws = word_times([[a, b]], a, b, disp)
        x = buf[int(a0 * SR):int(b0 * SR)].copy(); f = int(0.015 * SR); x[:f] *= np.linspace(0, 1, f); x[-f:] *= np.linspace(1, 0, f)
        clips[i] = (x, [(w, s - a0, e - a0) for w, s, e in ws])
    print(C['name'], round(dur, 2), 's', [float(round(b - a, 2)) for a, b in segs])

# ---------- Coco au niveau de Bob : chaque réplique ramenée à -17 dB RMS (pic limité en douceur) ----------
for L in LINES:
    if L['who'] != 'coco': continue
    x, ws = clips[L['id']]; r = np.sqrt((x ** 2).mean()) + 1e-9
    g = min(10 ** (-17 / 20) / r, 10 ** (16 / 20)); y = x * g
    pk = np.abs(y).max()
    if pk > 0.9: y = 0.9 * np.tanh(y / 0.9)
    print('coco', L['id'], 'gain %+.1f dB' % (20 * np.log10(g)), 'pic %.2f' % pk)
    clips[L['id']] = (y.astype(np.float32), ws)

# ---------- timeline (même mise en page que l'estimation d'oc_lines.js) ----------
CARD = 3.0; t = 0.1; lines = []; cards = []; words = []; place = []
for k, L in enumerate(LINES):
    for c in (L['chap'], L['chap2']):
        if c: t += 0.35; cards.append({'a': round(t, 3), 'n': c[0], 'title': c[1]}); t += 3.4 if c[0] == 0 else CARD
    if k: t += 0.38 + (0.08 if L['who'] != LINES[k - 1]['who'] else 0)
    x, ws = clips[L['id']]; d = len(x) / SR
    lines.append({'a': round(t, 3), 'd': round(d, 3)}); place.append((L['who'], t, x))
    words.append([{'w': w, 's': round(t + s, 3), 'e': round(t + e, 3)} for w, s, e in ws]); t += d
total = round(t + 4.0, 2)
N = int(total * SR) + 1; tracks = {}
def write(path, b):
    w = wave.open(path, 'wb'); w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((np.clip(b, -1, 1) * 32767).astype(np.int16).tobytes()); w.close()
for who in ('bob', 'coco'):
    b = np.zeros(N, np.float32)
    for w_, a, x in place:
        if w_ == who: i = int(round(a * SR)); b[i:i + len(x)] += x[:N - i]
    write(A + f'track_{who}.wav', b); tracks[who] = b
    ws = [{'text': w['w'], 'type': 'word', 'start': w['s'], 'end': w['e']} for k, L in enumerate(LINES) if L['who'] == who for w in words[k]]
    json.dump({'words': ws}, open(A + f'words_{who}.json', 'w'), ensure_ascii=False)
json.dump({'coco': {'voice': A + 'track_coco.wav', 'words': A + 'words_coco.json'}}, open(A + 'mouths.json', 'w'))
write(A + 'voices.wav', tracks['bob'] + tracks['coco'])
open('oc_timing.js', 'w').write('window.OC_T = ' + json.dumps({'lines': lines, 'cards': cards, 'words': words, 'total': total}, ensure_ascii=False) + ';\n')
print('total', total, 's ; cartes', [(c['n'], c['a']) for c in cards])
