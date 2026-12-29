# peli uno per uno: sopracciglia, ciglia, baffi a manubrio, capelli; e l'interno della bocca
cio=[];scu=np.array([46,29,20.]);tf=cKDTree(Pi[:9409]);Lx=lambda i:Lm[i]
def morfo(X):d,j=tf.query(X,k=3);we=1/(d+.05);return np.einsum('nkmc,nk->nmc',MOR[j],we/we.sum(1,keepdims=True)).astype(np.float32)
def strisce(C,Nr,larg,col_,mo=None,wv=None,punta=.85):
    n_,sg=C.shape[0],C.shape[1]-1;t=np.linspace(0,1,sg+1);tg=nz(np.gradient(C,axis=1));Na=np.repeat(Nr[:,None],sg+1,1) if Nr.ndim==2 else Nr;la=nz(np.cross(tg,Na));l_=(larg*(1-t**2*punta))[None,:,None] if np.ndim(larg)==0 else larg[:,None,None]*(1-t**2*punta)[None,:,None];PP=np.stack([C-la*l_/2,C+la*l_/2],2);ba=np.arange(n_)[:,None]*2*(sg+1)+np.arange(sg)[None]*2;F_=np.stack([ba,ba+1,ba+2,ba+1,ba+3,ba+2],-1).reshape(-1,3);r=2*(sg+1);k=n_*r
    if mo is None:m=np.zeros((k,nM,3),np.float32)
    elif mo.ndim==3:m=np.repeat(mo,r,0)
    else:m=np.repeat(mo.reshape(-1,nM,3),2,0)
    if wv is None:wv=np.zeros((n_,56));wv[:,3]=1
    cio.append(dict(P=PP.reshape(-1,3),F=F_,C=np.repeat(col_,r,0)*np.tile(np.repeat(.66+.5*t,2),n_)[:,None],w=np.repeat(wv,r,0) if wv.ndim==2 else np.repeat(wv.reshape(-1,wv.shape[-1]),2,0),m=m,N=np.repeat(Na.reshape(-1,3),2,0),T=0))
FV_=Tp[(Tp.max(1)<9409)]
def semina(poli,n_):
    pa=PT(poli);c=Pi[FV_];ce=c.mean(1);o_=pa.contains_points(ce[:,:2])&(ce[:,2]>J[3][2]+6)&(NI[FV_[:,0],2]>.05);f=FV_[o_];ar=np.linalg.norm(np.cross(Pi[f[:,1]]-Pi[f[:,0]],Pi[f[:,2]]-Pi[f[:,0]]),axis=1);k=rn.choice(len(f),n_,p=ar/ar.sum());b=rn.dirichlet((1,1,1),n_);f=f[k];return np.einsum('nk,nkc->nc',b,Pi[f]),nz(np.einsum('nk,nkc->nc',b,NI[f]))
def cresci(r_,d0,lun,seg,curva):
    C=[r_];p=r_.copy();dd=nz(d0)
    for i in range(seg):p=p+dd*(lun[:,None]/seg);C.append(p.copy());dd=nz(dd+curva(p,(i+1)/seg))
    return np.stack(C,1)
for up,lo,sg_ in(([70,63,105,66,107],[55,65,52,53,46],0),([300,293,334,296,336],[285,295,282,283,276],0)):
    r_,Nr=semina(Lm[up+lo][:,:2]+np.r_[np.full((5,2),[0,.15]),np.full((5,2),[0,.1])],430);s_=np.sign(r_[:,:1]-cx);u=np.clip(np.abs(r_[:,0]-cx)/10,0,1)[:,None];n_=len(r_)
    strisce(cresci(r_,np.c_[s_*(.45+.75*u),.75-1.0*u+.35*rn.randn(n_,1)*.5,0*s_]+Nr*.30,1.35+.8*rn.rand(n_),3,lambda p,x:np.array([0,-.12,-.12])),Nr,.11,scu*(.75+.55*rn.rand(n_))[:,None],morfo(r_))
