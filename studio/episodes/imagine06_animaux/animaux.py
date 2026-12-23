"""« Imagine… #6 : Parler aux animaux » — dessin animé bâton procédural (Une Minute Ailleurs).
Moteur de montage / bruitages / mixage repris d'Imagine #2 (futur.py) ; outils repris d'Imagine #5 (remonter.py).

Demande du créateur (22 déc.) : plus d'action, plus de rebondissements, moins mou.
Leçons appliquées (débrief du 22 déc. 2026) :
 - image 0 = l'image la plus intrigante : des dizaines d'oiseaux sur un fil qui te fixent, un corbeau te parle ;
 - un rebondissement toutes les 3–4 s : le pot de fleurs, le voleur plaqué, le silence de la ville, le corbeau
   sur l'épaule, les laisses qui cassent, les rats… qui fuient, les humains qui grognent ;
 - 2e moitié = action continue, plans de 2–3 s (« Remonter le temps » perdait ≈ 1 point par seconde après 20 s) ;
 - histoire autonome, fin qui boucle sur l'image 0, phrase finale f12 + « Nouveau pouvoir dans 2 jours · abonne-toi ».

Voix : SCRIPT ci-dessous (audio/a01–a09.mp3, Pierre, 299 crédits) + a10 = imagine02_futur/audio/f12.mp3.
Rendu : python3 animaux.py sortie.mp4   ·   aperçu : python3 animaux.py dossier t1,t2,..."""
import math, os, shutil, subprocess, sys
import numpy as np
import cairo

HERE = os.path.dirname(os.path.abspath(__file__))
STUDIO = os.path.dirname(os.path.dirname(HERE))
sys.path.insert(0, os.path.join(STUDIO, "episodes", "imagine02_futur"))
sys.path.insert(0, os.path.join(STUDIO, "episodes", "imagine05_remonter"))
import futur as FU
from futur import *  # noqa: F401,F403  (lib, T, SF, R, overlay, subcut, ...)
import remonter as RM   # outils : say, runner, pop_a, render sans fondu

HERE = os.path.dirname(os.path.abspath(__file__))  # (écrasé par « from futur import * »)
STUDIO = os.path.dirname(os.path.dirname(HERE))
ADIR = os.path.join(HERE, "audio")
os.makedirs(ADIR, exist_ok=True)

PIERRE = "tNzBzSLJ9eF9PpvcnIms"
SCRIPT = {  # clip : (voix, texte envoyé à ElevenLabs eleven_v4)
    "a01": (PIERRE, "Imagine que tu puisses parler aux animaux."),
    "a02": (PIERRE, "Un pigeon te crie : « Baisse-toi ! »… et le pot de fleurs rate ta tête."),
    "a03": (PIERRE, "Un chien te montre le voleur. Tu le rattrapes."),
    "a04": (PIERRE, "Puis un matin, tous les animaux de la ville se taisent. Et te regardent."),
    "a05": (PIERRE, "[whispering] Un corbeau se pose sur ton épaule : « Cours. Ils arrivent. »"),
    "a06": (PIERRE, "[tense] Les chiens arrachent leurs laisses. Les rats jaillissent des égouts."),
    "a07": (PIERRE, "Mais ils ne te poursuivent pas… Ils fuient. Avec toi."),
    "a08": (PIERRE, "Derrière vous, des gens. Tes voisins. Ta mère. Ils t'appellent… et tu n'entends que des grognements."),
    "a09": (PIERRE, "Plus tu comprends les animaux… moins tu comprends les humains."),
    "a10": (None, "Alors… tu le choisirais quand même ?"),  # = f12 (même intonation que les épisodes précédents)
}
if not os.path.exists(os.path.join(ADIR, "a10.mp3")):
    shutil.copy(os.path.join(STUDIO, "episodes", "imagine02_futur", "audio", "f12.mp3"), os.path.join(ADIR, "a10.mp3"))

# repères calés sur les mots (s depuis le début du clip) : estimations à remplacer par l'horodatage ElevenLabs
WORDS = {
    "a02_pot": 2.56,        # « … et le pot de fleurs »
    "a03_rattrapes": 1.6,   # le plaquage tombe sur « rattrapes » (2.08)
    "a04_regardent": 3.6,   # « te regardent »
    "a05_cours": 2.37,      # « Cours. »
    "a05_arrivent": 3.16,   # « Ils arrivent. »
    "a06_rats": 2.0,        # « Les rats jaillissent »
    "a07_fuient": 1.84,     # « Ils fuient. »
    "a07_avec": 2.68,       # « Avec toi. »
    "a08_mere": 2.8,        # « Ta mère. »
    "a08_grogne": 5.84,     # « … grognements »
}
CUTS = {  # début du 1er mot de chaque morceau de sous-titre (horodatage ElevenLabs)
    "a01": [1.16],
    "a02": [1.15, 2.24, 3.2],
    "a03": [1.0, 1.84],
    "a04": [1.32, 2.48, 3.44],
    "a05": [1.12, 2.32, 3.16],
    "a06": [0.64, 2.0, 2.48],
    "a08": [1.92, 2.8, 3.76, 4.84],
    "a07": [1.733, 2.68],
    "a09": [2.08],
}

GLD = (1.0, 0.78, 0.30)    # couleur du pouvoir (yeux, ondes)
hashf = T.hashf
FU.ADIR = ADIR
FU.SPEED = 1.04
say, runner, pop_a = RM.say, RM.runner, RM.pop_a
GY_S, GY_R = T.GY_S, T.GY_R

