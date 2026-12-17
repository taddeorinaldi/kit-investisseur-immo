"""« Le dernier métro » — PARTIE 2 (Une Minute Ailleurs). Décor et moteur repris de metro/film.py.

Le retournement : « Enfin seuls. » n'était pas dit par le narrateur, mais par son reflet. Les quatre autres
s'étaient échappés ; le métro garde un passager. À la dernière coupure, le narrateur se retrouve dans la vitre
et son reflet descend à sa place.

Leçons appliquées (débriefs du 14 au 17 déc.) : la phrase la plus forte à l'image 0 (« Enfin seuls. » repris de
la partie 1, 0 crédit) ; pas de récapitulatif ni d'inventaire vers 10–12 s ; deuxième moitié rythmée (coupure,
échange, sortie) ; fin qui boucle sur le reflet.
Voix : SCRIPT (narrateur Pierre) ; m10 = « Enfin seuls. » de la partie 1.
Rendu : python3 metro2.py sortie.mp4   ·   aperçu : python3 metro2.py dossier/x.mp4 t1,t2,... (temps du montage)"""
import math, os, subprocess, shutil, sys
import numpy as np
import cairo
from PIL import Image

_HERE = os.path.dirname(os.path.abspath(__file__))
_STUDIO = os.path.dirname(os.path.dirname(_HERE))
sys.path.insert(0, os.path.join(_STUDIO, "metro"))
import film as F
from film import *  # noqa: F401,F403
HERE, STUDIO = _HERE, _STUDIO
ADIR = os.path.join(HERE, "audio")
os.makedirs(ADIR, exist_ok=True)
if not os.path.exists(os.path.join(ADIR, "m10.mp3")):
    shutil.copy(os.path.join(STUDIO, "metro", "audio", "m10.mp3"), os.path.join(ADIR, "m10.mp3"))
F.ADIR = ADIR
F.HERE = HERE  # aperçus enregistrés ici
F.SPEED = 1.05
R = F.R

PIERRE = "tNzBzSLJ9eF9PpvcnIms"
SCRIPT = {
    "m10": (None, "Enfin seuls."),
    "n02": (PIERRE, "[tense] Ce n'est pas moi qui avais dit ça."),
    "n03": (PIERRE, "Dans la vitre, mon reflet souriait. Moi, non."),
    "n04": (PIERRE, "La rame a filé dans le noir. Plus de stations. Plus de quai."),
    "n05": (PIERRE, "Sur un siège, un vieux journal. Décembre mille neuf cent quatre-vingt-sept."),
    "n06": (PIERRE, "« Le dernier métro disparaît avec cinq passagers. »"),
    "n07": (PIERRE, "Cinq photos. Les quatre autres… et moi."),
    "n08": (PIERRE, "Ils n'avaient pas disparu. Ils s'étaient échappés."),
    "n09": (PIERRE, "[whispering] Le métro, lui, garde toujours un passager."),
    "n10": (PIERRE, "Les lumières se sont éteintes une dernière fois."),
    "n11": (PIERRE, "[frightened] Quand elles se sont rallumées… j'étais dans la vitre."),
    "n12": (PIERRE, "Et lui… est descendu à ma place."),
    "n13": (PIERRE, "[ominous] Ce soir, si tu prends le dernier métro… ne regarde pas les vitres."),
}
TINT = (0.55, 0.72, 1.0)
WIN3 = (800, 1085)  # (x, hanches) du reflet dans la 3e fenêtre


# ------------------------------------------------------------ outils
def reflection(ctx, F_, a=0.5, x=WIN3[0], hy=WIN3[1], s=1.0, arms=None, t=0.0, tremble=0.0):
    """Le narrateur dans la vitre (ou son reflet) : silhouette bleutée, découpée par les fenêtres."""
    if a <= 0.01:
        return
    ctx.save(); F.win_path(ctx); ctx.clip()
    ctx.push_group()
    jx = tremble * 4 * math.sin(t * 47)
    F.person(ctx, "hero", x + jx, hy, s, F_, arms=arms, t=t)
    pat = ctx.pop_group()
    ctx.set_source(pat); ctx.paint_with_alpha(a)
    ctx.set_source_rgba(*TINT, 0.35 * a); ctx.mask(pat)
    ctx.restore()