# ciglia: dalle strisce ICT, un pelo alla volta
from scipy.interpolate import LinearNDInterpolator as LN
for a_,b_ in((25304,25844),(25844,26384)):
    k=np.unique(Ti[(Z['pol']>=a_)&(Z['pol']<b_)].reshape(-1,2),axis=0);u=UI_[k[:,1]];vs=np.sort(np.unique(np.round(u[:,1],3)));vs=vs[np.r_[True,np.diff(vs)>.01]]
    dat=np.c_[Pi[k[:,0]],MOR[k[:,0]].reshape(len(k),-1)]
    for g in range(6):
        rg=vs[g*6:g*6+6];C=[];M_=[];n_=34 if g>2 else 10;uu=np.sort(rn.uniform(u[:,0].min()+.004,u[:,0].max()-.004,n_));sb=rn.randn(n_)*.006;lg=(.36+.16*rn.rand(n_)) if g>2 else .24+.1*rn.rand(n_)
        for q in range(4):
            fr=q/3*5*lg;row=np.zeros((n_,dat.shape[1]));
            for e_ in range(6):
                m=np.abs(u[:,1]-rg[5-e_])<.006;o_=np.argsort(u[m][:,0]);x=np.stack([np.interp(uu+sb*q/3,u[m][o_,0],dat[m][o_,i]) for i in range(dat.shape[1])],1);row+=x*np.clip(1-np.abs(fr-e_),0,1)[:,None]
            C.append(row[:,:3]);M_.append(row[:,3:])
        C=np.stack(C,1);strisce(C,np.tile([0,.3,1.],(n_,1)),.075,np.tile(scu*.45,(n_,1)),np.stack(M_,1).reshape(n_,4,nM,3))
# baffi
nb=Lm[2]
for sg_,ci in((1,None),(-1,None)):
    co=max((Lm[61],Lm[291]),key=lambda q:(q[0]-cx)*sg_);hw=abs(co[0]-cx);yl=Lm[0][1];ys=nb[1]-.35
    po=[[cx-sg_*.12,yl+.05],[cx-sg_*.12,ys],[cx+sg_*hw*.45,ys-.1],[cx+sg_*hw*.98,co[1]+1.5],[cx+sg_*hw*1.12,co[1]+.2],[cx+sg_*hw*.9,co[1]+.25],[cx+sg_*hw*.4,yl+.1]]
    n_=2300;r_,Nr=semina(po,n_);u=np.clip(np.abs(r_[:,0]-cx)/hw,0,1.1);zf=lambda x,y:tf.query(np.c_[x,y,0*x+co[2]+2])[1]
    G=np.array([[cx+sg_*.25,yl+.2,Lm[0][2]+.55],[cx+sg_*hw*.55,(yl+co[1])/2-.15,(Lm[0][2]+co[2])/2+1.0],[co[0]+sg_*.6,co[1]-.35,co[2]+.95],[co[0]+sg_*3.,co[1]-.35,co[2]-.3],[co[0]+sg_*5.2,co[1]+1.25,co[2]-1.7]]);gs=np.array([0,.55,1.08,1.5,1.85])
    from scipy.interpolate import CubicSpline;Gs=CubicSpline(gs,G);se=np.minimum(1.85-.12*rn.rand(n_)**2,u+.62+.45*rn.rand(n_));E3=Gs(se);sp_=np.clip(1.9-se,.12,1)*.95;j3=rn.randn(n_,3)*[.35,.62,.30]*sp_[:,None];up_=((r_[:,1]-yl)/(ys-yl))[:,None];E3=E3+j3+np.c_[0*u,up_[:,0]*.9*sp_,0*u];mid=(r_+E3)/2;sm2=Gs((u+se)/2);mid=mid*.45+sm2*.55+np.c_[0*u,up_[:,0]*.8*sp_,0*u]+Nr*(.45+.55*rn.rand(n_))[:,None]*sp_[:,None];t=np.linspace(0,1,6)[None,:,None];C=(1-t)**2*r_[:,None]+2*t*(1-t)*mid[:,None]+t**2*E3[:,None]
    d,j=tf.query(C.reshape(-1,3));dn=((C.reshape(-1,3)-Pi[j])*NI[j]).sum(1);C=(C.reshape(-1,3)+NI[j]*np.clip(.12-dn,0,2)[:,None]*(np.tile(np.arange(6),n_)>0)[:,None]).reshape(C.shape)
    Nv=nz(np.repeat(Nr[:,None],6,1)*.6+nz(C-(Gs((u+se)/2)-Nr*1.2)[:,None])*.6);mm=morfo(C.reshape(-1,3)).reshape(n_,6,nM,3);strisce(C,Nv,.19,scu*(np.array([1.15,1.05,.95]))*(.62+.75*rn.rand(n_))[:,None],mm,punta=.75)