OWNER = Look((0.42, 0.36, 0.30), legs=(0.15, 0.15, 0.18), hat="hair", hat_col=(0.30, 0.20, 0.10))
NEIGH = Look((0.20, 0.25, 0.42), legs=(0.12, 0.12, 0.15), hat="cap", hat_col=(0.20, 0.20, 0.25))
NEIGH2 = T.CUST


# ------------------------------------------------------------ animaux
CROW, PIGEON = (0.07, 0.07, 0.09), (0.55, 0.57, 0.63)


def bird_front(ctx, x, y, s, look=(0.0, 0.0), col=CROW, blink=0.0, glow_a=0.0):
    """Oiseau de face posé (pattes en (x, y)) : il te fixe."""
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s)
    ctx.move_to(-9, -14); ctx.line_to(-10, 0); ctx.move_to(9, -14); ctx.line_to(10, 0)
    ctx.set_source_rgb(0.35, 0.30, 0.25); ctx.set_line_width(4); ctx.stroke()
    ctx.save(); ctx.translate(0, -50); ctx.scale(1, 1.35); ctx.arc(0, 0, 31, 0, 2 * PI); ctx.restore()
    fill_ink(ctx, col, 4)
    ctx.arc(0, -106, 27, 0, 2 * PI); fill_ink(ctx, col, 4)
    if col == PIGEON:
        ctx.save(); ctx.translate(0, -78); ctx.scale(1, 0.5); ctx.arc(0, 0, 24, 0, 2 * PI); ctx.restore()
        ctx.set_source_rgba(0.35, 0.65, 0.55, 0.8); ctx.fill()
    for dx in (-10.5, 10.5):
        ctx.arc(dx, -110, 8.5, 0, 2 * PI); ctx.set_source_rgb(0.97, 0.95, 0.85); ctx.fill()
        if blink < 0.5:
            ctx.arc(dx + look[0] * 3.5, -110 + look[1] * 3, 4.6, 0, 2 * PI); ctx.set_source_rgb(0, 0, 0); ctx.fill()
        if glow_a > 0:
            glow(ctx, dx, -110, 20, GLD, glow_a)
    ctx.move_to(-7, -98); ctx.line_to(7, -98); ctx.line_to(0, -80); ctx.close_path()
    fill_ink(ctx, (0.55, 0.50, 0.40), 3)
    ctx.restore()


def bird_side(ctx, x, y, s, f, t, col=PIGEON, flap=0.0, open_=0.0):
    """Oiseau de profil ; flap > 0 = il bat des ailes (en vol)."""
    ctx.save(); ctx.translate(x, y); ctx.scale(f * s, s)
    if flap <= 0:
        ctx.move_to(-6, -14); ctx.line_to(-8, 0); ctx.move_to(6, -14); ctx.line_to(8, 0)
        ctx.set_source_rgb(0.75, 0.35, 0.35); ctx.set_line_width(4); ctx.stroke()
    ctx.save(); ctx.translate(0, -40); ctx.scale(1.35, 1); ctx.arc(0, 0, 30, 0, 2 * PI); ctx.restore()
    fill_ink(ctx, col, 4)
    ctx.move_to(-36, -46); ctx.line_to(-70, -30); ctx.line_to(-38, -28); ctx.close_path(); fill_ink(ctx, darken(col, 0.8), 3)
    ctx.arc(30, -78, 20, 0, 2 * PI); fill_ink(ctx, col, 4)
    ctx.arc(36, -82, 5, 0, 2 * PI); ctx.set_source_rgb(0.97, 0.95, 0.85); ctx.fill()
    ctx.arc(37, -82, 2.6, 0, 2 * PI); ctx.set_source_rgb(0, 0, 0); ctx.fill()
    ctx.move_to(48, -82); ctx.line_to(66, -76 + 4 * open_); ctx.line_to(48, -72); ctx.close_path()
    fill_ink(ctx, (0.80, 0.62, 0.30), 3)
    if open_ > 0:
        ctx.move_to(48, -76); ctx.line_to(64, -86 - 6 * open_); ctx.line_to(48, -80); ctx.close_path()
        fill_ink(ctx, (0.80, 0.62, 0.30), 3)
    if flap > 0:
        a = math.sin(t * 22) * flap
        for side in (1, -1):
            ctx.move_to(-10, -52); ctx.line_to(-30, -52 - 70 * a * side); ctx.line_to(20, -50); ctx.close_path()
            fill_ink(ctx, darken(col, 0.85 if side > 0 else 0.7), 3)
    ctx.restore()


def rat(ctx, x, gy, s, f, t, ph=0.0):
    ctx.save(); ctx.translate(x, gy); ctx.scale(f * s, s)
    ctx.set_line_cap(cairo.LINE_CAP_ROUND)
    ctx.move_to(-30, -12)
    ctx.curve_to(-60, -10, -70, -30 + 8 * math.sin(t * 15 + ph), -95, -20); ctx.set_source_rgb(0.75, 0.55, 0.55)
    ctx.set_line_width(4); ctx.stroke()
    for k in range(2):
        lx = -14 + 26 * k + 6 * math.sin(t * 30 + ph + k * 2)
        ctx.move_to(lx, -8); ctx.line_to(lx + 4, 0); ctx.set_source_rgb(0.2, 0.2, 0.2); ctx.set_line_width(4); ctx.stroke()
    ctx.save(); ctx.translate(0, -18); ctx.scale(1, 0.5); ctx.arc(0, 0, 34, 0, 2 * PI); ctx.restore()
    fill_ink(ctx, (0.40, 0.38, 0.38), 3)
    ctx.arc(32, -22, 13, 0, 2 * PI); fill_ink(ctx, (0.42, 0.40, 0.40), 3)
    ctx.arc(26, -34, 7, 0, 2 * PI); fill_ink(ctx, (0.75, 0.55, 0.55), 2)
    ctx.arc(38, -25, 2.6, 0, 2 * PI); ctx.set_source_rgb(0.9, 0.1, 0.1); ctx.fill()
    ctx.restore()


