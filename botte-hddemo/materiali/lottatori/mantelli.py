# mantelli.py id... : mantelli (foglio dietro la schiena) e code (catena di nodi) rifatti come pezzi a parte, che il gioco simula (STOFFE in fisica3.js). Dopo vesti.py, gengive.py e colli.py
import numpy as np,sys,cv2,gzip,struct,json,os
import ripara as rp
from PIL import Image
from scipy.ndimage import gaussian_filter1d as g1,gaussian_filter as gf,distance_transform_edt as edt
from scipy.spatial import cKDTree
Q=lambda a,q:np.quantile(a,q) if len(a)>20 else np.nan
def piene(a):i=np.arange(len(a));k=np.isfinite(a);return np.interp(i,i[k],a[k])
def campioni(id,M=5000000):
    Ho,Po,No,Uo,wo,Io,_=rp.leggi(id,rp.O);a=np.linalg.norm(np.cross(Po[Io[:,1]]-Po[Io[:,0]],Po[Io[:,2]]-Po[Io[:,0]]),axis=1)+1e-9;rs=np.random.RandomState(0);k=rs.choice(len(Io),M,p=a/a.sum());b=rs.dirichlet((1,1,1),M).astype(np.float32);p=np.einsum('nk,nkc->nc',b,Po[Io[k]].astype(np.float32));u=np.einsum('nk,nkc->nc',b,Uo[Io[k]].astype(np.float32));return p,u,prendi(f'{rp.O}{id}_c.webp',u).astype(float)
def prendi(f,u):T=np.asarray(Image.open(f).convert('RGB'));h,l=T.shape[:2];return T[np.clip(((1-u[:,1])*h).astype(int),0,h-1),np.clip((u[:,0]*l).astype(int),0,l-1)]
def piega(V,nn,chiuso):
    mm=len(V)//nn;f=[]
    for i in range(mm-1):
        for j in range(nn-1):q=i*nn+j;f+=[[q,q+nn,q+1],[q+1,q+nn,q+nn+1]]
    f=np.array(f);fn=np.cross(V[f[:,1]]-V[f[:,0]],V[f[:,2]]-V[f[:,0]]);nv=np.zeros_like(V)
    for q in range(3):np.add.at(nv,f[:,q],fn)
    if chiuso:nv=nv.reshape(mm,nn,3);x=nv[:,0]+nv[:,-1];nv[:,0]=nv[:,-1]=x;nv=nv.reshape(-1,3)
    return f,rp.nz(nv)