# bocca, denti, lingua, incavi degli occhi
po_=Z['pol'];mb=((po_>=11144)&(po_<21496));Fb=Tp[mb];ub,iv=np.unique(Fb,return_inverse=True);NB=norm(Pi,Tp[mb]);cb=np.zeros((len(ub),3));cb[:]=[44,12,11];cb[(ub>=13294)&(ub<14062)]=[96,40,36];cb[(ub>=14062)&(ub<17039)]=[150,66,62];cb[(ub>=17039)]=[205,192,166];cio.append(dict(P=Pi[ub],F=iv.reshape(-1,3),C=cb,w=wi[ub]*0+np.eye(56)[3],m=MOR[ub],N=NB[ub],T=np.where(ub>=17039,.85,np.where(ub>=14062,.6,0.))))
# capelli: nascono dalla cute, pettinati all'indietro, raccolti in ciocche; sotto la fascia scendono fino al collo
cute=np.arange(11248);an_v=np.abs(np.arctan2(Pi[:,0]-cx,Pi[:,2]+5));hi=incl(Pi);ore_=(np.abs(Pi[:,0]-cx)>17.7)&(hi<3);su_=(hi>5.0)&(np.arange(len(Pi))<11248);gi_=(hi<.8)&(an_v>1.42)&~ore_&(Pi[:,1]+.35*Pi[:,2]>253)&(np.arange(len(Pi))<11248);FT2=Tp[FA]
def semi(mask,n_):
    f=FT2[mask[FT2].all(1)];ar=np.linalg.norm(np.cross(Pi[f[:,1]]-Pi[f[:,0]],Pi[f[:,2]]-Pi[f[:,0]]),axis=1);k=rn.choice(len(f),n_,p=ar/ar.sum());b=rn.dirichlet((1,1,1),n_);f=f[k];return np.einsum('nk,nkc->nc',b,Pi[f]),nz(np.einsum('nk,nkc->nc',b,NI[f]))
tut=np.vstack([Pi[:11248],P2[(P2[:,1]>215)&(np.abs(P2[:,0]-cx)<40)]+N2[(P2[:,1]>215)&(np.abs(P2[:,0]-cx)<40)]*1.2]);nut=np.vstack([NT_,N2[(P2[:,1]>215)&(np.abs(P2[:,0]-cx)<40)]]);tU=cKDTree(tut)
def fuori(X,h):
    d,j=tU.query(X,k=4);w_=1/(d+.2);w_/=w_.sum(1,keepdims=True);q=np.einsum('nk,nkc->nc',w_,tut[j]);n=nz(np.einsum('nk,nkc->nc',w_,nut[j]));dn=((X-q)*n).sum(1);return X+n*np.clip(h-dn,0,8)[:,None],n,dn
