"""« Imagine… #7 : Voler (mais seulement quand tu éternues) » — dessin animé procédural en COULEUR (Une Minute Ailleurs).
Moteur de montage / sous-titres / mixage repris d'Imagine #2 (futur.py) ; décors de jour de style_test.py.

Demande du créateur (24 déc.) : plus de couleur, plus de rebondissements, des histoires absurdes mais divertissantes
(référence : dessins animés 3D très colorés, un plan toutes les 1–2 s). Leçons appliquées :
 - image 0 = le moment le plus fou : tu traverses le toit de ta maison en éternuant (« ATCHOUM ! ») ;
 - un rebondissement toutes les 2–4 s, plans courts (coupes sèches, fondu 0,08 s) ;
 - escalade absurde : poivre partout → la ville vole → bouchons dans le ciel → pénurie → poivre plus cher que l'or
   → braquages de cuisines → dernier pot sur la Lune → course → rhume guéri, coincé → un chat → ATCHOUM → boucle ;
 - fin qui boucle sur l'image 0, phrase finale f12 + « Nouveau pouvoir dans 2 jours · abonne-toi ».

Voix : SCRIPT ci-dessous (audio/v01–v09.mp3, Pierre) + v10 = imagine02_futur/audio/f12.mp3.
Rendu : python3 voler.py sortie.mp4   ·   aperçu : python3 voler.py dossier t1,t2,..."""
import math, os, shutil, sys, wave
import numpy as np
import cairo

HERE = os.path.dirname(os.path.abspath(__file__))
STUDIO = os.path.dirname(os.path.dirname(HERE))
sys.path.insert(0, os.path.join(STUDIO, "episodes", "imagine02_futur"))
sys.path.insert(0, os.path.join(STUDIO, "episodes", "imagine06_animaux"))
sys.path.insert(0, HERE)
import futur as FU
from futur import *  # noqa: F401,F403
import animaux as AN   # lay(), clip_info(), render_loop
import style_test as ST

HERE = os.path.dirname(os.path.abspath(__file__))  # (écrasé par « from futur import * »)
STUDIO = os.path.dirname(os.path.dirname(HERE))
ADIR = os.path.join(HERE, "audio")
os.makedirs(ADIR, exist_ok=True)

PIERRE = "tNzBzSLJ9eF9PpvcnIms"
SCRIPT = {
    "v01": (PIERRE, "[excited] Imagine que tu puisses voler… mais seulement quand tu éternues."),
    "v02": (PIERRE, "Alors tu mets du poivre partout. Dans ton café… dans ton dentifrice."),
    "v03": (PIERRE, "Tu vas au travail en volant. Puis toute la ville fait pareil."),
    "v04": (PIERRE, "Bouchons dans le ciel. Feux rouges sur les nuages. Les avions sont à vendre."),
    "v05": (PIERRE, "[surprised] Et un matin… plus de poivre. Nulle part. Il vaut plus cher que l'or."),
    "v06": (PIERRE, "Les banques le gardent dans leurs coffres. Les voleurs braquent les cuisines."),
    "v07": (PIERRE, "Il en reste un seul pot… sur la Lune."),
    "v08": (PIERRE, "[excited] La planète entière éternue en même temps. Tu arrives le premier ! Et là… ton rhume est guéri."),
    "v09": (PIERRE, "Coincé sur la Lune. Plus un seul éternuement… jusqu'à ce qu'un chat s'assoie à côté de toi."),
    "v10": (None, "Alors… tu le choisirais quand même ?"),
}
if not os.path.exists(os.path.join(ADIR, "v10.mp3")):
    shutil.copy(os.path.join(STUDIO, "episodes", "imagine02_futur", "audio", "f12.mp3"), os.path.join(ADIR, "v10.mp3"))

# repères (s depuis le début du clip), calés sur l'horodatage des mots ElevenLabs
WORDS = {"v02_dent": 3.28, "v03_ville": 1.84, "v04_avions": 3.28, "v05_or": 3.04, "v06_voleurs": 2.12, "v07_lune": 1.92,
         "v08_premier": 2.52, "v08_gueri": 4.48, "v09_chat": 3.85}
# début de chaque sous-titre (sauf le premier)
CUTS = {"v01": [1.90, 2.60], "v02": [1.36, 2.08, 3.32], "v03": [0.96, 1.84, 2.80], "v04": [1.60, 2.16, 3.28, 3.84],
        "v05": [1.12, 2.16, 3.04, 3.84], "v06": [1.00, 2.12, 2.72], "v07": [1.92], "v08": [1.36, 2.52, 3.80, 4.48],
        "v09": [1.60, 3.52, 4.36]}
AN.SCRIPT, AN.ADIR, AN.CUTS = SCRIPT, ADIR, CUTS   # lay() lit ces trois-là

FU.ADIR = ADIR
FU.SPEED = 1.04
hashf, cloud, sky, town, burst, bubble = ST.hashf, ST.cloud, ST.sky, ST.town, ST.burst, ST.bubble
SUN, PINK, MINT, LILA, HOUSES = ST.SUN, ST.PINK, ST.MINT, ST.LILA, ST.HOUSES
SUIT = Look((0.20, 0.30, 0.55), legs=(0.16, 0.20, 0.36), hat="hair", hat_col=(0.42, 0.22, 0.08))  # toi, en costume
ROBBER = Look((0.15, 0.15, 0.18), legs=(0.12, 0.12, 0.14), hat="beanie", hat_col=(0.10, 0.10, 0.12), stripe=True)
PILOT = Look((0.95, 0.95, 0.97), legs=(0.15, 0.20, 0.40), hat="cap", hat_col=(0.15, 0.22, 0.45))
CHEF = Look((0.97, 0.97, 0.97), legs=(0.25, 0.25, 0.30), hat="hair", hat_col=(0.20, 0.12, 0.05))
CROWD = [PINK, MINT, LILA, SUN, Look((0.95, 0.55, 0.20), legs=(0.2, 0.3, 0.6), hat="cap", hat_col=(0.9, 0.2, 0.3)),
         Look((0.35, 0.65, 0.95), legs=(0.9, 0.8, 0.3), hat="hair", hat_col=(0.95, 0.80, 0.35))]
PEPPER = (0.85, 0.22, 0.22)
GOLD = (1.0, 0.80, 0.20)


def pop_a(t, t0, d=0.15):
    return clamp((t - t0) / d)


def cut(ctx, t, parts):
    subcut(ctx, t, parts, fade=0.08)


def flash(ctx, t, at, d=0.08, a=0.5):
    if at <= t < at + d:
        overlay(ctx, (1, 1, 1), a)


def titles(t):
    return [("#IMAGINE…#", 250, 64), ("*ÉPISODE 7 · VOLER*", 330, 42)]


def titles_end(t):
    out = titles(t)
    if t > 0.5:
        out.append(("NOUVELLE HISTOIRE DANS 2 JOURS · *ABONNE-TOI*", 1730, 34))
    return out


