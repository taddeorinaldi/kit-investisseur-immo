"""Story TikTok du 25/12 — teaser en COULEUR « Imagine… #7 : Voler (quand tu éternues) » (0 crédit : pas de voix,
musique joyeuse synthétisée, bruitages synthétisés). Réutilise les scènes de l'épisode.
Usage : python3 story.py sortie.mp4 [t1,t2,...]"""
import os, subprocess, sys
from multiprocessing import Pool
import numpy as np
import cairo
from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__))
STUDIO = os.path.dirname(os.path.dirname(HERE))
sys.path.insert(0, os.path.join(STUDIO, "episodes", "imagine07_voler"))
import voler as I
from voler import *  # noqa: F401,F403
HERE = os.path.dirname(os.path.abspath(__file__))
STUDIO = os.path.dirname(os.path.dirname(HERE))
sys.path.insert(0, STUDIO)
import musique_joyeuse
FU, R, ST = I.FU, I.R, I.ST
XF = 0.08


def sc_title(ctx, t, dur):
    cam(ctx, 1.0, 540, 960)
    ST.sky(ctx, t); ST.town(ctx, 1620, t)
    ctx.save(); ctx.translate(540 + 30 * np.sin(t * 3), 1050 + 25 * np.sin(t * 5)); ctx.rotate(0.12 * np.sin(t * 4) - 0.15)
    I.flyer(ctx, -40, 60, 1.7, I.SUN, t, horiz=True, F=I.face(smile=1.0, wide=1.0, look=(0.8, 0)))
    ctx.restore()
    ST.speed_lines(ctx, 540, 1180, 10, 380, a=0.5)
    if 0.35 < t:
        I.label(ctx, "VOLER… QUAND TU ÉTERNUES", 540, 600, 62, rot=-0.03, a=clamp((t - 0.35) / 0.15))


SEGS = [
    dict(fn=I.sc_takeoff, dur=3.0, sfx=[("crash", 0.0, 0.7), ("pass", 0.7), ("pass", 1.7)],
         subs=[(0.0, 1.5, "Et si tu pouvais #voler…#"), (1.5, 2.95, "mais seulement en *éternuant ?*")]),
    dict(fn=lambda c, t, d: I.sc_pepper(c, t + 2.7, d + 2.7, 3.5), dur=2.6, sfx=[("tap", 0.2), ("pop", 0.8)],
         subs=[(0.05, 0.85, "Du poivre dans le café…"), (0.85, 2.55, "et dans le *dentifrice.*")]),
    dict(fn=lambda c, t, d: I.sc_traffic(c, t + 0.4, d + 0.4, 9), dur=2.8, sfx=[("pass", 0.2), ("beep", 0.5, 0.9), ("pass", 1.5)],
         subs=[(0.1, 2.75, "Des *bouchons*… dans le ciel.")]),
    dict(fn=sc_title, dur=3.4, sfx=[("pop", 0.0), ("whip", 0.3)], subs=[], title=True),
]
SNEEZES = [(0.0, "atchoum"), (1.6, "atchoum"), (4.97, "atchoum"), (9.0, "atchoum"), (10.6, "boing")]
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
    arr += rng.normal(0, 3.0, (H // 4, W // 4, 1)).repeat(4, 0).repeat(4, 1)
    img = Image.fromarray(np.clip(arr, 0, 255).astype(np.uint8)).convert("RGBA")
    if S.get("title"):
        R.draw_caption(img, "#IMAGINE…# ÉPISODE 7", t - 0.1, 99, y_center=380, size=70)
        if t > 0.7:
            R.draw_caption(img, "*CE SOIR · 19H*", t - 0.7, 99, y_center=1740, size=78)
    else:
        R.draw_caption(img, "CE SOIR 19H · #NOUVEL ÉPISODE#", 1.0, 99, y_center=330, size=46)
    for (s0, s1, txt) in S["subs"]:
        if s0 <= t < s1:
            age = 1.0 if (k == 0 and s0 == 0.0) else t - s0
            R.draw_caption(img, txt, age, s1 - t, y_center=1590, size=78)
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


def main():
    out = os.path.abspath(sys.argv[1])
    print(f"durée ≈ {TOTAL:.1f} s", flush=True)
    if len(sys.argv) > 2:
        for s in sys.argv[2].split(","):
            Image.frombytes("RGB", (W, H), render(int(round(float(s) * FPS)))).save(
                os.path.join(os.path.dirname(out), f"prev_{s}.jpg"), quality=85)
        return
    sfx = out + ".sfx.wav"
    FU.SEGS, FU.STARTS, FU.TOTAL = SEGS, STARTS, TOTAL
    I.EXTRA[:] = SNEEZES
    I.build_sfx(sfx)
    mus = out + ".mus.wav"
    subprocess.run([sys.executable, musique_joyeuse.__file__, mus, f"{TOTAL + 0.5:.2f}"], check=True)
    n = int(TOTAL * FPS)
    tmp = out + ".video.mp4"
    ff = subprocess.Popen(["ffmpeg", "-y", "-loglevel", "error", "-f", "rawvideo", "-pix_fmt", "rgb24",
                           "-s", f"{W}x{H}", "-r", str(FPS), "-i", "-", "-c:v", "libx264", "-preset", "slow",
                           "-crf", "20", "-pix_fmt", "yuv420p", tmp], stdin=subprocess.PIPE)
    with Pool(4) as pool:
        for buf in pool.imap(render, range(n), chunksize=4):
            ff.stdin.write(buf)
    ff.stdin.close(); ff.wait()
    fc = (f"[1:a]aresample=48000,aformat=channel_layouts=stereo,atrim=0:{TOTAL:.3f},afade=t=in:d=0.3,"
          f"afade=t=out:st={TOTAL - 1.2:.3f}:d=1.2,volume=0.45[mu];[2:a]aresample=48000,atrim=0:{TOTAL:.3f}[fx];"
          f"[mu][fx]amix=inputs=2:normalize=0,loudnorm=I=-14:TP=-1.5:LRA=11[a]")
    subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", tmp, "-i", mus, "-i", sfx, "-filter_complex", fc,
                    "-map", "0:v", "-map", "[a]", "-c:v", "copy", "-c:a", "aac", "-b:a", "192k", "-ar", "48000",
                    "-movflags", "+faststart", "-shortest", out], check=True)
    os.remove(tmp); os.remove(sfx); os.remove(mus)
    print("ok", out)


if __name__ == "__main__":
    main()
