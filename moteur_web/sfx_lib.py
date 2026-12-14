import numpy as np, wave, sys
import json
spec=json.load(open(sys.argv[2]))
SR=44100; T=spec['total']; N=int(SR*T); OFF=spec.get('off',0)
rng=np.random.default_rng(7)
out=np.zeros(N)
def add(sig,t,g=1.0):
    i=int((t+OFF)*SR); j=min(N,i+len(sig)); out[i:j]+=sig[:j-i]*g
def env(n,a,d):
    e=np.ones(n); na=max(1,int(a*SR)); e[:na]=np.linspace(0,1,na); e*=np.exp(-np.arange(n)/SR/d) if d else 1; return e
def lp(x,c):  # one-pole lowpass
    a=np.exp(-2*np.pi*c/SR); y=np.zeros_like(x); s=0.0
    for i in range(len(x)): s=(1-a)*x[i]+a*s; y[i]=s
    return y
def bandsweep(n,f0,f1,q=0.15):
    # cheap sweep: lowpass noise with moving cutoff via blockwise
    x=rng.standard_normal(n); y=np.zeros(n); s=0.0; s2=0.0
    fs=np.linspace(f0,f1,n)
    for i in range(n):
        a=np.exp(-2*np.pi*fs[i]/SR); s=(1-a)*x[i]+a*s; s2=(1-a)*s+a*s2; y[i]=s-s2*0.6
    return y/ (np.abs(y).max()+1e-9)
def whoosh(d=0.38,f0=400,f1=3000):
    n=int(d*SR); y=bandsweep(n,f0,f1); e=np.sin(np.linspace(0,np.pi,n))**2; return y*e
def pop(f0=500,f1=1300,d=0.09):
    n=int(d*SR); t=np.arange(n)/SR; f=np.linspace(f0,f1,n); ph=2*np.pi*np.cumsum(f)/SR
    return np.sin(ph)*np.exp(-t/0.03)*np.minimum(1,t/0.003)
def thud(f=70,d=0.45,noise=0.4):
    n=int(d*SR); t=np.arange(n)/SR; ph=2*np.pi*np.cumsum(np.linspace(f*1.8,f,n))/SR
    return (np.sin(ph)*np.exp(-t/0.12) + noise*lp(rng.standard_normal(n),1500)*np.exp(-t/0.04)*3)
def splash(d=0.9):
    n=int(d*SR); t=np.arange(n)/SR; x=rng.standard_normal(n)
    y=lp(x,3500)-lp(x,300); return y*np.exp(-t/0.25)*np.minimum(1,t/0.01)*2.2
def crack():
    n=int(0.12*SR); t=np.arange(n)/SR; x=rng.standard_normal(n); y=x-lp(x,2000)
    return y*np.exp(-t/0.018)*1.6
def scrape(d=0.65):
    n=int(d*SR); t=np.arange(n)/SR; x=lp(rng.standard_normal(n),900)
    am=0.6+0.4*np.sign(np.sin(2*np.pi*22*t)); e=np.sin(np.linspace(0,np.pi,n))
    return x*am*e*3
def ding():
    n=int(1.6*SR); t=np.arange(n)/SR
    return (np.sin(2*np.pi*1318*t)*0.6+np.sin(2*np.pi*1975*t)*0.35+np.sin(2*np.pi*2637*t)*0.15)*np.exp(-t/0.45)*np.minimum(1,t/0.004)
def flutter(d=0.6):
    n=int(d*SR); t=np.arange(n)/SR; x=lp(rng.standard_normal(n),2500)
    am=0.5+0.5*np.abs(np.sin(2*np.pi*9*t)); return x*am*np.sin(np.linspace(0,np.pi,n))*3
def rope(d=1.6):
    n=int(d*SR); t=np.arange(n)/SR; x=lp(rng.standard_normal(n),1200)
    am=0.4+0.6*(np.sin(2*np.pi*6*t)>0.3); return x*am*np.minimum(1,t/0.05)*np.minimum(1,(d-t)/0.1)*2.5
