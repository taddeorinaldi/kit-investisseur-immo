# Assemble les voix de l'épisode « surnoms » sur une timeline unique et écrit sn_timing.js
import json, subprocess, re
A='audio/sn/'; T=1.06   # voix de Bob accélérée de 6 % (hauteur conservée)
BOBSEG={0:(0,3.17),1:(4.14,9.22),2:(10.14,16.34),4:(17.25,22.18),6:(23.08,26.85),8:(27.80,33.64),10:(34.68,39.19),12:(40.14,44.03),14:(44.97,49.45),16:(50.36,52.75),17:(53.72,57.16)}
NPCSEG={3:('teach',0,1.5),5:('jack',0,1.92),7:('olonnais',0,1.31),9:('leclerc',0,1.62),11:('anne',0,2.16),13:('jacquotte',0,2.48),15:('anne',3.58,5.72)}
NW=json.load(open(A+'npc_words.json')); NW['anne2']=[["Et",0.07,0.12],["toi,",0.26,0.74],["pourquoi",0.82,1.22],["« Bob » ?",1.62,2.0]]
npc_words_key={3:'teach',5:'jack',7:'olonnais',9:'leclerc',11:'anne1',13:'jacquotte',15:'anne2'}
src=[w for w in json.load(open(A+'bob_words_src.json'))['words'] if w['type']=='word']
def bob_words(a,b):
    out=[]
    for w in src:
        if not (a-0.05<=w['start']<b): continue
        t=w['text']
        if t.startswith('['): continue
        if re.fullmatch(r"[!?…:;,.»«]+",t):
            if out: out[-1]['w']+=' '+t
            continue
        out.append({'w':t,'s':w['start'],'e':min(w['end'],b)})
    return out
lines=[];t=0.12;words={};prev=None
for i in range(18):
    npc = i in NPCSEG
    if i>0:
        gap = 0.3 if prev_npc else (0.15 if npc else 0.25)
        t += gap
    if npc:
        who,a,b=NPCSEG[i]; d=b-a
        words[i]=[{'w':w,'s':t+s,'e':t+e} for w,s,e in NW[npc_words_key[i]]]
    else:
        a,b=BOBSEG[i]; d=(b-a)/T
        words[i]=[{'w':o['w'],'s':t+(o['s']-a)/T,'e':t+(o['e']-a)/T} for o in bob_words(a,b)]
    lines.append({'a':round(t,3),'d':round(d,3)}); t+=d; prev_npc=npc
END=lines[17]['a']+lines[17]['d']; TOTAL=round(END+2.3,2)
L=lambda i:lines[i]['a']; E=lambda i:lines[i]['a']+lines[i]['d']
shots=[['hookA',0],['hookB',1.45],['walk',L(1)-0.1],['teach2',L(2)-0.1],['teachCU',L(3)-0.1],['jack2',L(4)-0.1],['jackCU',L(5)-0.1],['olon2',L(6)-0.1],['olonCU',L(7)-0.1],
 ['clerc2',L(8)-0.1],['knock',L(9)-0.1],['anne2',L(10)-0.1],['anneCU',L(11)-0.1],['jacq2',L(12)-0.1],['jacqCU',L(13)-0.1],['jacqGhost',L(14)-0.1],['group',L(15)-0.2],['bobCU',L(16)-0.1],['cta',L(17)-0.2]]
shots=[[n,round(s,3)] for n,s in shots]
pops=[[E(3)+0.05,E(3)+1.0,'KOF ! KOF !','#FFFFFF',330,520,96],[L(9)+0.08,L(9)+1.1,'TOC ! TOC !','#FFD93B',540,480,110],[L(14)+1.3,E(14)+0.3,'OUUUH…','#FFFFFF',760,480,100],[E(15)+0.05,E(15)+0.6,'?!','#FFFFFF',400,520,120]]
timing={'lines':lines,'words':{str(k):v for k,v in words.items()},'shots':shots,'pops':pops,'endcard':round(L(17)+1.6,2),'total':TOTAL,'clercPoint':round(E(8)-1.0-(L(8)-0.1),2)}
open('sn_timing.js','w').write('window.SN_T = '+json.dumps(timing,ensure_ascii=False)+';\n')
print('TOTAL',TOTAL); print([ (i,l['a'],round(l['a']+l['d'],2)) for i,l in enumerate(lines)])
# ---- pistes audio ----
def track(parts,out):
    inputs=[];fc=[];lab=[]
    for k,(f,a,b,d,tempo) in enumerate(parts):
        inputs+=['-i',f]; chain=f"[{k}:a]aresample=44100,atrim={a}:{b},asetpts=N/SR/TB"+(f",atempo={tempo}" if tempo!=1 else "")+f",afade=t=in:d=0.02,adelay={int(d*1000)}:all=1[s{k}]"
        fc.append(chain); lab.append(f"[s{k}]")
    fc=";".join(fc)+";"+"".join(lab)+f"amix=inputs={len(parts)}:normalize=0,apad=whole_dur={TOTAL},atrim=0:{TOTAL}"
    subprocess.run(['ffmpeg','-v','error','-y',*inputs,'-filter_complex',fc,'-ac','1','-ar','44100',out],check=True)
track([(A+'bob.mp3',a,b,lines[i]['a'],T) for i,(a,b) in BOBSEG.items()],A+'track_bob.wav')
per={}
for i,(who,a,b) in NPCSEG.items(): per.setdefault(who,[]).append((A+who+'.mp3',a,b,lines[i]['a'],1))
mouths={}
for who,parts in per.items():
    track(parts,A+f'track_{who}.wav')
    ws=[]; [ws.extend({'text':w['w'],'type':'word','start':w['s'],'end':w['e']} for w in words[i]) for i,(wh,_,_) in NPCSEG.items() if wh==who]
    json.dump({'words':ws},open(A+f'words_{who}.json','w')); mouths[who]={'voice':A+f'track_{who}.wav','words':A+f'words_{who}.json'}
json.dump(mouths,open(A+'mouths.json','w'))
bw=[]; [bw.extend({'text':w['w'],'type':'word','start':w['s'],'end':w['e']} for w in words[i]) for i in BOBSEG]
json.dump({'words':bw},open(A+'words_bob.json','w'))
subprocess.run(['ffmpeg','-v','error','-y','-i',A+'track_bob.wav',*sum([['-i',A+f'track_{w}.wav'] for w in per],[]),'-filter_complex',f"amix=inputs={1+len(per)}:normalize=0",'-ac','1',A+'voices.wav'],check=True)
print('ok')
