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
import numpy as np, wave
def dec(f):
    r=subprocess.run(['ffmpeg','-v','error','-i',f,'-f','s16le','-ac','1','-ar','44100','-'],capture_output=True,check=True).stdout
    return np.frombuffer(r,np.int16).astype(np.float32)/32768
def track(ps,out):            # placement à l'échantillon près (numpy) : plus de décalage
    SR=44100; buf=np.zeros(int(total*SR)+1,np.float32); cache={}
    for who,a,b,d,tempo in ps:
        assert tempo==1, 'tempo non géré'
        x=cache.setdefault(who,dec(A+who+'.mp3'))[int(a*SR):int(b*SR)].copy()
        f=min(len(x),int(0.02*SR)); x[:f]*=np.linspace(0,1,f); x[-f:]*=np.linspace(1,0,f)
        i=int(round(d*SR)); n=min(len(x),len(buf)-i); buf[i:i+n]+=x[:n]
    w=wave.open(out,'wb'); w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR)
    w.writeframes((np.clip(buf,-1,1)*32767).astype(np.int16).tobytes()); w.close()
whos=sorted(set(p[0] for p in parts)); mouths={}
for who in whos:
    ps=[p for p in parts if p[0]==who]; track(ps,A+f'track_{who}.wav')
    ws=[{'text':w['w'],'type':'word','start':w['s'],'end':w['e']} for i in range(17) if SRC[i][0]==who for w in words[i]]
    json.dump({'words':ws},open(A+f'words_{who}.json','w'))
    if who!='bob': mouths[who]={'voice':A+f'track_{who}.wav','words':A+f'words_{who}.json'}
json.dump(mouths,open(A+'mouths.json','w'))
mixv=sum(dec(A+f'track_{w}.wav') for w in whos); w_=wave.open(A+'voices.wav','wb'); w_.setnchannels(1); w_.setsampwidth(2); w_.setframerate(44100); w_.writeframes((np.clip(mixv,-1,1)*32767).astype(np.int16).tobytes()); w_.close()
print('lignes',[(i,l['a'],round(l['a']+l['d'],2)) for i,l in enumerate(lines)])