def boom():
    n=int(1.3*SR); t=np.arange(n)/SR; ph=2*np.pi*np.cumsum(np.linspace(90,38,n))/SR
    return np.sin(ph)*np.exp(-t/0.35)*1.2 + lp(rng.standard_normal(n),900)*np.exp(-t/0.25)*5 + (rng.standard_normal(n))*np.exp(-t/0.015)*0.8
def clang():
    n=int(0.7*SR); t=np.arange(n)/SR
    y=sum(a*np.sin(2*np.pi*f*t)*np.exp(-t/d) for f,a,d in [(1870,.5,.35),(2650,.35,.25),(3920,.25,.18),(5210,.15,.1)])
    return (y+rng.standard_normal(n)*np.exp(-t/0.006)*0.6)*np.minimum(1,t/0.001)
def squawk():
    n=int(0.4*SR); t=np.arange(n)/SR; f=1300+900*np.sin(2*np.pi*3*t)+300*np.sin(2*np.pi*55*t)
    y=np.sign(np.sin(2*np.pi*np.cumsum(f)/SR))*0.5; return lp(y,4000)*np.sin(np.linspace(0,np.pi,n))**0.5*1.4
def cheer(d=1.8):
    n=int(d*SR); t=np.arange(n)/SR; x=lp(rng.standard_normal(n),2200)-lp(rng.standard_normal(n),400)
    am=0.6+0.4*np.abs(np.sin(2*np.pi*2.3*t)*np.sin(2*np.pi*3.7*t)); return x*am*np.minimum(1,t/0.15)*np.minimum(1,(d-t)/0.5)*3
def sparkle():
    out=np.zeros(int(1.0*SR))
    for i,f in enumerate([1568,2093,2637,3136]):
        n=int(0.5*SR); t=np.arange(n)/SR; i0=int(i*0.07*SR); out[i0:i0+n]+=np.sin(2*np.pi*f*t)*np.exp(-t/0.18)*0.5
    return out
def drums(spec):
    d=spec['drums']; bpm=d['bpm']; beat=60/bpm; t0=d['from']; t1=d['to']; g=d['gain']
    def kick():
        n=int(0.3*SR); t=np.arange(n)/SR; return np.sin(2*np.pi*np.cumsum(np.linspace(120,45,n))/SR)*np.exp(-t/0.12)
    def tom(f):
        n=int(0.25*SR); t=np.arange(n)/SR; return np.sin(2*np.pi*np.cumsum(np.linspace(f*1.3,f,n))/SR)*np.exp(-t/0.1)*0.7
    def snare():
        n=int(0.2*SR); t=np.arange(n)/SR; return (rng.standard_normal(n)-lp(rng.standard_normal(n),900))*np.exp(-t/0.06)*0.5
    k=0; t=t0
    while t<t1:
        step=k%8
        if step in (0,3,4): add(kick(),t-OFF,g)
        if step in (2,6): add(snare(),t-OFF,g*0.8)
        if step==7: add(tom(150),t-OFF,g); add(tom(110),t+beat/2-OFF,g)
        t+=beat/2; k+=1
def hiss(d=1.2):
    n=int(d*SR); t=np.arange(n)/SR; x=rng.standard_normal(n); y=x-lp(x,3000)
    crack=(rng.random(n)>0.996)*rng.standard_normal(n)*4
    return (y*0.5+crack)*np.minimum(1,t/0.05)*np.minimum(1,(d-t)/0.2)
def cough():
    out=np.zeros(int(0.7*SR))
    for k,t0 in enumerate([0.0,0.3]):
        n=int(0.18*SR); t=np.arange(n)/SR; x=rng.standard_normal(n); y=lp(x,1800)-lp(x,250)
        i=int(t0*SR); out[i:i+n]+=y*np.exp(-t/0.05)*np.minimum(1,t/0.005)*3
    return out
