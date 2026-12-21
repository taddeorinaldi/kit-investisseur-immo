"""Story TikTok du 21/12 — teaser « Imagine… #5 : Remonter le temps » (0 crédit : pas de voix,
musique réutilisée, bruitages synthétisés). Réutilise les scènes de l'épisode.
Usage : python3 story.py sortie.mp4 [t1,t2,...]"""
import os, subprocess, sys
from multiprocessing import Pool
import numpy as np
import cairo
from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__))
STUDIO = os.path.dirname(os.path.dirname(HERE))
sys.path.insert(0, os.path.join(STUDIO, "episodes", "imagine05_remonter"))
import remonter as I
from remonter import *  # noqa: F401,F403
HERE = os.path.dirname(os.path.abspath(__file__))
FU, R = I.FU, I.R
XF = 0.08


def sc_title(ctx, t, dur):
    T.card_bg(ctx, t)
    a, sc = T.pop(t, 0.0)
    ctx.save(); ctx.translate(540, 980); ctx.scale(sc * 1.6, sc * 1.6)
    glow(ctx, 0, 0, 420, I.REW, 0.35 + 0.15 * abs(np.sin(t * 2.5)))
    I.rw_arrows(ctx, -120, -40, 120, a, I.REW)
    ctx.restore()
    text(ctx, "REMONTER", 540, 1190, 96, (0.96, 0.96, 0.94), alpha=clamp((t - 0.2) / 0.3))
    text(ctx, "LE TEMPS", 540, 1300, 96, I.REW, alpha=clamp((t - 0.35) / 0.3))


SEGS = [
    dict(fn=I.sc_cup, dur=2.9, sfx=[("crash", I.HIT, 0.8), ("rewind", I.R1_0 + 0.1), ("rewind", I.R1_0 + 0.45)],
         subs=[(0.0, 1.2, "Imagine que tu puisses…"), (1.2, 2.85, "…#remonter le temps.#")]),
    dict(fn=I.sc_turn, dur=2.9, sfx=[("rainamb", 0, 2.9), ("whip", 0.7), ("sting", 1.65), ("boom", 1.65)],
         subs=[(0.1, 1.6, "Un soir, il se retourne…"), (1.65, 2.85, "#C'est toi.#")]),
    dict(fn=lambda c, t, d: I.sc_more(c, t, d, 0.6, 1.4), dur=3.2,
         sfx=[("rainamb", 0, 3.2), ("vision_s", 0.6), ("vision_s", 1.4), ("vision_s", 1.85), ("heart", 0, 3.2)],
         subs=[(0.1, 1.5, "Et il n'est"), (1.5, 3.15, "#pas seul.#")]),
    dict(fn=sc_title, dur=3.2, sfx=[("pop", 0.0), ("rewind", 0.3), ("boom", 0.2)], subs=[], title=True),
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
    arr += rng.normal(0, 3.0, (H // 4, W // 4, 1)).repeat(4, 0).repeat(4, 1)
    img = Image.fromarray(np.clip(arr, 0, 255).astype(np.uint8)).convert("RGBA")
    if S.get("title"):
        R.draw_caption(img, "#IMAGINE…# ÉPISODE 5", t - 0.1, 99, y_center=380, size=70)
        if t > 0.7:
            R.draw_caption(img, "*CE SOIR · 19H*", t - 0.7, 99, y_center=1500, size=78)
    else:
        R.draw_caption(img, "CE SOIR 19H · #REMONTER LE TEMPS#", 1.0, 99, y_center=330, size=46)
    for (s0, s1, txt) in S["subs"]:
        if s0 <= t < s1:
            age = 1.0 if (k == 0 and s0 == 0.0) else t - s0
            R.draw_caption(img, txt, age, s1 - t, y_center=1400, size=78)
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
    FU.build_sfx(sfx)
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
          f"afade=t=out:st={TOTAL - 1.2:.3f}:d=1.2,volume=0.55[mu];[2:a]aresample=48000,atrim=0:{TOTAL:.3f}[fx];"
          f"[mu][fx]amix=inputs=2:normalize=0,loudnorm=I=-14:TP=-1.5:LRA=11[a]")
    subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", tmp, "-i", FU.MUSIC, "-i", sfx, "-filter_complex", fc,
                    "-map", "0:v", "-map", "[a]", "-c:v", "copy", "-c:a", "aac", "-b:a", "192k", "-ar", "48000",
                    "-movflags", "+faststart", "-shortest", out], check=True)
    os.remove(tmp); os.remove(sfx)
    print("ok", out)


if __name__ == "__main__":
    main()
