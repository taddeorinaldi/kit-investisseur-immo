"""Story TikTok du 14/12 — teaser « Le dernier métro · Partie 1 » (0 crédit : pas de voix,
musique réutilisée, bruitages synthétisés par metro/film.py).
Usage : python3 story.py sortie.mp4 [t1,t2,...]  (aperçus)"""
import math, os, subprocess, sys
from multiprocessing import Pool
import numpy as np
import cairo
from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__))
STUDIO = os.path.dirname(os.path.dirname(HERE))
sys.path.insert(0, os.path.join(STUDIO, "metro"))
import film as F
from film import *  # noqa: F401,F403  (cam, kf, face, car_view, ...)
R = F.R
XF = 0.08

# ------------------------------------------------------------ scènes
OFF_A = [(1.75, 2.45)]
OFF_B = [(1.25, 1.85)]
OFF_C = [(1.35, 99)]


def look_right(k):
    return {"woman": dict(F=dict(look=lerp((-0.3, 0.6), (0.9, 0.1), k), wide=0.3 + 0.6 * k, brow=-0.5 * k), hf=0.6 * k),
            "student": dict(F=dict(look=lerp((0, 0.5), (0.9, 0), k), wide=0.3 + 0.6 * k, brow=-0.5 * k), hf=0.55 * k),
            "old": dict(F=dict(look=lerp((0, 0), (1.0, 0.25), k), wide=0.4 + 0.5 * k, brow=-0.4), hf=0.7 * k),
            "suit": dict(F=dict(look=(-0.2, 0.8), blink=blinkv(0, [])), hf=-0.1)}


def sc_a(ctx, t, dur):
    Lt = light_level(t, OFF_A, 2)
    gone = t > 2.1
    k = kf(t, [(2.5, 0), (2.9, 1)])
    pres = ("woman", "student", "old") if gone else NAMES
    z = kf(t, [(0, 1.28), (1.75, 1.34), (2.45, 1.34), (dur, 1.62)])
    cx = kf(t, [(0, 520), (2.45, 520), (dur, 700)])
    cy = kf(t, [(0, 1050), (2.45, 1050), (dur, 1090)])
    car_view(ctx, t, z, cx, cy, Lt, F.P_STOP, 0, pres, look_right(k), ("case",) if gone else ())


def sc_b(ctx, t, dur):
    Lt = light_level(t, OFF_B, 5)
    gone = t > 1.5
    if gone:
        faces = {"old": dict(F=dict(look=(-0.9, 0.5), wide=1.0, brow=-0.7, open=0.15), hf=-0.6, tr=0.6)}
        pres = ("woman", "old")
    else:
        faces = {"student": dict(F=dict(look=(0, -0.6), wide=0.7, brow=-0.5)),
                 "old": dict(F=dict(look=(-0.6, 0.2), wide=0.8, brow=-0.6), hf=-0.3)}
        pres = ("woman", "student", "old")
    z = kf(t, [(0, 2.05), (dur, 2.3)])
    car_view(ctx, t, z, 520, 1060, Lt, F.P_STOP, 0, pres, faces, ("case", "phones") if gone else ("case",),
             buzz=1.0 if gone else 0.0)


def sc_c(ctx, t, dur):
    Lt = light_level(t, OFF_C, 9) * (1.0 if t < 0.9 else (0.55 if hashf(int(t * 24)) > 0.5 else 1.0))
    gone = t > 0.95
    faces = {"woman": dict(F=dict(look=(0, 0), wide=1.0, brow=-0.8, raise_=0.5, open=0.2), hf=0.0, tr=1.0),
             "old": dict(F=dict(look=(-0.9, 0.3), wide=1.0, brow=-0.7), hf=-0.5)}
    pres = ("woman",) if gone else ("woman", "old")
    z = kf(t, [(0, 2.2), (dur, 2.75)])
    cx = kf(t, [(0, 330), (dur, 220)])
    car_view(ctx, t, z, cx, 1000, Lt, F.P_STOP, 0, pres, faces,
             ("case", "phones", "beanie") if gone else ("case", "phones"), buzz=0.5)


def sc_title(ctx, t, dur):
    ctx.set_source_rgb(0.02, 0.02, 0.03); ctx.paint()
    # rails qui défilent dans le noir, à peine visibles
    a = 0.10 * kf(t, [(0, 0), (0.6, 1)])
    for i in range(14):
        y = 1180 + ((i * 70 + t * 520) % 980) * 0.75
        ctx.rectangle(0, y, W, 3); ctx.set_source_rgba(0.75, 0.10, 0.12, a * (y - 1150) / 750); ctx.fill()


SEGS = [
    dict(fn=sc_a, dur=4.3, offs=OFF_A, sfx=[],
         subs=[(0.0, 1.75, "À chaque #coupure# de lumière…"), (2.45, 4.25, "…quelqu'un *disparaît.*")]),
    dict(fn=sc_b, dur=3.4, offs=OFF_B, sfx=[("crackle", 1.85, 3.4)],
         subs=[(0.0, 1.25, "Surtout…"), (1.85, 3.35, "ne ferme #pas les yeux.#")]),
    dict(fn=sc_c, dur=2.4, offs=OFF_C, sfx=[("crackle_lo", 0.0, 1.3)],
         subs=[(0.1, 1.3, "*Troisième* coupure…")]),
    dict(fn=sc_title, dur=3.4, sfx=[("boom", 0.0, 0)], subs=[], title=True),
]
STARTS, TOTAL = [], 0.0
for i, s in enumerate(SEGS):
    STARTS.append(TOTAL)
    TOTAL += s["dur"] - (XF if i < len(SEGS) - 1 else 0)