def chioma(r0,n0,lun,seg,alto,sopra,seme):
    n_=len(r0);p=r0.copy();C=[p];d=None;fa=seme*6.28
    for i in range(seg):
        x=(i+1)/seg;lat=(p[:,0]-cx)
        if sopra:flu=np.c_[lat*.022+.10*np.sin(fa),.10-.75*sm(-p[:,2],4,18),-1+0*lat]
        else:flu=np.c_[lat*.006+.16*np.sin(p[:,1]*.38+fa),-1+0*lat,-.42*sm(p[:,2],-14,2)-.10+.20*np.cos(p[:,1]*.38+fa)]
        _,nn_,_=fuori(p,0);flu=flu-nn_*(flu*nn_).sum(1,keepdims=True)*(.9 if sopra else .55);flu=nz(flu);d=flu if d is None else nz(d*.45+flu*.55);p=p+d*(lun/seg)[:,None];h=alto*(np.sin(np.pi*min(1,x*.95+.12))**.6);p,_,_=fuori(p,np.maximum(h,np.where((p[:,2]<0)&(incl(p)<6.5)&(incl(p)>-.8),1.75,0)) if sopra else h)
        if sopra:# si ferma prima della fascia
            q=incl(p);bas=(q<6.1)&(p[:,2]>-3);p=np.where(bas[:,None],C[-1]+(p-C[-1])*.12,p)
        C.append(p)
    return np.stack(C,1)
CC=[];NN_=[];CO=[];WW=[]
for mask,nh,ncl,L0,L1,hh,sopra in((su_,4600,150,15,24,2.5,True),(gi_,3900,110,15,25,2.3,False)):
    rg,ng=semi(mask,ncl);seme=rn.rand(ncl);lg=L0+(L1-L0)*rn.rand(ncl)
    if not sopra:lg=lg*np.clip(.45+.55*sm(-rg[:,2],-2,9),.45,1)*np.clip((rg[:,1]-243)/22,.45,1)
    G=chioma(rg,ng,lg,7,hh*(.65+.6*rn.rand(ncl)),sopra,seme);r_,Nr=semi(mask,nh);j=cKDTree(rg).query(r_,k=2)[1];pk=(rn.rand(nh)<.14).astype(int);j=j[np.arange(nh),pk];S_h=chioma(r_,Nr,lg[j]*(.85+.25*rn.rand(nh)),7,hh*(.35+.75*rn.rand(nh)),sopra,seme[j]+rn.randn(nh)*.03);x=np.linspace(0,1,8)[None,:,None];gu=G[j]+(rn.randn(nh,1,3)*.42)*(1-.55*x);k=.88*x**.8;C=S_h*(1-k)+gu*k;sh_p=C.reshape(-1,3);sh_p,nn_,_=fuori(sh_p,.22);C=sh_p.reshape(C.shape);cz=C.reshape(-1,3);nn_=nn_.reshape(C.shape)
    if sopra:
        q=incl(C.reshape(-1,3)).reshape(nh,8);C[:,:,1]+=np.clip(6.0-q,0,3)*(q<6.0)*(C[:,:,2]>-3)
    ce=nz(C-np.array([cx,J[3][1]+8,-4]));vic=nz(C-G[j]+nn_*.25);Nn=nz(nn_*.62+vic*.38);CC.append(C);NN_.append(Nn);ton=(.72+.5*seme[j])*(.82+.36*rn.rand(nh));CO.append(np.array([58,37,25.])*ton[:,None]);W_=np.zeros((nh,8,56));ri=np.clip((yf-2-C[:,:,1])/26,0,.8)*(0 if sopra else 1);W_[:,:,3]=1-ri;W_[:,:,52]=ri;WW.append(W_)
C=np.vstack(CC);strisce(C,np.vstack(NN_),.34,np.vstack(CO),None,np.vstack(WW),punta=.7);CH=cio.pop()
o_=0;Fx=[]
for c in cio:Fx.append(c['F']+o_);o_+=len(c['P'])
X_={q:np.vstack([c[q] for c in cio]) for q in 'PNCwm'};X_['F']=np.vstack(Fx);X_['T']=np.concatenate([np.broadcast_to(np.asarray(c['T'],float),(len(c['P']),)) for c in cio]);print('peli',len(X_['F']),'capelli',len(CH['F']))