def empty_car(ctx, t, z, cx, cy, Lt=1.0, pos=0.0, speed=0.0, refl=None, st=None, extra=None, sway=None):
    """La rame vide, vue depuis la place du narrateur ; refl() dessine dans la vitre avant les sièges."""
    sh = F.shake(speed, t)
    cam(ctx, z, cx + sh[0], cy + sh[1])
    F.outside(ctx, pos, speed, t)
    if st is not None:
        ctx.save(); F.win_path(ctx); ctx.clip(); platform(ctx, st, t); ctx.restore()
    F.walls(ctx, t, Lt, sway=0.10 * math.sin(t * 2.1) * abs(speed) / 1500 if sway is None else sway)
    if refl:
        ctx.save(); refl(ctx); ctx.restore()
    F.floor(ctx)
    F.seats(ctx, F.SEATS_A)
    if extra:
        extra(ctx)
    F.pole(ctx)
    F.darkness(ctx, Lt, pos, speed)


def back_view(ctx, t, z, cx, cy, Lt=1.0, pos=0.0, speed=0.0, F_=None, who_a=1.0, refl=None, hf=0.0, arms=None):
    """Contrechamp : la banquette du narrateur (occupée par le double), la vitre derrière lui."""
    sh = F.shake(speed, t)
    cam(ctx, z, cx + sh[0], cy + sh[1])
    F.outside(ctx, pos, speed, t)
    F.walls(ctx, t + 3, Lt, sway=0.10 * math.sin(t * 2.1) * abs(speed) / 1500)
    if refl:
        ctx.save(); refl(ctx); ctx.restore()
    F.floor(ctx)
    F.seats(ctx, F.SEATS_B)
    if who_a > 0.01:
        ctx.push_group()
        F.person(ctx, "hero", 540, F.HIP_Y, 1.0, F_, hf=hf, t=t, arms=arms)
        ctx.pop_group_to_source(); ctx.paint_with_alpha(who_a)
    F.darkness(ctx, Lt, pos, speed)


def platform(ctx, edge, t):
    fill_rect_grad(ctx, edge, F.WY, 4000, F.WH, (0.92, 0.90, 0.82), (0.66, 0.64, 0.57))
    ctx.set_source_rgba(0.50, 0.47, 0.40, 0.55); ctx.set_line_width(2)
    for row in range(int(F.WY / 34), int((F.WY + F.WH) / 34) + 2):
        y = row * 34
        ctx.move_to(edge, y); ctx.line_to(edge + 4000, y); ctx.stroke()
    glow(ctx, edge + 900, F.WY - 40, 700, (1, 0.95, 0.8), 0.25, add=True)
    px = edge + 580
    rrect(ctx, px - 120, 615, 240, 58, 10); fill_ink(ctx, (0.10, 0.18, 0.38), 4)
    text(ctx, "TERMINUS", px, 645, 36, (0.96, 0.96, 0.94))


def tunnel_lights(t, seed):
    """Lumière qui grésille sans s'éteindre."""
    return 0.45 if hashf(int(t * 22) + seed) > 0.86 else 1.0


SMILE = dict(smile=0.9, look=(0, 0), brow=0.25)
SCARED = dict(wide=1.0, brow=-0.7, raise_=0.6, open=0.25)


def sp_run(t):
    return 1700.0