def seg_frame(k, t):
    S = SEGS[k]
    surf = cairo.ImageSurface(cairo.FORMAT_RGB24, W, H)
    ctx = cairo.Context(surf)
    ctx.set_source_rgb(0, 0, 0); ctx.paint()
    ctx.save(); S["fn"](ctx, t, S["dur"]); ctx.restore()
    surf.flush()
    arr = np.ndarray((H, W, 4), np.uint8, surf.get_data())[..., [2, 1, 0]].astype(np.float32)
    arr *= R.vignette()
    rng = np.random.default_rng(int(t * 1000) + k)
    arr += rng.normal(0, 3.2, (H // 4, W // 4, 1)).repeat(4, 0).repeat(4, 1)
    img = Image.fromarray(np.clip(arr, 0, 255).astype(np.uint8)).convert("RGBA")
    if S.get("title"):
        R.draw_caption(img, "#LE DERNIER MÉTRO#", t - 0.15, 99, y_center=800, size=96)
        if t > 0.55:
            R.draw_caption(img, "PARTIE 1", t - 0.55, 99, y_center=920, size=58)
        if t > 1.1:
            R.draw_caption(img, "*CE SOIR · 19H*", t - 1.1, 99, y_center=1080, size=74)
    else:
        R.draw_caption(img, "CE SOIR 19H · #LE DERNIER MÉTRO#", 1.0, 99, y_center=330, size=46)
    for (s0, s1, txt) in S["subs"]:
        if s0 <= t < s1:
            age = 1.0 if (k == 0 and s0 == 0.0) else t - s0
            R.draw_caption(img, txt, age, s1 - t, y_center=1380, size=80)
    return img


def render(i):
    t = i / FPS
    act = [(k, t - STARTS[k]) for k in range(len(SEGS)) if STARTS[k] <= t < STARTS[k] + SEGS[k]["dur"]]
    if not act:
        act = [(len(SEGS) - 1, SEGS[-1]["dur"] - 1e-3)]
    if len(act) == 1:
        img = seg_frame(*act[0])
    else:
        a, b = act[0], act[1]
        img = Image.blend(seg_frame(*a), seg_frame(*b), ease(b[1] / XF))
    return img.convert("RGB").tobytes()


def build_audio(sfx_path):
    # réutilise le synthé de bruitages du film en lui donnant notre montage
    F.SEGS, F.STARTS, F.TOTAL = SEGS, STARTS, TOTAL
    F.build_sfx(sfx_path)
    # le grondement final du film est trop fort pour une story : on l'atténue de moitié
    import wave
    with wave.open(sfx_path) as w:
        fr, raw = w.getframerate(), w.readframes(w.getnframes())
    a = np.frombuffer(raw, np.int16).astype(np.float32).reshape(-1, 2)
    a[int(STARTS[-1] * fr):] *= 0.5
    with wave.open(sfx_path, "wb") as w:
        w.setnchannels(2); w.setsampwidth(2); w.setframerate(fr); w.writeframes(a.astype(np.int16).tobytes())


def mix(video, sfx, out):
    fc = (f"[1:a]aresample=48000,aformat=channel_layouts=stereo,atrim=0:{TOTAL:.3f},afade=t=in:d=0.3,"
          f"afade=t=out:st={TOTAL - 1.2:.3f}:d=1.2,volume=0.55[mu];"
          f"[2:a]aresample=48000,atrim=0:{TOTAL:.3f},volume=1.0[fx];"
          f"[mu][fx]amix=inputs=2:normalize=0,loudnorm=I=-14:TP=-1.5:LRA=11[a]")
    subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", video, "-i", F.MUSIC, "-i", sfx,
                    "-filter_complex", fc, "-map", "0:v", "-map", "[a]", "-c:v", "copy", "-c:a", "aac",
                    "-b:a", "192k", "-ar", "48000", "-movflags", "+faststart", "-shortest", out], check=True)


def main():
    out = os.path.abspath(sys.argv[1])
    print(f"durée ≈ {TOTAL:.1f} s", flush=True)
    if len(sys.argv) > 2:
        for s in sys.argv[2].split(","):
            Image.frombytes("RGB", (W, H), render(int(round(float(s) * FPS)))).save(
                os.path.join(os.path.dirname(out), f"prev_{s}.jpg"), quality=85)
        return
    sfx = out + ".sfx.wav"
    build_audio(sfx)
    n = int(TOTAL * FPS)
    tmp = out + ".video.mp4"
    ff = subprocess.Popen(["ffmpeg", "-y", "-loglevel", "error", "-f", "rawvideo", "-pix_fmt", "rgb24",
                           "-s", f"{W}x{H}", "-r", str(FPS), "-i", "-", "-c:v", "libx264", "-preset", "slow",
                           "-crf", "20", "-pix_fmt", "yuv420p", tmp], stdin=subprocess.PIPE)
    with Pool(4) as pool:
        for buf in pool.imap(render, range(n), chunksize=4):
            ff.stdin.write(buf)
    ff.stdin.close(); ff.wait()
    mix(tmp, sfx, out)
    os.remove(tmp); os.remove(sfx)
    print("ok", out)


if __name__ == "__main__":
    main()
