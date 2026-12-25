# Génère maquette.html (format KDP 8,5 × 8,5 pouces, fond perdu 0,125) : page 1 = titre, pages 2-3 et 4-5 = doubles pages
import re
E = [
 dict(n=1, art='bc', q1="D'OÙ VIENT LE MOT", q2="« BOUCANIER » ?",
  text="""<p>Pour toi, un boucanier, c'est un pirate. Mais au départ, moussaillon… c'était un <b>chasseur</b> !</p>
<p>Tout commence au Brésil. Chez les Tupis, un peuple d'Amérique du Sud, le <b>boucan</b> est un gril en bois. On pose la viande au-dessus du feu, et la fumée la sèche lentement. Comme ça, elle se garde longtemps !</p>
<p>Il y a près de 400 ans, sur l'île de Saint-Domingue, dans la mer des Caraïbes, des bœufs et des cochons vivent en liberté. Les Espagnols les avaient amenés, puis laissés là : ils sont redevenus <b>sauvages</b>.</p>
<p>Des chasseurs, surtout des Français, s'installent pour les attraper. Ils fument la viande sur le boucan et la vendent aux navires qui passent : ce sont les <b>boucaniers</b> !</p>
<p>Mais les Espagnols veulent les chasser de l'île. Alors beaucoup prennent la mer… et deviennent <b>pirates</b> !</p>""",
  coco="Croâ ! Moi, on ne me boucane pas !",
  savais="En anglais aussi, on dit « buccaneer » : les Anglais ont emprunté le mot… aux Français !",
  verdict="Le pirate est né… d'un barbecue !",
  quiz="<b>Vrai ou faux ?</b> Avant d'être pirates, les boucaniers étaient des chasseurs.",
  rep="VRAI ! Ils chassaient les bœufs et les cochons sauvages."),
 dict(n=2, art='br', q1="POURQUOI DIT-ON", q2="« TIRER À BOULETS ROUGES » ?",
  text="""<p>Aujourd'hui, « tirer à boulets rouges » sur quelqu'un, c'est le <b>critiquer très fort</b>, sans pitié.</p>
<p>Mais autrefois, moussaillon, ce n'était pas une image : on <b>chauffait vraiment</b> les boulets de canon ! On les laissait dans un four environ une demi-heure, jusqu'à ce qu'ils deviennent rouges comme des braises.</p>
<p>Pourquoi ? Parce que les navires étaient <b>en bois</b>. Le boulet brûlant se plantait dans la coque… et le bateau prenait feu !</p>
<p>Attention au piège : la poudre du canon risquait de s'enflammer trop tôt. Alors on tassait un <b>tampon mouillé</b> entre la poudre et le boulet. Puis vite, on tirait !</p>
<p>En 1782, au siège de <b>Gibraltar</b>, des boulets rouges ont incendié d'énormes bateaux couverts de canons : les batteries flottantes.</p>
<p>Petit à petit, l'expression est passée des canons aux <b>mots</b> : des critiques… brûlantes !</p>""",
  coco="Croâ ! Il m'a grillé les plumes !",
  savais="Dès 1878, le dictionnaire de l'Académie française donne déjà le sens « attaquer très fort par la parole ».",
  verdict="Ce sont des mots chauffés au rouge !",
  quiz="<b>Pourquoi chauffait-on les boulets ?</b><br>A. Pour mettre le feu aux navires en bois.<br>B. Pour faire griller des marrons.",
  rep="Réponse A ! (Mais Coco préfère les marrons.)"),
]
def fr(s):  # espaces insécables de la typographie française (hors balises)
    s = re.sub(r' ([!?:;»])', '\u202f\\1', s); s = re.sub(r'« ', '«\u202f', s); return s