def step():
    n=int(0.12*SR); t=np.arange(n)/SR; return (np.sin(2*np.pi*np.cumsum(np.linspace(140,80,n))/SR)*0.6+lp(rng.standard_normal(n),900)*1.5)*np.exp(-t/0.03)
def knock():
    n=int(0.25*SR); t=np.arange(n)/SR
    return (np.sin(2*np.pi*520*t)*0.7+np.sin(2*np.pi*780*t)*0.4+lp(rng.standard_normal(n),3000)*0.6)*np.exp(-t/0.04)
def ghost(d=2.2):
    n=int(d*SR); t=np.arange(n)/SR; f=520+180*np.sin(2*np.pi*t/d*1.0)+12*np.sin(2*np.pi*6*t)
    return np.sin(2*np.pi*np.cumsum(f)/SR)*np.sin(np.linspace(0,np.pi,n))*0.6
def town(d):
    n=int(d*SR); t=np.arange(n)/SR; x=lp(rng.standard_normal(n),1200)-lp(rng.standard_normal(n),250)
    am=0.5+0.5*np.abs(np.sin(2*np.pi*0.7*t)*np.sin(2*np.pi*1.3*t+1)); return x*am*1.5
def gull():
    n=int(0.5*SR); t=np.arange(n)/SR; f=1800-900*t/0.5+120*np.sin(2*np.pi*14*t)
    return np.sin(2*np.pi*np.cumsum(f)/SR)*np.sin(np.linspace(0,np.pi,n))**2*0.5