# ------------------------------------------------------------ 1. « Enfin seuls. »
def sc_cold(ctx, t, dur):
    talk = env_at(F.ENV["m10"], t)
    pos = 3000 + 1700 * t
    Lt = tunnel_lights(t, 3)

    def refl_shot(c, tt):
        def r(cc):
            reflection(cc, face(open=clamp(talk * 0.9), **SMILE), a=0.62, t=tt)
        empty_car(c, tt, kf(tt, [(0, 2.35), (1.5, 2.6)]), 800, 870, Lt, pos, 1700, refl=r)

    def me(c, tt):
        Fm = face(**SCARED, look=(0, 0), blink=blinkv(tt, [1.6]))
        back_view(c, tt, kf(tt, [(0, 2.2), (3.0, 2.45)]), 540, 960, Lt, pos, 1700, Fm)

    F.subcut(ctx, t, [(0, refl_shot), (1.45, me)])
    F.flash(ctx, t, [1.45])


# ------------------------------------------------------------ 2. le reflet sourit, moi non
def sc_smile(ctx, t, dur):
    pos = 9000 + 1700 * t
    Lt = tunnel_lights(t, 7)

    def refl_shot(c, tt):
        grin = kf(tt, [(0, 0.6), (1.0, 1.0)])
        def r(cc):
            reflection(cc, face(smile=grin, brow=0.3, look=(0, 0), blink=0.0), a=0.66, t=tt)
        empty_car(c, tt, kf(tt, [(0, 2.9), (1.6, 3.2)]), 800, 850, Lt, pos, 1700, refl=r)

    def me(c, tt):
        back_view(c, tt, kf(tt, [(0, 2.9), (1.6, 3.15)]), 540, 900, Lt, pos, 1700,
                  face(wide=0.9, brow=-0.6, open=0.1, blink=blinkv(tt, [0.9])))

    F.subcut(ctx, t, [(0, refl_shot), (2.35, me)])
    F.flash(ctx, t, [2.35])


# ------------------------------------------------------------ 3. le tunnel sans fin
def sc_tunnel(ctx, t, dur):
    pos = 15000 + 2200 * t
    Lt = light_level(t, [(2.2, 2.55)], 21) * tunnel_lights(t, 11)

    def r(cc):
        reflection(cc, face(smile=0.8, look=(0, 0)), a=0.35, t=t)
    empty_car(ctx, t, kf(t, [(0, 1.15), (dur, 1.32)]), kf(t, [(0, 520), (dur, 560)]), 1030, Lt, pos, 2200, refl=r,
              sway=0.18 * math.sin(t * 3.0))


# ------------------------------------------------------------ 4. le journal
PAPER = (0.93, 0.90, 0.80)
PHOTOS = [("woman", 0), ("student", 1), ("old", 2), ("suit", 3), ("hero", 4)]