CSS = """
@page { size: 8.625in 8.75in; margin: 0; }
* { box-sizing: border-box; } html, body { margin: 0; padding: 0; }
body { font-family: 'Nunito'; color: #2a2118; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
.page { width: 8.625in; height: 8.75in; position: relative; overflow: hidden; break-after: page; }
.trim { position: absolute; top: 0.125in; width: 8.5in; height: 8.5in; }
.even .trim { left: 0.125in; } .odd .trim { left: 0; }
.full { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; }
.qbox { position: absolute; top: 0.45in; left: 0.5in; right: 0.6in; background: rgba(22,24,38,.86); border: 4px solid #111; border-radius: 0.28in; padding: 0.18in 0.2in 0.16in; text-align: center; }
.q1 { font: 900 25pt/1.05 'Pop'; color: #fff; } .q2 { font: 900 30pt/1.1 'Pop'; color: #FFD93B; margin-top: 0.04in; }
.q2.long { font-size: 24pt; } .num { font: 800 11pt 'Pop'; color: #fff; opacity: .9; margin-top: 0.06in; }
.cream { position: absolute; inset: 0; background: #fff6e0; }
.cream:after { content: ''; position: absolute; inset: 0.125in; border: 0; }
.txt { position: absolute; top: 0.45in; bottom: 0.45in; left: 0.62in; right: 0.5in; display: grid; grid-template-columns: 4.45in 1fr; grid-template-rows: auto 1fr auto; column-gap: 0.25in; row-gap: 0.12in; }
.ribbon { grid-column: 1 / 3; display: flex; align-items: center; gap: 0.15in; }
.ribbon span { font: 900 17pt 'SignSC'; color: #fff; background: #c8202e; border: 3px solid #1b1b1b; border-radius: 6px; padding: 0.03in 0.22in 0.05in; letter-spacing: .5px; }
.ribbon i { font: 800 10pt 'Pop'; font-style: normal; color: #9a6a2a; }
.story { font-weight: 600; font-size: 13pt; line-height: 1.38; }
.story p { margin: 0 0 0.075in; } .story b { font-weight: 900; background: linear-gradient(transparent 55%, #ffe07a 55%); }
.side { display: flex; flex-direction: column; gap: 0.13in; }
.medal { width: 1.35in; height: 1.35in; border-radius: 50%; border: 4px solid #1b1b1b; overflow: hidden; background: #bfe6ff; align-self: center; }
.medal img { width: 100%; height: 100%; object-fit: cover; }
.bubble { position: relative; background: #fff; border: 3px solid #1b1b1b; border-radius: 0.2in; padding: 0.09in 0.12in; font: 900 12pt/1.2 'Nunito'; color: #1f7a33; text-align: center; }
.bubble:before { content: ''; position: absolute; top: -0.17in; left: 50%; margin-left: -0.1in; border: 0.1in solid transparent; border-bottom: 0.17in solid #1b1b1b; border-top: 0; }
.savais { background: #dff1ff; border: 3px solid #1f6fd1; border-radius: 0.16in; padding: 0.1in 0.12in; font-size: 11.2pt; line-height: 1.3; font-weight: 700; }
.savais h4, .quiz h4 { margin: 0 0 0.04in; font: 900 11pt 'Pop'; color: #1f6fd1; }
.bottom { grid-column: 1 / 3; display: grid; grid-template-columns: 1fr 1fr; gap: 0.18in; }
.verdict { display: flex; align-items: center; gap: 0.12in; background: #1b1b1b; color: #fff; border-radius: 0.18in; padding: 0.1in 0.14in; }
.verdict .medal { width: 0.95in; height: 0.95in; border-width: 3px; background: #ffd27a; flex: none; }
.verdict h4 { margin: 0; font: 900 10pt 'Pop'; color: #FFD93B; } .verdict p { margin: 0.02in 0 0; font: 900 13pt/1.2 'Nunito'; }
.quiz { position: relative; background: #fff; border: 3px dashed #c8202e; border-radius: 0.18in; padding: 0.1in 0.14in 0.38in; font-size: 11.2pt; line-height: 1.3; font-weight: 700; }
.quiz h4 { color: #c8202e; } .quiz b { font-weight: 900; }
.rep { position: absolute; bottom: 0.07in; left: 0; right: 0; text-align: center; transform: rotate(180deg); font-size: 9pt; font-weight: 800; color: #8a6d4a; }
.pnum { position: absolute; bottom: 0.2in; font: 800 9pt 'Pop'; color: #9a6a2a; } .odd .pnum { right: 0.3in; } .even .pnum { left: 0.3in; color: #fff; }
.title { position: absolute; inset: 0; display: flex; flex-direction: column; align-items: center; justify-content: center; text-align: center; gap: 0.15in; }
.title h1 { margin: 0; font: 900 34pt/1.05 'Pop'; color: #c8202e; } .title h2 { margin: 0; font: 900 18pt 'SignSC'; color: #1b1b1b; } .title p { margin: 0; font: 700 12pt 'Nunito'; color: #7a5a3a; }
"""
pages = ['<div class="page odd"><div class="cream"></div><div class="trim"><div class="title"><div class="medal" style="width:2.2in;height:2.2in;background:#ffd27a"><img src="art/bc/bob.png"></div><h1>LES ÉNIGMES<br>DU CAPITAINE BOB</h1><h2>Pourquoi dit-on… ?</h2><p>Maquette d\'essai : 2 doubles pages (8–12 ans)</p></div></div></div>']
pn = 2
for e in E:
    long = ' long' if len(e['q2']) > 18 else ''
    pages.append(f'''<div class="page even"><img class="full" src="art/{e['art']}/main.png"><div class="trim"><div class="qbox"><div class="q1">{fr(e['q1'])}</div><div class="q2{long}">{fr(e['q2'])}</div><div class="num">Énigme n°{e['n']}</div></div><div class="pnum">{pn}</div></div></div>''')
    pages.append(f'''<div class="page odd"><div class="cream"></div><div class="trim"><div class="txt">
<div class="ribbon"><span>LA VRAIE HISTOIRE</span><i>Énigme n°{e['n']}</i></div>
<div class="story">{fr(e['text'])}</div>
<div class="side"><div class="medal"><img src="art/{e['art']}/coco.png"></div><div class="bubble">{fr(e['coco'])}</div><div class="savais"><h4>LE SAVAIS-TU ?</h4>{fr(e['savais'])}</div></div>
<div class="bottom"><div class="verdict"><div class="medal"><img src="art/{e['art']}/bob.png"></div><div><h4>LE VERDICT DU CAPITAINE</h4><p>{fr(e['verdict'])}</p></div></div>
<div class="quiz"><h4>LE PETIT QUIZ</h4>{fr(e['quiz'])}<div class="rep">{fr(e['rep'])}</div></div></div>
</div><div class="pnum">{pn+1}</div></div></div>''')
    pn += 2
open('maquette.html', 'w').write(f'<!doctype html><html><head><meta charset="utf-8"><link rel="stylesheet" href="fonts.css"><style>{CSS}</style></head><body>' + '\n'.join(pages) + '</body></html>')
