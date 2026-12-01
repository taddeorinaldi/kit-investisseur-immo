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
LIB={'whoosh':lambda:whoosh(),'pop':lambda:pop(),'poplow':lambda:pop(380,900,0.11),'scrape':lambda:scrape(0.65),
     'toss':lambda:whoosh(0.5,300,1800),'splash':lambda:splash(),'splashs':lambda:splash(0.6),'crack':crack,
     'thud':lambda:thud(90,0.35,0.3),'thudbig':lambda:thud(55,0.6,0.6),'swish':lambda:whoosh(0.25,1500,5000),
     'ding':ding,'flutter':lambda:flutter(),'rope':lambda:rope()}
sea=lp(rng.standard_normal(N),500); sea/=np.abs(sea).max()
tt=np.arange(N)/SR; out+=sea*(0.6+0.4*np.sin(2*np.pi*tt/7.0))*0.05
for kind,t,g in spec['events']: add(LIB[kind](),t,g)
print('peak',float(np.abs(out).max()))
out=np.clip(out,-1,1)
with wave.open(sys.argv[1],'wb') as w:
    w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((out*32767).astype('<i2').tobytes())
