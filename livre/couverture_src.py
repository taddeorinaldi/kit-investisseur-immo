# Génère couverture.html : couverture complète KDP (dos + tranche + face), fond perdu 0,125 pouce
# PROVISOIRE : la tranche dépend du nombre de pages final (ici 48 pages, papier couleur premium : 0,002347 pouce par page).
import re, sys
PAGES = int(sys.argv[1]) if len(sys.argv) > 1 else 48
SPINE = PAGES * 0.002347; B = 0.125; T = 8.5
W = B + T + SPINE + T + B; FX = B + T + SPINE
def fr(s): s = re.sub(r' ([!?:;»])', '\u202f\\1', s); return re.sub(r'« ', '«\u202f', s)
blurb = fr("""<p class="ahoy">Ahoy, moussaillon !</p>
<p>Pourquoi dit-on « tirer à boulets rouges » ? D'où vient le mot « boucanier » ? Et pourquoi la dinde s'appelle… la dinde ?</p>
<p>Le <b>Capitaine Bob</b>, vieux pirate au grand cœur, et <b>Coco</b>, son perroquet insolent ramené de Rio, te racontent la <b>vraie histoire</b> des mots et des choses.</p>
<p>20 énigmes, des dessins, des quiz… et beaucoup de rires !</p>""")
html = f"""<!doctype html><html><head><meta charset="utf-8"><link rel="stylesheet" href="fonts.css"><style>
@page {{ size: {W:.4f}in 8.75in; margin: 0; }} * {{ box-sizing: border-box; }} html, body {{ margin: 0; }}
body {{ -webkit-print-color-adjust: exact; print-color-adjust: exact; font-family: 'Nunito'; }}
.wrap {{ width: {W:.4f}in; height: 8.75in; position: relative; overflow: hidden; background: #2a9ad4; }}
.back {{ position: absolute; left: 0; top: 0; width: {B + T:.4f}in; height: 8.75in; background: linear-gradient(#3fa9ee, #1f78b8); }}
.spine {{ position: absolute; left: {B + T:.4f}in; top: 0; width: {SPINE:.4f}in; height: 8.75in; background: #c8202e; }}
.front {{ position: absolute; left: {FX:.4f}in; top: 0; width: {T + B:.4f}in; height: 8.75in; }}
.front img.art {{ width: 100%; height: 100%; display: block; }}
.ttl {{ position: absolute; top: 0.5in; left: 0.35in; right: 0.5in; text-align: center; }}
.ttl .a, .ttl .b {{ font-family: 'Pop'; font-weight: 900; -webkit-text-stroke: 0.11in #1b1b1b; paint-order: stroke fill; line-height: 1.02; }}
.ttl .a {{ font-size: 40pt; color: #fff; }} .ttl .b {{ font-size: 50pt; color: #FFD93B; }}
.rib {{ display: inline-block; margin-top: 0.1in; font: 900 20pt 'SignSC'; color: #fff; background: #c8202e; border: 4px solid #1b1b1b; border-radius: 8px; padding: 0.02in 0.25in 0.06in; transform: rotate(-2deg); }}
.age {{ position: absolute; left: 0.45in; bottom: 0.55in; width: 1.35in; height: 1.35in; border-radius: 50%; background: #FFD93B; border: 5px solid #1b1b1b; display: flex; flex-direction: column; align-items: center; justify-content: center; transform: rotate(-10deg); font-family: 'Pop'; font-weight: 900; color: #1b1b1b; }}
.age .x {{ font-size: 23pt; line-height: 1; }} .age .y {{ font-size: 13pt; line-height: 1; }}
.band {{ position: absolute; right: 0.5in; bottom: 0.6in; background: rgba(22,24,38,.88); border: 4px solid #111; border-radius: 0.2in; padding: 0.1in 0.22in; font: 800 13pt 'Pop'; color: #fff; text-align: center; }}
.band b {{ color: #FFD93B; font-weight: 900; }}
.card {{ position: absolute; left: 0.75in; top: 0.75in; width: 7.0in; background: #fff6e0; border: 5px solid #1b1b1b; border-radius: 0.3in; padding: 0.35in 0.4in 0.3in 0.4in; font-size: 14pt; line-height: 1.42; font-weight: 700; color: #2a2118; }}
.card p {{ margin: 0 0 0.12in; }} .card b {{ font-weight: 900; color: #c8202e; }} .card .ahoy {{ font: 900 22pt 'Pop'; color: #c8202e; margin-bottom: 0.08in; }}
.coco {{ position: absolute; left: 0.75in; bottom: 0.55in; width: 1.6in; height: 1.6in; border-radius: 50%; border: 5px solid #1b1b1b; overflow: hidden; background: #bfe6ff; }}
.coco img {{ width: 100%; height: 100%; object-fit: cover; }}
.brand {{ position: absolute; left: 2.55in; bottom: 0.75in; font: 900 15pt 'Pop'; color: #fff; -webkit-text-stroke: 0.05in #1b1b1b; paint-order: stroke fill; }}
.brand i {{ display: block; font: 800 10.5pt 'Nunito'; font-style: normal; -webkit-text-stroke: 0; color: #e9f6ff; margin-top: 0.03in; }}
/* zone du code-barres laissée vide : Amazon l'imprime (2 × 1,2 pouce en bas à droite du dos) */
.pol {{ position: absolute; width: 2.75in; background: #fff; border: 3px solid #1b1b1b; padding: 0.1in 0.1in 0.06in; box-shadow: 0 0.06in 0.12in rgba(0,0,0,.35); }}
.pol img {{ width: 100%; height: 1.95in; object-fit: cover; display: block; border: 2px solid #1b1b1b; }}
.pol span {{ display: block; text-align: center; font: 900 11pt 'Nunito'; color: #2a2118; margin-top: 0.05in; }}
.barcode {{ position: absolute; left: {B + T - 0.25 - 2.0:.4f}in; top: {B + T - 0.25 - 1.2:.4f}in; width: 2.0in; height: 1.2in; background: #fff; border-radius: 4px; display: flex; align-items: center; justify-content: center; font: 700 8pt 'Nunito'; color: #bbb; }}
</style></head><body><div class="wrap">
<div class="back"><div class="card">{blurb}</div><div class="coco"><img src="art/bc/coco.png"></div><div class="brand">Histoires de Bob<i>Personnage fictif, faits réels.</i></div><div class="pol" style="left:1.1in;top:4.0in;transform:rotate(-5deg)"><img src="art/bc/main.png"><span>D'où vient « boucanier » ?</span></div><div class="pol" style="left:4.55in;top:3.95in;transform:rotate(4deg)"><img src="art/br/main.png"><span>Tirer à boulets rouges ?</span></div></div>
<div class="spine"></div>
<div class="front"><img class="art" src="art/couv/cover.png"><div class="ttl"><div class="a">LES ÉNIGMES</div><div class="b">DU CAPITAINE BOB</div><div class="rib">{fr("Pourquoi dit-on… ?")}</div></div>
<div class="age"><span class="y">de</span><span class="x">8–12</span><span class="y">ans</span></div>
<div class="band"><b>20 énigmes</b> de pirate<br>Vraies histoires · Quiz</div></div>
</div></body></html>"""
open('couverture.html', 'w').write(html); print(f'{PAGES} pages -> tranche {SPINE:.4f} in, largeur totale {W:.4f} in')
