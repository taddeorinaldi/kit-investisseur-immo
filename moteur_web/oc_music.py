# Musique d'ambiance générée (100 % synthèse, donc libre de droits) pour « La dernière bataille de Barbe Noire ».
# python3 oc_music.py sfx_oc.json musique.wav   (lit les repères « cues » : [[début, ambiance], ...])
import numpy as np, json, sys, wave
from scipy.signal import butter, sosfilt, fftconvolve
SR = 44100
rng = np.random.default_rng(11)
def mf(m): return 440.0 * 2 ** ((m - 69) / 12)
def N(d): return max(1, int(d * SR))

# ---------- instruments ----------
def envl(n, a, r, dec=None):
    e = np.ones(n); na = min(n, max(1, int(a * SR))); e[:na] = np.linspace(0, 1, na)
    if dec: e *= np.exp(-np.arange(n) / SR / dec)
    nr = min(n, max(1, int(r * SR))); e[-nr:] *= np.linspace(1, 0, nr); return e
def additive(f, d, harm, vib=0.0, vr=5.5, a=0.05, r=0.1, dec=None, vdel=0.15, det=0.0):
    n = N(d); t = np.arange(n) / SR
    vd = np.clip((t - vdel) / 0.3, 0, 1) * vib
    ph = 2 * np.pi * np.cumsum(f * (1 + det) * (1 + vd * np.sin(2 * np.pi * vr * t + rng.uniform(0, 6)))) / SR
    x = np.zeros(n)
    for k, am in enumerate(harm, 1):
        if k * f < 9000: x += am * np.sin(k * ph)
    return x * envl(n, a, r, dec)
def fiddle(m, d): return additive(mf(m), d, [1, .62, .45, .36, .26, .18, .12, .08, .05], vib=.006, a=.05, r=.08) * 0.5
def flute(m, d):
    x = additive(mf(m), d, [1, .22, .07], vib=.005, vr=5, a=.08, r=.12)
    br = sosfilt(butter(2, [mf(m) * 0.9, mf(m) * 2.5], 'band', fs=SR, output='sos'), rng.standard_normal(len(x))) * 0.15 * envl(len(x), .05, .1)
    return (x + br) * 0.5
def accordion(m, d):
    h = [1, .3, .55, .15, .32, .1, .16, .06]
    return (additive(mf(m), d, h, a=.02, r=.05, det=.0018) + additive(mf(m), d, h, a=.02, r=.05, det=-.0018)) * 0.22
def strings(m, d, a=.5, r=.7):
    h = [1, .5, .33, .24, .18, .13, .1]
    return sum(additive(mf(m), d, h, vib=.004, a=a, r=r, det=dt) for dt in (-.004, -.0013, .0013, .004)) * 0.12
def cello(m, d, acc=1.0):  # coup d'archet court (ostinato)
    return additive(mf(m), d, [1, .7, .5, .35, .25, .15, .1], a=.012, r=.06, dec=.35) * 0.45 * acc
def brass(m, d, a=.035):
    n = N(d); x = additive(mf(m), d, [1, .85, .7, .55, .45, .32, .22, .15, .1], a=a, r=.1, vib=.003)
    lo = additive(mf(m), d, [1, .4, .15], a=a, r=.1)
    k = np.exp(-np.arange(n) / SR / 0.25)
    return (x * (0.35 + 0.65 * k) + lo * 0.5) * 0.32
def bass(m, d): return additive(mf(m), d, [1, .4, .12, .05], a=.006, r=.05, dec=.5) * 0.6
def ks(m, d, decay=.996, bright=.6):
    f = mf(m); n = N(d); P = max(2, int(SR / f)); b = rng.uniform(-1, 1, P)
    for _ in range(int((1 - bright) * 4)): b = 0.5 * (b + np.roll(b, 1))
    out = np.zeros(n + P); out[:P] = b
    for i in range(P, n, P):
        seg = out[i - P:i]; prev = np.concatenate(([out[i - P - 1]], seg[:-1])); out[i:i + P] = decay * 0.5 * (seg + prev)
    return out[:n] * envl(n, .002, .03) * 0.5