WIRE_Y = 640


def wire_y(x):
    return WIRE_Y + 0.00011 * (x - 540) ** 2


def wire(ctx):
    ctx.new_path()
    for x in range(-500, 1600, 40):
        ctx.line_to(x, wire_y(x))
    ctx.set_source_rgb(0.05, 0.05, 0.06); ctx.set_line_width(5); ctx.stroke()


WIRE_BIRDS = [(-260 + 92 * k + 20 * hashf(k * 7), 0.75 + 0.25 * hashf(k * 3), CROW if hashf(k * 11) > 0.35 else PIGEON)
              for k in range(19)]


def wire_birds(ctx, t, look_fn=None, glow_a=0.0):
    for k, (x, s, col) in enumerate(WIRE_BIRDS):
        lk = look_fn(k) if look_fn else (0.0, 0.3)
        bob = 2 * math.sin(t * 3 + k)
        bird_front(ctx, x, wire_y(x) + 2 + bob, 0.55 * s, look=lk, col=col, blink=blinkv(t + k * 0.37, [1.3, 2.9]),
                   glow_a=glow_a)


def waves(ctx, x, y, t, a=1.0, s=1.0):
    """Ondes dorées : quand tu comprends un animal."""
    for k in range(3):
        ph = (t * 1.4 + k / 3) % 1
        ctx.new_path(); ctx.arc(x, y, (30 + ph * 70) * s, -0.7, 0.7)
        ctx.set_source_rgba(*GLD, a * (1 - ph)); ctx.set_line_width(6 * s); ctx.stroke()


def titles(t):
    return [("#IMAGINE…#", 250, 64), ("*ÉPISODE 6 · PARLER AUX ANIMAUX*", 330, 42)]


def titles_end(t):
    out = titles(t)
    if t > 0.5:
        out.append(("NOUVEAU POUVOIR DANS 2 JOURS · *ABONNE-TOI*", 1730, 34))
    return out


def dusk(ctx, k=0.35):
    overlay(ctx, (0, 0, 0.04), k)


# ------------------------------------------------------------ 1. image 0 : le fil plein d'oiseaux, un corbeau te parle
def cold_frame(ctx, t, crow_x=820, crow_y=1250, crow_s=3.1, bubble=1.0):
    cam(ctx, kf(t, [(0, 1.0), (3.0, 1.08)]), 540, 960)
    T.street(ctx, t + 40)
    dusk(ctx, 0.35)
    wire(ctx)
    wire_birds(ctx, t, look_fn=lambda k: (clamp((540 - WIRE_BIRDS[k][0]) / 500, -1, 1) * 0.8, 0.6))
    # le corbeau, tout près, sur la rambarde
    rrect(ctx, 560, crow_y, 700, 26, 6); fill_ink(ctx, (0.12, 0.12, 0.14), 5)
    bird_front(ctx, crow_x, crow_y + 2, crow_s, look=(-0.4, 0.5), glow_a=0.5 + 0.3 * math.sin(t * 6))
    waves(ctx, crow_x - 120, crow_y - 340, t, 0.8)
    say(ctx, crow_x - 180, crow_y - 470, "Tu m'entends ?", bubble, size=46, tail=(crow_x - 20, crow_y - 300))


def sc_cold(ctx, t, dur):
    cold_frame(ctx, t, bubble=pop_a(t, 0.0, 0.01))


# ------------------------------------------------------------ 2. « Baisse-toi ! » : le pot de fleurs
def pot(ctx, x, y, rot=0.0):
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot)
    ctx.move_to(-40, -60); ctx.line_to(40, -60); ctx.line_to(30, 0); ctx.line_to(-30, 0); ctx.close_path()
    fill_ink(ctx, (0.75, 0.38, 0.22), 5)
    for k in range(3):
        ctx.move_to(-20 + 20 * k, -60); ctx.curve_to(-30 + 30 * k, -110, -10 + 20 * k, -120, -25 + 25 * k, -140)
        stroke_ink(ctx, (0.25, 0.55, 0.25), 8, 12)
    ctx.restore()


