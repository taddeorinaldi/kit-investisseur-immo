"""Montage « Le bouton rouge » : images fixes animées + sous-titres incrustés, 1080x1920 30 i/s."""
import math, os, random, subprocess, sys
from multiprocessing import Pool
import numpy as np
from PIL import Image, ImageDraw, ImageFont, ImageFilter

W, H, FPS = 1080, 1920, 30
XF = 0.4  # fondu enchaîné (s)
ROOT = os.path.dirname(os.path.abspath(__file__))
IMG = os.path.join(ROOT, "img")
FONT = "/usr/share/fonts/opentype/inter/InterDisplay-Black.otf"
if not os.path.exists(FONT):
    FONT = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), "fonts", "InterDisplay-Black.otf")
YELLOW = (255, 214, 64)
RED = (255, 70, 60)

NARR = {}

# Chaque plan : image, durée, zoom, centre, effets, voix [(fichier, instant, [(texte, début, fin)])].
# *mot* = jaune, #mot# = rouge.
PLANS = [
    ("p02", 2.6, 1.25, 1.12, (0.5, 0.5), (0.5, 0.5), {"title": True, "pulse": True}, []),
    ("p01", 5.7, 1.00, 1.10, (0.5, 0.55), (0.45, 0.58), {}, [
        ("a01", 0.3, [("J'ai acheté une voiture d'occasion. *800 euros.*", 0.0, 2.8),
                      ("Le garagiste m'a dit une seule chose…", 2.84, 4.96)]),
    ]),
    ("p02", 5.7, 1.05, 1.30, (0.5, 0.5), (0.5, 0.52), {"pulse": True}, [
        ("a02", 0.2, [("« Ne touche #jamais# au #bouton rouge#. »", 0.16, 2.56)]),
        ("b03", 3.1, [("Évidemment… le soir même…", 0.06, 2.10)]),
    ]),
    ("p03", 3.0, 1.08, 1.20, (0.5, 0.5), (0.55, 0.52), {"redflash": 1.45}, [
        ("b04", 0.25, [("… *j'ai appuyé.*", 0.11, 1.03)]),
    ]),
    ("p04", 6.5, 1.18, 1.02, (0.5, 0.55), (0.5, 0.5), {"flicker": (3.9, 5.2)}, [
        ("a05", 0.4, [("Le moteur s'est coupé.", 0.4, 1.68),
                      ("Les phares se sont éteints.", 2.0, 3.28),
                      ("Et quand ils se sont rallumés…", 3.6, 5.2)]),
    ]),
    ("p05", 6.3, 1.00, 1.12, (0.5, 0.62), (0.5, 0.45), {"whitein": True}, [
        ("a06", 0.35, [("… la rue n'était plus la même.", 0.16, 1.52),
                       ("Des voitures *flottaient* au-dessus des toits.", 1.76, 3.92),
                       ("Le ciel était violet.", 4.0, 5.44)]),
    ]),
    ("p06", 9.7, 1.10, 1.32, (0.5, 0.5), (0.5, 0.48), {"glitch": (4.5, 7.2)}, [
        ("a07", 0.25, [("Sur le tableau de bord, une date clignotait : *2091*.", 0.0, 4.24),
                       ("J'ai rappuyé sur le bouton. Rien.", 4.32, 6.4),
                       ("#Batterie vide.#", 7.04, 8.96)]),
    ]),
    ("p07", 8.5, 1.15, 1.00, (0.5, 0.45), (0.5, 0.5), {}, [
        ("a08", 0.35, [("Le seul garage encore ouvert était tenu par un vieil homme…", 0.0, 3.6),
                       ("… avec un bonnet noir. *Le même que le mien.*", 3.76, 7.68)]),
    ]),
    ("p08", 8.0, 1.00, 1.12, (0.5, 0.5), (0.5, 0.46), {}, [
        ("a09", 0.35, [("Il a regardé la voiture, puis moi… et il a souri.", 0.0, 3.76)]),
        ("a10", 4.3, [("« Je t'avais dit de ne pas toucher au bouton. »", 0.27, 3.28)]),
    ]),
    ("p09", 4.7, 1.02, 1.25, (0.5, 0.45), (0.5, 0.40), {"shake_in": True, "cap_y": 330}, [
        ("a11", 0.35, [("*C'était moi.*", 0.2, 1.04),
                       ("Avec *soixante-cinq ans* de plus.", 1.92, 3.68)]),
    ]),
    ("p10", 10.4, 1.48, 1.62, (0.52, 0.67), (0.48, 0.69), {}, [
        ("a12", 0.35, [("Il ne restait qu'*une seule charge* dans la batterie.", 0.0, 2.08),
                       ("Une seule. Pour un seul d'entre nous.", 2.48, 4.88),
                       ("Il m'a tendu les clés.", 5.36, 6.48)]),
        ("a13", 7.3, [("« Cette fois… vends-la à quelqu'un d'autre. »", 0.16, 2.72)]),
    ]),
    ("p11", 10.4, 1.14, 1.00, (0.5, 0.55), (0.5, 0.5), {}, [
        ("a14", 0.4, [("Je suis rentré en 2026.", 0.0, 1.68),
                      ("J'ai ouvert un garage.", 2.08, 3.2),
                      ("Et hier… un gamin avec un *bonnet noir*…", 4.4, 7.76),
                      ("… est venu m'acheter une voiture.", 7.84, 9.28)]),
    ]),
    ("p02", 3.6, 1.30, 1.55, (0.5, 0.5), (0.5, 0.5), {"pulse": True, "end": True}, []),
]