# ------------------------------------------------------------ éléments
def house(ctx, x, gy, s=1.0, col=(0.98, 0.45, 0.42), hole=0.0):
    ctx.save(); ctx.translate(x, gy); ctx.scale(s, s)
    rrect(ctx, -170, -300, 340, 300, 14); fill_ink(ctx, col, 6)
    ctx.move_to(-200, -296); ctx.line_to(0, -470); ctx.line_to(200, -296); ctx.close_path()
    fill_ink(ctx, darken(col, 0.6), 6)
    if hole > 0:
        ctx.save(); ctx.translate(0, -390); ctx.scale(1, 0.55)
        ctx.arc(0, 0, 70 * hole, 0, 2 * PI); ctx.restore()
        ctx.set_source_rgb(0.12, 0.08, 0.06); ctx.fill()
    for j in (-1, 1):
        rrect(ctx, j * 95 - 40, -230, 80, 80, 8); fill_ink(ctx, (0.75, 0.92, 1.0), 5)
    rrect(ctx, -40, -140, 80, 140, 8); fill_ink(ctx, darken(col, 0.45), 5)
    ctx.restore()


def debris(ctx, x, y, d, col, n=10, seed=0):
    for k in range(n):
        vx = (hashf(k + seed) - 0.5) * 900
        vy = -500 - 600 * hashf(k + seed + 20)
        px, py = x + vx * d, y + vy * d + 1600 * d * d
        ctx.save(); ctx.translate(px, py); ctx.rotate(k + 9 * d)
        rrect(ctx, -22, -12, 44, 24, 4); fill_ink(ctx, col, 3); ctx.restore()


def puff(ctx, x, y, s, k=0, a=1.0):
    ctx.push_group(); burst(ctx, x, y, s, k); ctx.pop_group_to_source(); ctx.paint_with_alpha(a)


def flyer(ctx, x, y, s, L, t, k=0, horiz=True, F=None, hold=None):
    """Personnage qui vole (horizontal = superman, sinon tout droit vers le haut)."""
    if horiz:
        P = pose(lean=1.25 + 0.05 * math.sin(t * 6 + k), arm_l=(2.85, 0.1), arm_r=(2.55, 0.25),
                 leg_l=(-0.25 + 0.15 * math.sin(t * 9 + k), 0.2), leg_r=(-0.5, 0.35))
    else:
        P = pose(lean=-0.05, arm_l=(2.95, 0.1), arm_r=(2.75, 0.2), leg_l=(0.25, 0.5 + 0.2 * math.sin(t * 9 + k)),
                 leg_r=(-0.1, 0.4))
    return draw_char(ctx, x, y, P, L, F or face(smile=0.6, look=(0.8, -0.2) if horiz else (0, -0.8)), f=1, s=s, hold=hold)


def shaker(ctx, x, y, s=1.0, rot=0.0, col=PEPPER, label=True):
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s)
    rrect(ctx, -60, -110, 120, 210, 30); fill_ink(ctx, col, 6)
    ctx.arc(0, -110, 60, PI, 2 * PI); fill_ink(ctx, (0.78, 0.78, 0.84), 6)
    for k in range(4):
        ctx.arc(-27 + 18 * k, -140, 5, 0, 2 * PI); ctx.set_source_rgb(0.1, 0.1, 0.1); ctx.fill()
    if label:
        text(ctx, "POIVRE", 0, 0, 30, (1, 1, 1))
    ctx.restore()


def grains(ctx, x, y, t, n=30, spread=50, col=(0.12, 0.10, 0.08)):
    for k in range(n):
        ph = (t * 2.2 + hashf(k)) % 1
        ctx.arc(x + (hashf(k + 7) - 0.5) * spread * (1 + ph), y + ph * 260, 4, 0, 2 * PI)
        ctx.set_source_rgba(*col, 1 - ph * 0.5); ctx.fill()


def briefcase(c, J, s, l):
    if l == "front":
        hx, hy = J["arm_r"]
        rrect(c, hx - 30 * s, hy, 60 * s, 44 * s, 6 * s); fill_ink(c, (0.45, 0.25, 0.10), 4 * s)


def carry_shaker(c, J, s, l):
    if l == "front":
        hx, hy = J["arm_r"]
        shaker(c, hx, hy + 40 * s, 0.4 * s, 0.3)


def kitchen(ctx):
    fill_rect_grad(ctx, -400, -400, 1900, 2800, (1.0, 0.93, 0.70), (1.0, 0.85, 0.55))
    for i in range(-2, 12):
        for j in range(0, 9):
            if (i + j) % 2 == 0:
                ctx.rectangle(i * 110, 300 + j * 110, 110, 110)
    ctx.set_source_rgba(0.35, 0.75, 0.80, 0.35); ctx.fill()
    fill_rect_grad(ctx, -400, 1300, 1900, 900, (0.95, 0.55, 0.30), (0.80, 0.40, 0.20))
    rrect(ctx, -400, 1280, 1900, 50, 10); fill_ink(ctx, (0.98, 0.98, 0.95), 5)


def space(ctx, t, earth=None, moon=None):
    fill_rect_grad(ctx, -600, -800, 2300, 3200, (0.06, 0.04, 0.22), (0.28, 0.12, 0.48))
    for k in range(90):
        tw = 0.5 + 0.5 * math.sin(t * 3 + k)
        ctx.arc(1080 * hashf(k), 1920 * hashf(k + 50), 2 + 3 * hashf(k + 9), 0, 2 * PI)
        ctx.set_source_rgba(1, 1, 0.9, 0.3 + 0.6 * tw * hashf(k + 7)); ctx.fill()
    if earth:
        x, y, r = earth
        glow(ctx, x, y, r * 1.5, (0.4, 0.7, 1.0), 0.4)
        ctx.arc(x, y, r, 0, 2 * PI); fill_ink(ctx, (0.25, 0.55, 0.95), 6)
        for k in range(5):
            ctx.save(); ctx.arc(x, y, r - 3, 0, 2 * PI); ctx.clip()
            ctx.arc(x + (hashf(k) - 0.5) * r * 1.4, y + (hashf(k + 3) - 0.5) * r * 1.4, r * (0.2 + 0.25 * hashf(k + 5)), 0, 2 * PI)
            ctx.set_source_rgb(0.35, 0.80, 0.40); ctx.fill(); ctx.restore()
    if moon:
        x, y, r = moon
        ctx.arc(x, y, r, 0, 2 * PI); fill_ink(ctx, (0.88, 0.87, 0.82), 7)
        for k in range(8):
            a = hashf(k) * 2 * PI; d = r * 0.7 * hashf(k + 2)
            ctx.arc(x + math.cos(a) * d, y + math.sin(a) * d, r * (0.06 + 0.08 * hashf(k + 4)), 0, 2 * PI)
            ctx.set_source_rgba(0.62, 0.62, 0.60, 0.8); ctx.fill()


def cat(ctx, x, gy, s, t, f=1):
    ctx.save(); ctx.translate(x, gy); ctx.scale(f * s, s)
    col = (1.0, 0.60, 0.20)
    ctx.move_to(-60, -10); ctx.curve_to(-120, -20, -130, -120 + 15 * math.sin(t * 4), -95, -150)
    stroke_ink(ctx, col, 16, 24)
    ctx.save(); ctx.translate(0, -60); ctx.scale(1, 1.1); ctx.arc(0, 0, 62, 0, 2 * PI); ctx.restore(); fill_ink(ctx, col, 6)
    ctx.arc(10, -150, 52, 0, 2 * PI); fill_ink(ctx, col, 6)
    for j in (-1, 1):
        ctx.move_to(10 + j * 20, -190); ctx.line_to(10 + j * 46, -230); ctx.line_to(10 + j * 50, -175); ctx.close_path()
        fill_ink(ctx, col, 5)
        ctx.save(); ctx.translate(10 + j * 20, -155); ctx.scale(1, 1.3); ctx.arc(0, 0, 9, 0, 2 * PI); ctx.restore()
        ctx.set_source_rgb(0.1, 0.1, 0.1); ctx.fill()
    ctx.arc(10, -132, 6, 0, 2 * PI); ctx.set_source_rgb(0.95, 0.45, 0.55); ctx.fill()
    for j in (-1, 1):
        for k in (-1, 1):
            ctx.move_to(10 + j * 24, -132 + k * 6); ctx.line_to(10 + j * 72, -138 + k * 14)
            ctx.set_source_rgb(0.2, 0.2, 0.2); ctx.set_line_width(2.5); ctx.stroke()
    ctx.restore()