def music(spec):
    m=spec['music']; beat=60/m['bpm']; e=beat/2; t=m['from']; g=m['gain']; bar=0
    def clave():
        n=int(0.08*SR); tt=np.arange(n)/SR; return np.sin(2*np.pi*2500*tt)*np.exp(-tt/0.015)
    def bongo(f):
        n=int(0.18*SR); tt=np.arange(n)/SR; return np.sin(2*np.pi*np.cumsum(np.linspace(f*1.25,f,n))/SR)*np.exp(-tt/0.06)
    def bass(f):
        n=int(0.35*SR); tt=np.arange(n)/SR; return (np.sin(2*np.pi*f*tt)+0.3*np.sin(4*np.pi*f*tt))*np.exp(-tt/0.18)*np.minimum(1,tt/0.01)
    roots=[110,146.8,164.8,110]
    while t<m['to']:
        for k in range(16):                     # 2 mesures en croches, clave son 3-2
            tk=t+k*e
            if tk>=m['to']: break
            if k in (0,3,6,10,12): add(clave(),tk-OFF,g*0.9)
            add(bongo(330 if k%2 else 250),tk-OFF,g*(0.5 if k%2 else 0.35))
            if k in (3,7,11,15): add(bass(roots[(bar+k//8)%4]),tk-OFF,g*1.1)
        t+=16*e; bar+=2
def boing():
    n=int(0.5*SR); t=np.arange(n)/SR; f=420-260*t/0.5+60*np.sin(2*np.pi*18*t)*np.exp(-t/0.25)
    return np.sin(2*np.pi*np.cumsum(f)/SR)*np.exp(-t/0.22)*0.9
def tick():
    n=int(0.04*SR); t=np.arange(n)/SR; return np.sin(2*np.pi*3200*t)*np.exp(-t/0.006)
def trombone():
    out=np.zeros(int(2.2*SR))
    for k,(f,d) in enumerate([(233,0.35),(220,0.35),(208,0.35),(196,1.0)]):
        n=int(d*SR); t=np.arange(n)/SR; fv=f*(1+0.012*np.sin(2*np.pi*5.5*t)*(k==3))
        y=sum(np.sin(2*np.pi*np.cumsum(fv)/SR*h)/h for h in range(1,7))*np.minimum(1,t/0.03)*np.minimum(1,(d-t)/0.08)
        i=int(sum(x[1] for x in [(233,0.35),(220,0.35),(208,0.35)][:k])*SR); out[i:i+n]+=lp(y,1400)*0.5
    return out
def clink():
    n=int(0.6*SR); t=np.arange(n)/SR; return sum(np.sin(2*np.pi*f*t)*np.exp(-t/d) for f,d in [(2400,.2),(3700,.12),(5200,.08)])*0.5
def fwoosh(d=1.1):  # embrasement : souffle grave qui monte + craquements
    n=int(d*SR); t=np.arange(n)/SR; x=lp(rng.standard_normal(n),900)*2.5
    e=np.minimum(1,t/0.06)*np.exp(-t/0.5); c=np.zeros(n)
    for k in rng.integers(0,n-800,26): c[k:k+300]+=rng.standard_normal(300)*np.exp(-np.arange(300)/60)
    return (x*e+c*0.6*np.exp(-t/0.8))*0.8
def crackle(d=2.0):  # feu qui crépite
    n=int(d*SR); t=np.arange(n)/SR; c=lp(rng.standard_normal(n),400)*0.5
    for k in rng.integers(0,n-600,int(d*30)): c[k:k+200]+=rng.standard_normal(200)*np.exp(-np.arange(200)/40)*rng.uniform(.3,1)
    return c*np.minimum(1,t/0.2)*np.minimum(1,(d-t)/0.3)*0.6
def bells(d=1.6):  # grelots de traîneau
    n=int(d*SR); out=np.zeros(n)
    for k in range(int(d*14)):
        i=int(k/14*SR+rng.uniform(0,0.02)*SR); m=int(0.18*SR); tt=np.arange(m)/SR; f=rng.choice([2900,3400,3900])
        y=(np.sin(2*np.pi*f*tt)+0.5*np.sin(2*np.pi*f*2.4*tt))*np.exp(-tt/0.05); j=min(n,i+m); out[i:j]+=y[:j-i]*(0.6+0.4*np.sin(np.pi*k/(d*14)))
    return out*0.35
LIB={'whoosh':lambda:whoosh(),'pop':lambda:pop(),'poplow':lambda:pop(380,900,0.11),'scrape':lambda:scrape(0.65),
     'toss':lambda:whoosh(0.5,300,1800),'splash':lambda:splash(),'splashs':lambda:splash(0.6),'crack':crack,
     'thud':lambda:thud(90,0.35,0.3),'thudbig':lambda:thud(55,0.6,0.6),'swish':lambda:whoosh(0.25,1500,5000),
     'ding':ding,'boing':boing,'tick':tick,'trombone':trombone,'clink':clink,'hiss':lambda:hiss(),'cough':cough,'step':step,'knock':knock,'ghost':lambda:ghost(),'gull':gull,'boom':boom,'clang':clang,'squawk':squawk,'cheer':lambda:cheer(),'sparkle':sparkle,'whiz':lambda:whoosh(0.35,2000,6000),'flutter':lambda:flutter(),'rope':lambda:rope(),'fwoosh':lambda:fwoosh(),'crackle':lambda:crackle(),'crackle4':lambda:crackle(4.0),'bells':lambda:bells()}
sea=lp(rng.standard_normal(N),500); sea/=np.abs(sea).max()
tt=np.arange(N)/SR; out+=sea*(0.6+0.4*np.sin(2*np.pi*tt/7.0))*0.05
for kind,t,g in spec['events']: add(LIB[kind](),t,g)
if 'drums' in spec: drums(spec)
if 'music' in spec: music(spec)
if 'town' in spec: add(town(spec['town'][1]-spec['town'][0]),spec['town'][0]-OFF,spec['town'][2])
print('peak',float(np.abs(out).max()))
pk=float(np.abs(out).max())
if pk>0.95: out*=0.95/pk   # pas d'écrêtage : on baisse tout plutôt que de saturer
out=np.clip(out,-1,1)
with wave.open(sys.argv[1],'wb') as w:
    w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((out*32767).astype('<i2').tobytes())