def newspaper(ctx, t, shown=5, circle=0.0):
    """Le journal, à plat ; origine en haut à gauche, 900 × 1200."""
    rrect(ctx, 0, 0, 900, 1200, 6)
    fill_ink(ctx, vgrad(ctx, 0, 0, 0, 1200, [(0, *PAPER), (1, 0.84, 0.80, 0.68)]), 5)
    rng = np.random.default_rng(3)
    for _ in range(260):
        ctx.rectangle(rng.uniform(0, 900), rng.uniform(0, 1200), 3, 3); ctx.set_source_rgba(0.4, 0.3, 0.1, 0.08); ctx.fill()
    text(ctx, "LE SOIR DE PARIS", 450, 80, 70, (0.12, 0.11, 0.10))
    ctx.rectangle(40, 125, 820, 5); ctx.set_source_rgb(0.12, 0.11, 0.10); ctx.fill()
    text(ctx, "MARDI 15 DÉCEMBRE 1987", 450, 160, 30, (0.25, 0.23, 0.20))
    text(ctx, "LE DERNIER MÉTRO", 450, 250, 86, (0.10, 0.09, 0.08))
    text(ctx, "DISPARAÎT", 450, 345, 86, (0.62, 0.08, 0.08))
    text(ctx, "Cinq passagers introuvables", 450, 425, 40, (0.20, 0.18, 0.16), bold=False)
    for k, (who, i) in enumerate(PHOTOS):
        if k >= shown:
            continue
        x = 60 + (k % 3) * 270 if k < 3 else 195 + (k - 3) * 270
        y = 500 if k < 3 else 830
        rrect(ctx, x, y, 240, 290, 4); ctx.set_source_rgb(0.25, 0.24, 0.22); ctx.fill()
        ctx.save(); ctx.rectangle(x + 10, y + 10, 220, 270); ctx.clip()
        fill_rect_grad(ctx, x, y, 240, 290, (0.62, 0.60, 0.56), (0.40, 0.38, 0.35))
        ctx.push_group()
        F.person(ctx, who, x + 120, y + 330, 0.95, face(), sit=False, props=True)
        pat = ctx.pop_group()
        ctx.set_source(pat); ctx.paint()
        ctx.set_operator(cairo.OPERATOR_HSL_SATURATION); ctx.set_source_rgba(0.5, 0.5, 0.5, 1.0); ctx.mask(pat)
        ctx.set_operator(cairo.OPERATOR_OVER)
        ctx.restore()
        if k == 4 and circle > 0:
            ctx.new_path()
            for j in range(int(60 * circle) + 1):
                a = -PI / 2 + 2 * PI * 1.1 * j / 60
                rr = 175 + 6 * math.sin(j * 0.7)
                ctx.line_to(x + 120 + rr * math.cos(a), y + 145 + rr * 1.05 * math.sin(a))
            ctx.set_source_rgba(0.75, 0.05, 0.05, 0.9); ctx.set_line_width(9); ctx.stroke()


def sc_paper(ctx, t, dur, ph=(0.0, 3.2, 6.0)):
    """ph = débuts de n05 (le journal), n06 (le titre), n07 (les photos)."""
    pos = 20000 + 1700 * t
    Lt = tunnel_lights(t, 17)
    p6, p7 = ph[1], ph[2]

    def seat_shot(c, tt):
        def ex(cc):
            cc.save(); cc.translate(560, 1180); cc.scale(0.2, 0.2); cc.rotate(-0.12)
            newspaper(cc, tt, shown=5); cc.restore()
        empty_car(c, tt, kf(tt, [(0, 1.5), (p6, 2.4)]), kf(tt, [(0, 560), (p6, 640)]), kf(tt, [(0, 1080), (p6, 1200)]),
                  Lt, pos, 1700, extra=ex)

    def paper_shot(c, tt):
        T_ = tt + p6
        fill_rect_grad(c, 0, 0, W, H, (0.06, 0.20, 0.24), (0.03, 0.10, 0.12))
        # n07 : « Cinq photos. » puis les quatre autres une à une ; la 5e (le narrateur) sur « et moi »
        shown = 0 if T_ < p7 else (min(4, 1 + int((T_ - p7) / 0.42)) if T_ < p7 + 2.4 else 5)
        circ = clamp((T_ - (p7 + 2.5)) / 0.55)
        z = kf(T_, [(p6, 1.35), (p7, 1.25), (p7 + 2.1, 1.25), (p7 + 2.7, 2.3)])
        fx = kf(T_, [(p6, 450), (p7, 450), (p7 + 2.1, 450), (p7 + 2.7, 640)])
        fy = kf(T_, [(p6, 290), (p7, 650), (p7 + 2.1, 650), (p7 + 2.7, 960)])
        c.save()
        c.translate(540, 960); c.scale(z, z); c.rotate(-0.04); c.translate(-fx, -fy)
        newspaper(c, T_, shown=shown, circle=circ)
        c.restore()
        overlay(c, (0, 0.004, 0.015), 0.94 * (1 - Lt))

    F.subcut(ctx, t, [(0, seat_shot), (p6, paper_shot)])
    F.flash(ctx, t, [p6])


# ------------------------------------------------------------ 5. ils s'étaient échappés
def sc_escaped(ctx, t, dur):
    F.sc_station(ctx, 3.7 + t * 1.0, 8.2)