def kick(): n = N(.45); t = np.arange(n) / SR; return np.sin(2 * np.pi * np.cumsum(50 + 90 * np.exp(-t / .04)) / SR) * np.exp(-t / .22) * 0.9
def taiko(big=1.0):
    n = N(1.3); t = np.arange(n) / SR
    x = (np.sin(2 * np.pi * np.cumsum(62 + 40 * np.exp(-t / .03)) / SR) + .4 * np.sin(2 * np.pi * 131 * t)) * np.exp(-t / (.35 * big))
    nz = sosfilt(butter(2, 400, 'low', fs=SR, output='sos'), rng.standard_normal(n)) * np.exp(-t / .05) * 1.2
    return (x + nz) * 0.8
def snare(g=1.0):
    n = N(.25); t = np.arange(n) / SR
    nz = sosfilt(butter(2, [1500, 7000], 'band', fs=SR, output='sos'), rng.standard_normal(n)) * np.exp(-t / .07)
    return (nz * 1.3 + np.sin(2 * np.pi * 190 * t) * np.exp(-t / .04) * .6) * 0.5 * g
def bodhran(g=1.0):
    n = N(.35); t = np.arange(n) / SR
    x = np.sin(2 * np.pi * np.cumsum(95 + 70 * np.exp(-t / .02)) / SR) * np.exp(-t / .12)
    nz = sosfilt(butter(2, 900, 'low', fs=SR, output='sos'), rng.standard_normal(n)) * np.exp(-t / .03) * .5
    return (x + nz) * 0.55 * g
def tamb(g=1.0):
    n = N(.18); t = np.arange(n) / SR
    return sosfilt(butter(2, 6500, 'high', fs=SR, output='sos'), rng.standard_normal(n)) * np.exp(-t / .045) * 0.35 * g
def crash():
    n = N(2.5); t = np.arange(n) / SR
    return sosfilt(butter(2, 3500, 'high', fs=SR, output='sos'), rng.standard_normal(n)) * np.exp(-t / .8) * 0.35 * np.minimum(1, t / .004)
def bell(m, d=4.0):
    f = mf(m); n = N(d); t = np.arange(n) / SR
    return sum(a * np.sin(2 * np.pi * f * k * t) * np.exp(-t / dd) for k, a, dd in [(1, 1, 2.5), (2.76, .5, 1.2), (5.4, .25, .6), (8.9, .1, .3)]) * 0.18
def wind(d):
    n = N(d); t = np.arange(n) / SR
    x = sosfilt(butter(2, [300, 1400], 'band', fs=SR, output='sos'), rng.standard_normal(n))
    return x * (0.5 + 0.5 * np.sin(2 * np.pi * t / 7.3) * np.sin(2 * np.pi * t / 3.1 + 1)) * 0.25

# ---------- piste stéréo ----------
class Trk:
    def __init__(s, d): s.n = N(d + 4); s.L = np.zeros(s.n); s.R = np.zeros(s.n)
    def put(s, x, t, g=1.0, pan=0.0):
        i = int(t * SR)
        if i >= s.n or i < 0: return
        j = min(s.n, i + len(x)); a = x[:j - i] * g
        s.L[i:j] += a * np.sqrt((1 - pan) / 2) * 1.41; s.R[i:j] += a * np.sqrt((1 + pan) / 2) * 1.41
CH = {'Dm': [62, 65, 69], 'C': [60, 64, 67], 'Bb': [58, 62, 65], 'A': [57, 61, 64], 'Gm': [55, 58, 62], 'F': [57, 60, 65], 'Am': [57, 60, 64]}
ROOT = {'Dm': 38, 'C': 36, 'Bb': 34, 'A': 33, 'Gm': 31, 'F': 29, 'Am': 33}
JIG = [[(69, 2), (74, 1), (72, 2), (69, 1)], [(65, 2), (67, 1), (69, 2), (65, 1)], [(67, 2), (72, 1), (76, 2), (72, 1)], [(67, 2), (64, 1), (60, 3)],
       [(65, 2), (70, 1), (74, 2), (70, 1)], [(72, 2), (76, 1), (79, 2), (76, 1)], [(73, 2), (69, 1), (64, 2), (61, 1)], [(62, 3), (57, 3)]]