def sc_pigeon(ctx, t, dur, pot_at=2.6):
    s = 1.12
    hip = GY_S - 172 * s
    cut = 1.25

    def warn(c, tt):   # le pigeon sur le balcon
        cam(c, kf(tt, [(0, 2.2), (cut, 2.5)]), 620 + 6 * math.sin(tt * 40), 640)
        T.street(c, tt + 5)
        dusk(c, 0.3)
        rrect(c, 380, 700, 520, 24, 6); fill_ink(c, (0.15, 0.15, 0.17), 5)
        for k in range(9):
            c.move_to(400 + 60 * k, 724); c.line_to(400 + 60 * k, 860); stroke_ink(c, (0.15, 0.15, 0.17), 6, 10)
        pot(c, 780, 700, 0.15 * math.sin(tt * 30) * clamp(tt / 0.4))
        bird_side(c, 600, 700, 1.3, 1, tt, PIGEON, open_=0.6 + 0.4 * math.sin(tt * 25))
        waves(c, 690, 600, tt, 0.9)
        say(c, 660, 420, "BAISSE-TOI !", pop_a(tt, 0.05, 0.08), size=56, tail=(680, 600))

    def dodge(c, tt):  # la rue : tu te baisses, le pot s'écrase derrière toi
        T_ = tt + cut
        cam(c, kf(T_, [(cut, 1.25), (dur, 1.4)]), 520, 1020)
        T.street(c, T_ + 5)
        dusk(c, 0.3)
        duck = ease(clamp((T_ - cut) / 0.18))
        fall = clamp((T_ - (pot_at - 0.45)) / 0.45)
        P = pose(lean=0.55 * duck, head=0.2 * duck, leg_l=(0.3 * duck, 0.9 * duck), leg_r=(-0.3 * duck, 0.9 * duck),
                 arm_l=(2.6 * duck, 0.4), arm_r=(2.4 * duck, 0.5), bob=50 * duck)
        draw_char(c, 470, hip, P, HERO, face(wide=1.0, brow=-0.6, open=0.3, look=(0.3, -0.8)), f=1, s=s)
        if T_ >= pot_at:
            u = clamp((T_ - pot_at) / 0.35)
            for k in range(9):
                vx, vy = 300 * (hashf(k) - 0.5) * 2, 500 + 400 * hashf(k + 9)
                d = T_ - pot_at
                px, py = 560 + vx * min(d, 0.4), GY_S - max(0, vy * d - 2800 * d * d)
                c.save(); c.translate(px, py); c.rotate(k + 8 * d)
                c.move_to(-14, 0); c.line_to(0, -12); c.line_to(14, 4); c.close_path()
                fill_ink(c, (0.75, 0.38, 0.22) if k % 3 else (0.25, 0.55, 0.25), 3); c.restore()
            c.save(); c.translate(560, GY_S + 10); c.scale(1, 0.18); c.arc(0, 0, 60 + 120 * u, 0, 2 * PI); c.restore()
            c.set_source_rgba(0.28, 0.18, 0.10, 0.9); c.fill()
        else:
            pot(c, 560, lerp(200, GY_S, fall ** 2), fall * 3)

    subcut(ctx, t, [(0, warn), (cut, dodge)])
    if pot_at <= t < pot_at + 0.08:
        overlay(ctx, (1, 1, 1), 0.4)


# ------------------------------------------------------------ 3. le chien montre le voleur
def sc_thief(ctx, t, dur, catch_at=1.9):
    s = 1.12
    hip = GY_S - 172 * s

    def point(c, tt):
        cam(c, kf(tt, [(0, 1.35), (catch_at, 1.5)]), 560, 1040)
        T.street(c, tt + 9)
        dusk(c, 0.3)
        x = kf(tt, [(0, 620), (catch_at, 1150)])
        runner(c, x, hip, tt, 1, s, face(look=(-0.8, 0), smile=0.5, brow=0.5), L=T.ROB)
        rrect(c, x - 70, hip + 40, 60, 70, 10); fill_ink(c, (0.80, 0.25, 0.55), 4)
        T.dog(c, 300, GY_S + 40, 1.1, 1, tt, tilt=-0.25 + 0.15 * math.sin(tt * 18), wag=2.0)
        waves(c, 420, GY_S - 220, tt, 0.9)
        say(c, 420, GY_S - 420, "C'est lui ! Le sac rose !", pop_a(tt, 0.1, 0.1), size=40, tail=(400, GY_S - 200))

    def tackle(c, tt):
        T_ = tt + catch_at
        cam(c, kf(T_, [(catch_at, 1.45), (dur, 1.6)]), 600 + 8 * math.sin(T_ * 37) * (tt > 0.5), 1040)
        T.street(c, T_ + 12)
        dusk(c, 0.3)
        u = clamp(tt / 0.5)
        hit = tt > 0.5
        xr = 700 + 60 * u if not hit else 780 + 40 * ease(clamp((tt - 0.5) / 0.3))
        if not hit:
            runner(c, xr, hip, T_, 1, s, face(look=(-0.8, 0), wide=0.6, open=0.3), L=T.ROB)
        else:
            draw_char(c, xr + 60, GY_S - 40, pose(lean=1.45, arm_l=(2.8, 0.2), arm_r=(2.5, 0.4), leg_l=(0.3, 0.2),
                                                    leg_r=(-0.1, 0.4)), T.ROB, face(wide=1.0, open=0.5), f=1, s=s)
        lx = lerp(330, 700, ease(u))
        lean = 0.18 + 1.0 * ease(clamp((tt - 0.3) / 0.25))
        P = walk(T_ * 13, 1.25); P["lean"] = lean
        if hit:
            P = pose(lean=1.35, arm_l=(2.7, 0.2), arm_r=(2.9, 0.1), leg_l=(-0.5, 0.2), leg_r=(-0.8, 0.3))
        draw_char(c, lx if not hit else 690, hip if not hit else GY_S - 90, P, HERO,
                  face(brow=-0.7, open=0.3, look=(0.8, 0)), f=1, s=s)
        if hit:
            d = tt - 0.5
            bx, by = 880 + 500 * d, GY_S - 200 - max(-150, 900 * d - 2000 * d * d)
            rrect(c, bx, by, 60, 70, 10); fill_ink(c, (0.80, 0.25, 0.55), 4)
            T.snap_fx(c, 800, GY_S - 80, d / 0.4)
            T.dog(c, 260, GY_S + 40, 1.0, 1, T_, tilt=-0.3, wag=3.0)

    subcut(ctx, t, [(0, point), (catch_at, tackle)])
    if catch_at + 0.5 <= t < catch_at + 0.58:
        overlay(ctx, (1, 1, 1), 0.45)