def _build():
    segs, cues = [], []
    for name, dur, z0, z1, c0, c1, fx, voix in PLANS:
        subs = []
        for clip, at, lines in voix:
            cues.append((len(segs), clip, at))
            for txt, ws, we in lines:
                subs.append([at + ws - 0.05, at + we + 0.35, txt])
        subs.sort()
        for i in range(len(subs) - 1):
            subs[i][1] = min(subs[i][1], subs[i + 1][0] - 0.02)
        subs = [(max(0.0, a), min(b, dur - 0.05), t) for a, b, t in subs]
        segs.append((name, dur, z0, z1, c0, c1, fx, subs))
    return segs, cues


SEGMENTS, AUDIO_CUES = _build()

# ---------------------------------------------------------------- utilitaires
_cache = {}

def load(name):
    if name not in _cache:
        im = Image.open(os.path.join(IMG, name + ".png")).convert("RGB")
        # suppression des marges unies (liseré blanc + trait de cadre)
        g = np.asarray(im.convert("L")).astype(np.float32)
        def scan(lines):
            n = 0
            for ln in lines:
                if ln.std() < 12 and (ln.mean() > 200 or ln.mean() < 25):
                    n += 1
                else:
                    break
            return n + 24 if n else 0
        hh, ww = g.shape
        top = scan(g[k] for k in range(hh)); bot = scan(g[hh - 1 - k] for k in range(hh))
        lef = scan(g[:, k] for k in range(ww)); rig = scan(g[:, ww - 1 - k] for k in range(ww))
        m = max(top, bot, lef, rig)
        if m:
            im = im.crop((m, m, ww - m, hh - m))
        # recadrage 9:16 exact
        iw, ih = im.size
        tw = min(iw, int(ih * 9 / 16))
        th = min(ih, int(tw * 16 / 9))
        l, t = (iw - tw) // 2, (ih - th) // 2
        _cache[name] = im.crop((l, t, l + tw, t + th))
    return _cache[name]


def ease(x):
    x = max(0.0, min(1.0, x))
    return 0.5 - 0.5 * math.cos(math.pi * x)


_fonts = {}

def font(size):
    if size not in _fonts:
        _fonts[size] = ImageFont.truetype(FONT, size)
    return _fonts[size]


def parse(text):
    """Découpe en mots avec couleur."""
    words, color = [], (255, 255, 255)
    for raw in text.split(" "):
        w = raw
        start_color = color
        if w.startswith("*"):
            start_color = YELLOW; w = w[1:]
        elif w.startswith("#"):
            start_color = RED; w = w[1:]
        end_reset = False
        if w.endswith("*") or w.endswith("#"):
            w = w[:-1]; end_reset = True
        # ponctuation après la balise de fin, ex. *800 euros*.
        for m in ("*", "#"):
            if m in w:
                a, b = w.split(m, 1)
                w = a + b; end_reset = True
        words.append((w, start_color))
        color = (255, 255, 255) if end_reset else start_color
    return words