def label(ctx, txt, x, y, size, col=(1, 1, 1), bg=(0.85, 0.22, 0.22), rot=-0.05, a=1.0):
    if a <= 0:
        return
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot)
    ctx.select_font_face("Inter Display", cairo.FONT_SLANT_NORMAL, cairo.FONT_WEIGHT_BOLD)
    ctx.set_font_size(size)
    w = ctx.text_extents(txt).width
    rrect(ctx, -w / 2 - 28, -size * 0.85, w + 56, size * 1.5, 14)
    ctx.push_group(); fill_ink(ctx, bg, 6); ctx.pop_group_to_source(); ctx.paint_with_alpha(a)
    text(ctx, txt, 0, 0, size, col, alpha=a)
    ctx.restore()


GYH = 1400   # sol de la maison des images 0 et finale (au-dessus des sous-titres)


# ------------------------------------------------------------ 1. image 0 : ATCHOUM à travers le toit
def takeoff_frame(ctx, t, rise=0.0):
    cam(ctx, 1.0, 540, 960 - rise)
    ST.sky(ctx, t)
    ST.town(ctx, GYH, t)
    house(ctx, 540, GYH, 1.0, HOUSES[0], hole=1.0)
    d = 0.12 + t
    debris(ctx, 540, GYH - 390, min(d, 1.2), darken(HOUSES[0], 0.6), 12)
    y = GYH - 600 - 900 * t - 150 * t * t
    ST.speed_lines(ctx, 540, y, 12, 420)
    flyer(ctx, 540, y, 1.25, SUN, t, horiz=False, F=face(wide=1.0, open=0.6, brow=0.4, look=(0, -0.8)))
    puff(ctx, 540, GYH - 380, 1.4, 0, 1 - clamp((t - 0.8) / 0.6))
    if t < 1.2:
        bubble(ctx, 540, GYH - 370, "ATCHOUM !", 78)


def sc_takeoff(ctx, t, dur):
    if t < 0.62:
        takeoff_frame(ctx, t, rise=0.0)
    elif t < 1.6:   # la caméra le suit : la ville s'éloigne, il fonce vers nous
        u = t - 0.62
        cam(ctx, 1.0 + 0.02 * math.sin(t * 50), 540, 960)
        ST.sky(ctx, t)
        z = 0.95 - 0.55 * ease(u / 0.98)
        ctx.save(); ctx.translate(540, 1500 + 420 * u); ctx.scale(z, z); ctx.translate(-540, -GYH)
        for dx in (-1080, 0, 1080):
            ctx.save(); ctx.translate(dx, 0); ST.town(ctx, GYH, t); ctx.restore()
        house(ctx, 540, GYH, 1.0, HOUSES[0], hole=1.0); ctx.restore()
        for k in range(4):
            cloud(ctx, 120 + 290 * k, -200 + 2300 * ((u * 1.3 + 0.27 * k) % 1.0), 1.2, 0.9)
        ST.speed_lines(ctx, 540, 900, 16, 700)
        flyer(ctx, 540 + 14 * math.sin(t * 40), 1130 - 60 * u, 1.7 + 0.5 * u, SUN, t, horiz=False,
              F=face(wide=1.0, open=0.9, brow=0.6, look=(0, -0.3)))
    else:   # dans les nuages : il fait un looping, ravi
        u = t - 1.6
        cam(ctx, 1.0, 540, 960)
        ST.sky(ctx, t * 3, (0.35, 0.70, 1.0), (0.85, 0.95, 1.0))
        for k in range(5):
            cloud(ctx, ((k * 300 - u * 600) % 1600) - 300, 1400 + 200 * hashf(k), 1.6, 0.95)
        ctx.save(); ctx.translate(540, 900); ctx.rotate(u * 2.8)
        flyer(ctx, 0, 0, 1.15, SUN, t, horiz=True, F=face(smile=1.0, look=(0.8, 0)))
        ctx.restore()
        ST.speed_lines(ctx, 540, 1000, 8, 300, a=0.5)
        if u < 0.55:   # deuxième éternuement : c'est lui qui le fait tourner
            puff(ctx, 540, 1180, 1.2, 3, 1 - clamp((u - 0.3) / 0.25))
            bubble(ctx, 540, 1190, "ATCHOUM !", 78)


# ------------------------------------------------------------ 2. du poivre partout
def sc_pepper(ctx, t, dur, dent_at=3.4, chat_at=1.0, cafe_at=2.05):
    def shower(c, tt):   # il se secoue deux poivriers sur la tête, il en pleut partout
        cam(c, 1.25, 540, 1000)
        kitchen(c)
        a = 0.35 * math.sin(tt * 32)
        J = draw_char(c, 540, 1180, pose(arm_l=(-2.35 - 0.4 * a, -0.2), arm_r=(2.35 - 0.4 * a, 0.2), leg_l=(0.25, 0.1), leg_r=(-0.25, 0.1)),
                      SUN, face(smile=1.0, wide=0.6, look=(0, -0.7)), f=1, s=1.3)
        for k, h in enumerate(("arm_l", "arm_r")):
            hx, hy = J[h]
            hx += (hx - 540) * 0.55; hy -= 30
            shaker(c, hx, hy, 0.75, PI + a + 0.3 * (k - 0.5))
            grains(c, hx, hy + 60, tt + k, 45, 160)
        for k in range(6):
            grains(c, 120 + 170 * k, 420 + 90 * (k % 2), tt + 0.3 * k, 26, 170)

    def on_cat(c, tt):   # même le chat y passe
        cam(c, 1.35, 540, 1080)
        kitchen(c)
        hop = clamp((tt - 0.5) / 0.35)
        cat(c, 540, 1285 - 1000 * hop * hop, 1.5, tt * 3, f=1)
        sh = math.sin(tt * 34) * 0.3
        shaker(c, 540, 700, 1.0, PI + sh)
        grains(c, 540, 770, tt, 50, 90)
        if hop > 0:
            puff(c, 540, 1240, 0.9, 1, 1 - 0.5 * hop)
            bubble(c, 540, 1235, "TCHI !", 64)

    def coffee(c, tt):
        cam(c, 1.6, 540, 1050)
        kitchen(c)
        rrect(c, 380, 1040, 260, 240, 40); fill_ink(c, (0.95, 0.95, 0.98), 6)
        c.arc(660, 1150, 60, -PI / 2, PI / 2); stroke_ink(c, (0.95, 0.95, 0.98), 22, 32)
        c.save(); c.translate(510, 1060); c.scale(1, 0.25); c.arc(0, 0, 118, 0, 2 * PI); c.restore()
        c.set_source_rgb(0.40, 0.22, 0.10); c.fill()
        sh = math.sin(tt * 30) * 0.3
        shaker(c, 520 + 20 * math.sin(tt * 30), 760, 1.0, PI + sh)
        grains(c, 520, 820, tt, 40, 40)
        text(c, "+ POIVRE", 520, 1360, 60, PEPPER, alpha=pop_a(tt, 0.3))

    def brush(c, tt):
        T_ = tt + dent_at
        cam(c, 2.0, 540, 900)
        kitchen(c)
        sneeze = dur - 0.55
        if T_ < sneeze:
            J = draw_char(c, 540, 1180, pose(arm_r=(1.9, 1.3), head=-0.1), SUN,
                          face(blink=0.0, brow=0.3 * (T_ - dent_at), open=0.2, wide=0.4, look=(0.6, 0)), f=1, s=1.3)
            hx, hy = J["head"]
            hx += 70; hy += 30
            rrect(c, hx, hy - 10, 150, 20, 8); fill_ink(c, (0.35, 0.75, 0.95), 4)
            rrect(c, hx - 10, hy - 22, 40, 26, 8); fill_ink(c, (0.98, 0.98, 0.98), 4)
            grains(c, hx + 10, hy - 30, T_, 14, 20)
            text(c, "Ah… ah…", 420, 640, 50, (0.2, 0.2, 0.25), alpha=pop_a(T_, dent_at + 0.4))
        else:
            u = T_ - sneeze
            flyer(c, 540, 1180 - 2600 * u * u - 600 * u, 1.3, SUN, T_, horiz=False,
                  F=face(wide=1.0, open=0.6, look=(0, -0.8)))
            puff(c, 540, 1090, 1.0, 2)
            bubble(c, 540, 1090, "ATCHOUM !", 60)

    cut(ctx, t, [(0, shower), (chat_at, on_cat), (cafe_at, coffee), (dent_at, brush)])
    flash(ctx, t, dur - 0.55)