# ------------------------------------------------------------ 4. la ville se tait… et te regarde
def sc_silence(ctx, t, dur, look_at=3.9):
    k = ease(clamp((t - look_at) / 0.12))
    cam(ctx, kf(t, [(0, 0.95), (look_at, 1.05), (dur, 1.35)]), 540, kf(t, [(0, 980), (dur, 1000)]))
    T.street(ctx, t + 20)
    overlay(ctx, (1, 0.55, 0.35), 0.10)
    dusk(ctx, 0.25)
    wire(ctx)

    def lk(j):
        free = (math.sin(t * 2 + j * 1.7), 0.2 * math.cos(t * 3 + j))
        aim = (clamp((540 - WIRE_BIRDS[j][0]) / 500, -1, 1), 0.9)
        return lerp(free, aim, k)
    wire_birds(ctx, t, lk, glow_a=0.4 * k)
    s = 1.12
    hip = GY_S - 172 * s
    draw_char(ctx, 540, hip, pose(), HERO, face(look=lerp((0.6, 0), (-0.5, -0.6), k), wide=0.9 * k, brow=-0.4 * k,
                                                blink=blinkv(t, [1.2])), f=1, s=s)
    # le chien et les rats du trottoir, qui se figent et se tournent vers toi
    T.dog(ctx, 180, GY_S + 40, 1.0, 1, t * (1 - k), tilt=-0.3 * k, wag=1 - k)
    for j in range(4):
        rat(ctx, 760 + 70 * j, GY_S + 44, 0.8, -1, t * (1 - k), ph=j)
    if k > 0:
        for (x, y) in ((280, GY_S - 120), (800, GY_S - 20), (900, GY_S - 20)):
            glow(ctx, x, y, 40, GLD, 0.6 * k)


# ------------------------------------------------------------ 5. un corbeau sur ton épaule
def sc_crow(ctx, t, dur, cours_at=2.6, arrivent_at=3.2):
    s = 2.3
    hip = 1560 - 172 * s
    cam(ctx, kf(t, [(0, 1.0), (dur, 1.12)]), 540 + 5 * math.sin(t * 33) * (t > arrivent_at), 960)
    T.street(ctx, t + 25)
    overlay(ctx, (1, 0.55, 0.35), 0.10)
    dusk(ctx, 0.45)
    J = draw_char(ctx, 470, hip, pose(head=-0.05), HERO,
                  face(wide=0.7 + 0.3 * pop_a(t, cours_at), brow=-0.6, raise_=0.6, open=0.2, look=(0.9, -0.3)), f=1, s=s)
    sx, sy = J["sh"]
    land = 1.0
    u = clamp(t / land)
    bx, by = lerp((1300, 300), (sx + 30, sy - 12), ease(u))
    bird_side(ctx, bx, by, 1.5, -1, t, CROW, flap=1.0 - ease(clamp((t - land + 0.15) / 0.2)),
              open_=0.6 if t > cours_at else 0.0)
    waves(ctx, bx - 120, by - 150, t, 0.9 * clamp((t - cours_at + 0.2) / 0.2))
    say(ctx, bx + 60, by - 330, "Cours.", pop_a(t, cours_at, 0.1), size=60, tail=(bx - 60, by - 130))
    if t > arrivent_at:
        ctx.save(); ctx.identity_matrix()
        text(ctx, "ILS ARRIVENT.", 540, 330, 70, (1, 0.3, 0.25), alpha=pop_a(t, arrivent_at, 0.1))
        ctx.restore()


# ------------------------------------------------------------ 6. les laisses cassent, les rats jaillissent
def sc_swarm(ctx, t, dur, rats_at=2.1):
    def leash(c, tt):
        cam(c, kf(tt, [(0, 1.5), (rats_at, 1.7)]), 560 + 7 * math.sin(tt * 41), 1050)
        T.street(c, tt + 30)
        dusk(c, 0.35)
        s = 1.1
        hip = GY_S - 172 * s
        snap = 0.9
        pull = clamp(tt / snap)
        Jo = draw_char(c, 330 - 60 * (tt > snap) * ease(clamp((tt - snap) / 0.3)), hip,
                       pose(lean=-0.35 * pull if tt < snap else -0.9, arm_r=(1.5, 0.1)), OWNER,
                       face(wide=1.0, open=0.4), f=1, s=s, hold=RM.hair_hold((0.3, 0.2, 0.1)))
        dx = 600 + (0 if tt < snap else 900 * (tt - snap))
        T.dog(c, dx, GY_S + 40, 1.15, 1, tt * 3, tilt=-0.2, wag=0.0)
        hx, hy = Jo["arm_r"]
        if tt < snap:
            c.move_to(hx, hy); c.line_to(dx + 130, GY_S - 120 + 8 * math.sin(tt * 50))
            c.set_source_rgb(0.75, 0.15, 0.15); c.set_line_width(5); c.stroke()
        else:
            d = clamp((tt - snap) / 0.4)
            c.move_to(hx, hy); c.line_to(hx + 120 * (1 - d) + 40, hy + 200 * d)
            c.set_source_rgb(0.75, 0.15, 0.15); c.set_line_width(5); c.stroke()
            T.snap_fx(c, hx + 160, hy, (tt - snap) / 0.3)

    def sewer(c, tt):
        T_ = tt + rats_at
        cam(c, kf(T_, [(rats_at, 1.25), (dur, 1.05)]), 540 + 9 * math.sin(T_ * 37), 1150)
        T.street(c, T_ + 30)
        dusk(c, 0.35)
        gx, gy = 540, GY_R + 40
        lift = ease(clamp(tt / 0.2))
        c.save(); c.translate(gx, gy); c.scale(1, 0.3); c.arc(0, 0, 120, 0, 2 * PI); c.restore()
        c.set_source_rgb(0.02, 0.02, 0.02); c.fill()
        c.save(); c.translate(gx + 140 * lift, gy - 260 * lift + 400 * max(0, tt - 0.4) ** 2); c.rotate(lift * 2 + tt * 6)
        c.save(); c.scale(1, 0.3); c.arc(0, 0, 120, 0, 2 * PI); c.restore(); fill_ink(c, (0.30, 0.30, 0.32), 6)
        c.restore()
        for j in range(26):
            t0 = 0.1 + 0.05 * j
            if tt < t0:
                continue
            d = tt - t0
            ang = -PI / 2 + (hashf(j) - 0.5) * 2.4
            r = 520 * d
            x = gx + math.cos(ang) * r * 1.6
            y = gy + math.sin(ang) * r * 0.25 + 260 * d
            rat(c, x, y, 1.0 + 0.6 * d, 1 if math.cos(ang) > 0 else -1, T_, ph=j)

    subcut(ctx, t, [(0, leash), (rats_at, sewer)])
    if rats_at <= t < rats_at + 0.08:
        overlay(ctx, (1, 1, 1), 0.35)