# ------------------------------------------------------------ 6. le métro garde toujours un passager
def sc_keep(ctx, t, dur):
    pos = 30000 + 1500 * t
    Lt = tunnel_lights(t, 29)

    def r(cc):
        reflection(cc, face(smile=0.7, look=(-0.4, 0.1)), a=0.55, t=t)
    empty_car(ctx, t, kf(t, [(0, 1.05), (dur, 1.5)]), kf(t, [(0, 540), (dur, 720)]), kf(t, [(0, 980), (dur, 920)]),
              Lt, pos, 1500, refl=r)


# ------------------------------------------------------------ 7. la dernière coupure : l'échange
OFFX = [(0.9, 2.3)]
HANDS_UP = ((-70, 10, -95, -95), (70, 10, 95, -95))


def sc_swap(ctx, t, dur, back_at=2.3, rev=3.4):
    """back_at : retour de la lumière ; rev : contrechamp sur le double."""
    pos = 36000 + 1200 * t
    Lt = light_level(t, OFFX, 33)

    def trapped(tt):
        bang = abs(math.sin(tt * 9)) if tt > back_at + 0.3 else 0.0
        return lambda cc: reflection(cc, face(**SCARED), a=0.75, t=tt, arms=HANDS_UP, tremble=0.6 + 0.4 * bang)

    def dark_win(c, tt):
        def r(cc):
            reflection(cc, face(smile=1.0, look=(0, 0)), a=0.6, t=tt)
        empty_car(c, tt, kf(tt, [(0, 1.9), (back_at, 2.2)]), 800, 880, Lt, pos, 1200, refl=r)

    def double(c, tt):
        # la lumière revient : quelqu'un est assis à ma place, et il sourit
        T_ = tt + back_at
        back_view(c, T_, kf(T_, [(back_at, 1.45), (rev, 1.7)]), kf(T_, [(back_at, 560), (rev, 600)]), 930, Lt, pos,
                  1200, face(smile=1.0, look=(0, 0), brow=0.3, blink=blinkv(T_, [back_at + 0.9])), refl=trapped(T_))

    def trapped_win(c, tt):
        # « … j'étais dans la vitre. »
        T_ = tt + rev
        empty_car(c, T_, kf(T_, [(rev, 2.3), (dur, 2.6)]), 800, 880, Lt, pos, 1200, refl=trapped(T_))

    F.subcut(ctx, t, [(0, dark_win), (back_at, double), (rev, trapped_win)])
    F.flash(ctx, t, [back_at, rev])


# ------------------------------------------------------------ 8. il descend à ma place
def sp_stop(t):
    return kf(t, [(0, 900), (1.1, 0), (3.2, 0), (4.2, 1200)])


def sc_exit(ctx, t, dur):
    pos = 40000 + integ(sp_stop, t)
    edge = kf(t, [(0, 700), (1.1, -300)])
    walk_k = clamp((t - 1.2) / 1.2)

    def ex(cc):
        # le double, debout sur le quai, dans la 3e fenêtre ; il se retourne et sourit
        cc.save(); F.win_path(cc); cc.clip()
        x = lerp(700, 820, walk_k)
        F.person(cc, "hero", x, 1110, 1.0, face(smile=clamp((t - 2.2) / 0.4), look=(0, 0), brow=0.3),
                 sit=False, props=False, arms=F.DEF_ARMS, t=t)
        cc.restore()

    def r(cc):
        reflection(cc, face(**SCARED), a=0.55, x=330, t=t, arms=HANDS_UP, tremble=0.8)

    sh = F.shake(sp_stop(t), t)
    cam(ctx, kf(t, [(0, 1.15), (dur, 1.45)]), kf(t, [(0, 560), (dur, 640)]) + sh[0], 960 + sh[1])
    F.outside(ctx, pos, sp_stop(t), t)
    ctx.save(); F.win_path(ctx); ctx.clip(); platform(ctx, edge, t); ctx.restore()
    if t > 1.1:
        ex(ctx)
    F.walls(ctx, t, 1.0)
    r(ctx)
    F.floor(ctx); F.seats(ctx, F.SEATS_A); F.pole(ctx)


