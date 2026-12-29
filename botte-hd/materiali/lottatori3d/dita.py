# dita.py id... : ossa delle dita (20+15*mano+3*dito+falange) e torsione dell'avambraccio (50,51) -> ossa/<id>_dita.npz
import sys,json,numpy as np
from ossa import Q,seg,ss,nz
def fai(id):
    O=np.load(Q+f'ossa/{id}.npz');P,F,W,J=O['P'].astype(float),O['F'],O['W'].astype(float),O['J'];M=json.load(open(Q+f'giunti/{id}_mani.json'));A=json.load(open(Q+'aggiusta.json')).get(id,{});W2=np.zeros((len(P),52));W2[:,:20]=W;D=[]
    for h,s in enumerate((4,7)):
        r=M[str(s)];p=np.array(r['p']);E,C=J[s+1],J[s+2];u=nz(C-E);hw=W[:,s+2];ok=r['c'][0]>.2 and not A.get('nodita')
        side=1 if s==4 else -1
        if ok:
            # profondita': le dita devono stare dentro la mano vera
            q=P[(hw>.6)];cen=np.median(q,0);p[:,2]+=cen[2]-np.median(p[5:,2])
            zr=np.quantile(q[:,2],[.03,.97]);p[:,2]=np.clip(p[:,2],zr[0]+1,zr[1]-1)
            n=-side*np.cross(p[5]-p[0],p[17]-p[0]);n=nz(n)
        else:n=np.array([-side*.8,0,.6]);n=nz(n-u*(n@u))
        # torsione del polso distribuita sull'avambraccio
        t=np.clip(((P-E)@u)/np.linalg.norm(C-E),0,1);k=ss(.15,.95,t)*W[:,s+1];W2[:,s+1]-=k;W2[:,50+h]+=k
        if ok:
            ds=[];pa=[]
            for b in range(5):
                c=[p[1+b*4+i] for i in range(4)];c[3]=c[3]+(c[3]-c[2])*.4;dd=np.stack([seg(P,c[i],c[i+1])[0] for i in range(3)],1);i=dd.argmin(1);ds.append(dd.min(1));tt=np.stack([seg(P,c[i],c[i+1])[1] for i in range(3)],1);L=[np.linalg.norm(c[i+1]-c[i]) for i in range(3)];cu=np.r_[0,np.cumsum(L)];lo=cu[i]+np.take_along_axis(tt,i[:,None],1)[:,0]*np.array(L)[i]
                d0=nz(c[1]-c[0]);lo=np.where(i==0,(P-c[0])@d0,lo);w=np.stack([ss(-2.2,1.6,lo)*(1-ss(cu[1]-1.3,cu[1]+1.3,lo)),ss(cu[1]-1.3,cu[1]+1.3,lo)*(1-ss(cu[2]-1.2,cu[2]+1.2,lo)),ss(cu[2]-1.2,cu[2]+1.2,lo)],1);pa.append(w)
            ds=np.stack(ds,1);palm=np.minimum.reduce([seg(P,p[0],p[j])[0] for j in(1,5,9,13,17)]+[seg(P,p[5+4*j],p[9+4*j])[0] for j in range(3)]);g=np.exp(-((ds-ds.min(1,keepdims=True))/.9)**2);g/=g.sum(1,keepdims=True);free=1-ss(-.5,1.2,ds.min(1)-palm-1.5)
            for b in range(5):
                for i in range(3):W2[:,20+15*h+3*b+i]=hw*free*g[:,b]*pa[b][:,i]
            W2[:,s+2]=hw-W2[:,20+15*h:35+15*h].sum(1)
        D.append(dict(ok=bool(ok),p=p.tolist(),n=n.tolist()))
    np.savez_compressed(Q+f'ossa/{id}_dita.npz',W=W2.astype(np.float32),D=np.array(json.dumps(D)));print(id,[d['ok'] for d in D],flush=1)
for i in sys.argv[1:]:fai(i)
