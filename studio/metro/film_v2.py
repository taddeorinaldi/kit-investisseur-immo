"""« Le dernier métro » partie 1 — montage v2 (0 crédit, mêmes voix).
Leçons du débrief du 14/12 (« Arrêter le temps » : grosse chute entre 0 et 8 s) :
 - ouverture à froid : le vieux monsieur chuchote « Surtout… ne fermez pas les yeux » dès l'image 0 ;
 - la coupure de lumière tombe pile sur « Les lumières se sont éteintes » (≈ 6 s au lieu de 8) ;
 - présentation des passagers resserrée (pauses raccourcies), annonce radio supprimée ;
 - ≈ 48 s au lieu de 55, fin en noir qui boucle sur le chuchotement.
Usage : python3 film_v2.py sortie.mp4 [t1,t2,...]"""
import math, os, subprocess, sys
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
import film as F
from film import *  # noqa: F401,F403

SRC = os.path.join(HERE, "audio")
ADIR = os.path.join(HERE, "audio_v2")


def prep_clips():
    os.makedirs(ADIR, exist_ok=True)
    for f in os.listdir(SRC):
        if f.endswith(".mp3") and not os.path.exists(os.path.join(ADIR, f)):
            os.symlink(os.path.join(SRC, f), os.path.join(ADIR, f))
    # chuchotement : sans le blanc initial, pause centrale raccourcie
    m06c = os.path.join(ADIR, "m06c.wav")
    if not os.path.exists(m06c):
        subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", os.path.join(SRC, "m06.mp3"), "-filter_complex",
                        "[0:a]atrim=0.20:0.86,asetpts=PTS-STARTPTS[a];[0:a]atrim=1.30,asetpts=PTS-STARTPTS[b];"
                        "[a][b]concat=n=2:v=0:a=1[o]", "-map", "[o]", "-ar", "48000", m06c], check=True)
    # « On était cinq… » : pauses de 0,45 s ramenées à 0,22 s
    m02c = os.path.join(ADIR, "m02c.wav")
    if not os.path.exists(m02c):
        parts = [(0, 1.055), (1.513, 2.760), (3.190, 3.755), (4.202, 4.891), (5.348, 6.174), (6.670, 7.158)]
        fc, lab = [], ""
        for i, (a, b) in enumerate(parts):
            pad = 0.22 if i < len(parts) - 1 else 0
            fc.append(f"[0:a]atrim={a}:{b},asetpts=PTS-STARTPTS,apad=pad_dur={pad}[p{i}]")
            lab += f"[p{i}]"
        fc.append(f"{lab}concat=n={len(parts)}:v=0:a=1[o]")
        subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", os.path.join(SRC, "m02.mp3"), "-filter_complex",
                        ";".join(fc), "-map", "[o]", "-ar", "48000", m02c], check=True)


prep_clips()
F.ADIR = ADIR


# ------------------------------------------------------------ scènes
OFF_COLD = [(2.3, 99)]


def sc_cold(ctx, t, dur):
    """Gros plan du vieux monsieur, lumière qui grésille, puis noir."""
    talk = env_at(F.ENV["m06c"], t)
    Fc = face(open=clamp(talk * 0.8), wide=0.95, brow=-0.7, raise_=0.55, look=(0, 0))
    flick = 0.35 if (0.5 < t < 2.3 and hashf(int(t * 26) + 4) > 0.72) else 0.82
    Lt = light_level(t, OFF_COLD, 13) * flick
    z = kf(t, [(0, 2.75), (2.3, 3.25)])
    cam(ctx, z, 627, 985)
    outside(ctx, F.P_STOP, 0, t)
    F.walls(ctx, t, Lt)
    F.floor(ctx)
    F.seats(ctx, F.SEATS_A)
    F.briefcase(ctx, 840, 1232, 1.0)
    F.person(ctx, "old", 627, F.HIP_Y, 1.0, Fc, hf=0.0, t=t, tremble=0.4,
             arms=(F.DEF_ARMS[0], (46, 28, 40, -54)), hands_over=True)
    F.pole(ctx)
    F.darkness(ctx, Lt, F.P_STOP, 0)


OFF1 = [(3.15, 4.75)]


def sc_hook(ctx, t, dur):
    sp1 = F.sp1
    Lt = light_level(t, OFF1)
    gone = t > 3.95
    jolt = 0.10 * math.sin(PI * clamp((t - 1.0) / 0.95))
    fear = kf(t, [(1.9, 0), (2.6, 0.6)])
    after = kf(t, [(4.85, 0), (5.25, 1)])
    faces = {
        "woman": dict(F=dict(look=lerp((-0.3, 0.6), (0.9, 0.1), after), wide=fear * 0.6 + after * 0.4, brow=-0.5 * fear,
                             blink=blinkv(t, [0.7, 2.3])), hf=lerp(-0.2, 0.6, after)),
        "student": dict(F=dict(blink=kf(t, [(0, 1), (1.2, 1), (1.5, 0)]), look=lerp((0, 0), (0.9, 0), after),
                               wide=fear * 0.5 + after * 0.5, brow=-0.4 * fear), hf=0.55 * after,
                        tilt=0.035 * math.sin(t * 7.5) * (1 - clamp(t - 1.0))),
        "old": dict(F=dict(look=lerp((0, 0), (1.0, 0.25), after), wide=0.3 + 0.6 * after, brow=-0.3,
                           blink=blinkv(t, [1.7])), hf=0.7 * after),
        "suit": dict(F=dict(look=(-0.2, 0.8), blink=blinkv(t, [0.4, 2.2]), wide=fear * 0.4), hf=-0.1),
    }
    present = ("woman", "student", "old") if gone else NAMES
    z = kf(t, [(0, 1.3), (3.1, 1.36), (4.9, 1.36), (7.0, 1.85)])
    cx = kf(t, [(0, 520), (4.9, 520), (7.0, 770)])
    cy = kf(t, [(0, 1050), (4.9, 1050), (7.0, 1105)])
    car_view(ctx, t, z, cx, cy, Lt, F.integ(sp1, t), sp1(t), present, faces, ("case",) if gone else (), jolt=jolt)