def draw_caption(frame, text, age, remaining, y_center=1290, size=74, max_w=920):
    f = font(size)
    words = parse(text)
    space = f.getlength(" ")
    lines, cur, cur_w = [], [], 0
    for w, c in words:
        lw = f.getlength(w)
        if cur and cur_w + space + lw > max_w:
            lines.append((cur, cur_w)); cur, cur_w = [], 0
        cur_w = cur_w + (space if cur else 0) + lw
        cur.append((w, c, lw))
    if cur:
        lines.append((cur, cur_w))
    lh = int(size * 1.18)
    block_h = lh * len(lines)
    pad = 40
    layer = Image.new("RGBA", (W, block_h + 2 * pad), (0, 0, 0, 0))
    d = ImageDraw.Draw(layer)
    for i, (ln, lw_tot) in enumerate(lines):
        x = (W - lw_tot) / 2
        y = pad + i * lh
        for w, c, lw in ln:
            d.text((x, y), w, font=f, fill=c + (255,), stroke_width=9, stroke_fill=(0, 0, 0, 255))
            x += lw + space
    # ombre portée douce
    shadow = layer.split()[3].filter(ImageFilter.GaussianBlur(10))
    sh = Image.new("RGBA", layer.size, (0, 0, 0, 0))
    sh.putalpha(shadow.point(lambda v: int(v * 0.55)))
    # animation : pop à l'entrée, fondu à la sortie
    pop = ease(age / 0.16)
    scale = 0.86 + 0.14 * pop
    alpha = min(pop, ease(remaining / 0.15))
    comp = Image.alpha_composite(sh, layer)
    if scale != 1.0:
        nw, nh = int(comp.width * scale), int(comp.height * scale)
        comp = comp.resize((nw, nh), Image.BICUBIC)
    if alpha < 1:
        a = comp.split()[3].point(lambda v: int(v * alpha))
        comp.putalpha(a)
    x = (W - comp.width) // 2
    y = int(y_center - comp.height / 2)
    frame.alpha_composite(comp, (x, y))


def draw_title(frame, t, dur):
    a = min(ease(t / 0.35), ease((dur - t) / 0.4))
    layer = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    d = ImageDraw.Draw(layer)
    for txt, size, y, col in (("LE BOUTON", 150, 300, (245, 240, 230)), ("ROUGE", 190, 450, RED)):
        f = font(size)
        d.text((60, y), txt, font=f, fill=col + (255,), stroke_width=10, stroke_fill=(0, 0, 0, 255))
    f = font(56)
    d.text((66, 680), "Une histoire de science-fiction", font=f, fill=(245, 240, 230, 255),
           stroke_width=6, stroke_fill=(0, 0, 0, 255))
    layer.putalpha(layer.split()[3].point(lambda v: int(v * a)))
    frame.alpha_composite(layer)


def draw_end(frame, t, dur):
    a = ease((t - 0.3) / 0.6)
    layer = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    d = ImageDraw.Draw(layer)
    f = font(130)
    txt = "FIN…"
    d.text(((W - f.getlength(txt)) / 2, 760), txt, font=f, fill=(245, 240, 230, 255),
           stroke_width=10, stroke_fill=(0, 0, 0, 255))
    f2 = font(80)
    txt2 = "ou pas ?"
    a2 = ease((t - 1.3) / 0.5)
    layer2 = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    d2 = ImageDraw.Draw(layer2)
    d2.text(((W - f2.getlength(txt2)) / 2, 940), txt2, font=f2, fill=RED + (255,),
            stroke_width=8, stroke_fill=(0, 0, 0, 255))
    layer.putalpha(layer.split()[3].point(lambda v: int(v * a)))
    layer2.putalpha(layer2.split()[3].point(lambda v: int(v * a2)))
    frame.alpha_composite(layer)
    frame.alpha_composite(layer2)


_vig = None

def vignette():
    global _vig
    if _vig is None:
        yy, xx = np.mgrid[0:H, 0:W]
        r = np.sqrt(((xx - W / 2) / (W / 2)) ** 2 + ((yy - H / 2) / (H / 2)) ** 2)
        _vig = np.clip(1.0 - 0.38 * np.clip(r - 0.55, 0, None) ** 1.6, 0.45, 1.0)[..., None].astype(np.float32)
    return _vig


