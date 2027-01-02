# pelo.py id... : animali col pelo (lupo, yeti). Il corpo resta quello del modello, intero; si rifanno solo i legami con le ossa: testa, petto, braccia e gambe non si tirano piu' a vicenda
import numpy as np,sys,shutil,os
import ripara as rp
import scipy.sparse as sp
sm=lambda x,a,b:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1))
def seg(p,a,b):e=b-a;t=(p-a)@e/(e@e);q=np.clip(t,0,1);return np.linalg.norm(p-a-q[:,None]*e,axis=1),t*np.linalg.norm(e)
CFG=dict(mannaggia=dict(br=24,tor=(50,34),cop=(240,268),gi=12,ga=27),piumino=dict(br=30,tor=(66,50),cop=(240,272),gi=14,ga=36))
def fai(id):
    c=CFG[id];H,P,N,U,w0,I,X=rp.leggi(id,rp.O);J=np.array(H['J'],float);n=len(P);W=np.zeros((n,56));g=c['gi'];cx=J[0][0];by=J[0][1];zt=np.interp(P[:,1],[J[0][1],J[2][1]],[J[0][2],J[2][2]])
    te=sm(P[:,1],*c['cop']);hipy=(J[10][1]+J[13][1])/2
    # quanto un punto e' del braccio: distanza dal braccio contro distanza dal busto, ognuna misurata col suo spessore
    dt=np.hypot((P[:,0]-cx)/c['tor'][0],(P[:,2]-zt)/c['tor'][1]);gL=np.minimum(*[np.minimum(seg(P,J[a],J[a+1])[0],seg(P,J[a+1],J[a+2])[0]) for a in(10,13)])/c['ga'];dt=np.minimum(dt,np.where(P[:,1]<J[0][1]+12,gL,9.));br=np.zeros((n,2));catena=[]
    for s,(a,b,d) in enumerate(((4,5,6),(7,8,9))):
        lat=np.sign(J[a][0]-cx);d1,u1=seg(P,J[a],J[b]);d2,u2=seg(P,J[b],J[d]);m=J[d]+(J[d]-J[b])/np.linalg.norm(J[d]-J[b])*34;d3,u3=seg(P,J[d],m);da=np.minimum(np.minimum(d1/c['br'],d2/(c['br']*.86)),d3/(c['br']*.72));x=(P[:,0]-cx)*lat;ab=abs(J[a][0]-cx)
        k=sm(dt-da,-.35,.45);k=np.maximum(k,sm(x,ab+6,ab+18)*(P[:,1]>J[b][1]-8));xd=abs(J[d][0]-cx);k=np.maximum(k,sm(x,xd-20,xd-10)*(P[:,1]<J[d][1]+12));k*=sm(P[:,1],J[d][1]-80,J[d][1]-72);k*=sm(x,ab*.55,ab*.95);k[P[:,1]>c['cop'][1]]=0
        if id=='piumino':wa=w0[:,[a,b,d,50+s]+list(range(20+15*s,35+15*s))].sum(1);z_=sm(J[b][1]+25-P[:,1],0,20);k=k*(1-z_)+sm(wa,.25,.75)*z_
        br[:,s]=k
        e=sm(u1-np.linalg.norm(J[b]-J[a]),-g,g);e=np.where(d2<d1*.6,np.maximum(e,.5),e);p=sm(u2-np.linalg.norm(J[d]-J[b]),-7,7);catena.append((a,b,d,1-e,e*(1-p),e*p))
    gb=sm(hipy-P[:,1],-10,26)*(1-np.maximum(br[:,0],br[:,1]));sx=sm((P[:,0]-cx)*np.sign(J[10][0]-cx),-5,5)
    for(a,b,d),q in(((10,11,12),sx),((13,14,15),1-sx)):
        kn=sm(J[b][1]-P[:,1],-g,g);an=sm(J[d][1]+6-P[:,1],-7,7);W[:,a]+=gb*q*(1-kn);W[:,b]+=gb*q*kn*(1-an);W[:,d]+=gb*q*kn*an
    for s,(a,b,d,wa,wb,wd) in enumerate(catena):k=br[:,s]*(1-te*(1-sm(np.abs(P[:,0]-cx),30,48)));W[:,a]+=k*wa;W[:,b]+=k*wb;W[:,d]+=k*wd
    r=np.clip(1-W.sum(1),0,1);k3=te;W[:,3]+=r*k3;r*=1-k3;v=sm(P[:,1],by+4,by+40);W[:,1]+=r*v;W[:,0]+=r*(1-v)
    # liscia un poco sulla pelle saldata
    gs,ng=rp.salda(P,I);f=gs[I];e=np.vstack([f[:,[0,1]],f[:,[1,2]],f[:,[2,0]]]);A=sp.coo_matrix((np.ones(len(e)*2),(np.r_[e[:,0],e[:,1]],np.r_[e[:,1],e[:,0]])),(ng,ng)).tocsr();A.data[:]=1;dg=np.asarray(A.sum(1)).ravel()+1e-9;G=np.zeros((ng,56));cn=np.bincount(gs,minlength=ng);np.add.at(G,gs,W);G/=np.maximum(cn,1)[:,None]
    for _ in range(10):G=.5*G+.5*(A@G)/dg[:,None]
    W=G[gs];W[W<.02]=0;W/=W.sum(1,keepdims=True)
    # membrane fra pezzi lontani (braccio-fianco, gamba-gamba): via
    T=W[I];df=np.max([np.abs(T[:,i]-T[:,j]).sum(1) for i,j in((0,1),(1,2),(2,0))],0);via=df>.95;I=I[~via]
    for k in 'c n m k2'.split():shutil.copy(f'{rp.O}{id}_{k}.webp',f'{rp.L}{id}_{k}.webp')
    shutil.copy(f'{rp.O}{id}_u.gz',f'{rp.L}{id}_u.gz');H['J']=J.tolist();rp.scrivi(id,H,P,N,U,W,I,X);print(id,'membrane tolte',int(via.sum()),'facce',len(I),np.bincount(W.argmax(1),minlength=16)[:16].tolist())