RC = [1.32, 2.79, 3.57, 4.48, 5.52]  # débuts de phrase de m02c (+ décalage 0,05)


def sc_recap(ctx, t, dur):
    pos = 4000 + 1500 * t

    def wide(c, tt):
        faces = {"student": dict(tilt=0.035 * math.sin(tt * 7.5), F=dict(blink=1.0)),
                 "suit": dict(F=dict(look=(-0.2, 0.8))), "woman": dict(F=dict(look=(-0.3, 0.6)), hf=-0.2)}
        car_view(c, tt, 1.3 + 0.05 * tt, 520, 1050, 1.0, pos, 1500, NAMES, faces)

    def close(name, x):
        def fn(c, tt):
            fd = {"woman": dict(F=dict(look=(-0.4, 0.5), blink=blinkv(tt, [0.9])), hf=-0.25, tr=0.0),
                  "student": dict(F=dict(blink=1.0, smile=0.3), tilt=0.04 * math.sin(tt * 7.5)),
                  "old": dict(F=dict(look=(0, 0), brow=-0.2, blink=0.0)),
                  "suit": dict(F=dict(look=(-0.3, 0.9), blink=blinkv(tt, [0.6])), hf=-0.15)}
            car_view(c, tt, 2.35 + 0.08 * tt, x, 1045, 1.0, pos, 1500, NAMES, {name: fd[name]})
        return fn

    def hero(c, tt):
        Fh = face(look=kf(tt, [(0, (-0.6, 0)), (0.4, (0.6, 0))]), brow=-0.2, blink=blinkv(tt, [0.2]))
        F.hero_view(c, tt, 2.35 + 0.08 * tt, 540, 1045, 1.0, pos, 1500, Fh)

    F.subcut(ctx, t, [(0, wide), (RC[0], close("woman", 200)), (RC[1], close("student", 413)),
                      (RC[2], close("old", 627)), (RC[3], close("suit", 840)), (RC[4], hero)])
    F.flash(ctx, t, RC)


S = {s["fn"].__name__: s for s in F.SEGS}
SEGS = [
    dict(fn=sc_cold, dur=2.9, cues=[("m06c", 0.0)], hook=True, offs=OFF_COLD, sfx=[("crackle_lo", 0.0, 2.3)],
         subs=[(0.0, 0.68, "« Surtout… »"), (0.72, 2.25, "Ne fermez #pas les yeux.#")]),
    dict(fn=sc_hook, dur=7.9, cues=[("m01", 0.05)], hook=True, offs=OFF1, speed=F.sp1,
         sfx=[("squeal", 0.95, 1.95)],
         subs=[(0.0, 1.6, "Le dernier métro s'est #arrêté#"), (1.6, 3.05, "entre deux stations."),
               (3.05, 4.88, "Les lumières se sont *éteintes…*"), (4.88, 6.43, "Quand elles se sont rallumées,"),
               (6.43, 7.85, "il manquait #un passager.#")]),
    dict(fn=sc_recap, dur=6.2, cues=[("m02c", 0.05)], speed=lambda t: 1500,
         sfx=[("whoosh", c, 0) for c in RC],
         subs=[(0.0, RC[0], "On était *cinq.*"), (RC[0], RC[1], "Une femme au #parapluie rouge.#"),
               (RC[1], RC[2], "Un étudiant."), (RC[2], RC[3], "Un vieux monsieur."),
               (RC[3], RC[4], "Un homme en costume."), (RC[4], 6.15, "Et *moi.*")]),
] + [S[n] for n in ("sc_case", "sc_cut2", "sc_cut3", "sc_hand", "sc_station", "sc_end")]

STARTS, TOTAL = [], 0.0
for i, s in enumerate(SEGS):
    STARTS.append(TOTAL)
    TOTAL += s["dur"] - (F.XF if i < len(SEGS) - 1 else 0)


def init():
    F.ENV["m06c"] = F.envelope(os.path.join(ADIR, "m06c.wav"))
    F.ENV["m04"] = F.envelope(os.path.join(ADIR, "m04.mp3"))
    F.ENV["m06"] = F.envelope(os.path.join(ADIR, "m06.mp3"))


def prep_audio():
    F.build_sfx(os.path.join(ADIR, "sfx.wav"))


F.SEGS, F.STARTS, F.TOTAL = SEGS, STARTS, TOTAL
F.init, F.prep_audio = init, prep_audio
init()

if __name__ == "__main__":
    F.main()
