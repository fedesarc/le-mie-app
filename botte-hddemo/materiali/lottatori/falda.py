# falda.py galassia : una veste intera sotto quella strappata, dai fianchi all'orlo, che segue le gambe come la veste vera. Dopo vesti.py
import numpy as np,sys
sys.path.insert(0,'/home/claude/base')
import ripara as rp
from PIL import Image
from scipy.spatial import cKDTree
from scipy.ndimage import gaussian_filter as gf
for id in sys.argv[1:]:
    H,P,N,U,w,I,X=rp.leggi(id,rp.L);J=np.array(H['J']);hy=(J[10][1]+J[13][1])/2;cx=(J[10][0]+J[13][0])/2;cz=(J[10][2]+J[13][2])/2
    sc=w[:,[12,15]].sum(1)>.3;q=(P[:,1]<hy+10)&(P[:,1]>16)&~sc&(w[:,[4,5,6,7,8,9]].sum(1)<.1);Q=P[q];n,m=64,26;y1,y0=hy+16,np.quantile(Q[:,1],.02)+5;a=(np.arctan2(Q[:,0]-cx,Q[:,2]-cz)+np.pi)/(2*np.pi)*n;v=(y1-Q[:,1])/(y1-y0)*(m-1);r=np.hypot(Q[:,0]-cx,Q[:,2]-cz)
    R=np.full((m,n),np.nan)
    for j in range(m):
        for i in range(n):
            d=np.minimum((a-i)%n,(i-a)%n);z=(d<1.2)&(np.abs(v-j)<1.2)
            if z.sum()>2:R[j,i]=np.quantile(r[z],.6)
    for j in range(m):
        k=np.flatnonzero(np.isfinite(R[j]))
        if len(k)>4:R[j]=np.interp(np.arange(n),np.r_[k-n,k,k+n],np.tile(R[j,k],3))
    R=np.where(np.isfinite(R),R,np.nanmedian(R));
    for j in range(1,m):R[j]=np.maximum(R[j],R[j-1]*.97)
    me=np.median(R,1,keepdims=True);R=np.clip(R,me*.42,me*1.14);fi=np.linalg.norm(J[10]-J[13])/2+15;ti=np.arange(n)/n*2*np.pi-np.pi;fi=fi*np.sqrt(np.sin(ti)**2+(.62*np.cos(ti))**2)[None];k=np.clip(np.arange(m)/9,0,1)[:,None];R=np.minimum(R,(fi+(R-fi)*(k*k*(3-2*k))));R=gf(R,(1.5,2.4),mode=('nearest','wrap'))-2.2
    i,j=np.meshgrid(np.arange(n),np.arange(m));t=i/n*2*np.pi-np.pi;y=y1+(y0-y1)*j/(m-1);V=np.stack([cx+np.sin(t)*R,y,cz+np.cos(t)*R],2).reshape(-1,3);f=[]
    for b in range(m-1):
        for c in range(n):d=(c+1)%n;f+=[[b*n+c,(b+1)*n+c,b*n+d],[b*n+d,(b+1)*n+c,(b+1)*n+d]]
    f=np.array(f);nn=np.cross(V[f[:,1]]-V[f[:,0]],V[f[:,2]]-V[f[:,0]]);nv=np.zeros_like(V)
    for k in range(3):np.add.at(nv,f[:,k],nn)
    nv/=np.linalg.norm(nv,axis=1,keepdims=True)+1e-9;o=np.stack([np.sin(t),0*t,np.cos(t)],2).reshape(-1,3)
    if (nv*o).sum()<0:f=f[:,[0,2,1]];nv=-nv
    d,k=cKDTree(Q).query(V,k=40);e=np.exp(-(d/14)**2)+1e-6;e/=e.sum(1,keepdims=True);W=np.einsum('nk,nkb->nb',e,w[q][k])
    # si smussa: la stoffa passa liscia da una gamba all'altra
    W=W.reshape(m,n,-1);W=gf(W,(1.2,2.2,0),mode=('nearest','wrap','nearest')).reshape(m*n,-1);W/=W.sum(1,keepdims=True)
    T=np.asarray(Image.open(f'{rp.L}{id}_c.webp').convert('RGB')).astype(float);h,l=T.shape[:2];u=U[q];px=T[np.clip(((1-u[:,1])*h).astype(int),0,h-1),np.clip((u[:,0]*l).astype(int),0,l-1)];g=np.abs(px-np.median(px,0)).sum(1);z=u[np.argsort(g)[len(g)//20]];uv=z+np.stack([np.sin(t*9)*.0012,0*t],2).reshape(-1,2)
    # fodera chiara o mai dipinta: diventa stoffa scura, l'oro dei bordi resta
    U=U.copy();qi=np.flatnonzero(q);ch=(px.max(1)>95)&(px[:,0]-px[:,2]<38);U[qi[ch]]=z
    b=len(P);rp.scrivi(id,H,np.vstack([P,V]),np.vstack([N,nv]),np.vstack([U,uv]),np.vstack([w,W]),np.vstack([I,f+b]),None if X is None else np.vstack([X,np.zeros((len(V),4),X.dtype)]));print(id,'falda',len(f))