def render_segment_frame(seg, t):
    name, dur, z0, z1, c0, c1, fx, subs = seg
    src = load(name)
    sw, sh = src.size
    p = ease(t / dur)
    z = z0 + (z1 - z0) * p
    cx = c0[0] + (c1[0] - c0[0]) * p
    cy = c0[1] + (c1[1] - c0[1]) * p
    # tremblement
    dx = dy = 0.0
    if fx.get("shake_in") and t < 0.6:
        k = (0.6 - t) / 0.6
        dx = math.sin(t * 90) * 14 * k
        dy = math.cos(t * 77) * 10 * k
    if fx.get("flicker") and t < fx["flicker"][0]:
        dx = math.sin(t * 60) * 4
    base = sw / W  # pixels source par pixel de sortie à zoom 1
    s = base / z
    # centre visible borné pour ne pas sortir de l'image
    half_w, half_h = W * s / 2, H * s / 2
    ccx = min(max(cx * sw, half_w), sw - half_w)
    ccy = min(max(cy * sh, half_h), sh - half_h)
    a = s; b = 0; c = ccx - half_w + dx * s
    d = 0; e = s; f = ccy - half_h + dy * s
    frame = src.transform((W, H), Image.AFFINE, (a, b, c, d, e, f), resample=Image.BICUBIC)
    arr = np.asarray(frame).astype(np.float32)

    # effets de lumière
    if fx.get("flicker"):
        # coupures de courant aléatoires puis noir, puis retour
        rnd = random.Random(int(t * FPS))
        td, tb = fx["flicker"]
        if t < td:
            if rnd.random() < 0.35:
                arr *= 0.25 + 0.4 * rnd.random()
            # bleu électrique
            if rnd.random() < 0.25:
                arr = arr * 0.8 + np.array([60, 90, 140], np.float32) * 0.6
        elif t < tb:
            arr *= 0.06
        else:
            k = ease((t - tb) / 0.8)
            arr *= 0.06 + 0.94 * k
    if fx.get("pulse"):
        g = 0.92 + 0.08 * math.sin(t * 5.5)
        arr[..., 0] *= 1.0 + 0.10 * (g - 0.92) / 0.16
        arr *= g
    if "redflash" in fx and t > fx["redflash"]:
        k = ease((t - fx["redflash"]) / 0.35)
        k2 = 1 - ease((t - fx["redflash"] - 0.5) / 0.7)
        kk = min(k, k2) if t > fx["redflash"] + 0.5 else k
        arr = arr * (1 - 0.65 * kk) + np.array([255, 30, 20], np.float32) * 0.65 * kk
        if t > fx["redflash"] + 0.9:
            arr *= max(0.0, 1 - (t - fx["redflash"] - 0.9) / 0.3)
    if fx.get("whitein") and t < 0.9:
        k = 1 - ease(t / 0.9)
        arr = arr * (1 - k) + np.array([235, 215, 255], np.float32) * k
    if fx.get("glitch"):
        # le chiffre 2091 clignote : variations de luminosité rapides au début
        g0, g1 = fx["glitch"]
        if t < g0 and int(t * 6) % 2 == 0:
            arr *= 0.82
        if t > g1:
            arr *= 1 - 0.35 * ease((t - g1) / 0.6)
    if fx.get("end"):
        arr *= 1 - 0.55 * ease(t / 1.0)

    # vignette + grain
    arr *= vignette()
    rng = np.random.default_rng(int(t * 1000) + hash(name) % 1000)
    arr += rng.normal(0, 5, (H // 4, W // 4, 1)).repeat(4, 0).repeat(4, 1)
    frame = Image.fromarray(np.clip(arr, 0, 255).astype(np.uint8)).convert("RGBA")

    if fx.get("title"):
        draw_title(frame, t, dur)
    if fx.get("end"):
        draw_end(frame, t, dur)
    for (s0, s1, txt) in subs:
        if s0 <= t < s1:
            draw_caption(frame, txt, t - s0, s1 - t, y_center=fx.get("cap_y", 1290))
    return frame


# chronologie : chaque segment commence XF avant la fin du précédent
STARTS = []
_acc = 0.0
for i, sg in enumerate(SEGMENTS):
    STARTS.append(_acc)
    _acc += sg[1] - (XF if i < len(SEGMENTS) - 1 else 0)
TOTAL = _acc


def render_global(i):
    t = i / FPS
    active = [(k, t - STARTS[k]) for k in range(len(SEGMENTS)) if STARTS[k] <= t < STARTS[k] + SEGMENTS[k][1]]
    if not active:
        active = [(len(SEGMENTS) - 1, SEGMENTS[-1][1] - 1e-3)]
    if len(active) == 1:
        img = render_segment_frame(SEGMENTS[active[0][0]], active[0][1])
    else:
        (ka, ta), (kb, tb) = active[0], active[1]
        A = render_segment_frame(SEGMENTS[ka], ta)
        B = render_segment_frame(SEGMENTS[kb], tb)
        img = Image.blend(A, B, ease(tb / XF))
    # fondu au noir sur la toute fin
    if t > TOTAL - 0.6:
        k = ease((TOTAL - t) / 0.6)
        img = Image.blend(Image.new("RGBA", (W, H), (0, 0, 0, 255)), img, k)
    return img.convert("RGB").tobytes()


def main():
    out = sys.argv[1] if len(sys.argv) > 1 else os.path.join(ROOT, "bouton_rouge.mp4")
    only = sys.argv[2] if len(sys.argv) > 2 else None
    n = int(TOTAL * FPS)
    if only:  # aperçu d'images fixes : liste de secondes
        for s in only.split(","):
            Image.frombytes("RGB", (W, H), render_global(int(float(s) * FPS))).save(
                os.path.join(ROOT, f"preview_{s}.jpg"), quality=85)
        return
    print(f"durée {TOTAL:.1f}s, {n} images", flush=True)
    tmp = out + ".video.mp4"
    if not os.environ.get("AUDIO_ONLY"):
        ff = subprocess.Popen([
            "ffmpeg", "-y", "-loglevel", "error",
            "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", f"{W}x{H}", "-r", str(FPS), "-i", "-",
            "-c:v", "libx264", "-preset", "slow", "-crf", "23", "-maxrate", "12M", "-bufsize", "24M",
            "-pix_fmt", "yuv420p", tmp,
        ], stdin=subprocess.PIPE)
        with Pool(4) as pool:
            for k, buf in enumerate(pool.imap(render_global, range(n), chunksize=8)):
                ff.stdin.write(buf)
                if k % 300 == 0:
                    print(f"{k}/{n}", flush=True)
        ff.stdin.close()
        ff.wait()
    # découpe de la narration en morceaux
    adir = os.path.join(ROOT, "audio")
    for name, (c0, c1, _l) in NARR.items():
        subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", os.path.join(adir, "narration.mp3"),
                        "-af", f"atrim={c0}:{c1},asetpts=PTS-STARTPTS,afade=t=in:d=0.03,"
                               f"afade=t=out:st={c1 - c0 - 0.06:.3f}:d=0.06",
                        os.path.join(adir, name + ".wav")], check=True)
    # voix placées à leur instant + musique baissée automatiquement sous la voix
    args, chains = ["ffmpeg", "-y", "-loglevel", "error", "-i", tmp], []
    for i, (k, clip, at) in enumerate(AUDIO_CUES):
        f = os.path.join(adir, clip + ".wav")
        if not os.path.exists(f):
            f = f[:-4] + ".mp3"
        args += ["-i", f]
        ms = int(round((STARTS[k] + at) * 1000))
        chains.append(f"[{i + 1}:a]aresample=48000,aformat=channel_layouts=stereo,adelay={ms}|{ms}[v{i}]")
    nm = len(AUDIO_CUES) + 1
    args += ["-i", os.path.join(adir, "musique.mp3")]
    vmix = "".join(f"[v{i}]" for i in range(len(AUDIO_CUES)))
    fc = ";".join(chains)
    fc += f";{vmix}amix=inputs={len(AUDIO_CUES)}:normalize=0,apad,atrim=0:{TOTAL:.3f},asplit=2[vo][sc]"
    fc += (f";[{nm}:a]aresample=48000,aformat=channel_layouts=stereo,atrim=0:{TOTAL:.3f},"
           f"afade=t=in:d=0.4,afade=t=out:st={TOTAL - 3.0:.3f}:d=3.0,volume=0.30[mu]")
    fc += ";[mu][sc]sidechaincompress=threshold=0.02:ratio=5:attack=30:release=450:makeup=1[md]"
    fc += ";[vo][md]amix=inputs=2:normalize=0,loudnorm=I=-14:TP=-1.5:LRA=11[a]"
    args += ["-filter_complex", fc, "-map", "0:v", "-map", "[a]", "-c:v", "copy",
             "-c:a", "aac", "-b:a", "192k", "-ar", "48000", "-movflags", "+faststart", "-shortest", out]
    subprocess.run(args, check=True)
    print("ok", out)


if __name__ == "__main__":
    main()
