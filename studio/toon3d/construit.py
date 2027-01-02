"""Assemble kit.js + une scène en page autonome. Usage : python3 construit.py scene.js dossier_travail [--blocs]  (--blocs = personnages en blocs, blocs.js ; three installé dans dossier_travail/node_modules)"""
import os, re, shutil, subprocess, sys
H = os.path.dirname(os.path.abspath(__file__)); scene, d = sys.argv[1:3]; os.makedirs(d, exist_ok=True)
lit = lambda p: open(p, encoding="utf-8").read()
FIN = """
const acc=document.createElement('canvas');acc.width=W;acc.height=Hh;const ac=acc.getContext('2d');
window.shoot=(T,qq=.94)=>{const n=flou(T);for(let i=0;i<n;i++){pose(T+i/n*(1/30)*.45);ren.render(sc,cam);ac.globalAlpha=1/(i+1);ac.drawImage(ren.domElement,0,0,W,Hh)}return acc.toDataURL('image/jpeg',qq)};
window.stats=()=>({tri:ren.info.render.triangles,calls:ren.info.render.calls});window.ready=true;
"""
kit = lit(os.path.join(H, "kit.js"))
if "--blocs" in sys.argv:                      # les personnages ronds du kit cèdent la place à ceux de blocs.js
    for f in ("person", "mkMayor", "mkMamie"): kit = kit.replace(f"function {f}(", f"function {f}Rond(", 1)
    kit = kit.replace("const hairCap=", "const hairCapRond=", 1).replace("/* ---------- scene ---------- */", lit(os.path.join(H, "blocs.js")) + "/* ---------- scene ---------- */", 1)
open(os.path.join(d, "scene.js"), "w", encoding="utf-8").write(kit + lit(scene) + FIN)
open(os.path.join(d, "scene.html"), "w").write('<!doctype html><html><body style="margin:0;background:#000"><script type="importmap">{"imports":{"three":"/node_modules/three/build/three.module.js","three/addons/":"/node_modules/three/examples/jsm/"}}</script><script type="module" src="/scene.js"></script></body></html>')
shutil.copy(os.path.join(H, "rendu.js"), d)
sys.exit(subprocess.run("node --check --input-type=module < scene.js", shell=True, cwd=d).returncode)