# ------------------------------------------------------------ 9. ne regarde pas les vitres
def sc_end(ctx, t, dur):
    pos = 45000 + kf(t, [(0, 0), (dur, 1)]) * 1500 * dur
    Lt = light_level(t, [(dur - 0.9, 99)], 41)

    def r(cc):
        reflection(cc, face(**SCARED, look=(0, 0)), a=0.7, t=t, arms=HANDS_UP, tremble=0.5)
    empty_car(ctx, t, kf(t, [(0, 2.0), (dur, 3.0)]), 800, 860, Lt, pos, 1500, refl=r)


# ------------------------------------------------------------ montage calé sur les voix
def clip_info(clip, text_):
    f = os.path.join(ADIR, clip + ".mp3")
    if not os.path.exists(f):
        return len(text_) / 15.5 + 0.2, None
    d = float(subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", f],
                             capture_output=True, text=True).stdout)
    log = subprocess.run(["ffmpeg", "-i", f, "-af", "silencedetect=n=-38dB:d=0.16", "-f", "null", "-"],
                         capture_output=True, text=True).stderr
    ends = [float(l.split("silence_end: ")[1].split()[0]) for l in log.splitlines() if "silence_end" in l]
    return d, [e for e in ends if 0.15 < e < d - 0.2]


def lay(clip, at, chunks):
    txt = SCRIPT[clip][1].split("] ")[-1]
    d, pauses = clip_info(clip, txt)
    n, tot = len(chunks), sum(len(c) for c in chunks)
    want, acc = [], 0
    for c in chunks[:-1]:
        acc += len(c); want.append(d * acc / tot)
    if pauses and n > 1:
        cuts, prev = [], 0.0
        for j, w in enumerate(want):
            ok = [p for p in pauses if p > prev + 0.3 and p < d - 0.3 * (len(want) - j)]
            prev = min(ok, key=lambda p: abs(p - w)) if ok else max(w, prev + 0.3)
            cuts.append(prev)
    else:
        cuts = want
    b = [0.0] + cuts + [d]
    return [(max(0.0, at + b[i] - 0.05), at + b[i + 1], chunks[i]) for i in range(n)], at + d


def ttl(t):
    return [("#LE DERNIER MÉTRO#", 250, 64), ("PARTIE 2", 330, 46)]