# ------------------------------------------------------------ 7. ils fuient… avec toi
def sc_flee(ctx, t, dur, fuient_at=2.0, avec_at=2.7):
    s = 1.1
    hip = GY_S - 172 * s
    cam(ctx, kf(t, [(0, 1.15), (fuient_at, 1.0), (dur, 1.12)]), kf(t, [(0, 540), (avec_at, 540), (dur, 700)]),
        1000 + 6 * math.sin(t * 40))
    T.street(ctx, t + 35)
    dusk(ctx, 0.35)
    run = clamp((t - avec_at) / 0.25)
    spin = clamp((t - fuient_at) / 0.3)
    if t < avec_at:
        f = 1 if (t < fuient_at or spin > 0.5) else -1
        draw_char(ctx, 540, hip, pose(arm_l=(0.8, 1.5), arm_r=(0.7, 1.6), lean=-0.15 * (1 - spin)), HERO,
                  face(wide=1.0, brow=-0.7, raise_=0.8, open=0.35, look=(-0.8, 0) if f == 1 else (0.8, 0)),
                  f=-1 if t < fuient_at else 1, s=s)
    else:
        runner(ctx, 540 + 500 * (t - avec_at), hip, t, 1, s, face(wide=1.0, brow=-0.6, open=0.3, look=(-0.8, 0)))
    # le flot d'animaux qui passe autour de toi, de gauche à droite
    for j in range(16):
        x = -300 + ((t * 900 + j * 160) % 1700)
        if j % 3 == 0:
            T.dog(ctx, x, GY_S + 40 + 30 * (j % 2), 0.9, 1, t * 3 + j, tilt=-0.1, wag=0.0)
        else:
            rat(ctx, x, GY_S + 50 + 40 * (j % 2), 1.0, 1, t, ph=j)
    for j in range(7):
        x = -200 + ((t * 1200 + j * 260) % 1600)
        bird_side(ctx, x, 560 + 60 * math.sin(j * 2.1), 0.9, 1, t + j, CROW if j % 2 else PIGEON, flap=1.0)
    if fuient_at <= t < fuient_at + 0.08:
        overlay(ctx, (1, 1, 1), 0.3)


# ------------------------------------------------------------ 8. des gens… qui grognent
def human(ctx, x, hip, s, L, t, ph, hold=None):
    P = walk(t * 4 + ph, 0.5)
    P["arm_r"] = (1.5, 0.1); P["arm_l"] = (1.3, 0.3)
    return draw_char(ctx, x, hip, P, L, face(look=(-0.6, 0), smile=0.3, brow=0.2, open=0.3 * (0.5 + 0.5 * math.sin(t * 9 + ph))),
                     f=-1, s=s, hold=hold)


def sc_people(ctx, t, dur, mere_at=2.1, grogne_at=4.3):
    def crowd(c, tt):
        cam(c, kf(tt, [(0, 1.05), (mere_at, 1.25)]), 640, 1000)
        T.street(c, tt + 45)
        overlay(c, (0, 0, 0.05), 0.5)
        T.lamp_post(c, 640, 1.0)
        for j, (L, x0, s) in enumerate(((NEIGH, 1050, 0.85), (NEIGH2, 900, 0.95), (OWNER, 1180, 0.8), (FU.MOM, 980, 1.05))):
            hip = GY_S - 150 * (1.05 - s) - 172 * s
            hold = FU.mom_hold if L is FU.MOM else (RM.hair_hold((0.3, 0.2, 0.1)) if L is OWNER else None)
            human(c, x0 - 90 * tt, hip, s, L, tt, j, hold)
        # toi, au premier plan, de dos, qui recule (avec les animaux)
        draw_char(c, 330, GY_S - 172 * 1.15, pose(lean=-0.1), HERO, face(look=(0.8, 0), wide=1.0, brow=-0.6), f=1, s=1.15)
        T.dog(c, 170, GY_S + 40, 0.9, 1, tt, tilt=-0.2, wag=0.0)
        for j in range(3):
            rat(c, 420 + 50 * j, GY_S + 50, 0.8, 1, tt * 0.3, ph=j)

    def mom(c, tt):
        T_ = tt + mere_at
        cam(c, kf(T_, [(mere_at, 2.2), (dur, 2.6)]), 720 + 5 * math.sin(T_ * 29) * (T_ > grogne_at), 900)
        T.street(c, T_ + 45)
        overlay(c, (0, 0, 0.05), 0.5)
        J = human(c, 760, GY_S - 172 * 1.05, 1.05, FU.MOM, T_, 3, FU.mom_hold)
        hx, hy = J["head"]
        say(c, hx - 80, hy - 200, "Mon chéri ?", pop_a(tt, 0.15, 0.1) * (1 - pop_a(T_, grogne_at - 0.05, 0.05)),
            size=44, tail=(hx - 20, hy - 30))
        if T_ >= grogne_at:
            say(c, hx - 80, hy - 200, "GRRRAOU ?!", pop_a(T_, grogne_at, 0.06), size=58, tail=(hx - 20, hy - 30))

    subcut(ctx, t, [(0, crowd), (mere_at, mom)])
    if t >= grogne_at:
        ctx.save(); ctx.identity_matrix()
        for (x, y, txt) in ((200, 700, "WOUARF !"), (880, 1250, "GRRR…")):
            text(ctx, txt, x, y, 54, (1, 0.35, 0.3), alpha=0.85 * pop_a(t, grogne_at + 0.2, 0.1))
        ctx.restore()
    if mere_at <= t < mere_at + 0.08 or grogne_at <= t < grogne_at + 0.08:
        overlay(ctx, (1, 1, 1), 0.3)