def aggiungi(id,a,t,pr,u,V,nv,f,uv,we,butta,cod):
    """a,t: posto di ogni campione nella fascia; pr: chi sta sopra vince"""
    W,Hh=2048,1024;px=np.clip((a*W).astype(int),0,W-1);py=np.clip((t*Hh).astype(int),0,Hh-1);o=np.argsort(pr,kind='stable');bu=np.ones((Hh,W),bool);bu[py[o],px[o]]=0;ix=edt(bu,return_distances=False,return_indices=True);due=os.path.exists(f'{rp.L}{id}_c2.webp')
    for k in('c','n','m','k2'):
        if k=='n':ti=np.full((Hh,W,3),(127,127,255),np.uint8)
        else:ti=np.zeros((Hh,W,3),np.uint8);ti[py[o],px[o]]=prendi(f'{rp.O}{id}_{k}.webp',u[o]);ti=cv2.medianBlur(ti[ix[0],ix[1]],3)
        for suf in(('','2') if due and k in 'cm' else ('',)):
            F_=f'{rp.L}{id}_{k}{suf}.webp';im=np.asarray(Image.open(F_).convert('RGB'));h,l=im.shape[:2];assert abs(h/l-2)<.01,(id,k,im.shape);Image.fromarray(np.vstack([im,cv2.resize(ti,(l,l//2),interpolation=cv2.INTER_AREA)])).save(F_,quality=90,method=4)
    H,P,N,U,w,I,X=rp.leggi(id,rp.L);I=I[~butta(H,P,U,w,I)];U=U.copy();U[:,1]=U[:,1]*.8+.2;uv=uv.copy();uv[:,1]*=.2;X=np.zeros((len(P),4),np.uint8) if X is None else X;Xn=np.zeros((len(V),4),np.uint8);Xn[:,2]=255;H['J']=np.array(H['J']).tolist();H['gonna']=1;b=len(P)
    rp.scrivi(id,H,np.vstack([P,V]),np.vstack([N,nv]),np.vstack([U,uv]),np.vstack([w,we]),np.vstack([I,f+b]),np.vstack([X,Xn]))
    F_=rp.L+id+'_u.gz';b=gzip.open(F_).read();hl=struct.unpack('<I',b[:4])[0];Hu=json.loads(b[4:4+hl]);z_=bytearray(b);o_=4+hl
    for q_ in Hu['pezzi']:
        if 'U' in q_:a0,ty,c0=q_['U'];u_=np.frombuffer(b,'<'+ty,c0,o_+a0).reshape(-1,2).copy();u_[:,1]=u_[:,1]*.8+.2;z_[o_+a0:o_+a0+c0*4]=u_.astype('<f4').tobytes()
    open(F_,'wb').write(gzip.compress(bytes(z_),6))
TINTA=dict(bislacco=lambda c:(c[:,0]>c[:,1]*1.9)&(c[:,0]>38),colombella=lambda c:(c[:,0]>c[:,2]*1.22)&(c[:,1]>c[:,2]*1.02)&(c[:,0]>95),mascella=lambda c:(c[:,0]>c[:,2]*1.25)&(c[:,0]>90))
def mantello(id,yt=236):
    p,u,c=campioni(id);J=np.array(rp.leggi(id,rp.O)[0]['J']);cz=J[0][2];k=TINTA[id](c)&(p[:,1]<yt+1)&(p[:,1]>42)&(p[:,2]<cz-4);p=p[k];u=u[k]
    n,m=72,56;ys=np.linspace(yt,p[:,1].min(),m*2+1);iy=np.clip(((yt-p[:,1])/(yt-ys[-1])*m*2).astype(int),0,m*2-1);xl=np.array([Q(p[iy==i,0],.006) for i in range(m*2)]);xr=np.array([Q(p[iy==i,0],.994) for i in range(m*2)]);xl,xr=g1(piene(xl),5),g1(piene(xr),5)
    yq=(ys[1:]+ys[:-1])/2;L=lambda y:np.interp(-y,-yq,xl);R=lambda y:np.interp(-y,-yq,xr);s=(p[:,0]-L(p[:,1]))/(R(p[:,1])-L(p[:,1]));v=(s>=0)&(s<1);p,u,s=p[v],u[v],s[v]
    # orlo di ogni colonna
    ic=np.minimum((s*n).astype(int),n-1);yo=g1(piene(np.array([Q(p[ic==i,1],.004) for i in range(n)])),2);yf=lambda s:np.interp(s*n-.5,np.arange(n),yo);t=(yt-p[:,1])/(yt-yf(s));v=(t>=0)&(t<1);p,u,s,t=p[v],u[v],s[v],t[v]
    ce=(t*m*2).astype(int)*n*2+(s*n*2).astype(int);o=np.argsort(-p[:,2],kind='stable');z=np.full(m*n*4,np.nan);z[ce[o]]=p[o,2];z=z.reshape(m*2,n*2);ix=edt(~np.isfinite(z),return_distances=False,return_indices=True);z=z[ix[0],ix[1]];z=cv2.medianBlur(z.astype(np.float32),5);z=gf(z,1.3,mode='nearest')
    sg,tg=np.linspace(0,1,n+1),np.linspace(0,1,m+1);S,T=np.meshgrid(sg,tg);Y=yt-(yt-yf(sg))*T;Z=cv2.remap(z.astype(np.float32),(S*n*2-.5).astype(np.float32),(T*m*2-.5).astype(np.float32),cv2.INTER_LINEAR,borderMode=cv2.BORDER_REPLICATE)
    V=np.stack([L(Y)+(R(Y)-L(Y))*S,Y,Z-.4],2).reshape(-1,3);f,nv=piega(V,n+1,0)
    if nv[:,2].mean()>0:f=f[:,[0,2,1]];nv=-nv
    uv=np.stack([S*.998+.001,(1-T)*.994+.003],2).reshape(-1,2);we=np.zeros((len(V),56));we[:,1]=1;kt=cKDTree(V)
    def butta(H,P,U,w,I):
        tc=P[I].mean(1);ve=U[I][:,:,1].min(1)>=.5;cc=prendi(f'{rp.L}{id}_c.webp',U[I].mean(1)*[1,.8]+[0,.2]).astype(float);d=kt.query(tc)[0];ca=TINTA[id](cc)&(tc[:,2]<cz+14);la=np.linalg.norm(P[I]-P[np.roll(I,1,1)],axis=2).max(1);tes=w[I][:,:,[2,3]].sum(2).mean(1)>.5;pi=w[I][:,:,[12,15]].sum(2).mean(1)>.6
        return ve&~tes&(((tc[:,1]<yt-2)&~pi&(ca|(d<9)|(tc[:,2]<cz-14)))|(tc[:,1]<70)&((la>26)|~pi))
    aggiungi(id,s,t,-p[:,2],u,V,nv,f,uv,we,butta,0);print(id,'mantello',len(f),'orlo',yo.min().round(),yo.max().round(),'z',V[:,2].min().round(),V[:,2].max().round(),flush=True)
def coda_liscia(id):
    """gatto: un tubo di pelo nuovo lungo l'asse della coda vecchia"""
    p,u,c=campioni(id);J=np.array(rp.leggi(id,rp.O)[0]['J']);cx=J[0][0];g=(np.abs(p[:,0]-cx)<17)&(p[:,1]<J[0][1]+12)&TINTA[id](c);B=p[g];zi=lambda y:np.interp(y,[20,60,110,150,170],ZC);ZC=[-22,-16,-6,-1,-1];g&=p[:,2]<zi(p[:,1]);p,u=p[g],u[g];a_=p[p[:,1]>J[0][1]+4].mean(0);b_=p[p[:,1]<np.quantile(p[:,1],.02)].mean(0);ax=b_-a_;l=np.linalg.norm(ax);ax/=l;t=(p-a_)@ax/l;n,m=40,64
    CE=np.array([[(Q(p[np.abs(t-x)<.025][:,i],.02)+Q(p[np.abs(t-x)<.025][:,i],.98))/2 for i in range(3)] for x in np.linspace(0,1,25)]);CE=np.stack([g1(piene(CE[:,i]),1.5,mode='nearest') for i in range(3)],1);cen=lambda x:np.stack([np.interp(x,np.linspace(0,1,25),CE[:,i]) for i in range(3)],-1)
    e1=rp.nz(np.cross(ax,[1.,0,0]));e1=e1 if e1[2]<0 else -e1;e2=np.cross(ax,e1);d=p-cen(t);d-=(d@ax)[:,None]*ax;r=np.hypot(d@e1,d@e2);A=(np.arctan2(d@e2,d@e1)/(2*np.pi))%1;v=(t>=0)&(t<1)&(r<16);p,u,t,r,A=p[v],u[v],t[v],r[v],A[v]
    rt=g1(piene(np.array([Q(r[np.abs(t-x)<.02],.7) for x in np.linspace(0,1,m+1)])),2);tg=np.linspace(0,1,m+1);rt=np.maximum(rt,5)*np.sqrt(np.clip((1.012-tg)/.05,0,1));ag=np.linspace(0,1,n+1);C_=cen(tg);V=(C_[:,None]+rt[:,None,None]*(np.cos(ag*2*np.pi)[None,:,None]*e1+np.sin(ag*2*np.pi)[None,:,None]*e2)).reshape(-1,3);f,nv=piega(V,n+1,1);fu=V-np.repeat(C_,n+1,0)
    if (nv*fu).sum()<0:f=f[:,[0,2,1]];nv=-nv
    uv=np.stack([np.tile(ag,m+1)*.998+.001,(1-np.repeat(tg,n+1))*.994+.003],1);we=np.zeros((len(V),56));we[:,0]=1
    def butta(H,P,U,w,I):
        tc=P[I].mean(1);ve=U[I][:,:,1].min(1)>=.5;tes=w[I][:,:,[2,3]].sum(2).mean(1)>.5;pi=w[I][:,:,[12,15]].sum(2).mean(1)>.6;cc=prendi(f'{rp.L}{id}_c.webp',U[I].mean(1)*[1,.8]+[0,.2]).astype(float);ma=w[I][:,:,[6,9]+list(range(20,50))].sum(2).mean(1)>.3;la=np.linalg.norm(P[I]-P[np.roll(I,1,1)],axis=2).max(1)
        return ve&~tes&~ma&(tc[:,1]<J[0][1]+14)&((TINTA[id](cc)&(cc[:,0]<cc[:,1]*2.2)&(~pi|(cc[:,0]>cc[:,2]*1.5)&(cc[:,0]>110)))|(tc[:,2]<zi(tc[:,1]))&~pi|(pi&(la>26)))
    aggiungi(id,A,t,r,u,V,nv,f,uv,we,butta,1);print(id,'coda',len(f),'raggi',rt[::12].round(1).tolist(),'da',a_.round(),'a',b_.round(),flush=True)
def coda_sua(id):
    """drago: la sua coda con le punte resta, ma segue la catena e non piu' le gambe"""
    Ho,Po,No,Uo,wo,Io,_=rp.leggi(id,rp.O);J=np.array(Ho['J']);T=Po[Io];tc=T.mean(1);c=prendi(f'{rp.O}{id}_c.webp',Uo[Io].mean(1)).astype(float);sa=(c.max(1)-c.min(1))/np.maximum(c.max(1),1);zi=np.interp(tc[:,1],[0,40,90,140],[-2,-4,-2,4]);g=(tc[:,1]<J[0][1]+14)&(tc[:,2]<zi)&(sa>.22);la=np.linalg.norm(T-np.roll(T,1,1),axis=2).max(1);g&=la<32
    gs,ng=rp.salda(Po,Io);f=gs[Io[g]];l=rp.componenti(np.ones(ng,bool),np.vstack([f[:,[0,1]],f[:,[1,2]]]),ng);q=np.bincount(l[f[:,0]]);ok=q[l[f[:,0]]]>24;k=np.flatnonzero(g)[ok];ut,iv=np.unique(Io[k],return_inverse=True);V=Po[ut]
    H,P,N,U,w,I,X=rp.leggi(id,rp.L);tm=P[I].mean(1);ve=U[I][:,:,1].min(1)>=.5;zi=np.interp(tm[:,1],[0,40,90,140],[-2,-4,-2,4]);bu=ve&(tm[:,1]<J[0][1]+14)&(tm[:,2]<zi+3);pi=w[I][:,:,[12,15]].sum(2).mean(1)>.6;l2=np.linalg.norm(P[I]-P[np.roll(I,1,1)],axis=2).max(1);bu|=ve&(tm[:,1]<J[0][1]+4)&~pi;bu|=pi&(l2>30)
    X=np.zeros((len(P),4),np.uint8) if X is None else X;Xn=np.zeros((len(V),4),np.uint8);Xn[:,2]=255;we=np.zeros((len(V),56));we[:,0]=1;H['J']=np.array(H['J']).tolist();rp.scrivi(id,H,np.vstack([P,V]),np.vstack([N,No[ut]]),np.vstack([U,Uo[ut]*[1,.5]+[0,.5]]),np.vstack([w,we]),np.vstack([I[~bu],iv.reshape(-1,3)+len(P)]),np.vstack([X,Xn]));print(id,'coda sua',len(k),V.min(0).round(),V.max(0).round(),flush=True)
if __name__=='__main__':
    for i in sys.argv[1:]:dict(bislacco=mantello,colombella=mantello,mascella=coda_liscia,brace=coda_sua)[i](i)