def build():
    # positions dépendantes des voix (journal, échange)
    d5 = clip_info("n05", SCRIPT["n05"][1])[0]
    d6 = clip_info("n06", SCRIPT["n06"][1])[0]
    p6 = 0.1 + d5 + 0.15
    p7 = p6 + d6 + 0.15
    d10 = clip_info("n10", SCRIPT["n10"][1])[0]
    back_at = 0.1 + d10 + 0.1
    OFFX[:] = [(1.2, back_at - 0.25)]
    rev_at = back_at + (clip_info("n11", SCRIPT["n11"][1])[1] or [1.6])[0]
    plan = [
        (sc_cold, 3.0, [("m10", 0.0, ["« #Enfin seuls.# »"]), ("n02", 1.45, ["Ce n'est *pas moi*", "qui avais dit ça."])],
         dict(sfx=[("crackle_lo", 0, 3.0)], speed=sp_run), ttl),
        (sc_smile, 3.2, [("n03", 0.1, ["Dans la vitre, mon reflet *souriait.*", "Moi, #non.#"])],
         dict(speed=sp_run, sfx=[("sting", 2.35, 0)]), None),
        (sc_tunnel, 4.2, [("n04", 0.1, ["La rame a filé dans le noir.", "Plus de stations.", "Plus de #quai.#"])],
         dict(speed=lambda t: 2200, offs=[(2.2, 2.55)], sfx=[("whoosh", 1.0, 0), ("whoosh", 2.6, 0)]), None),
        (lambda c, t, d: sc_paper(c, t, d, (0.0, p6, p7)), 6.0,
         [("n05", 0.1, ["Sur un siège, un vieux journal.", "*Décembre 1987.*"]),
          ("n06", p6, ["« Le dernier métro disparaît", "avec #cinq passagers.# »"]),
          ("n07", p7, ["Cinq photos.", "Les quatre autres…", "et #moi.#"])],
         dict(speed=sp_run, sfx=[("whoosh", p6, 0), ("sting", p7 + 2.45, 0)]), None),
        (sc_escaped, 3.2, [("n08", 0.1, ["Ils n'avaient pas *disparu.*", "Ils s'étaient #échappés.#"])],
         dict(sfx=[("hiss", 0.2, 0)]), None),
        (sc_keep, 3.4, [("n09", 0.1, ["Le métro, lui,", "garde toujours #un passager.#"])],
         dict(speed=lambda t: 1500, sfx=[("crackle_lo", 0, 3.4)]), None),
        (lambda c, t, d: sc_swap(c, t, d, back_at, rev_at), 5.0,
         [("n10", 0.1, ["Les lumières se sont éteintes", "*une dernière fois.*"]),
          ("n11", back_at, ["Quand elles se sont rallumées…", "j'étais #dans la vitre.#"])],
         dict(speed=lambda t: 1200, offs=OFFX, sfx=[("thud", rev_at + 0.35, 0), ("sting", back_at, 0)]), None),
        (sc_exit, 4.3, [("n12", 0.6, ["Et lui…", "est descendu *à ma place.*"])],
         dict(speed=sp_stop, sfx=[("squeal", 0.0, 1.1), ("hiss", 1.15, 0)]), None),
        (sc_end, 4.6, [("n13", 0.1, ["Ce soir, si tu prends", "le dernier métro…", "ne regarde #pas les vitres.#"])],
         dict(speed=lambda t: 1500), None),
    ]
    segs = []
    for fn, dmin, lines, extra, tt in plan:
        subs, cues, end = [], [], 0.0
        for clip, at, chunks in lines:
            sb, e = lay(clip, at, chunks)
            subs += sb; cues.append((clip, at)); end = max(end, e)
        pad = 0.8 if any(c == "n07" for c, _, _ in lines) else 0.3  # temps de lire le cercle rouge
        S = dict(fn=fn, dur=max(dmin, end + pad), cues=cues, subs=subs, **extra)
        if tt:
            S["titles"] = tt
        if fn is sc_end:
            S["offs"] = [(S["dur"] - 0.9, 99)]
            S["sfx"] = [("boom", S["dur"] - 0.9, 0)]
        segs.append(S)
    NB = "\u00a0"
    for S in segs:
        S["subs"] = [(a, b, x.replace(" ?", NB + "?").replace(" »", NB + "»").replace("« ", "«" + NB))
                     for (a, b, x) in S["subs"]]
    return segs


SEGS = build()
STARTS, TOTAL = [], 0.0
for i, s in enumerate(SEGS):
    STARTS.append(TOTAL)
    TOTAL += s["dur"] - (F.XF if i < len(SEGS) - 1 else 0)


def init():
    F.ENV["m10"] = envelope(os.path.join(ADIR, "m10.mp3"))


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
    if S.get("titles"):
        for (txt, y, size) in S["titles"](t):
            R.draw_caption(img, txt, 1.0, 99, y_center=y, size=size)
    for (s0, s1, txt) in S["subs"]:
        if s0 <= t < s1:
            age = 1.0 if (k == 0 and s0 == 0.0) else t - s0
            R.draw_caption(img, txt, age, s1 - t, y_center=F.CAP_Y)
    return img


F.SEGS, F.STARTS, F.TOTAL = SEGS, STARTS, TOTAL
F.init, F.seg_frame, F.prep_audio = init, seg_frame, lambda: F.build_sfx(os.path.join(ADIR, "sfx.wav"))
init()

if __name__ == "__main__":
    F.main()