# ------------------------------------------------------------ 9. le prix : sur le toit, avec eux
def sc_price(ctx, t, dur):
    cam(ctx, kf(t, [(0, 1.8), (dur, 1.0)]), kf(t, [(0, 520), (dur, 540)]), kf(t, [(0, 820), (dur, 900)]))
    T.street(ctx, t + 50)
    overlay(ctx, (0, 0, 0.06), 0.55)
    # toit : tu es accroupi, entouré d'animaux qui te protègent
    roof = 1000
    fill_rect_grad(ctx, -400, roof, 1900, 1000, (0.10, 0.10, 0.12), (0.05, 0.05, 0.06))
    s = 1.05
    draw_char(ctx, 520, roof - 172 * s + 60, pose(leg_l=(1.3, 1.9), leg_r=(1.0, 2.0), lean=0.35, arm_l=(1.2, 1.0),
                                                   arm_r=(1.0, 1.1)), HERO,
              face(look=(0.4, 0.8), brow=-0.4, wide=0.4, blink=blinkv(t, [1.7])), f=1, s=s)
    T.dog(ctx, 300, roof + 10, 0.9, 1, t, tilt=-0.1, wag=0.4)
    for j in range(5):
        bird_front(ctx, 640 + 70 * j, roof + 4, 0.55, look=(0.5, 0.8), col=CROW if j % 2 else PIGEON,
                   blink=blinkv(t + j, [2.0]))
    for j in range(3):
        rat(ctx, 380 + 60 * j, roof + 8, 0.7, 1, t * 0.2, ph=j)
    # en bas, dans la rue, les humains t'appellent : des bulles rouges
    ctx.save(); ctx.identity_matrix()
    for j, (x, y, txt) in enumerate(((240, 1320, "GRRR ?"), (800, 1380, "WOUAF !"), (520, 1440, "GRAOU…"))):
        text(ctx, txt, x, y, 46, (1, 0.35, 0.3), alpha=0.8 * pop_a(t, 0.8 + 0.5 * j, 0.15))
    ctx.restore()


# ------------------------------------------------------------ 10. boucle : le corbeau revient sur la rambarde (image 0)
def sc_loop(ctx, t, dur):
    land = dur - 0.5
    if t < land - 1.6:
        cam(ctx, kf(t, [(0, 1.0), (land - 1.6, 1.1)]), 540, 900)
        T.street(ctx, t + 50)
        overlay(ctx, (0, 0, 0.06), 0.55)
        fill_rect_grad(ctx, -400, 1000, 1900, 1000, (0.10, 0.10, 0.12), (0.05, 0.05, 0.06))
        draw_char(ctx, 520, 1000 - 172 * 1.05 + 60, pose(leg_l=(1.3, 1.9), leg_r=(1.0, 2.0), lean=0.35, arm_l=(1.2, 1.0),
                                                          arm_r=(1.0, 1.1)), HERO,
                  face(look=(0.8, -0.6), brow=-0.4, wide=0.4), f=1, s=1.05)
        u = clamp(t / (land - 1.6))
        bird_side(ctx, lerp(700, 1400, u), lerp(990, 300, u), 1.2, 1, t, CROW, flap=1.0)
    else:
        # le corbeau se pose sur la rambarde et parle à quelqu'un d'autre… à toi qui regardes
        u = clamp((t - (land - 1.6)) / 1.6)
        cam(ctx, 1.0, 540, 960)
        T.street(ctx, 40)
        dusk(ctx, 0.35)
        wire(ctx)
        wire_birds(ctx, t, look_fn=lambda k: (clamp((540 - WIRE_BIRDS[k][0]) / 500, -1, 1) * 0.8, 0.6))
        rrect(ctx, 560, 1250, 700, 26, 6); fill_ink(ctx, (0.12, 0.12, 0.14), 5)
        if u < 1:
            bird_side(ctx, lerp(-200, 820, ease(u)), lerp(500, 1252, ease(u)), 3.1 * 0.55, 1, t, CROW,
                      flap=1 - ease(clamp((u - 0.8) / 0.2)))
        else:
            bird_front(ctx, 820, 1252, 3.1, look=(-0.4, 0.5), glow_a=0.5 + 0.3 * math.sin(t * 6))
            waves(ctx, 700, 910, t, 0.8)
    overlay(ctx, (0, 0, 0), 0.0)


