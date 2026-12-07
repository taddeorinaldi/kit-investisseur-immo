# Place les voix de « poser un lapin » sur une timeline unique -> lp_timing.js + pistes audio + bouches
import json, subprocess, re, sys, importlib.util
spec=importlib.util.spec_from_file_location('w','audio/lp/words_src.py'); W=importlib.util.module_from_spec(spec); spec.loader.exec_module(W)
A='audio/lp/'
def split(words):           # segments séparés par [pause]
    segs=[[]]
    for w in words:
        if w[0]=='[pause]': segs.append([]); continue
        if w[0].startswith('['): continue
        segs[-1].append(w)
    return [s for s in segs if s]
def seg_info(ws):           # début/fin audio + mots (ponctuation collée au mot précédent)
    out=[]
    for t,s,e in ws:
        if re.fullmatch(r"[!?…:;,.»«]+",t) and out: out[-1]['w']+=' '+t; continue
        out.append({'w':t,'s':s,'e':e})
    real=[w for w in ws if not re.fullmatch(r"[!?…:;,.»«]+",w[0])]
    a=max(0,real[0][1]-0.04); b=min(ws[-1][2], real[-1][2]+0.25)
    return a,b,out
bob=split(W.BOB); rosa=split(W.ROSA)
SRC={0:('bob',bob[0]),1:('coco',W.COCO),2:('bob',bob[1]),3:('rosa',rosa[0]),4:('bob',bob[2]),5:('bob',bob[3]),6:('bob',bob[4]),7:('dandy',W.DANDY),
     8:('bob',bob[5]),9:('etudiant',W.ETUDIANT),10:('bob',bob[6]),11:('forain',W.FORAIN),12:('bob',bob[7]),13:('bob',bob[8]),14:('rosa',rosa[1]),15:('bob',bob[9]),16:('bob',bob[10])}
PAUSE={6:0.45,8:0.45,10:0.45,13:0.3}
def build(T):
    t=0.12; lines=[]; words={}; parts=[]
    for i in range(17):
        who,ws=SRC[i]; a,b,out=seg_info(ws); tempo=T if who=='bob' else 1.0
        if i: t+=0.3+PAUSE.get(i,0)
        d=(b-a)/tempo
        words[i]=[{'w':o['w'],'s':t+(o['s']-a)/tempo,'e':t+(o['e']-a)/tempo} for o in out]
        lines.append({'a':round(t,3),'d':round(d,3)}); parts.append((who,a,b,t,tempo)); t+=d
    return lines,words,parts,round(t+2.3,2)
T=1.0
lines,words,parts,total=build(T)
print('total à vitesse normale',total)
if total>65: 
    T=1.0+ (total-64.5)/sum((p[2]-p[1]) for p in parts if p[0]=='bob'); T=round(min(T,1.12),3)
    lines,words,parts,total=build(T); print('Bob accéléré',T,'-> total',total)
open('lp_timing.js','w').write('window.LP_T = '+json.dumps({'lines':lines,'words':{str(k):v for k,v in words.items()},'total':total},ensure_ascii=False)+';\n')
def track(ps,out):
    inputs=[];fc=[];lab=[]
    for k,(who,a,b,d,tempo) in enumerate(ps):
        inputs+=['-i',A+who+'.mp3']; fc.append(f"[{k}:a]aresample=44100,atrim={a}:{b},asetpts=N/SR/TB"+(f",atempo={tempo}" if tempo!=1 else "")+f",afade=t=in:d=0.02,adelay={int(d*1000)}:all=1[s{k}]"); lab.append(f"[s{k}]")
    fc=";".join(fc)+";"+"".join(lab)+f"amix=inputs={len(ps)}:normalize=0,apad=whole_dur={total},atrim=0:{total}"
    subprocess.run(['ffmpeg','-v','error','-y',*inputs,'-filter_complex',fc,'-ac','1','-ar','44100',out],check=True)
whos=sorted(set(p[0] for p in parts)); mouths={}
for who in whos:
    ps=[p for p in parts if p[0]==who]; track(ps,A+f'track_{who}.wav')
    ws=[{'text':w['w'],'type':'word','start':w['s'],'end':w['e']} for i in range(17) if SRC[i][0]==who for w in words[i]]
    json.dump({'words':ws},open(A+f'words_{who}.json','w'))
    if who!='bob': mouths[who]={'voice':A+f'track_{who}.wav','words':A+f'words_{who}.json'}
json.dump(mouths,open(A+'mouths.json','w'))
subprocess.run(['ffmpeg','-v','error','-y',*sum([['-i',A+f'track_{w}.wav'] for w in whos],[]),'-filter_complex',f"amix=inputs={len(whos)}:normalize=0",'-ac','1',A+'voices.wav'],check=True)
print('lignes',[(i,l['a'],round(l['a']+l['d'],2)) for i,l in enumerate(lines)])