# ------------------------------------------------------------ 3. au travail en volant… toute la ville
def sc_commute(ctx, t, dur, ville_at=2.2):
    def solo(c, tt):
        cam(c, 1.0, 540, 960)
        ST.sky(c, tt * 4)
        ST.town(c, 1650 + 40 * tt)
        x = 300 + 260 * tt
        if int(tt * 1.6) % 2 == 0:
            puff(c, x - 180, 960, 0.5, int(tt * 1.6), 0.9)
        flyer(c, x, 900 + 30 * math.sin(tt * 3), 1.0, SUIT, tt, F=face(smile=0.8, look=(0.8, 0)), hold=briefcase)

    def city(c, tt):
        cam(c, 1.0 + 0.05 * tt, 540, 960)
        ST.sky(c, tt * 4, (0.98, 0.55, 0.62), (1.0, 0.86, 0.55))
        ST.town(c, 1600)
        for j in range(9):
            L = CROWD[j % len(CROWD)]
            s = 0.55 + 0.35 * hashf(j)
            x = ((tt * (300 + 200 * hashf(j + 1)) + 260 * j) % 1500) - 250
            y = 380 + 1000 * hashf(j + 4)
            puff(c, x - 150 * s, y + 30 * s, 0.5 * s, j, 0.9)
            flyer(c, x, y, s, L, tt, k=j, hold=briefcase if j % 2 else None)
        bubble(c, 540, 300 + 10 * math.sin(tt * 9), "ATCHOUM !", 56, (1, 0.95, 0.3))

    cut(ctx, t, [(0, solo), (ville_at, city)])
    flash(ctx, t, ville_at, a=0.35)


# ------------------------------------------------------------ 4. bouchons dans le ciel, avions à vendre
def traffic_light(ctx, x, y, s, red=1.0):
    cloud(ctx, x, y + 120 * s, 1.0 * s)
    rrect(ctx, x - 12 * s, y - 40 * s, 24 * s, 160 * s, 6); fill_ink(ctx, (0.25, 0.25, 0.28), 4)
    rrect(ctx, x - 55 * s, y - 280 * s, 110 * s, 250 * s, 22 * s); fill_ink(ctx, (0.15, 0.15, 0.18), 5)
    for k, col in enumerate(((1, 0.2, 0.2), (1, 0.8, 0.2), (0.2, 0.9, 0.3))):
        on = red if k == 0 else 0.15
        ctx.arc(x, y - 240 * s + 78 * k * s, 30 * s, 0, 2 * PI)
        ctx.set_source_rgb(*[v * (0.3 + 0.7 * on) for v in col]); ctx.fill()
        if on > 0.5:
            glow(ctx, x, y - 240 * s + 78 * k * s, 70 * s, col, 0.6)


def plane(ctx, x, gy, s):
    ctx.save(); ctx.translate(x, gy); ctx.scale(s, s)
    rrect(ctx, -380, -170, 760, 140, 70); fill_ink(ctx, (0.96, 0.96, 0.98), 6)
    ctx.move_to(-330, -150); ctx.line_to(-420, -330); ctx.line_to(-300, -330); ctx.line_to(-220, -160); ctx.close_path()
    fill_ink(ctx, (0.25, 0.55, 0.95), 6)
    ctx.move_to(-60, -90); ctx.line_to(-200, 30); ctx.line_to(-80, 30); ctx.line_to(80, -90); ctx.close_path()
    fill_ink(ctx, (0.85, 0.85, 0.90), 6)
    for k in range(7):
        ctx.arc(-180 + 70 * k, -110, 16, 0, 2 * PI); fill_ink(ctx, (0.55, 0.80, 1.0), 3)
    for xx in (-150, 160):
        ctx.arc(xx, -10, 26, 0, 2 * PI); fill_ink(ctx, (0.2, 0.2, 0.2), 4)
    ctx.restore()


def sc_traffic(ctx, t, dur, avions_at=3.6):
    def jam(c, tt):
        cam(c, 1.0, 540, 960)
        ST.sky(c, tt * 2)
        for j in range(14):
            row, col = j // 4, j % 4
            L = CROWD[(j * 5) % len(CROWD)]
            x = 80 + col * 260 + 40 * (row % 2) + 8 * math.sin(tt * 2 + j)
            y = 760 + row * 230
            flyer(c, x, y, 0.55, L, tt, k=j, F=face(brow=-0.5, look=(0.8, 0), open=0.1))
        traffic_light(c, 900, 600, 1.0, red=1.0)
        label(c, "BOUCHON", 330, 520, 54, a=pop_a(tt, 0.4))
        if int(tt * 3) % 2 == 0:
            text(c, "TUUUT !", 250 + 40 * math.sin(tt * 7), 1500, 60, (1, 0.95, 0.3))

    def sale(c, tt):
        T_ = tt + avions_at
        cam(c, 1.1, 540, 1150)
        ST.sky(c, T_)
        fill_rect_grad(c, -600, 1350, 2300, 900, (0.55, 0.55, 0.58), (0.40, 0.40, 0.44))
        plane(c, 520, 1350, 1.0)
        label(c, "À VENDRE", 520, 920, 72, bg=(1.0, 0.80, 0.20), col=(0.15, 0.1, 0.05), a=pop_a(tt, 0.1))
        # le pilote éternue et part tout seul
        u = max(0.0, tt - 0.6)
        if u <= 0:
            draw_char(c, 900, 1350 - 172, pose(), PILOT, face(brow=0.4, look=(-0.6, 0)), f=-1, s=0.9)
        else:
            flyer(c, 900 + 400 * u, 1180 - 900 * u, 0.9, PILOT, T_, horiz=False)
            puff(c, 900, 1350, 0.8, 5, clamp(1 - u))

    cut(ctx, t, [(0, jam), (avions_at, sale)])
    flash(ctx, t, avions_at + 0.6, a=0.3)


