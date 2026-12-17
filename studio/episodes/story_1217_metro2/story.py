"""Story TikTok du 17/12 — teaser « Le dernier métro · Partie 2 » (0 crédit : « Enfin seuls. » repris de la
partie 1, musique réutilisée, bruitages synthétisés par metro/film.py). Plans repris de metro02/metro2.py.
Usage : python3 story.py sortie.mp4 [t1,t2,...]  (aperçus)"""
import os, subprocess, sys
import cairo

HERE = os.path.dirname(os.path.abspath(__file__))
EP = os.path.dirname(HERE)
sys.path.insert(0, os.path.join(EP, "metro02"))
import importlib.util
import metro2 as M
_spec = importlib.util.spec_from_file_location("story1214", os.path.join(EP, "story_1214_metro", "story.py"))
S1 = importlib.util.module_from_spec(_spec); sys.modules["story1214"] = S1; _spec.loader.exec_module(S1)  # moteur de la story du 14/12
from film import *  # noqa: F401,F403
F, R = M.F, M.R
HERE = os.path.dirname(os.path.abspath(__file__))


def sc_cold(ctx, t, dur):
    M.sc_cold(ctx, t, dur)


def sc_paper(ctx, t, dur):
    fill_rect_grad(ctx, 0, 0, W, H, (0.06, 0.20, 0.24), (0.03, 0.10, 0.12))
    z = kf(t, [(0, 1.25), (1.4, 1.25), (dur, 2.2)])
    fx = kf(t, [(0, 450), (1.4, 450), (dur, 640)])
    fy = kf(t, [(0, 420), (1.4, 420), (dur, 960)])
    ctx.save()
    ctx.translate(540, 900); ctx.scale(z, z); ctx.rotate(-0.04); ctx.translate(-fx, -fy)
    M.newspaper(ctx, t, shown=5, circle=clamp((t - 2.0) / 0.6))
    ctx.restore()


def sc_swap(ctx, t, dur):
    M.sc_swap(ctx, t + 1.9, 8.0, 2.3, 99)


def sc_title(ctx, t, dur):
    ctx.set_source_rgb(0.02, 0.02, 0.03); ctx.paint()


SEGS = [
    dict(fn=sc_cold, dur=3.0, cues=[("m10", 0.0)], speed=lambda t: 1700, sfx=[("crackle_lo", 0, 3.0)],
         subs=[(0.0, 1.45, "« #Enfin seuls.# »"), (1.45, 2.95, "Ce n'est *pas lui* qui a parlé…")]),
    dict(fn=sc_paper, dur=3.0, sfx=[("whoosh", 0.0, 0), ("sting", 2.0, 0)],
         subs=[(0.05, 1.6, "1987 : *cinq* passagers…"), (1.6, 2.95, "…et lui, #sur la photo.#")]),
    dict(fn=sc_swap, dur=2.9, speed=lambda t: 1200, offs=[(0.0, 0.4)], sfx=[("thud", 0.8, 0), ("sting", 0.4, 0)],
         subs=[(0.45, 2.85, "Qui est #dans la vitre# ?")]),
    dict(fn=sc_title, dur=3.4, sfx=[("boom", 0.0, 0)], subs=[], title=True),
]
NB = "\u00a0"
for _S in SEGS:
    _S["subs"] = [(a, b, x.replace(" ?", NB + "?").replace(" »", NB + "»").replace("« ", "«" + NB))
                  for (a, b, x) in _S["subs"]]
STARTS, TOTAL = [], 0.0
for i, s in enumerate(SEGS):
    STARTS.append(TOTAL)
    TOTAL += s["dur"] - (S1.XF if i < len(SEGS) - 1 else 0)


def seg_frame(k, t):
    S = SEGS[k]
    surf = cairo.ImageSurface(cairo.FORMAT_RGB24, W, H)
    ctx = cairo.Context(surf)
    ctx.set_source_rgb(0, 0, 0); ctx.paint()
    ctx.save(); S["fn"](ctx, t, S["dur"]); ctx.restore()
    surf.flush()
    import numpy as np
    from PIL import Image
    arr = np.ndarray((H, W, 4), np.uint8, surf.get_data())[..., [2, 1, 0]].astype(np.float32)
    arr *= R.vignette()
    rng = np.random.default_rng(int(t * 1000) + k)
    arr += rng.normal(0, 3.2, (H // 4, W // 4, 1)).repeat(4, 0).repeat(4, 1)
    img = Image.fromarray(np.clip(arr, 0, 255).astype(np.uint8)).convert("RGBA")
    if S.get("title"):
        R.draw_caption(img, "#LE DERNIER MÉTRO#", t - 0.15, 99, y_center=760, size=96)
        if t > 0.55:
            R.draw_caption(img, "PARTIE 2", t - 0.55, 99, y_center=880, size=58)
        if t > 1.1:
            R.draw_caption(img, "*CE SOIR · 19H*", t - 1.1, 99, y_center=1040, size=74)
    else:
        R.draw_caption(img, "CE SOIR 19H · #LE DERNIER MÉTRO 2#", 1.0, 99, y_center=330, size=46)
    for (s0, s1, txt) in S["subs"]:
        if s0 <= t < s1:
            age = 1.0 if (k == 0 and s0 == 0.0) else t - s0
            R.draw_caption(img, txt, age, s1 - t, y_center=1380, size=80)
    return img


def mix(video, sfx, out):
    m10 = os.path.join(M.ADIR, "m10.mp3")
    fc = (f"[3:a]aresample=48000,aformat=channel_layouts=stereo,adelay=50|50,volume=1.3[vo];"
          f"[1:a]aresample=48000,aformat=channel_layouts=stereo,atrim=0:{TOTAL:.3f},afade=t=in:d=0.3,"
          f"afade=t=out:st={TOTAL - 1.2:.3f}:d=1.2,volume=0.5[mu];"
          f"[2:a]aresample=48000,atrim=0:{TOTAL:.3f},volume=1.0[fx];"
          f"[vo][mu][fx]amix=inputs=3:normalize=0,apad,atrim=0:{TOTAL:.3f},loudnorm=I=-14:TP=-1.5:LRA=11[a]")
    subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", video, "-i", F.MUSIC, "-i", sfx, "-i", m10,
                    "-filter_complex", fc, "-map", "0:v", "-map", "[a]", "-c:v", "copy", "-c:a", "aac",
                    "-b:a", "192k", "-ar", "48000", "-movflags", "+faststart", "-shortest", out], check=True)


S1.SEGS, S1.STARTS, S1.TOTAL, S1.seg_frame, S1.mix = SEGS, STARTS, TOTAL, seg_frame, mix

if __name__ == "__main__":
    S1.main()