def shanty(d, soft=False):
    T = Trk(d); e = 0.2; bar = 6 * e; prog = ['Dm', 'Dm', 'C', 'C', 'Bb', 'C', 'A', 'Dm']; b = 0; g = 0.75 if soft else 1.0
    while b * bar < d:
        t0 = b * bar; c = prog[b % 8]; ph = (b // 8) % 4
        T.put(bass(ROOT[c], .5), t0, .9 * g, -.1); T.put(bass(ROOT[c] + 7, .4), t0 + 3 * e, .6 * g, -.1)
        for k in (2, 5):
            for m in CH[c]: T.put(accordion(m, .16), t0 + k * e, .55 * g, .25)
        if not soft or ph % 2:
            T.put(bodhran(1.0), t0, g, -.2); T.put(bodhran(.6), t0 + 3 * e, g, -.2)
            for k in (1, 2, 4, 5): T.put(bodhran(.22), t0 + k * e, g, -.2)
            T.put(tamb(.8), t0 + 3 * e, g, .4)
        if ph in (1, 3):   # mélodie : violon, puis flûte à l'octave
            tt = t0
            for m, L in JIG[b % 8]:
                if ph == 1: T.put(fiddle(m, L * e * 0.95), tt, .5 * g, .15)
                else: T.put(flute(m + 12, L * e * 0.95), tt, .35 * g, -.25)
                tt += L * e
        b += 1
    return T
def tension(d):
    T = Trk(d); bt = 60 / 92; bar = 4 * bt; prog = ['Dm', 'Dm', 'Bb', 'Bb', 'Gm', 'Gm', 'A', 'A']; b = 0
    while b * bar < d:
        t0 = b * bar; c = prog[b % 8]; r = ROOT[c] + 12
        for k in range(8): T.put(cello(r + (12 if k % 4 == 2 else 0), .3, 1.0 if k % 2 == 0 else .7), t0 + k * bt / 2, .55, -.3)
        if b % 2 == 0:
            for m in CH[c]: T.put(strings(m - 12 if m > 64 else m, 2 * bar + .5, a=1.0, r=1.0), t0, .5, .3)
        T.put(taiko(1.0), t0, .7, 0)
        if b % 2: T.put(taiko(.6), t0 + 2.5 * bt, .45, -.1); T.put(taiko(.6), t0 + 3 * bt, .5, .1)
        if c == 'A' and b % 2 == 0: T.put(fiddle(81, 2 * bar) * (0.7 + 0.3 * np.sin(np.arange(N(2 * bar)) / SR * 2 * np.pi * 9)), t0, .22, .2)
        b += 1
    return T
def sly(d):
    T = Trk(d); bt = 60 / 132; bar = 3 * bt; prog = ['Dm', 'Dm', 'Gm', 'A', 'F', 'C', 'Bb', 'A']; b = 0
    mel = [[69, 72, 74], [77, 74, 69], [70, 74, 79], [76, 73, 69], [72, 77, 81], [79, 76, 72], [74, 70, 65], [73, 76, 69]]
    while b * bar < d:
        t0 = b * bar; c = prog[b % 8]
        T.put(ks(ROOT[c] + 12, .6, .993, .5), t0, 1.0, -.2)
        for k in (1, 2):
            for m in CH[c]: T.put(ks(m, .35, .99, .8), t0 + k * bt, .35, .25)
        if (b // 8) % 2 == 1:
            for k, m in enumerate(mel[b % 8]): T.put(ks(m + 12, .5, .995, .9), t0 + k * bt, .45, .1)
        else: T.put(flute(CH[c][1] + 12, bar * .95), t0, .12, -.3)
        b += 1
    return T
def hunt(d):
    T = Trk(d); bt = 60 / 104; s16 = bt / 4; bar = 4 * bt; prog = ['Dm', 'Dm', 'C', 'C', 'Bb', 'Bb', 'A', 'A']; b = 0
    pat = [0, 0, 3, 0, 7, 0, 3, 0, 10, 0, 7, 0, 3, 0, 5, 3]
    while b * bar < d:
        t0 = b * bar; c = prog[b % 8]; grow = min(1.0, 0.45 + 0.55 * t0 / max(1, d))
        for k in range(16): T.put(ks(ROOT[c] + 24 + pat[k], .25, .985, .6), t0 + k * s16, .5 * grow * (1.0 if k % 4 == 0 else .6), .2 if k % 2 else -.2)
        if b % 2 == 0:
            for m in CH[c]: T.put(strings(m - 12, 2 * bar + .4, a=1.2, r=1.0), t0, .42 * grow, 0)
            T.put(taiko(1.0), t0, .55 * grow)
        for k in range(4): T.put(snare(.25 if k % 2 else .12), t0 + k * bt + bt / 2, grow, .3)
        b += 1
    return T
def night(d):
    T = Trk(d); T.put(wind(d + 3), 0, .5)
    for m in (38, 45, 50, 53): T.put(strings(m, d + 2.5, a=3.0, r=3.0), 0, .55, rng.uniform(-.4, .4))
    t = 2.0
    while t < d - 1: T.put(bell(rng.choice([74, 77, 81, 69, 86])), t, .55, rng.uniform(-.5, .5)); t += rng.uniform(4.5, 7.5)
    return T
def dawn(d):
    T = Trk(d); T.put(wind(d + 3), 0, .35)
    for m in (38, 50, 53, 57): T.put(strings(m, d + 2, a=4.0, r=2.0), 0, .5, 0)
    hb = 1.35; t = 0.3
    while t < d: g = 0.35 + 0.65 * t / d; T.put(taiko(.7), t, .6 * g); T.put(taiko(.5), t + .3, .4 * g); t += hb
    n = N(d); x = fiddle(81, d) * np.linspace(0.1, 1.0, n) ** 2; T.put(x, 0, .3, .25)
    return T
def battle(d):
    T = Trk(d); bt = 60 / 140; bar = 4 * bt; prog = ['Dm', 'Dm', 'Bb', 'C', 'Dm', 'Dm', 'Bb', 'A']; b = 0
    ost = [0, 0, 12, 0, 7, 0, 12, 10]
    horn = [[(62, 2), (69, 1), (67, .5), (65, .5)], [(64, 2), (62, 2)], [(65, 2), (70, 1), (69, 1)], [(67, 3), (64, 1)],
            [(69, 2), (74, 1), (72, .5), (70, .5)], [(69, 2), (65, 2)], [(67, 1.5), (65, .5), (64, 1), (62, 1)], [(61, 2), (64, 2)]]
    T.put(crash(), 0, 1.0); T.put(taiko(1.4), 0, 1.0)
    while b * bar < d:
        t0 = b * bar; c = prog[b % 8]; r = ROOT[c] + 12
        for k in range(8): T.put(cello(r + ost[k], .22, 1.0 if k % 2 == 0 else .75), t0 + k * bt / 2, .6, -.25)
        for m in CH[c]: T.put(brass(m - 12, .28), t0, .55, .2); T.put(brass(m - 12, .2), t0 + 1.5 * bt, .4, .2)
        T.put(kick(), t0, .8); T.put(taiko(1.0), t0, .75); T.put(taiko(.8), t0 + 2 * bt, .6)
        T.put(snare(1.0), t0 + bt, .8, .15); T.put(snare(1.0), t0 + 3 * bt, .8, .15)
        for k in range(16):
            if k % 4: T.put(snare(.18), t0 + k * bt / 4, .8, .15)
        if b % 4 == 3:
            for k in range(4): T.put(taiko(.6), t0 + 3 * bt + k * bt / 4, .5 + .1 * k, (k - 1.5) * .2)
        if b % 8 == 0 and b: T.put(crash(), t0, .7, .3)
        if (b // 8) % 2 == 1:
            tt = t0
            for m, L in horn[b % 8]: T.put(brass(m, L * bt * .97, a=.06), tt, .55, -.1); tt += L * bt
        b += 1
    return T
def aftermath(d):
    T = Trk(d); T.put(wind(d + 3), 0, .4)
    for m in (38, 50, 53, 57): T.put(strings(m, d + 2, a=1.5, r=2.5), 0, .45, 0)
    return T
def sad(d):
    T = Trk(d); bar = 4.0; prog = ['Dm', 'Bb', 'F', 'A']; b = 0
    mel = [[(69, 2), (67, 1), (65, 1)], [(65, 2), (62, 2)], [(64, 2), (65, 1), (67, 1)], [(64, 3), (61, 1)]]
    while b * bar < d:
        t0 = b * bar; c = prog[b % 4]
        for m in CH[c]: T.put(strings(m - 12, bar + .8, a=1.2, r=1.2), t0, .4, 0)
        arp = [CH[c][0] - 12, CH[c][1] - 12, CH[c][2] - 12, CH[c][0], CH[c][1], CH[c][2], CH[c][1], CH[c][0]]
        for k, m in enumerate(arp): T.put(ks(m, 1.2, .997, .55), t0 + k * .5, .4, (k - 3.5) * .08)
        if (b // 4) % 2 == 1:
            tt = t0
            for m, L in mel[b % 4]: T.put(flute(m + 12, L * .97), tt, .35, -.2); tt += L
        b += 1
    return T
def title(d):
    T = Trk(d); T.put(crash(), 0, 1.0); T.put(taiko(1.6), 0, 1.0); T.put(kick(), 0, .8)
    for m in (50, 57, 62, 65, 69): T.put(brass(m, d * 0.9, a=.02), 0, .5, rng.uniform(-.3, .3))
    T.put(taiko(.8), d * 0.55, .6)
    return T
def ending(d):
    T = shanty(max(1, d - 4), soft=True); e = Trk(d); e.L[:len(T.L)] += T.L[:e.n]; e.R[:len(T.R)] += T.R[:e.n]
    tf = max(0, d - 4.5)
    for m in (50, 57, 62, 65, 69): e.put(strings(m, 4.5, a=.3, r=2.0), tf, .9, 0)
    e.put(taiko(1.4), tf, .8); e.put(crash(), tf, .5)
    return e
MOODS = dict(shanty=shanty, tension=tension, sly=sly, hunt=hunt, night=night, dawn=dawn, battle=battle, aftermath=aftermath, sad=sad, title=title, ending=ending)
LEVEL = dict(shanty=1.0, tension=1.0, sly=0.9, hunt=0.95, night=0.9, dawn=1.0, battle=1.15, aftermath=0.8, sad=0.9, title=1.2, ending=0.95)

def reverb(x, seed):
    r = np.random.default_rng(seed); n = N(2.2); t = np.arange(n) / SR
    ir = sosfilt(butter(2, 5000, 'low', fs=SR, output='sos'), r.standard_normal(n)) * np.exp(-t / .5); ir /= np.sqrt((ir ** 2).sum())
    return fftconvolve(x, ir)[:len(x)]

if __name__ == '__main__':
    spec = json.load(open(sys.argv[1])); total = spec['total']; cues = spec['cues'] + [[total, None]]
    out = np.zeros((2, N(total + 4)))
    for (a, mood), (b, _) in zip(cues, cues[1:]):
        d = b - a; T = MOODS[mood](d); L, R = T.L, T.R
        rms = np.sqrt(np.mean(L[:N(d)] ** 2 + R[:N(d)] ** 2) / 2) + 1e-9; g = 0.12 / rms * LEVEL[mood]
        fi = 0.02 if mood in ('title', 'battle') else 0.6
        n = len(L); e = np.ones(n); ni = N(fi); e[:ni] = np.linspace(0, 1, ni)
        nd = N(d); fo = N(1.6); e[nd:nd + fo] *= np.linspace(1, 0, fo)[:max(0, min(fo, n - nd))]; e[nd + fo:] = 0
        i = N(a); j = min(out.shape[1], i + n)
        out[0, i:j] += (L * e * g)[:j - i]; out[1, i:j] += (R * e * g)[:j - i]
        print(mood, round(a, 1), round(d, 1), 'gain', round(g, 2), flush=True)
    wet = np.stack([reverb(out[0], 1), reverb(out[1], 2)])
    out = out * 0.82 + wet * 0.35
    out = out[:, :N(total)]
    fo = N(2.5); out[:, -fo:] *= np.linspace(1, 0, fo)
    out /= np.abs(out).max() / 0.89
    with wave.open(sys.argv[2], 'wb') as w:
        w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((out.T * 32767).astype('<i2').tobytes())
