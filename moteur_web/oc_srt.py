# Sous-titres YouTube (.srt) depuis oc_timing.js : blocs de 42 caractères max, coupés à la ponctuation.
import json, re, sys
T = json.loads(open('oc_timing.js').read().split('=', 1)[1].rstrip().rstrip(';'))
def ts(x):
    h, r = divmod(x, 3600); m, s = divmod(r, 60)
    return '%02d:%02d:%06.3f' % (h, m, s)
cues = []
for ws in T['words']:
    cur = []
    for w in ws:
        txt = ' '.join(x['w'] for x in cur + [w])
        if cur and len(txt) > 42:
            cut = max([i + 1 for i, x in enumerate(cur) if x['w'].endswith(',') and i >= 1] or [len(cur)])
            cues.append(cur[:cut]); cur = cur[cut:]
        cur.append(w)
        if re.search(r'[.!?…»]$', w['w']) and len(' '.join(x['w'] for x in cur)) > 18:
            cues.append(cur); cur = []
    if cur: cues.append(cur)
out = []
for k, c in enumerate(cues):
    a = c[0]['s']; b = max(c[-1]['e'], a + 0.8)
    if k + 1 < len(cues): b = min(b + 0.25, cues[k + 1][0]['s'] - 0.02)
    out.append('%d\n%s --> %s\n%s\n' % (k + 1, ts(a).replace('.', ','), ts(b).replace('.', ','), ' '.join(x['w'] for x in c)))
open(sys.argv[1], 'w').write('\n'.join(out))
print(len(out), 'sous-titres')