def rivesti(id):
    """dove il modello era a contatto con se stesso la pelle e' nuda e liscia: ci si porta il pelo dalla parte opposta dello stesso pezzo"""
    import cv2
    from PIL import Image
    from scipy.spatial import cKDTree
    from scipy.ndimage import distance_transform_edt as edt
    H,P,N,U,w,I,X=rp.leggi(id,rp.L);J=np.array(H['J'],float);T=np.asarray(Image.open(f'{rp.O}{id}_c.webp').convert('RGB'));h,l=T.shape[:2];g=cv2.cvtColor(T,cv2.COLOR_RGB2GRAY).astype(np.float32);k=(int(l/2048*19)|1,)*2;m=cv2.blur(g,k);st=np.sqrt(np.maximum(cv2.blur(g*g,k)-m*m,0))
    a=np.linalg.norm(np.cross(P[I[:,1]]-P[I[:,0]],P[I[:,2]]-P[I[:,0]]),axis=1)+1e-9;r=np.random.RandomState(0);M=9000000;q=r.choice(len(I),M,p=a/a.sum());b=r.dirichlet((1,1,1),M).astype(np.float32);p=np.einsum('nk,nkc->nc',b,P[I[q]].astype(np.float32));u=np.einsum('nk,nkc->nc',b,U[I[q]].astype(np.float32));nn_=np.einsum('nk,nkc->nc',b,N[I[q]].astype(np.float32));mb=w[I[q,0]].argmax(1)
    x=np.clip((u[:,0]*l).astype(int),0,l-1);y=np.clip(((1-u[:,1])*h).astype(int),0,h-1);s=st[y,x];c=T[y,x].astype(float);CAT={0:(0,2),1:(0,2),4:(4,5),5:(5,6),7:(7,8),8:(8,9),10:(10,11),11:(11,12),13:(13,14),14:(14,15)}
    ros=(c[:,0]>c[:,2]*1.5)&(c[:,0]>90);ok=np.isin(mb,list(CAT))&~ros;nudo=ok&((s<SOGLIA[id][0])|(c[:,0]-c[:,2]>SOGLIA[id][2])|(c.max(1)<SOGLIA[id][3]));pelo=ok&(s>SOGLIA[id][1])&(c[:,0]-c[:,2]<SOGLIA[id][2]*.6)&(c.max(1)>SOGLIA[id][3]*1.3)
    # la macchia si allarga di poco, cosi' non resta il bordo
    tn=cKDTree(p[nudo][::7]);j=np.flatnonzero(ok&~nudo);d,_=tn.query(p[j],distance_upper_bound=2.2,workers=-1);nudo[j[np.isfinite(d)]]=1;pelo&=~nudo
    src=np.full(M,-1);
    for o,(A_,B_) in CAT.items():
        z=np.flatnonzero(nudo&(mb==o));fo=np.flatnonzero(pelo&np.isin(mb,[0,1] if o<2 else [o]))
        if not len(z) or len(fo)<500:continue
        e=J[B_]-J[A_];e/=np.linalg.norm(e);v=p[z]-J[A_];uu=v@e;ra=v-uu[:,None]*e;rr=np.linalg.norm(ra,axis=1)
        if o<2:an=np.arctan2(ra[:,0],ra[:,2]);an2=np.where(np.abs(an)<1.6,an*.35,np.sign(an)*(np.pi-(np.pi-np.abs(an))*.35));t_=J[A_]+uu[:,None]*e+rr[:,None]*np.stack([np.sin(an2),0*an2,np.cos(an2)],1)
        else:t_=J[A_]+uu[:,None]*e-ra
        fo=fo[::2];_,ii=cKDTree(p[fo]).query(t_,workers=-1);src[z]=fo[ii]
    z=np.flatnonzero(src>=0);f=src[z]
    for kk in 'cn':
        im=np.asarray(Image.open(f'{rp.O}{id}_{kk}.webp').convert('RGB')).copy();hh,ll=im.shape[:2];xa=np.clip((u[:,0]*ll).astype(int),0,ll-1);ya=np.clip(((1-u[:,1])*hh).astype(int),0,hh-1);val=im[ya[f],xa[f]];tocca=np.zeros((hh,ll),bool);tocca[ya[z],xa[z]]=1;nuovo=im.copy();nuovo[ya[z],xa[z]]=val;zona=cv2.morphologyEx(tocca.astype(np.uint8),cv2.MORPH_CLOSE,np.ones((5,5),np.uint8))>0;ix=edt(~tocca,return_distances=False,return_indices=True);nuovo[zona]=nuovo[ix[0],ix[1]][zona];Image.fromarray(nuovo).save(f'{rp.L}{id}_{kk}.webp',quality=90,method=4)
    print(id,'pelle nuda coperta',round(100*len(z)/M,1),'%')
SOGLIA=dict(piumino=(8,14,24,72),mannaggia=(4,9,40,0))
if __name__=='__main__':
    for i in sys.argv[1:]:fai(i);(rivesti(i) if i=='piumino' else 0)