# ------------------------------------------------------------ 5. plus de poivre… plus cher que l'or
def shelf(ctx):
    fill_rect_grad(ctx, -400, -400, 1900, 2800, (0.92, 0.96, 1.0), (0.80, 0.88, 0.98))
    for j in range(4):
        y = 520 + j * 300
        rrect(ctx, 60, y, 960, 26, 6); fill_ink(ctx, (0.85, 0.55, 0.25), 5)
        for k in range(6):
            if j == 2:
                continue
            col = HOUSES[(j + k) % len(HOUSES)]
            rrect(ctx, 90 + 150 * k, y - 160, 110, 160, 12); fill_ink(ctx, col, 4)


def balance(ctx, t, tilt):
    ctx.save(); ctx.translate(540, 1200); ctx.scale(0.85, 0.85)
    rrect(ctx, -20, -380, 40, 420, 10); fill_ink(ctx, (0.45, 0.45, 0.50), 5)
    rrect(ctx, -140, 30, 280, 40, 12); fill_ink(ctx, (0.45, 0.45, 0.50), 5)
    ctx.rotate(tilt)
    rrect(ctx, -380, -400, 760, 26, 12); fill_ink(ctx, (0.55, 0.55, 0.60), 5)
    for side in (-1, 1):
        ctx.save(); ctx.translate(side * 340, -380); ctx.rotate(-tilt)
        ctx.move_to(0, 0); ctx.line_to(-120, 200); ctx.move_to(0, 0); ctx.line_to(120, 200)
        ctx.set_source_rgb(0.4, 0.4, 0.45); ctx.set_line_width(4); ctx.stroke()
        ctx.save(); ctx.translate(0, 210); ctx.scale(1, 0.3); ctx.arc(0, 0, 150, 0, PI); ctx.restore()
        fill_ink(ctx, (0.55, 0.55, 0.60), 5)
        if side < 0:
            for k in range(6):   # tas de lingots d'or
                bx, by = -90 + 60 * (k % 3) + 30 * (k // 3), 190 - 40 * (k // 3)
                ctx.move_to(bx - 28, by); ctx.line_to(bx + 28, by); ctx.line_to(bx + 18, by - 32); ctx.line_to(bx - 18, by - 32)
                ctx.close_path(); fill_ink(ctx, GOLD, 4)
        else:
            shaker(ctx, 0, 120, 0.7, 0)
            glow(ctx, 0, 100, 140, (1, 0.4, 0.3), 0.4 + 0.2 * math.sin(t * 8))
        ctx.restore()
    ctx.restore()


def sc_shortage(ctx, t, dur, or_at=3.5):
    def empty(c, tt):
        cam(c, kf(tt, [(0, 1.0), (or_at, 1.25)]), 540, 1120)
        shelf(c)
        label(c, "POIVRE : RUPTURE", 540, 1080 - 150, 58, a=pop_a(tt, 0.5))
        for j, L in enumerate((PINK, MINT, LILA)):
            draw_char(c, 260 + 280 * j, 1560, pose(arm_l=(0.9, 1.4), arm_r=(0.8, 1.5)), L,
                      face(wide=1.0, open=0.5, brow=-0.6, look=(0, -0.6)), f=1 if j < 2 else -1, s=0.85)

    def scale(c, tt):
        cam(c, 1.0, 540, 960)
        fill_rect_grad(c, -400, -400, 1900, 2800, (0.98, 0.88, 0.40), (0.98, 0.65, 0.25))
        for k in range(14):
            a = k * 2 * PI / 14 + tt * 0.4
            c.move_to(540, 900); c.arc(540, 900, 1400, a, a + 0.12); c.close_path()
            c.set_source_rgba(1, 1, 1, 0.18); c.fill()
        balance(c, tt, kf(tt, [(0, 0.0), (0.25, 0.32)]))
        text(c, "1 POIVRE > 6 LINGOTS", 540, 520, 60, (0.6, 0.1, 0.1), alpha=pop_a(tt, 0.3))

    cut(ctx, t, [(0, empty), (or_at, scale)])
    flash(ctx, t, or_at + 0.25, a=0.45)


# ------------------------------------------------------------ 6. coffres de banque, braquages de cuisines
def sc_bank(ctx, t, dur, voleurs_at=2.5):
    def vault(c, tt):
        cam(c, kf(tt, [(0, 1.0), (voleurs_at, 1.2)]), 540, 1000)
        fill_rect_grad(c, -400, -400, 1900, 2800, (0.30, 0.33, 0.40), (0.18, 0.20, 0.26))
        rrect(c, 140, 560, 800, 900, 20); fill_ink(c, (0.12, 0.12, 0.14), 6)
        for r in range(4):
            for k in range(5):
                shaker(c, 230 + 155 * k, 820 + 200 * r, 0.55, 0)
        glow(c, 540, 1000, 500, (1, 0.5, 0.4), 0.3)
        op = ease(clamp(tt / 0.8))
        c.save(); c.translate(140, 1010); c.scale(1 - 0.85 * op, 1)
        c.arc(400, 0, 420, 0, 2 * PI); fill_ink(c, (0.65, 0.66, 0.70), 8)
        c.arc(400, 0, 120, 0, 2 * PI); fill_ink(c, (0.50, 0.51, 0.55), 6)
        for k in range(6):
            a = k * PI / 3 + tt
            c.move_to(400, 0); c.line_to(400 + math.cos(a) * 220, math.sin(a) * 220)
            stroke_ink(c, (0.50, 0.51, 0.55), 14, 22)
        c.restore()
        label(c, "BANQUE CENTRALE", 540, 470, 52, bg=(0.2, 0.45, 0.85))

    def heist(c, tt):
        T_ = tt + voleurs_at
        cam(c, 1.0, 540, 1000)
        ST.sky(c, T_)
        rrect(c, -100, 500, 1280, 1100, 0); fill_ink(c, (0.98, 0.70, 0.50), 6)
        rrect(c, 360, 700, 360, 300, 14); fill_ink(c, (0.75, 0.92, 1.0), 6)
        label(c, "CUISINE", 540, 640, 46, bg=(0.25, 0.65, 0.45))
        fill_rect_grad(c, -600, 1600, 2300, 600, (0.85, 0.82, 0.78), (0.70, 0.68, 0.64))
        for j in range(3):   # les voleurs sortent par la fenêtre, un poivre sous le bras
            u = tt - 0.25 * j
            if u > 0:
                x = 470 + 380 * u
                y = 850 + 900 * u * u
                runner_like(c, x, min(y, 1600 - 172 * 0.8), T_, 0.8, ROBBER, carry_shaker)
        # le chef qui les poursuit
        if tt > 0.9:
            u = tt - 0.9
            runner_like(c, 120 + 380 * u, 1600 - 172 * 0.9, T_, 0.9, CHEF, None,
                        F=face(brow=-0.9, open=0.6, look=(0.8, 0)))
            text(c, "REVENEZ !", 160 + 380 * u, 1180, 50, (0.85, 0.15, 0.15))

    cut(ctx, t, [(0, vault), (voleurs_at, heist)])
    flash(ctx, t, voleurs_at, a=0.3)


def runner_like(c, x, hip, t, s, L, hold, F=None):
    P = walk(t * 16, 1.3); P["lean"] = 0.3
    draw_char(c, x, hip, P, L, F or face(smile=0.6, look=(0.8, 0)), f=1, s=s, hold=hold)


# ------------------------------------------------------------ 7. un seul pot… sur la Lune
def tv(ctx, t, inner):
    fill_rect_grad(ctx, -400, -400, 1900, 2800, (0.55, 0.35, 0.75), (0.35, 0.20, 0.55))
    rrect(ctx, 80, 560, 920, 700, 40); fill_ink(ctx, (0.15, 0.15, 0.18), 8)
    ctx.save(); rrect(ctx, 120, 600, 840, 620, 20); ctx.clip()
    inner(ctx); ctx.restore()
    rrect(ctx, 120, 1100, 840, 120, 0); ctx.set_source_rgb(0.85, 0.15, 0.15); ctx.fill()
    text(ctx, "FLASH INFO", 540, 1172, 60, (1, 1, 1))


def sc_moon(ctx, t, dur, lune_at=1.7):
    def news(c, tt):
        cam(c, kf(tt, [(0, 1.0), (lune_at, 1.15)]), 540, 900)

        def inner(cc):
            space(cc, tt, moon=(540, 900, 260))
            shaker(cc, 540, 650, 0.6, 0)
            label(cc, "IL EN RESTE 1", 540, 1010, 54, col=(0.1, 0.08, 0.2), bg=GOLD, rot=0)
        tv(c, tt, inner)

    def moon(c, tt):
        cam(c, kf(tt, [(0, 1.6), (0.6, 1.0)]), 540, 960)
        space(c, tt, earth=(170, 330, 110), moon=(540, 1750, 760))
        shaker(c, 540, 880, 1.6, 0.04 * math.sin(tt * 3))
        glow(c, 540, 860, 460, (1, 0.5, 0.4), 0.35 + 0.1 * math.sin(tt * 5))
        for k in range(8):
            a = k * PI / 4 + tt
            c.move_to(540 + math.cos(a) * 280, 860 + math.sin(a) * 280)
            c.line_to(540 + math.cos(a) * 340, 860 + math.sin(a) * 340)
            c.set_source_rgba(1, 1, 0.7, 0.8); c.set_line_width(8); c.stroke()

    cut(ctx, t, [(0, news), (lune_at, moon)])
    flash(ctx, t, lune_at, a=0.4)


# ------------------------------------------------------------ 8. la course vers la Lune, puis guéri
def sc_race(ctx, t, dur, premier_at=2.6, gueri_at=4.3):
    def race(c, tt):
        cam(c, 1.0, 540, 960)
        space(c, tt, earth=(540, 1900, 520), moon=(820, 230, 150))
        for j in range(16):
            L = CROWD[j % len(CROWD)]
            u = (tt * 0.35 + hashf(j) * 0.6)
            x = lerp(200 + 700 * hashf(j + 2), 800, u)
            y = lerp(1450, 330, u)
            ang = math.atan2(330 - 1450, 800 - x)
            c.save(); c.translate(x, y); c.rotate(ang + PI / 2 - 0.1)
            puff(c, 0, 150 * 0.45, 0.35, j, 0.9)
            flyer(c, 0, 0, 0.42, L, tt, k=j, horiz=False)
            c.restore()
        bubble(c, 300, 700, "ATCHOUM !", 60, (1, 0.95, 0.3))
        bubble(c, 760, 1100, "ATCHOUM !", 46, (1, 0.5, 0.7))

    def win(c, tt):
        T_ = tt + premier_at
        cam(c, 1.0, 540, 960)
        space(c, T_, earth=(170, 330, 110), moon=(540, 1900, 820))
        shaker(c, 700, 1040, 1.1, 0)
        land = ease(clamp(tt / 0.35))
        hip = lerp(500, 1080 - 30, land)
        if T_ < gueri_at:
            P = pose(arm_r=(2.7, 0.2), arm_l=(1.0, 0.4)) if land >= 1 else pose(arm_l=(2.9, 0.1), arm_r=(2.7, 0.2))
            draw_char(c, 420, hip, P, SUN, face(smile=1.0, wide=0.5), f=1, s=1.1)
            if land >= 1:
                label(c, "1ER !", 420, 640, 80, bg=GOLD, col=(0.3, 0.15, 0.0), a=pop_a(tt, 0.35))
                for k in range(10):
                    a = k * PI / 5 + T_ * 2
                    c.arc(420 + math.cos(a) * 260, 760 + math.sin(a) * 160, 10, 0, 2 * PI)
                    c.set_source_rgb(*HOUSES[k % len(HOUSES)]); c.fill()
        else:
            u = T_ - gueri_at
            draw_char(c, 420, 1050, pose(arm_l=(0.3, 0.5), arm_r=(0.2, 0.6)), SUN,
                      face(wide=1.0, open=0.3, brow=-0.6, look=(0.3, 0.2), blink=0.0), f=1, s=1.1)
            label(c, "RHUME GUÉRI ✓", 540, 560, 70, bg=(0.25, 0.75, 0.40), a=pop_a(u, 0.0, 0.1))
            text(c, "…", 470, 760, 120, (1, 1, 1), alpha=pop_a(u, 0.4))

    cut(ctx, t, [(0, race), (premier_at, win)])
    flash(ctx, t, gueri_at, a=0.4)


# ------------------------------------------------------------ 9. coincé… un chat
def sc_stuck(ctx, t, dur, chat_at=3.4):
    def alone(c, tt):
        cam(c, kf(tt, [(0, 1.0), (chat_at, 1.15)]), 540, 1100)
        space(c, tt, earth=(820, 420, 140), moon=(540, 2000, 900))
        shaker(c, 760, 1150, 0.9, 0)
        draw_char(c, 430, 1100 - 60, pose(leg_l=(1.4, 1.5), leg_r=(1.3, 1.5), arm_l=(1.0, 1.2), arm_r=(0.6, 1.6),
                                          lean=0.15), SUN, face(look=(0.7, -0.6), brow=0.4, blink=blinkv(tt, [1.1, 2.6])),
                  f=1, s=1.1)
        for k, (t0, j) in enumerate(((0.3, "JOUR 1"), (1.3, "JOUR 47"), (2.2, "JOUR 365"))):   # le temps passe…
            if t0 <= tt < (1.3, 2.2, 99)[k]:
                label(c, j, 430, 620, 62, col=(0.1, 0.08, 0.2), bg=GOLD, a=pop_a(tt, t0, 0.1))

    def kitty(c, tt):
        T_ = tt + chat_at
        cam(c, kf(tt, [(0, 1.15), (dur - chat_at, 1.6)]), 520, 1000)
        space(c, T_, earth=(820, 420, 140), moon=(540, 2000, 900))
        land = ease(clamp(tt / 0.4))
        cat(c, 700, lerp(500, 1120, land), 1.0, T_, f=-1)
        draw_char(c, 430, 1040, pose(leg_l=(1.4, 1.5), leg_r=(1.3, 1.5), arm_l=(1.0, 1.2), arm_r=(0.6, 1.6),
                                     lean=0.15 - 0.25 * clamp((tt - 0.6) / 0.5), head=-0.2 * clamp((tt - 0.6) / 0.5)),
                  SUN, face(look=(0.9, 0.2), wide=1.0, brow=0.6 * clamp((tt - 0.5) / 0.5), open=0.4), f=1, s=1.1)
        if tt > 0.7:
            text(c, "AH… AAH…", 430, 640 - 20 * math.sin(tt * 20), 66, (1, 0.9, 0.3))

    cut(ctx, t, [(0, alone), (chat_at, kitty)])


# ------------------------------------------------------------ 10. ATCHOUM → retour sur Terre → à travers le toit (boucle)
def sc_loop(ctx, t, dur):
    a = 0.35   # éternuement
    b = dur - 1.0
    if t < a:
        cam(ctx, 1.6, 520, 1000)
        space(ctx, t, earth=(820, 420, 140), moon=(540, 2000, 900))
        cat(ctx, 700, 1120, 1.0, t, f=-1)
        draw_char(ctx, 430, 1040, pose(head=-0.3, lean=-0.2), SUN, face(wide=1.0, brow=0.8, open=0.6), f=1, s=1.1)
    elif t < b:
        u = (t - a) / (b - a)
        cam(ctx, 1.0, 540, 960)
        if u < 0.5:
            space(ctx, t, earth=(540, lerp(1400, 900, u * 2), lerp(200, 1200, u * 2)))
        else:
            ST.sky(ctx, t)
            ST.town(ctx, lerp(2600, GYH, (u - 0.5) * 2))
            house(ctx, 540, lerp(2600, GYH, (u - 0.5) * 2), 1.0, HOUSES[0])
        ctx.save(); ctx.translate(540, 900); ctx.rotate(PI + 0.3 * math.sin(t * 10))
        flyer(ctx, 0, 0, 1.0, SUN, t, horiz=False, F=face(wide=1.0, open=0.7, brow=0.5))
        ctx.restore()
        ST.speed_lines(ctx, 540, 500, 10, 400, a=0.7)
        if u < 0.25:
            puff(ctx, 540, 600, 1.3, 1)
            bubble(ctx, 540, 600, "ATCHOUM !", 80)
    else:
        # il traverse le toit… et la maison retrouve l'image 0
        u = t - b
        cam(ctx, 1.0, 540, 960)
        ST.sky(ctx, 0)
        ST.town(ctx, GYH, 0)
        house(ctx, 540, GYH, 1.0, HOUSES[0], hole=clamp(u / 0.2))
        if u < 0.25:
            ctx.save(); ctx.translate(540, lerp(GYH - 700, GYH - 400, u / 0.25)); ctx.rotate(PI)
            flyer(ctx, 0, 0, 1.25, SUN, t, horiz=False, F=face(wide=1.0, open=0.7))
            ctx.restore()
        if u > 0.2:
            debris(ctx, 540, GYH - 390, min(u - 0.2, 1.0), darken(HOUSES[0], 0.6), 12, seed=3)
        flash(ctx, u, 0.2, 0.08, 0.5)


# ------------------------------------------------------------ bruitages en plus : éternuements, « boing »
EXTRA = []   # (temps absolu en s, type)


def build_sfx(path):
    _orig_build_sfx(path)
    with wave.open(path, "rb") as w:
        n, sr = w.getnframes(), w.getframerate()
        x = np.frombuffer(w.readframes(n), np.int16).reshape(-1, 2)[:, 0].astype(np.float32) / 32767
    rng = np.random.default_rng(3)
    for at, kind in EXTRA:
        i0 = int(at * sr)
        if kind == "atchoum":
            inh = 0.42
            tt = np.arange(int(inh * sr)) / sr
            z = rng.normal(0, 1, len(tt)).astype(np.float32)
            sig = FU.band(z, 900, 3500) * (tt / inh) ** 2 * 0.25
            seg = np.arange(int(0.35 * sr)) / sr
            z2 = FU.band(rng.normal(0, 1, len(seg)).astype(np.float32), 1200, 9000)
            choo = z2 / (np.abs(z2).max() + 1e-9) * np.minimum(1, seg / 0.004) * np.exp(-seg / 0.09)
            oum = np.sin(2 * PI * 170 * seg * (1 - 0.3 * seg)) * np.exp(-seg / 0.12) * np.minimum(1, seg / 0.02)
            full = np.concatenate([sig, 0.9 * choo + 0.35 * oum]).astype(np.float32)
            j0 = i0 - len(sig)
        elif kind == "boing":
            seg = np.arange(int(0.5 * sr)) / sr
            f = 220 + 260 * np.exp(-seg / 0.08) + 40 * np.sin(2 * PI * 18 * seg)
            full = (np.sin(2 * PI * np.cumsum(f) / sr) * np.exp(-seg / 0.18) * 0.22).astype(np.float32)
            j0 = i0
        else:
            continue
        if j0 < 0:   # image 0 : pas d'inspiration, on entend tout de suite « TCHOUM »
            full, j0 = full[-j0:], 0
        m = min(len(full), len(x) - j0)
        if m > 0:
            x[j0:j0 + m] += full[:m]
    x = np.clip(x, -1, 1)
    st = np.repeat((x * 32767).astype(np.int16)[:, None], 2, 1)
    with wave.open(path, "wb") as w:
        w.setnchannels(2); w.setsampwidth(2); w.setframerate(sr); w.writeframes(st.tobytes())


_orig_build_sfx = FU.build_sfx


# ------------------------------------------------------------ montage
def build():
    w = {k: 0.1 + v for k, v in WORDS.items()}
    plan = [
        (sc_takeoff, 3.0, [("v01", 0.0, ["Imagine que tu puisses #voler…#", "mais seulement", "quand tu *éternues.*"])],
         [("crash", 0.0, 0.7), ("whip", 0.3), ("pass", 1.4), ("pop", 1.7)], titles, [(0.0, "atchoum"), (1.6, "atchoum")]),
        (lambda c, t, d: sc_pepper(c, t, d, w["v02_dent"]), 5.15,
         [("v02", 0.05, ["Alors tu mets du poivre", "*partout.*", "Dans ton café…", "dans ton #dentifrice.#"])],
         [("tap", 0.15), ("tap", 0.35), ("tap", 0.55), ("whip", 1.0), ("pop", 1.55), ("tap", 2.3), ("tap", 2.5), ("whip", None)], None, [(-0.55, "atchoum")]),
        (lambda c, t, d: sc_commute(c, t, d, w["v03_ville"]), 3.6,
         [("v03", 0.05, ["Tu vas au travail", "*en volant.*", "Puis #toute la ville#", "fait pareil."])],
         [("pass", 0.2), ("pop", w["v03_ville"]), ("pass", w["v03_ville"] + 0.4)], None,
         [(1.2, "atchoum"), (None, "atchoum")]),
        (lambda c, t, d: sc_traffic(c, t, d, w["v04_avions"]), 4.6,
         [("v04", 0.05, ["#Bouchons# dans le ciel.", "Feux rouges", "sur les nuages.", "Les avions", "sont *à vendre.*"])],
         [("horn", 0.6), ("horn", 1.5), ("horn", 2.4), ("pop", w["v04_avions"] + 0.1)], None,
         [(w["v04_avions"] + 0.6, "atchoum")]),
        (lambda c, t, d: sc_shortage(c, t, d, w["v05_or"]), 4.8,
         [("v05", 0.1, ["Et un matin…", "#plus de poivre.#", "Nulle part.", "Il vaut plus cher", "*que l'or.*"])],
         [("sting", 0.6), ("thud", w["v05_or"] + 0.25), ("vision_s", w["v05_or"] + 0.3)], None, []),
        (lambda c, t, d: sc_bank(c, t, d, w["v06_voleurs"]), 4.4,
         [("v06", 0.05, ["Les banques le gardent", "dans leurs *coffres.*", "Les voleurs", "#braquent les cuisines.#"])],
         [("thud", 0.1), ("whip", w["v06_voleurs"]), ("crash", w["v06_voleurs"] + 0.05, 0.5), ("pass", w["v06_voleurs"] + 0.3)],
         None, [(w["v06_voleurs"] + 1.0, "boing")]),
        (lambda c, t, d: sc_moon(c, t, d, w["v07_lune"]), 3.0,
         [("v07", 0.05, ["Il en reste un seul pot…", "*sur la Lune.*"])],
         [("beep", 0.0, 1.5), ("boom", w["v07_lune"]), ("vision_s", w["v07_lune"])], None, []),
        (lambda c, t, d: sc_race(c, t, d, w["v08_premier"], w["v08_gueri"]), 6.0,
         [("v08", 0.05, ["La planète entière", "*éternue en même temps.*", "Tu arrives #le premier !#", "Et là…",
                         "ton rhume est #guéri.#"])],
         [("pass", 0.2), ("pass", 1.0), ("pop", w["v08_premier"] + 0.35), ("sting", w["v08_gueri"])], None,
         [(0.4, "atchoum"), (0.9, "atchoum"), (1.5, "atchoum"), (w["v08_premier"] + 0.3, "boing")]),
        (lambda c, t, d: sc_stuck(c, t, d, w["v09_chat"]), 5.4,
         [("v09", 0.05, ["Coincé sur la Lune.", "Plus un seul éternuement…", "jusqu'à ce qu'*un chat*",
                         "s'assoie #à côté de toi.#"])],
         [("tap", 0.3), ("tap", 1.3), ("tap", 2.2), ("pop", w["v09_chat"] + 0.4), ("heart", w["v09_chat"] + 0.5, 5.4)], None, []),
        (sc_loop, 3.3, [("v10", 0.25, ["Alors…", "tu le choisirais *quand même ?*"])],
         [("whip", 0.4), ("pass", 0.8), ("crash", 2.3 + 0.2, 0.7)], titles_end, [(0.35, "atchoum")]),
    ]
    segs = []
    for fn, dmin, lines, sfx, ttl, extra in plan:
        subs, cues, end = [], [], 0.0
        for clip, at, chunks in lines:
            sb, e = AN.lay(clip, at, chunks)
            subs += sb; cues.append((clip, at)); end = max(end, e)
        dur = max(dmin, end + 0.25)
        sfx = [(k, dur - 0.55 if a is None else a, *r) for (k, a, *r) in sfx]
        seg = dict(fn=fn, dur=dur, cues=cues, sfx=sfx, subs=subs, extra=extra)
        if ttl:
            seg["titles"] = ttl
        segs.append(seg)
    NB = "\u00a0"
    for S in segs:
        S["subs"] = [(a, b, x.replace(" ?", NB + "?").replace(" !", NB + "!").replace(" »", NB + "»")
                      .replace("« ", "«" + NB)) for (a, b, x) in S["subs"]]
    return segs


SEGS = build()
STARTS, TOTAL = [], 0.0
for i, s in enumerate(SEGS):
    STARTS.append(TOTAL)
    TOTAL += s["dur"] - (FU.XF if i < len(SEGS) - 1 else 0)
for k, S in enumerate(SEGS):
    for at, kind in S["extra"]:
        at = S["dur"] - 0.55 if at is None else (S["dur"] + at if at < 0 else at)
        EXTRA.append((STARTS[k] + at, kind))
# la boucle : dernier segment, le crash dans le toit est à dur - 1.0 + 0.2
SEGS[-1]["sfx"] = [(k, a, *r) for (k, a, *r) in SEGS[-1]["sfx"] if k != "crash"] + [("crash", SEGS[-1]["dur"] - 0.8, 0.7)]


def init():
    pass


AN.SEGS, AN.STARTS = SEGS, STARTS   # render_loop d'animaux lit SEGS / STARTS de son module
FU.SEGS, FU.STARTS, FU.TOTAL, FU.init, FU.render = SEGS, STARTS, TOTAL, init, AN.render_loop
FU.build_sfx = build_sfx


def mix_audio(video, out):
    """Mixage de cet épisode : répliques au même niveau, bruitages et musique qui s'effacent sous la voix, limiteur."""
    import subprocess

    def rms(f):
        x = np.frombuffer(subprocess.run(["ffmpeg", "-loglevel", "error", "-i", f, "-ac", "1", "-ar", "16000", "-f", "s16le", "-"],
                                         capture_output=True).stdout, np.int16) / 32768
        x = x[np.abs(x) > 0.01]
        return 20 * math.log10(math.sqrt((x ** 2).mean()))
    args, ch, n = ["ffmpeg", "-y", "-loglevel", "error", "-i", video], [], 0
    for k, S in enumerate(SEGS):
        for clip, at in S["cues"]:
            f = os.path.join(ADIR, clip + ".mp3"); args += ["-i", f]; n += 1
            ms = int(round((STARTS[k] + at) * 1000))
            ch.append(f"[{n}:a]aresample=48000,aformat=channel_layouts=stereo,volume={-17 - rms(f):.2f}dB,adelay={ms}|{ms}[v{n}]")
    args += ["-i", FU.MUSIC, "-i", os.path.join(ADIR, "sfx.wav")]
    st = "aresample=48000,aformat=channel_layouts=stereo"
    fc = ";".join(ch) + ";" + "".join(f"[v{i}]" for i in range(1, n + 1))
    fc += (f"amix=inputs={n}:normalize=0,acompressor=threshold=0.13:ratio=2.5:attack=5:release=90,apad,atrim=0:{TOTAL:.3f},"
           "asplit=3[vo][s1][s2]"
           f";[{n + 1}:a]{st},atrim=0:{TOTAL:.3f},afade=t=out:st={TOTAL - 1.2:.3f}:d=1.2,volume=0.20[mu]"
           ";[mu][s1]sidechaincompress=threshold=0.03:ratio=4:attack=20:release=350[md]"
           f";[{n + 2}:a]{st},atrim=0:{TOTAL:.3f},volume=0.50[fx];[fx][s2]sidechaincompress=threshold=0.04:ratio=6:attack=4:release=160[fd]"
           f";[vo][md][fd]amix=inputs=3:normalize=0,atempo={FU.SPEED},volume=8.4dB,alimiter=limit=0.72:attack=3:release=60:level=0[a]")
    args += ["-filter_complex", fc, "-map", "0:v", "-map", "[a]", "-c:v", "copy", "-c:a", "aac", "-b:a", "192k",
             "-ar", "48000", "-movflags", "+faststart", "-shortest", out]
    subprocess.run(args, check=True)


FU.mix_audio = mix_audio
FU.ADIR = ADIR

if __name__ == "__main__":
    if len(sys.argv) > 2:
        os.makedirs(sys.argv[1], exist_ok=True)
    else:   # musique joyeuse synthétisée (0 crédit), un peu plus présente que l'ancienne nappe sombre
        import subprocess, tempfile
        sys.path.insert(0, STUDIO)
        import musique_joyeuse
        FU.MUSIC = os.path.join(tempfile.mkdtemp(), "musique.wav")
        subprocess.run([sys.executable, musique_joyeuse.__file__, FU.MUSIC, f"{TOTAL + 1:.2f}"], check=True)
    FU.main()
