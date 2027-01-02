# gonne.py id... : la gonna (o la veste) diventa un tessuto intero, in tondo, staccato dalle gambe, che il gioco simula (STOFFE in fisica3.js). Dopo vesti.py e colli.py
# La tavola dei colori si allunga di un quinto: nella fascia nuova c'e' la gonna srotolata.
import numpy as np,sys,cv2,gzip,struct,json,os
import ripara as rp
from PIL import Image
from scipy.ndimage import gaussian_filter1d as g1,gaussian_filter as gf,distance_transform_edt as edt
from scipy.spatial import cKDTree
from vesti import ORLO,VITA
OR=dict(ORLO,fulvia=112,lola=128,gelida=84,teresa=80,wanda=97,galassia=34,ciro=92,ada=99,bacchetta=99,cerotti=82);VITA=dict(VITA,cerotti=166);APERTA=dict(cerotti=15.)
def seg(p,a,b):t=np.clip(((p-a)@(b-a))/((b-a)@(b-a)),0,1);return np.linalg.norm(p-a-t[:,None]*(b-a),axis=1)
def fai(id):
    Ho,Po,No,Uo,wo,Io,_=rp.leggi(id,rp.O);J=np.array(Ho['J']);hy=(J[10][1]+J[13][1])/2;yt=VITA[id];ol=OR[id]
    arm=wo[:,[4,5,6,7,8,9]+list(range(20,52))].sum(1);T=Io[(Po[Io][:,:,1].max(1)<yt+3)&(Po[Io][:,:,1].min(1)>12)&(arm[Io].max(1)<(.12 if id=='galassia' else .3))]
    a_=np.linalg.norm(np.cross(Po[T[:,1]]-Po[T[:,0]],Po[T[:,2]]-Po[T[:,0]]),axis=1)+1e-9;rs=np.random.RandomState(0);M=6000000;k=rs.choice(len(T),M,p=a_/a_.sum());b=rs.dirichlet((1,1,1),M).astype(np.float32);p=np.einsum('nk,nkc->nc',b,Po[T[k]].astype(np.float32));u=np.einsum('nk,nkc->nc',b,Uo[T[k]].astype(np.float32))
    if id=='cerotti':c0=np.asarray(Image.open(f'{rp.O}{id}_c.webp').convert('RGB')).astype(float);c0=c0[np.clip(((1-u[:,1])*c0.shape[0]).astype(int),0,c0.shape[0]-1),np.clip((u[:,0]*c0.shape[1]).astype(int),0,c0.shape[1]-1)];b0=((c0.max(1)-c0.min(1)<46)&(c0.max(1)>110))|((c0[:,0]>c0[:,1]*1.5)&(c0[:,0]>70));p=p[b0];u=u[b0]
    d=np.minimum(np.minimum(seg(p,J[10],J[11]),seg(p,J[11],J[12])),np.minimum(seg(p,J[13],J[14]),seg(p,J[14],J[15])));rl=np.interp(p[:,1],[J[12][1],J[11][1],hy],[9.5,14,19]);rl=rl+(4 if id=='lola' else 0);gamba=((p[:,1]<ol)&(d<rl))|(p[:,1]<ol-dict(fulvia=46,gelida=24,lola=12,wanda=13,teresa=14).get(id,6));p=p[~gamba];u=u[~gamba]
    # asse della gonna: il centro di ogni altezza
    yb=np.linspace(p[:,1].min()+3,yt,26);C_=[]
    for y in yb:
        q=p[np.abs(p[:,1]-y)<2.5];C_.append((np.quantile(q,.01,axis=0)+np.quantile(q,.99,axis=0))[[0,2]]/2 if len(q)>500 else [np.nan]*2)
    C_=np.array(C_);ok=np.isfinite(C_[:,0])&(yb>ol+3);cf=[np.polyfit(yb[ok],C_[ok,i],2 if i else 1) for i in(0,1)];cen=lambda y:np.stack([np.polyval(cf[0],y),np.polyval(cf[1],y)],-1)
    c=cen(p[:,1]);rx,rz=p[:,0]-c[:,0],p[:,2]-c[:,1];A=(np.arctan2(rx,rz)/(2*np.pi))%1.;r=np.hypot(rx,rz)
    n,m=96,34;W,Hh=2048,1024
    # orlo di ogni direzione
    ai=(A*n).astype(int)%n;rm=np.array([np.quantile(r[(ai==i)&(p[:,1]<ol+25)],.8) if ((ai==i)&(p[:,1]<ol+25)).sum()>50 else np.nan for i in range(n)]);rm=np.where(np.isfinite(rm),rm,np.nanmedian(rm));y0=np.array([np.quantile(p[(ai==i)&(r>rm[i]*.72),1],.003) if ((ai==i)&(r>rm[i]*.72)).sum()>50 else np.nan for i in range(n)]);y0=np.where(np.isfinite(y0),y0,np.nanmedian(y0));y0=np.minimum(y0,np.quantile(y0,.9));y0=g1(y0,1.2,mode='wrap')+.6
    yo=np.interp(A*n,np.arange(-1,n+2)+.5,np.r_[y0[-1],y0,y0[:2]]);t=(yt+2-p[:,1])/(yt+2-yo);v=(t>=-.01)&(t<1.02);A,r,t,u,p=A[v],r[v],np.clip(t[v],0,.9999),u[v],p[v]
    # raggio
    o=np.argsort(r);g=np.full((m*3,n*3),np.nan,np.float32);g[(t[o]*m*3).astype(int),(A[o]*n*3).astype(int)%(n*3)]=r[o]
    me=np.nanmedian(g,1,keepdims=True);me=g1(np.where(np.isfinite(me),me,np.nanmedian(g)),4,axis=0);g=np.where((g>me*(1.45 if id in('galassia','teresa') else 2.2))|(g<me*.45),np.nan,g);bu=~np.isfinite(g);gg=np.hstack([g,g,g]);ix=edt(~np.isfinite(gg),return_distances=False,return_indices=True);g=gg[ix[0],ix[1]][:,n*3:n*6]
    R=gf(g,(.9,.9),mode=('nearest','wrap'));mm,nn=m+1,n+1;tg=np.linspace(0,1,mm);ag=np.linspace(0,1,nn);R=R[np.clip((tg*m*3).astype(int),0,m*3-1)][:,(ag*n*3).round().astype(int)%(n*3)]
    yg=(yt+2)+(np.interp(ag*n,np.arange(-1,n+2)+.5,np.r_[y0[-1],y0,y0[:2]])-(yt+2))*tg[:,None];ce=cen(yg);R=R+.5;AG=np.tile(ag,(mm,1))
    if id in APERTA:
        # aperta davanti: i due lembi cadono dritti a meta' petto
        a0=np.arcsin(np.clip(APERTA[id]/R[:,2],0,.9))/(2*np.pi);AG=a0[:,None]+(1-2*a0[:,None])*ag;R=np.stack([np.interp(AG[i],ag,R[i]) for i in range(mm)]);yg=np.stack([np.interp(AG[i],ag,yg[i]) for i in range(mm)]);ce=cen(yg)
    V=np.stack([ce[...,0]+np.sin(AG*2*np.pi)*R,yg,ce[...,1]+np.cos(AG*2*np.pi)*R],2)
    f=[];
    for i in range(m):
        for j in range(n):q=i*nn+j;f+=[[q,q+nn,q+1],[q+1,q+nn,q+nn+1]]
    f=np.array(f);V=V.reshape(-1,3);fn=np.cross(V[f[:,1]]-V[f[:,0]],V[f[:,2]]-V[f[:,0]]);nv=np.zeros_like(V)
    for q in range(3):np.add.at(nv,f[:,q],fn)
    nv=nv.reshape(mm,nn,3);x=nv[:,0]+nv[:,-1];nv[:,0],nv[:,-1]=(nv[:,0],nv[:,-1]) if id in APERTA else (x,x);nv=rp.nz(nv.reshape(-1,3));fu=np.stack([np.sin(AG*2*np.pi),0*AG,np.cos(AG*2*np.pi)],2).reshape(-1,3)
    if (nv*fu).sum()<0:f=f[:,[0,2,1]];nv=-nv
    # tavola: il punto piu' esterno vince
    TO={k:np.asarray(Image.open(f'{rp.O}{id}_{k}.webp').convert('RGB')) for k in('c','m','k2')};px=(A*W).astype(int)%W;py=(t*Hh).astype(int);o=np.argsort(r,kind='stable');bu=np.ones((Hh,W),bool);tile={k:np.zeros((Hh,W,3),np.uint8) for k in TO}
    rg=np.interp(t*m*3,np.arange(m*3),me[:,0]);o=o[(r[o]<rg[o]*(1.45 if id in('galassia','teresa') else 2.2))]
    for k_,I_ in TO.items():h,l=I_.shape[:2];tile[k_][py[o],px[o]]=I_[np.clip(((1-u[o,1])*h).astype(int),0,h-1),np.clip((u[o,0]*l).astype(int),0,l-1)]
    bu[py[o],px[o]]=0;ix=edt(bu,return_distances=False,return_indices=True)
    for k_ in tile:tile[k_]=tile[k_][ix[0],ix[1]];tile[k_]=cv2.medianBlur(tile[k_],3)
    tile['n']=np.full((Hh,W,3),(127,127,255),np.uint8)
    for q in(0,1,2):tile['n'][...,q]=(127,127,255)[q]
    due=os.path.exists(f'{rp.L}{id}_c2.webp')
    for k_ in('c','n','m','k2'):
        for suf in(('','2') if due and k_ in 'cm' else ('',)):
            F_=f'{rp.L}{id}_{k_}{suf}.webp';im=np.asarray(Image.open(F_).convert('RGB'));h,l=im.shape[:2];assert abs(h/l-2)<.01,(id,k_,im.shape);t_=cv2.resize(tile[k_],(l,l//2),interpolation=cv2.INTER_AREA);Image.fromarray(np.vstack([im,t_])).save(F_,quality=90,method=4)
    # corpo
    H,P,N,U,w,I,X=rp.leggi(id,rp.L);U=U.copy()
    if id=='cerotti':t_=P[I].mean(1);I=I[~((U[I][:,:,1].min(1)>=.5)&(t_[:,1]<yt-3)&(w[I][:,:,[12,15]].sum(2).mean(1)<.6))]
    cor=U[:,1]<.5;y1=hy+5
    q=np.flatnonzero(cor&(P[:,1]<yt+1)&(P[:,1]>ol-4)&(w[:,[4,5,6,7,8,9]+list(range(20,52))].sum(1)<.1));cq=cen(P[q,1]);ax=(np.arctan2(P[q,0]-cq[:,0],P[q,2]-cq[:,1])/(2*np.pi))%1;yq=np.interp(ax*n,np.arange(-1,n+2)+.5,np.r_[y0[-1],y0,y0[:2]]);tq=np.clip((yt+2-P[q,1])/(yt+2-yq),0,1);rq=np.hypot(P[q,0]-cq[:,0],P[q,2]-cq[:,1]);Rg=R[np.clip((tq*m).round().astype(int),0,m),np.clip((ax*n).round().astype(int),0,n)];k=np.minimum(1,np.maximum(.3,(Rg-2.4-(6.5*rp.sm(P[q,1],hy-45,hy-12)*(1-rp.sm(P[q,1],yt-14,yt-3)) if id in('gelida','fulvia','lola','wanda','teresa') else 0))/np.maximum(rq,1e-3)));P[q,0]=cq[:,0]+(P[q,0]-cq[:,0])*k;P[q,2]=cq[:,1]+(P[q,2]-cq[:,1])*k
    d_,j_=cKDTree(P[q]).query(V,k=8);e=1/(d_+1.);e/=e.sum(1,keepdims=True);wb=np.einsum('nk,nkb->nb',e,w[q][j_]);so=wb.copy();so[:,10:16]=0;so[:,[2,3]]=0;so[:,0]+=1-so.sum(1);z=rp.sm(V[:,1],y1+1,yt-4)[:,None];we=so*z;we[:,0]+=(1-z)[:,0]
    Xn=np.zeros((len(V),4),np.uint8);Xn[V[:,1]<=y1+.01,2]=255;uv=np.stack([AG.reshape(-1)*.998+.001,(1-np.repeat(tg,nn))*.994+.003],1)
    U[:,1]=U[:,1]*.8+.2;uv[:,1]*=.2;X=np.zeros((len(P),4),np.uint8) if X is None else X;H['gonna']=1;H['J']=np.array(H['J']).tolist()
    b=len(P);rp.scrivi(id,H,np.vstack([P,V]),np.vstack([N,nv]),np.vstack([U,uv]),np.vstack([w,we]),np.vstack([I,f+b]),np.vstack([X,Xn]))
    F_=rp.L+id+'_u.gz';b=gzip.open(F_).read();hl=struct.unpack('<I',b[:4])[0];Hu=json.loads(b[4:4+hl]);z_=bytearray(b);o_=4+hl
    for q_ in Hu['pezzi']:
        if 'U' in q_:a0,ty,c0=q_['U'];u_=np.frombuffer(b,'<'+ty,c0,o_+a0).reshape(-1,2).copy();u_[:,1]=u_[:,1]*.8+.2;z_[o_+a0:o_+a0+c0*4]=u_.astype('<f4').tobytes()
    open(F_,'wb').write(gzip.compress(bytes(z_),6));print(id,'gonna',len(f),'orlo',y0.min().round(),y0.max().round(),'raggio',R[0].mean().round(),R[-1].mean().round(),'centro',cen(np.array([yt,ol])).round().tolist(),'stoffa da',round(y1),flush=True)
if __name__=='__main__':
    for i in sys.argv[1:]:fai(i)
