# invecchia una battuta già registrata: tremolio, fiato, gola più stretta, parlata più lenta, qualche incrinatura. Niente viene rigenerato
import numpy as np,pyworld as pw
from scipy.ndimage import gaussian_filter1d
SR=44100
# forza 0-1, semitoni, gola (sotto 1 = più corta e nasale nei timbri scuri), lentezza
VECCHI={'teresa':(.75,-3.4,.985,1.07),'teresa_n':(.45,-.5,.99,1.02),'bacchetta':(.75,-2.2,.99,1.06),'remo':(.8,.5,.97,1.10),'galassia':(.85,0,.965,1.12),'gino':(.6,.2,.98,1.05),'direttore':(.45,.6,.985,1.03),'ada':(.35,-.6,.99,1.02)}
def vecchio(k,s):
    if k not in VECCHI:return s
    fz,st,go,le=VECCHI[k];r=np.random.default_rng(abs(hash((k,len(s))))%2**32);x=np.ascontiguousarray(s,dtype=np.float64);P=5.0
    f,t=pw.harvest(x,SR,f0_floor=60,f0_ceil=900,frame_period=P);f=pw.stonemask(x,f,t,SR);sp=pw.cheaptrick(x,f,t,SR);ap=pw.d4c(x,f,t,SR);n=len(f)
    # più lento
    m=max(4,int(n*le));q=np.linspace(0,n-1,m);i=np.minimum(q.astype(int),n-2);u=(q-i)[:,None];v=f[np.round(q).astype(int)];sp=sp[i]*(1-u)+sp[i+1]*u;ap=ap[i]*(1-u)+ap[i+1]*u
    T=np.arange(m)*P/1000
    trem=np.sin(2*np.pi*(5.1*T+.35*np.sin(2*np.pi*.7*T))+r.random()*6)
    rug=gaussian_filter1d(r.standard_normal(m),1.0)*1.6;der=gaussian_filter1d(r.standard_normal(m),22)*6
    v=np.where(v>0,v*2**((st+fz*(.62*trem+.30*rug+.35*der))/12),0)
    # la voce non regge le note alte: si schiacciano
    med=np.median(v[v>0]) if (v>0).any() else 1;hi=v>med;v[hi]=med*(v[hi]/med)**(1-.35*fz)
    # incrinature: per un istante salta all'ottava sotto o perde il suono
    for _ in range(r.poisson(.9*fz*m*P/1000)):
        c=r.integers(0,m);w=r.integers(4,11);v[c:c+w]*=.5 if r.random()<.7 else 0
    # gola: formanti appena spostate; fiato: più aria sopra i 1500 Hz
    F=sp.shape[1];ix=np.clip(np.arange(F)*go,0,F-1.001);j=ix.astype(int);z=ix-j;sp=sp[:,j]*(1-z)+sp[:,j+1]*z
    fr=np.linspace(0,SR/2,F);air=fz*(.16+.40/(1+np.exp(-(fr-1700)/500)));ap=np.clip(ap+(1-ap)*air*(1+.35*np.clip(gaussian_filter1d(r.standard_normal(m),4)*2,-1,1))[:,None],1e-6,1-1e-6)
    y=pw.synthesize(v,np.ascontiguousarray(sp),np.ascontiguousarray(ap),SR,P);a=1+fz*.16*np.sin(2*np.pi*5.1*np.arange(len(y))/SR+1.1);y*=a
    e0=np.sqrt((x**2).mean());e1=np.sqrt((y**2).mean())+1e-9;y*=e0*np.sqrt(len(x)/len(y))*1.02/e1;p=abs(y).max();return y*(.95/p) if p>.95 else y
