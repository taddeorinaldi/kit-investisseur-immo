"""Raccourcit les longs silences de la voix et recale les mots.
Usage: python3 tighten.py voix.wav words_raw.json out.wav words.json [cap]"""
import sys, json, wave, numpy as np
src, wj, out, wout = sys.argv[1:5]
cap = float(sys.argv[5]) if len(sys.argv) > 5 else 0.42
w = wave.open(src); sr = w.getframerate()
a = np.frombuffer(w.readframes(w.getnframes()), np.int16).astype(np.float32) / 32768
h = sr // 100
e = np.sqrt(np.convolve(a**2, np.ones(h)/h, 'same')[::h] + 1e-12)
sil = 20*np.log10(e) < -40
cuts = []  # (start, end) seconds to remove
i = 0
while i < len(sil):
    if sil[i]:
        j = i
        while j < len(sil) and sil[j]: j += 1
        d = (j - i) / 100
        if d > cap + 0.1 and i > 0 and j < len(sil):
            keep_l = cap * 0.45; keep_r = cap - keep_l
            cuts.append((i/100 + keep_l, j/100 - keep_r))
        i = j
    else: i += 1
words = [x for x in json.load(open(wj))['words'] if x.get('type') == 'word'
         and not x['text'].startswith('[') and any(c.isalnum() for c in x['text'])]
end_t = words[-1]['end'] + 0.35
def mapt(t):
    s = 0
    for c0, c1 in cuts:
        if t >= c1: s += c1 - c0
        elif t > c0: s += t - c0
    return t - s
# assemble with 10 ms crossfades
pieces = []; prev = 0.0
for c0, c1 in cuts + [(end_t, end_t)]:
    pieces.append(a[int(prev*sr):int(c0*sr)]); prev = c1
fade = int(0.01*sr); outa = pieces[0]
for p in pieces[1:]:
    if len(p) < fade or len(outa) < fade: outa = np.concatenate([outa, p]); continue
    r = np.linspace(0, 1, fade)
    mix = outa[-fade:]*(1-r) + p[:fade]*r
    outa = np.concatenate([outa[:-fade], mix, p[fade:]])
tail = int(0.05*sr); outa[-tail:] *= np.linspace(1, 0, tail)
wo = wave.open(out, 'wb'); wo.setnchannels(1); wo.setsampwidth(2); wo.setframerate(sr)
wo.writeframes((np.clip(outa, -1, 1)*32767).astype(np.int16).tobytes()); wo.close()
nw = [{'text': x['text'], 'start': round(mapt(x['start']), 3), 'end': round(mapt(x['end']), 3)} for x in words]
json.dump({'words': nw, 'duration': len(outa)/sr, 'cuts': cuts}, open(wout, 'w'), ensure_ascii=False, indent=0)
print('cuts', len(cuts), 'removed %.2f' % sum(c1-c0 for c0, c1 in cuts), 'duration %.2f' % (len(outa)/sr))