# ------------------------------------------------------------ montage (calé sur les voix)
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
    if clip in CUTS and len(CUTS[clip]) == n - 1:
        cuts = CUTS[clip]
    elif pauses and n > 1:
        cuts, prev = [], 0.0
        for j, w in enumerate(want):
            ok = [p for p in pauses if p > prev + 0.3 and p < d - 0.3 * (len(want) - j)]
            prev = min(ok, key=lambda p: abs(p - w)) if ok else max(w, prev + 0.3)
            cuts.append(prev)
    else:
        cuts = want
    b = [0.0] + cuts + [d]
    return [(max(0.0, at + b[i] - 0.05), at + b[i + 1], chunks[i]) for i in range(n)], at + d


def build():
    w = {k: 0.1 + v for k, v in WORDS.items()}
    plan = [
        (sc_cold, 2.6, [("a01", 0.0, ["Imagine que tu puisses", "parler aux #animaux.#"])],
         [("rainamb", 0, 2.6), ("pop", 0.05), ("vision_s", 0.1)], titles),
        (lambda c, t, d: sc_pigeon(c, t, d, w["a02_pot"]), 3.6,
         [("a02", 0.05, ["Un pigeon te crie :", "#« Baisse-toi ! »…#", "et le pot de fleurs", "*rate ta tête.*"])],
         [("whistle", w["a02_pot"] - 0.5), ("crash", w["a02_pot"], 0.9), ("whip", 1.25)], None),
        (lambda c, t, d: sc_thief(c, t, d, w["a03_rattrapes"]), 3.2,
         [("a03", 0.05, ["Un chien te montre", "le voleur.", "Tu le *rattrapes.*"])],
         [("pop", 0.15), ("whip", w["a03_rattrapes"] + 0.3), ("thud", w["a03_rattrapes"] + 0.5)], None),
        (lambda c, t, d: sc_silence(c, t, d, w["a04_regardent"]), 4.6,
         [("a04", 0.1, ["Puis un matin,", "tous les animaux de la ville", "*se taisent.*", "Et #te regardent.#"])],
         [("sting", w["a04_regardent"]), ("heart", w["a04_regardent"], 4.6)], None),
        (lambda c, t, d: sc_crow(c, t, d, w["a05_cours"], w["a05_arrivent"]), 4.0,
         [("a05", 0.1, ["Un corbeau se pose", "sur ton épaule :", "« Cours.", "#Ils arrivent.# »"])],
         [("whip", 0.2), ("heart", 0, 4.0), ("sting", w["a05_arrivent"])], None),
        (lambda c, t, d: sc_swarm(c, t, d, w["a06_rats"]), 3.9,
         [("a06", 0.1, ["Les chiens", "arrachent leurs laisses.", "Les rats", "#jaillissent des égouts.#"])],
         [("whip", 1.0), ("crack", 1.0), ("crash", w["a06_rats"], 0.6), ("tickfast", w["a06_rats"] + 0.1, 3.9),
          ("heart", 0, 3.9)], None),
        (lambda c, t, d: sc_flee(c, t, d, w["a07_fuient"], w["a07_avec"]), 3.3,
         [("a07", 0.1, ["Mais ils ne te poursuivent pas…", "Ils *fuient.*", "#Avec toi.#"])],
         [("pass", 0.0), ("pass", 1.2), ("whip", w["a07_fuient"]), ("heart", 0, 3.3), ("whip", w["a07_avec"])], None),
        (lambda c, t, d: sc_people(c, t, d, w["a08_mere"], w["a08_grogne"]), 5.6,
         [("a08", 0.1, ["Derrière vous, des gens.", "Tes voisins.", "*Ta mère.*", "Ils t'appellent…",
                        "et tu n'entends que #des grognements.#"])],
         [("heart", 0, 5.6), ("sting", w["a08_mere"]), ("boom", w["a08_grogne"])], None),
        (sc_price, 4.3, [("a09", 0.1, ["Plus tu comprends les animaux…", "moins tu comprends #les humains.#"])],
         [("rise", 0.3), ("boom", 2.9)], None),
        (sc_loop, 3.3, [("a10", 0.1, ["Alors…", "tu le choisirais *quand même ?*"])],
         [("whistle", 1.0), ("pop", 2.85)], titles_end),
    ]
    segs = []
    for fn, dmin, lines, sfx, ttl in plan:
        subs, cues, end = [], [], 0.0
        for clip, at, chunks in lines:
            sb, e = lay(clip, at, chunks)
            subs += sb; cues.append((clip, at)); end = max(end, e)
        seg = dict(fn=fn, dur=max(dmin, end + 0.25), cues=cues, sfx=sfx, subs=subs)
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


def init():
    pass


def render_loop(i):
    """Comme FU.render, sans le fondu au noir final : la dernière image retombe sur l'image 0 (boucle)."""
    t = i / FU.FPS * FU.SPEED
    act = [(k, t - STARTS[k]) for k in range(len(SEGS)) if STARTS[k] <= t < STARTS[k] + SEGS[k]["dur"]]
    if not act:
        act = [(len(SEGS) - 1, SEGS[-1]["dur"] - 1e-3)]
    if len(act) == 1:
        img = FU.seg_frame(*act[0])
    else:
        a, b = act[0], act[1]
        img = FU.Image.blend(FU.seg_frame(*a), FU.seg_frame(*b), ease(b[1] / FU.XF))
    return img.convert("RGB").tobytes()


FU.SEGS, FU.STARTS, FU.TOTAL, FU.init, FU.render = SEGS, STARTS, TOTAL, init, render_loop
FU.ADIR = ADIR

if __name__ == "__main__":
    if len(sys.argv) > 2:
        os.makedirs(sys.argv[1], exist_ok=True)
    FU.main()
