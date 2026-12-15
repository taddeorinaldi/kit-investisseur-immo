"""« Imagine… #2 : Voir le futur » — montage v2 (0 crédit, mêmes voix).
Débriefs des 14-15 déc. : l'intro de 7 s sur les cartes fait fuir (100 % → 53 % à 2 s).
 - ouverture à froid sur la bagarre (coups vus à l'avance) pendant « Imagine que tu puisses avoir un pouvoir » ;
 - cartes réduites à 4,2 s (déjà affichées, le doigt tape l'œil tout de suite) ;
 - la scène de bagarre n'est plus rejouée ensuite (« Tu me cherches ? » supprimé).
Usage : python3 futur_v2.py sortie.mp4 [dossier t1,t2,...]"""
import os, sys
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
import futur as FU

S = {s["fn"].__name__: s for s in FU.SEGS}
OF, OI = 1.6, 3.1  # décalages dans la bagarre et dans l'intro d'origine


def sc_cold(ctx, t, dur):
    FU.sc_fight(ctx, t + OF, 5.3)


def sc_cards(ctx, t, dur):
    FU.sc_intro(ctx, t + OI, 7.35)


fight, intro = S["sc_fight"], S["sc_intro"]
cold = dict(fn=sc_cold, dur=3.3, cues=[("f01", 0.05)], titles=lambda t: [("#IMAGINE…#", 250, 64)],
            sfx=[("rainamb", 0, 3.3)] + [(k, a - OF) + tuple(r) for (k, a, *r) in fight["sfx"] if k != "rainamb" and a - OF > -0.3],
            subs=[(0.0, 1.45, "Imagine que tu puisses"), (1.45, 2.35, "avoir *un pouvoir.*"), (2.35, 3.25, "#Un seul.#")])
cards = dict(fn=sc_cards, dur=7.35 - OI, cues=[("f02", 0.1)], titles=lambda t: FU.title_intro(t + OI),
             sfx=[(k, a - OI) + tuple(r) for (k, a, *r) in intro["sfx"] if a - OI >= 0],
             subs=[(max(0.0, a - OI), b - OI, x) for (a, b, x) in intro["subs"] if b - OI > 0.2 and a >= OI - 0.1])
SEGS = [cold, cards] + [s for s in FU.SEGS if s["fn"].__name__ not in ("sc_intro", "sc_fight")]
STARTS, TOTAL = [], 0.0
for i, s in enumerate(SEGS):
    STARTS.append(TOTAL)
    TOTAL += s["dur"] - (FU.XF if i < len(SEGS) - 1 else 0)
FU.SEGS, FU.STARTS, FU.TOTAL = SEGS, STARTS, TOTAL
FU.init()

if __name__ == "__main__":
    FU.main()
