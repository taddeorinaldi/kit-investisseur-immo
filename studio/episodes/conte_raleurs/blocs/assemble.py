"""« La ville des râleurs » en personnages-blocs, rythme resserré. Usage : python3 assemble.py dossier_travail
Reprend les 27 plans de ../toon/conte.js (temps d'origine) et les rejoue plus vite : tempo et pauses viennent de ../temps.py."""
import os, subprocess, sys
H = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, os.path.dirname(H)); import temps as M
lit = lambda p: open(os.path.join(H, p), encoding="utf-8").read(); d = sys.argv[1]; os.makedirs(d, exist_ok=True)
s = lit("../toon/conte.js")
def chg(a, b):
    global s; assert s.count(a) == 1, (s.count(a), a[:60]); s = s.replace(a, b)
chg("function pose(t){", "function poseV(t){"); chg("const flou=t=>", "const flouV=t=>")
# costumes : sweat à capuche du héros, un métier par habitant
a = s.index("hairCap(P,'#6b3a22',-.5,.5);"); b = s.index("return P})();", a); s = s[:a] + "epis(P,'#5a2f1c');tenue(P,'capuche');" + s[b:]
a = s.index("hairCap(P,h,-.5,rr(.47,.56));"); b = s.index("return P});", a)
s = s[:a] + "rr();hairCap(P,h,0,0,i%2?'long':'court');tenue(P,['bretelles','tablier','cravate','rayures','tablier','veste','bretelles'][i],['#3f66b5','#fff3dc','#ffd23f','#fff3dc','#7fd0c0','#2f6f6a','#8a5a3c'][i]);if(i===3){P.ink(mesh(new THREE.CylinderGeometry(.66,.7,.06,28),T('#f2d58f'),[0,.42,0]),P.head);P.ink(mesh(new THREE.CylinderGeometry(.36,.42,.26,28),T('#f2d58f'),[0,.56,0]),P.head)}" + s[b:]
# pancartes « MERCI » : tenues par la main côté héros, plus devant le visage
chg("M0.position.set(X+(i>1?.66:.93)*Math.sign(x)", "M0.position.set(X+(i>1?.66:.76)*Math.sign(x)"); chg("reach(P,x>0?'aR':'aL',M0.position.x", "reach(P,x>0?'aL':'aR',M0.position.x")
VIEUX = [0, 3.105, 8.769, 12.36, 16.751, 20.26, 26.033, 30.724, 35.042, 38.415, 41.787, 44.417]      # débuts de clip de conte.js
NEUF = [round(M.START[k], 4) for k in M.FIN] + [round(M.PLANS[-1][1], 4), M.TOTAL]
s += f"\nconst ANC={VIEUX},NEU={NEUF};const vieux=t=>{{let i=0;while(i<NEU.length-2&&t>=NEU[i+1])i++;return ANC[i]+(t-NEU[i])*(ANC[i+1]-ANC[i])/(NEU[i+1]-NEU[i])}};\n" + lit("retouches.js")
open(os.path.join(d, "conte_blocs.js"), "w", encoding="utf-8").write(s)
sys.exit(subprocess.run([sys.executable, os.path.join(H, "../../../toon3d/construit.py"), os.path.join(d, "conte_blocs.js"), d, "--blocs"]).returncode)
