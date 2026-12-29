# Bruno: testa ICT + corpo intero (anche sotto i vestiti) + canotta, guanti e fascia tagliati e orlati
MUTO=1
exec(open('testa.py').read())
from pezzi import *;from scipy.ndimage import map_coordinates,distance_transform_edt
rn=np.random.RandomState(4);sm=lambda x,a,b:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1));cx=viso[1][0];bi={k:i for i,k in enumerate(nomi)}
# ---------- 1. corpo nella posa del modello, con mani e gambe a misura
nv=len(V);MANO=33.;TT=[];res=np.ones(nv);G2=[]
for h,(i,l) in enumerate(((4,LR[0]),(7,LR[1]))):
    a,b_,c=[hd(k+l) for k in('upperarm01.','lowerarm01.','wrist.')];M1=rot(b_-a,J[i+1]-J[i]);M2=rot(c-b_,J[i+2]-J[i+1]);me=testa(B,R['finger3-3.'+l],'tail');sh=MANO/np.linalg.norm(me-c)
    for M,p0,p1,q0,q1,ks_,ra in((M1,a,b_,J[i],J[i+1],['upperarm01.'+l,'upperarm02.'+l],s*1.04),(M2,b_,c,J[i+1],J[i+2],['lowerarm01.'+l,'lowerarm02.'+l],s*1.0)):
        u=nz(p1-p0);f=np.linalg.norm(q1-q0)/np.linalg.norm(p1-p0);A=M@(ra*(np.eye(3)-np.outer(u,u))+f*np.outer(u,u));w=col(*[bi[k] for k in ks_]);TT.append((w,A,p0,q0));res-=w
    w=WM[:,[bi[k] for k in nomi if k.endswith('.'+l) and(k.startswith('wrist') or k.startswith('metacarpal') or k.startswith('finger'))]].sum(1);TT.append((w,M2*sh,c,J[i+2]));res-=w;G2.append((l,M2*sh,c,J[i+2],sh/s))
print('mano/braccio',[round(g[4],2) for g in G2])
for i,l in((10,LR[0]),(13,LR[1])):
    a,b_,c=[hd(k+l) for k in('upperleg01.','lowerleg01.','foot.')]
    for p0,p1,q0,q1,ks_ in((a,b_,J[i],J[i+1],['upperleg01.'+l,'upperleg02.'+l]),(b_,c,J[i+1],J[i+2],['lowerleg01.'+l,'lowerleg02.'+l])):
        u=nz(p1-p0);f=np.linalg.norm(q1-q0)/np.linalg.norm(p1-p0);A=rot(p1-p0,q1-q0)@(s*.86*(np.eye(3)-np.outer(u,u))+f*np.outer(u,u));w=col(*[bi[k] for k in ks_ if k in bi]);TT.append((w,A,p0,q0));res-=w
    w=WM[:,[bi[k] for k in nomi if k.endswith('.'+l) and(k.startswith('foot') or k.startswith('toe'))]].sum(1);TT.append((w,np.eye(3)*s*.8,c,J[i+2]));res-=w
TT.append((np.clip(res,0,1),Sb,pt,qt));T=TT;P0=D_(B)
testaW=col(*[i for i,k in enumerate(nomi) if k=='head' or k=='jaw' or any(k.startswith(z_) for z_ in('neck','levator','oculi','orbicularis','oris','risorius','special','temporalis','tongue','eye'))]);manoW=T[2][0]+T[5][0];bracW=sum(T[i][0] for i in(0,1,2,3,4,5));gamW=sum(t_[0] for t_ in T[6:12])
a,b2=P0[i0],bersaglio;am2,bm2=a.mean(0),b2.mean(0);U_,S_,Vt=np.linalg.svd((b2-bm2).T@(a-am2));Rt=U_@np.diag([1,1,np.sign(np.linalg.det(U_@Vt))])@Vt;ks=S_.sum()/((a-am2)**2).sum();k=np.clip(testaW*1.15-.1,0,1)[:,None];P=P0*(1-k)+k*((P0-am2)@Rt.T*ks+bm2)
# collo: la pelle del corpo raggiunge quella della testa
FT_=Tp[FA];NT_=norm(Pi,FT_)[:11248];tH=cKDTree(Pi[:11248]);piano=lambda X:X[:,1]-(249.5-.42*(X[:,2]+4))-1.15*np.maximum(0,np.abs(X[:,0]-cx)-12.5)
for _ in range(3):
    d,j=tH.query(P);v=piano(P);f=sm(v,-13,-2)*sm(P[:,1],236,244)*(np.abs(P[:,0]-cx)<26)*(bracW<.3);off=((Pi[j]-P)*NT_[j]).sum(1);P=P+NT_[j]*(off*f)[:,None]
# giu', dentro i pantaloni; a petto e fianchi segue la canotta di prima
c2p=K['c2'][st].astype(np.float32);te_=(kk!=2)&(kk!=4)&(c2p[:,2]>c2p[:,0]*1.12)&(c2p[:,1]>c2p[:,0])&(kX[st][:,1]>172)&(kX[st][:,1]<262);tX=kX[st][te_];tC=c2p[te_];print('canotta punti',len(tX));tT=cKDTree(tX[::4]);tX4=tX[::4]
Aad=sp.coo_matrix((np.ones(len(F3)*3),(np.r_[F3[:,0],F3[:,1],F3[:,2]],np.r_[F3[:,1],F3[:,2],F3[:,0]])),(nv,nv)).tocsr();Aad=((Aad+Aad.T)>0)*1.;Dm=sp.diags(1/np.maximum(np.asarray(Aad.sum(1)).ravel(),1));liscia=lambda x,n:__import__('functools').reduce(lambda a,_:.5*a+.5*(Dm@Aad@a),range(n),x)
N=norm(P,F3);d,j=tT.query(P,k=8);r=tX4[j]-P[:,None];off=np.einsum('nkc,nc->nk',r,N).mean(1);lat=np.linalg.norm(r.mean(1)-N*off[:,None],axis=1);cw=((lat<3)&(np.abs(off)<9)&(bracW<.35)&(testaW<.5))*1.;num,den_=liscia(off*cw,14),liscia(cw,14);dk=np.where(den_>.02,num/np.maximum(den_,.02),0)*np.clip(den_*2,0,1);tor=(1-sm(bracW,.2,.6))*(1-testaW)*sm(P[:,1],150,172);P=P+N*(np.clip(dk-1.2,-5,5)*tor)[:,None]
tv=cKDTree(sP)
for _ in range(4):
    N=norm(P,F3);d,j=tv.query(P);dn=((sP[j]-P)*sN[j]).sum(1);sot=(P[:,1]<184)&(bracW<.3)&uso;want=2.2;m=np.where(sot&(dn<want),dn-want,0);P=P+sN[j]*np.clip(liscia(m,2),-4,0)[:,None]*(P[:,1]<184)[:,None]
N=norm(P,F3)
# ---------- 2. pesi
w=np.zeros((nv,56),np.float32);H['dita']=[]
def m_(k,**o):
    if k in bi:
        for q,v in o.items():w[:,int(q[1:])]+=WM[:,bi[k]]*v
O=lambda **k:k
for k in nomi:
    b0=k.split('.')[0]
    if k=='root' or b0.startswith('pelvis'):m_(k,_0=1)
    elif b0=='spine05':m_(k,_0=.5,_16=.5)
    elif b0 in('spine04','spine03'):m_(k,_16=1)
    elif b0 in('spine02','spine01','breast','clavicle'):m_(k,_1=1)
    elif b0=='neck01':m_(k,_1=.55,_2=.45)
    elif b0 in('neck02','neck03'):m_(k,_2=1)
for h,(i,g) in enumerate(((4,10),(7,13))):
    l='.'+LR[h];m_('shoulder01'+l,**{'_1':.62,f'_{i}':.38});m_('upperarm01'+l,**{f'_{i}':.9,'_1':.1});m_('upperarm02'+l,**{f'_{i}':1});m_('lowerarm01'+l,**{f'_{i+1}':1});m_('lowerarm02'+l,**{f'_{50+h}':.7,f'_{i+1}':.3});m_('wrist'+l,**{f'_{i+2}':1})
    for q in range(1,5):m_(f'metacarpal{q}'+l,**{f'_{i+2}':1})
    for b_ in range(5):
        for q in range(3):m_(f'finger{b_+1}-{q+1}'+l,**{f'_{20+15*h+3*b_+q}':1})
    for k in('upperleg01','upperleg02'):m_(k+l,**{f'_{g}':1})
    for k in('lowerleg01','lowerleg02'):m_(k+l,**{f'_{g+1}':1})
    for k in nomi:
        if k.endswith(l) and k.startswith(('foot','toe')):m_(k,**{f'_{g+2}':1})
    _,Am,p0,q0,_x=G2[h];G_=lambda x:(x-p0)@Am.T+q0
    pp=[J[i+2]]+[G_(testa(B,R[f'finger{b_+1}-{q+1}{l}'],'head') if q<3 else testa(B,R[f'finger{b_+1}-3{l}'],'tail')) for b_ in range(5) for q in range(4)]
    nn=nz(np.cross(pp[5]-pp[0],pp[17]-pp[0]));de=np.array([.8 if h else -.8,0,.6]);nn=nn if nn@de>0 else -nn;H['dita'].append(dict(ok=True,p=[np.round(q,3).tolist() for q in pp],n=nn.round(4).tolist()))
w[:,3]+=np.clip(1-w.sum(1),0,1)
d,j=tv.query(P,k=6);we=np.exp(-(d/(d[:,:1]+1))**2);bs=np.zeros((nv,56));bs[:,:52]=np.einsum('nkb,nk->nb',sw[j],we/we.sum(1,keepdims=True));bs[:,[4,5,6,7,8,9]]=0;bs[:,20:]=0;bs[:,0]+=1e-6;bs/=bs.sum(1,keepdims=True);t_=((1-sm(P[:,1],174,190))*(bracW<.3))[:,None];w=w*(1-t_)+bs*t_;w/=w.sum(1,keepdims=True)
pesi_T=cKDTree(P[uso]);wU=w[uso]
def pesi(X,k=5):d,j=pesi_T.query(X,k=k);we=np.exp(-(d/(d[:,:1]+.6))**2);return np.einsum('nkb,nk->nb',wU[j],we/we.sum(1,keepdims=True))
# ---------- 3. suddivisione, una volta
fq=[];uq=[];gg=None;VT=[]
for l_ in open(D+'3dobjs/base.obj'):
    if l_[:3]=='vt ':VT.append([float(x) for x in l_.split()[1:3]])
    elif l_[:2]=='g ':gg=l_.split()[1]
    elif l_[:2]=='f ' and gg=='body':
        q=[tuple(int(z_)-1 for z_ in x.split('/')[:2]) for x in l_.split()[1:]];q=q+[q[-1]]*(4-len(q));fq.append([a_[0] for a_ in q]);uq.append([a_[1] for a_ in q])
VT=np.array(VT);Qf=np.array(fq);Uf=VT[np.array(uq)];S,Q2,co=cc(Qf,nv);U2=uv4(co,Uf,Qf[:,2]==Qf[:,3])
t1=np.array([0,1,2,0,2,3]);F2=Q2[:,t1].reshape(-1,3);UF2=U2[:,t1].reshape(-1,3,2);P2=S@P;W2=S@w;tW2,bW2,mW2,gW2=[S@x for x in(testaW,bracW,manoW,gamW)];N2=norm(P2,F2);print('corpo',len(P2),len(F2))
def sotto(ok,extra=()):
    """parte del corpo come attributi: pos3 nor3 uv2 pesi56 + extra"""
    f=ok[F2].all(1);p_i,u,F_=salda(F2[f],UF2[f]);return np.c_[P2[p_i],N2[p_i],u,W2[p_i]].astype(float),F_,p_i
pezzi_=[]  # (P,N,uv,w,F) dei vestiti nuovi
# ---------- 5. canotta
X=P2;ax=np.abs(X[:,0]-cx);dav=sm(X[:,2],-10,2);spalla=(J[4][1]+J[7][1])/2
f_=(21.5-3.*(1-dav))+30*np.clip((spalla+4-X[:,1])/34,0,2)**2.6;v1=f_-ax
n0=(spalla-15)*dav+(spalla+2)*(1-dav);v2=n0+30*(ax/14.)**3.6-X[:,1];v2=np.minimum(v2,6.-piano(X));v3=X[:,1]-176.5
ok=(X[:,1]>166)&(X[:,1]<268)&(bW2<.93)&(piano(X)<14);A_,F_,pi_=sotto(ok);val=np.stack([v1,v2,v3],1)[pi_]
kc2=kk;off2=S@np.clip(dk-1.2,-5,5);d,j=tT.query(X,k=6);r=tX4[j]-X[:,None];of=np.einsum('nkc,nc->nk',r,N2).mean(1);cw=((np.linalg.norm(r.mean(1)-N2*of[:,None],axis=1)<2)&(of>-.5)&(of<6))*1.
A2=sp.coo_matrix((np.ones(len(F2)*3),(np.r_[F2[:,0],F2[:,1],F2[:,2]],np.r_[F2[:,1],F2[:,2],F2[:,0]])),(len(P2),)*2).tocsr();A2=((A2+A2.T)>0)*1.;D2=sp.diags(1/np.maximum(np.asarray(A2.sum(1)).ravel(),1));L2=D2@A2
def lis(x,n):
    for _ in range(n):x=.5*x+.5*(L2@x)
    return x
nu,de_=lis(of*cw,3),lis(cw,3);nu8,de8=lis(of*cw,40),lis(cw,40);alto=np.where(de_>.3,nu/np.maximum(de_,.3),nu8/np.maximum(de8,1e-3));alto=lis(np.clip(alto,.95,5),2);bordo=np.minimum(v1,v2);alto=.95+(alto-.95)*sm(bordo,0,7);
Xl=lis(X,7);Xl=Xl+N2*np.clip(((X-Xl)*N2).sum(1),-.6,.35)[:,None]*(1-.0);mo=sm(bordo,-2,5)[:,None];Xb=X*(1-mo)+(lis(X,7)+N2*.45)*mo;Nl=nz(lis(N2,8));Xb=X*(1-mo)+(lis(X,9)+Nl*.5)*mo;P3=Xb+(N2*(1-mo)+Nl*mo)*alto[:,None];mz=mo*(ok[:,None]);Pp=X*(1-mz)+(lis(X,9)-Nl*.35)*mz;d,j=tv.query(P3);dn=((sP[j]-P3)*sN[j]).sum(1);giu=(1-sm(X[:,1],177,183));P3=P3+sN[j]*(np.clip(lis(np.where(X[:,1]<186,dn-1.,0),3),-5,0)*giu)[:,None];N3=norm(P3,F2);A_[:,:3]=P3[pi_];A_[:,3:6]=N3[pi_];A_=np.c_[A_,val]
sgT=[]
for c_ in(0,1,2):
    A_,F_,sg=taglia(A_,F_,A_[:,64+c_])
    if c_<2:sgT.append([(A_[a_].copy(),A_[b_].copy()) for a_,b_ in sg])
CAN=(A_,F_)
def orli(seg,larg,alt,uvp,fuori=0.,minimo=20,giri=4):
    out=[]
    if not len(seg):return out
    A=np.array([q for p in seg for q in p]);sg=np.arange(len(A)).reshape(-1,2)
    for L_,ch in anelli(A,sg):
        ln=np.linalg.norm(np.diff(A[L_][:,:3],axis=0),axis=1).sum()
        if ln<minimo:continue
        B_,NN,FF=orlo(A[:,:64],L_,ch,A[:,3:6],larg,alt,fuori=fuori,giri=giri);B_[:,3:6]=NN;B_[:,6:8]=uvp;w_=np.clip(B_[:,8:64],0,1);B_[:,8:64]=w_/w_.sum(1,keepdims=True);out.append((B_,FF));print('orlo',len(L_),ch,round(ln))
    return out
# ---------- 4. pelle del corpo: intera, senza la testa
Ap,Fp,pi_=sotto(piano(P2)<9.);Ap[:,:3]=Pp[pi_];v=piano(Ap[:,:3]);y_=Ap[:,1];Ap,Fp,_s=taglia(Ap,Fp,np.where((y_>232)&(np.abs(Ap[:,0]-cx)<34),2.6-v,9.));vv=piano(Ap[:,:3]);Ap[:,:3]-=Ap[:,3:6]*(.45*sm(vv,-.6,1.2)*(np.abs(Ap[:,0]-cx)<26)*(Ap[:,1]>236))[:,None];PEL=(Ap,Fp)
# posti liberi nella tavola: riquadri di colore pieno
usa=np.zeros((512,512),np.uint8);
for f in (np.stack([A_[F_][:,:,6]*512,(1-A_[F_][:,:,7])*512],2)).astype(np.int32):cv2.fillConvexPoly(usa,f,1)
Ah,Fh,ph=sotto(mW2>.3)
for f in (np.stack([Ah[Fh][:,:,6]*512,(1-Ah[Fh][:,:,7])*512],2)).astype(np.int32):cv2.fillConvexPoly(usa,f,1)
PZ=[]
for _ in range(4):
    e=distance_transform_edt(np.pad(usa,1,constant_values=1)==0)[1:-1,1:-1];y,x=np.unravel_index(e.argmax(),e.shape);r=int(min(e[y,x]*.7,26));PZ.append((x/512,1-y/512,r/512));usa[y-r-3:y+r+4,x-r-3:x+r+4]=1
print('riquadri',[tuple(round(z_,3) for z_ in q) for q in PZ]);uP=lambda i:np.array(PZ[i][:2])
pezzi_.append(CAN);
for sg in sgT:pezzi_+=orli(sg,1.15,.62,uP(0),fuori=.05)
# ---------- 6. guanti di cuoio a mezze dita
val=np.full(len(P2),-9.)
for h,i in((0,4),(1,7)):
    ax_=J[i+2]-J[i+1];la=np.linalg.norm(ax_);ax_/=la;la_w=S@(T[2+3*h][0]+T[1+3*h][0]);v=np.where(la_w>.5,(P2-J[i+1])@ax_-(la-8.5),-9);dt=np.array(H['dita'][h]['p'])
    for b_ in range(5):
        a_,b2_=dt[1+4*b_],dt[2+4*b_];u=nz(b2_-a_);qf=W2[:,20+15*h+3*b_:23+15*h+3*b_].sum(1);v=np.where(qf>.5,np.minimum(v,np.linalg.norm(b2_-a_)*.72-(P2-a_)@u),v)
    val=np.maximum(val,v)
A_,F_,pi_=sotto(val>-6);A_[:,:3]+=A_[:,3:6]*.42;A_=np.c_[A_,val[pi_]];A_,F_,sg=taglia(A_,F_,A_[:,64]);GUA=(A_,F_);pezzi_.append(GUA)
pezzi_+=orli([(A_[a_],A_[b_]) for a_,b_ in sg],.5,.3,uP(1),minimo=5,giri=2)
# ---------- 7. fascia rossa sulla fronte
wi=np.zeros((len(Pi),56));wi[:11248]=pesi(Pi[:11248]);cr=sm(Pi[:,1],viso[152][1]-6,viso[152][1]+2)*(Pi[:,2]>-6)+sm(Pi[:,1],262,270);cr=np.clip(cr,0,1)[:,None];wi=wi*(1-cr);wi[:,3:4]+=cr;wi/=wi.sum(1,keepdims=True)
yf=viso[105][1]+2.6;incl=lambda X:X[:,1]-(yf+.10*(X[:,2]-10)*-1);hv=incl(Pi);FF_=Tp[FA];NI=norm(Pi,FF_)
px,py,pr_=PZ[2];na=128;an_=np.linspace(0,2*np.pi,na,endpoint=False);cf=np.array([cx,0,-3.]);q1=Pi[:11248]-cf;m=(q1[:,1]>yf-7)&(q1[:,1]<yf+13)&~((np.abs(Pi[:11248,0]-cx)>17.6)&(q1[:,1]<yf+4.5)&(q1[:,2]<8)&(q1[:,2]>-14));q1=q1[m];aq=np.arctan2(q1[:,0],q1[:,2]);tB=cKDTree(np.c_[np.sin(aq)*18,np.cos(aq)*18,q1[:,1]]);rq=np.hypot(q1[:,0],q1[:,2]);nr=7;Rb=[];Yb=[]
for h_ in np.linspace(0,5.6,nr):
    y_=yf+h_+.10*(np.cos(an_)*18-13);d,j=tB.query(np.c_[np.sin(an_)*18,np.cos(an_)*18,y_],k=10);r_=rq[j].mean(1)
    for _ in range(4):r_=(np.roll(r_,1)+2*r_+np.roll(r_,-1))/4
    Rb.append(r_);Yb.append(y_)
Rb=np.array(Rb);Rb=np.maximum(Rb,Rb.max(0)*.6+Rb*.4)+.65;Yb=np.array(Yb);Vc=np.stack([cx+np.sin(an_)*Rb,Yb,cf[2]+np.cos(an_)*Rb],-1).reshape(-1,3)
def griglia(nr,na):i=np.arange(nr-1)[:,None];j=np.arange(na)[None];q=lambda i,j:(i*na+j%na).ravel();return np.stack([q(i+0*j,j),q(i+0*j,j+1),q(i+1+0*j,j+1),q(i+0*j,j),q(i+1+0*j,j+1),q(i+1+0*j,j)],1).reshape(-1,3)
Fc=griglia(nr,na);Ab=np.c_[Vc,norm(Vc,Fc),px+np.sin(np.tile(an_,nr)*2)*pr_*.8,py+np.repeat(np.linspace(-1,1,nr),na)*pr_*.8,np.eye(56)[np.full(len(Vc),3)]];pezzi_.append((Ab,Fc))
for k_ in(0,nr-1):
    a_=np.arange(na)+k_*na;pezzi_+=orli([(Ab[x],Ab[y]) for x,y in zip(a_,np.roll(a_,-1))],.36,.42,uP(2),minimo=30)
# cinta nuova: un anello chiuso che copre l'attacco fra canotta e pantaloni
c0=np.array([J[0][0],0,-6.]);na=140;an_=np.linspace(0,2*np.pi,na,endpoint=False);yy=np.linspace(177.5,185.8,7);q1=np.vstack([sP[(vk!=0)&(sP[:,1]>177)&(sP[:,1]<186)&(np.abs(sP[:,0]-cx)<37)],CAN[0][(CAN[0][:,1]>176)&(CAN[0][:,1]<187)][:,:3]])-c0;aq=np.arctan2(q1[:,0],q1[:,2])%(2*np.pi);rq=np.hypot(q1[:,0],q1[:,2]);Ry=[]
R0=np.array([np.quantile(rq[np.abs((aq-a_+np.pi)%(2*np.pi)-np.pi)<.05],.93) for a_ in an_])
for _ in range(5):R0=np.maximum((np.roll(R0,1)+2*R0+np.roll(R0,-1))/4,R0-.25)
for _ in range(3):R0=(np.roll(R0,1)+2*R0+np.roll(R0,-1))/4
Vc=np.array([[c0[0]+np.sin(a_)*(r_+.75),y_,c0[2]+np.cos(a_)*(r_+.75)] for y_ in yy for a_,r_ in zip(an_,R0)]);i=np.arange(6)[:,None];j=np.arange(na)[None];q=lambda i,j:(i*na+j%na).ravel();Fc=np.stack([q(i+0*j,j),q(i+0*j,j+1),q(i+1+0*j,j+1),q(i+0*j,j),q(i+1+0*j,j+1),q(i+1+0*j,j)],1).reshape(-1,3);Nc=norm(Vc,Fc);px,py,pr_=PZ[3];uvc=np.c_[px+np.sin(np.tile(an_,7)*3)*pr_*.8,py+(np.repeat(yy,na)-181.6)/4.2*pr_*.8];Ac=np.c_[Vc,Nc,uvc,pesi(Vc)];pezzi_.append((Ac,Fc));print('cinta',R0.min().round(1),R0.max().round(1))
for k_ in(0,6):
    a_=np.arange(na)+k_*na;pezzi_+=orli([(Ac[x],Ac[y]) for x,y in zip(a_,np.roll(a_,-1))],.42,.38,uP(3),minimo=30)
# ---------- 8. tavole dei colori
def rumore(X,f,s_):
    r=np.random.RandomState(s_);G=r.rand(64,64,64).astype(np.float32);return map_coordinates(G,(X*f%64).T,order=1,mode='wrap')-.5
def tavola(P_,uv_,F_,TS):
    I=np.full((TS,TS),-1,np.int32);Bb=np.zeros((TS,TS,2),np.float32);U=np.ascontiguousarray(np.stack([uv_[:,0]*TS,(1-uv_[:,1])*TS],1),np.float32);f=np.ascontiguousarray(F_,np.int32);L.atlante(len(f),p_(f),p_(U),TS,ctypes.c_float(3.),p_(I),p_(Bb));qq=np.flatnonzero(I.ravel()>=0);f=f[I.ravel()[qq]];b=np.clip(Bb.reshape(-1,2)[qq],0,1);ww=np.stack([1-b.sum(1),b[:,0],b[:,1]],1).astype(np.float32);return qq,f,ww,np.einsum('nk,nkc->nc',ww,P_[f]).astype(np.float32)
def salva(TS,qq,cols,nomi_,forma=(None,512,512)):
    M=np.zeros(TS*TS,bool);M[qq]=1;M=M.reshape(TS,TS);_,la_=cv2.distanceTransformWithLabels((~M).astype(np.uint8),2,5,labelType=cv2.DIST_LABEL_PIXEL);lu=np.zeros(la_.max()+1,np.int64);lu[la_[M]]=np.flatnonzero(M.ravel());ind=lu[la_]
    for c,nm_,t in zip(cols,nomi_,forma):
        im=np.zeros((TS*TS,3),np.uint8);im[qq]=np.clip(c,0,255);i=Image.fromarray(im[ind]);(i if not t else i.resize((t,t),1)).save(LOT+f'bruno_{nm_}.webp',quality=90)
bafX=lambda X:(np.abs(X[:,0]-cx)<15)&(X[:,1]<viso[2][1]+1)&(X[:,1]>viso[17][1]-2)&(X[:,2]>J[3][2]+8)
kXs=kX[st];occ_=np.zeros(len(kXs),bool)
for e_,rr in((([33,133,159,145]),1),(([263,362,386,374]),1)):
    q=viso[e_];c_=q.mean(0);hw=np.ptp(q[:,0])/2+1.;occ_|=(np.abs(kXs[:,0]-c_[0])<hw)&(np.abs(kXs[:,1]-c_[1])<1.9)&(kXs[:,2]>J[3][2]+5)
sel=(K['k'][st]==0)&~((c2p[:,0]>c2p[:,1]*2.0)&(kXs[:,1]>viso[105][1]-1.5))&~((kXs[:,1]>viso[105][1]+1.2))&~bafX(kXs)&~occ_&(~te_);c2_=c2p[sel];c1=kc[sel];cmx=np.sqrt(c1*c2_);xm=kXs[sel];sc=np.array([1,1,.45]);tk=cKDTree(xm*sc);lum=cmx.mean(1);med=np.median(cmx[lum>70],0);rs=rn.permutation(len(xm))[:6000];tl=cKDTree(xm[rs]);smo=cmx[tk.query(xm[rs]*sc,k=60)[1]].mean(1);print('pelle',med)
def pelle(X,testa_=False,ma=None):
    d,j=tk.query(X*sc,k=6,workers=-1);we=np.exp(-(d/(d[:,:1]+.14))**2);c=np.einsum('nkc,nk->nc',cmx[j],we/we.sum(1,keepdims=True));d2,j2=tl.query(X,k=10,workers=-1);we=1/(d2+2.5);la=np.einsum('nkc,nk->nc',smo[j2],we/we.sum(1,keepdims=True));k=np.clip((d[:,0]-(1. if testa_ else .7))/2.,0,1)[:,None]
    if ma is not None:k=np.maximum(k,sm(ma,.05,.5)[:,None]);la=la*(1-sm(ma,.05,.5)[:,None])+med*sm(ma,.05,.5)[:,None]
    la=la*.5+med*.5
    # le ombre dipinte del modello di prima si schiariscono: le fa la luce vera
    lu_=c.mean(1,keepdims=True);ll=la.mean(1,keepdims=True);c=c*np.clip(ll/np.maximum(lu_,1),.6,2.2)**(.62 if testa_ else .5);c=c*(1-k)+la*k;c=c*np.array([.80,.74,.70])
    c=c*(1+.09*rumore(X,1.3,1)+.10*rumore(X,4.1,2)+.10*rumore(X,9.,3)+.06*rumore(X,17.,4))[:,None];c[:,0]*=1+.10*rumore(X,.9,5);c[:,1]*=1-.06*rumore(X,.9,5);return c
A_,F_=PEL;TS=2048;qq,f,ww,X=tavola(A_[:,:3],A_[:,6:8],F_,TS);mW_=A_[:,[8+6,8+9]].sum(1)+A_[:,8+20:8+50].sum(1);c=pelle(X,False,np.einsum('nk,nk->n',ww,mW_[f]));gi=(1-sm(X[:,1],150,182))*(np.einsum('nk,nk->n',ww,(A_[:,8+4:8+10].sum(1)+A_[:,8+20:8+52].sum(1))[f])<.5);c=c*(1-gi[:,None])+np.array([40,28,18])*gi[:,None];ro=.47+.10*rumore(X,2.,9);salva(TS,qq,[c,np.stack([235+0*ro,ro*255+gi*110,0*ro],1),np.stack([(1-gi)*255,0*ro,gi*255],1)],['uc','um','uk'])
# testa: due riquadri della tavola ICT nella stessa immagine
UI_=Z['UV'];mF=(Z['pol']<11144);TA=Ti[mF];uvT=UI_[TA[:,:,1]].copy();neck=uvT[:,:,0].mean(1)>1;uvT[neck,:,0]-=1;uvT[:,:,0]=np.where(neck[:,None],.735+uvT[:,:,0]*.26,.005+uvT[:,:,0]*.72);pT,uT,FTs=salda(TA[:,:,0],uvT)
At=np.c_[Pi[pT],NI[pT],uT,wi[pT],pT.astype(float)];vt=piano(At[:,:3]);At[:,:3]+=At[:,3:6]*(-.02*(1-sm(vt,0,2)))[:,None]
qq,f,ww,X=tavola(At[:,:3],At[:,6:8],FTs,TS);c=pelle(X,True);Lm=Pi[ii[:468]]
q_=sm(X[:,1],viso[152][1]-9,viso[152][1]-2);Lb=med*np.array([.80,.74,.70])*1.04;mf=np.median(c[(X[:,2]>J[3][2]+4)&(X[:,1]>viso[152][1])&(X[:,1]<yf)],0);print('viso',mf,'corpo',Lb);c=c*(1+(Lb/mf-1)*q_[:,None]*.95);fro=(X[:,2]>J[3][2]+4)
def macchia(i,rx,ry):q=Lm[i] if np.ndim(i)==0 else Lm[i].mean(0);return np.exp(-((X[:,0]-q[0])/rx)**2-((X[:,1]-q[1])/ry)**2)*fro
def tinta(c,k,mul):return c*(1+(np.array(mul)-1)*np.clip(k,0,1)[:,None])
c=tinta(c,macchia(1,2.6,2.2)+macchia(205,4,3.4)*.8+macchia(425,4,3.4)*.8+macchia([98,327],3,1.5)*.5,[1.05,.90,.87])
for e_ in([33,133,159,145],[263,362,386,374]):c=tinta(c,macchia(e_,4.3,2.6)*.75,[.80,.70,.70])
bar=sm(-X[:,1],-(Lm[2][1]-1),-(Lm[17][1]))*sm(X[:,2],-6,3)*sm(X[:,1],viso[152][1]-7,viso[152][1]-1)*(X[:,1]<Lm[2][1]);c=tinta(c,bar*(.75+.5*rumore(X,14.,21)+.4*rumore(X,1.2,22)),[.70,.74,.80])
lab=Lm[lab468[:20]];lin_=lab[:,:2];from matplotlib.path import Path as PT
dl=cv2.distanceTransform;Hh=512;x0,y0=lin_.min(0)-3;ex=(np.ptp(lin_,0)+6).max();im=np.zeros((Hh,Hh),np.uint8);cv2.fillPoly(im,[((lin_-[x0,y0])/ex*Hh).astype(np.int32)],1);im=cv2.GaussianBlur(im.astype(np.float32),(0,0),9);lp=map_coordinates(im,[(X[:,1]-y0)/ex*Hh,(X[:,0]-x0)/ex*Hh],order=1)*(X[:,2]>lab[:,2].min()-3);c=c*(1-lp[:,None]*.6)+np.array([142,76,68])*(1+.25*rumore(X,6.,31))[:,None]*lp[:,None]*.6
# orlo delle palpebre umido e rosato, cuoio capelluto scuro
palp=[[33,246,161,160,159,158,157,173,133,155,154,153,145,144,163,7],[263,466,388,387,386,385,384,398,362,382,381,380,374,373,390,249]];pd=np.min([np.linalg.norm(X[:,None,:2]-Lm[q][None,:,:2],axis=2).min(1) if 0 else cKDTree(Lm[q][:,:2]).query(X[:,:2])[0] for q in palp],0);c=tinta(c,np.exp(-(pd/.55)**2)*fro,[.80,.55,.52])
hai=sm(X[:,1],yf+2,yf+5)+sm(-X[:,2],3,8)*sm(X[:,1],261,266);hai=np.clip(hai,0,1)*(np.abs(X[:,0]-cx)<16.5+3*(X[:,1]>286));c=c*(1-.85*hai[:,None])+np.array([30,19,13])*.85*hai[:,None]
olio=macchia(1,2.5,4)+macchia([9,8],6,4)+macchia([205,425],20,3)*.3;ro=.50+.10*rumore(X,2.,9)-.10*np.clip(olio,0,1)-.16*lp+.2*hai;salva(TS,qq,[c,np.stack([238+0*ro,ro*255,0*ro],1),np.stack([255+0*ro,0*ro,0*ro],1)],['tc','tm','tk'])
# vestiti
qs=[];cs=[];ms=[];ks3=[]
A_,F_=CAN;qq,f,ww,X=tavola(A_[:,:3],A_[:,6:8],F_,TS);tq=cKDTree(tX);d,j=tq.query(X,k=5,workers=-1);we=np.exp(-(d/(d[:,:1]+.15))**2);c=np.einsum('nkc,nk->nc',tC[j],we/we.sum(1,keepdims=True));md=np.median(tC,0);k=np.clip((d[:,0]-1.2)/2.5,0,1)[:,None];c=c*(1-k)+md*k;c=c*(md.mean()/np.maximum(c.mean(1,keepdims=True),20))**.35;c=c*(1+.10*rumore(X,.6,3)+.10*rumore(X,3.,4)+.08*rumore(X,11.,5))[:,None];qs.append(qq);cs.append(c);ro=.84+.08*rumore(X,1.,6);ms.append(np.stack([235+0*ro,ro*255,0*ro],1));ks3.append(np.tile([0,0,255.],(len(qq),1)))
A_,F_=GUA;qq,f,ww,X=tavola(A_[:,:3],A_[:,6:8],F_,TS);cu=np.array([62,31,25.]);c=cu*(1+.55*rumore(X,1.1,7)+.4*rumore(X,5.,8)+.3*rumore(X,13.,9))[:,None];qs.append(qq);cs.append(c);ro=.50+.22*rumore(X,3.,10);ms.append(np.stack([235+0*ro,ro*255,0*ro],1));ks3.append(np.zeros((len(qq),3)))
for i_,(cl,mt,kt) in enumerate((([160,154,134],[240,215,0],[0,0,255]),([44,22,18],[240,125,0],[0,0,0]),([150,14,18],[240,175,0],[0,0,255]),([40,27,20],[240,120,0],[0,0,0]))):
    x_,y_,r_=PZ[i_];g=int(r_*TS);yy,xx=np.mgrid[-g:g,-g:g];qq=(((1-y_)*TS+yy).astype(int)*TS+(x_*TS+xx).astype(int)).ravel();n_=cv2.GaussianBlur(rn.rand(2*g,2*g).astype(np.float32),(0,0),2)*4-1.5;qs.append(qq);cs.append(np.array(cl)[None]*(.92+.16*n_.ravel())[:,None]);ms.append(np.tile(np.array(mt,float),(len(qq),1)));ks3.append(np.tile(np.array(kt,float),(len(qq),1)))
salva(TS,np.concatenate(qs),[np.vstack(x) for x in(cs,ms,ks3)],['vc','vm','vk'])
# ---------- 9. espressioni
EN=list(Z['EN']);EE=Z['E'];Ev=lambda **k:sum(EE[EN.index(q.replace('0','_'))]*v for q,v in k.items())
MOR=[Ev(eyeBlink0L=1),Ev(eyeBlink0R=1),Ev(eyeSquint0L=1,eyeSquint0R=1,cheekSquint0L=.5,cheekSquint0R=.5),Ev(eyeWide0L=1,eyeWide0R=1),Ev(browDown0L=1),Ev(browDown0R=1),Ev(browInnerUp0L=1,browInnerUp0R=1),Ev(browOuterUp0L=1),Ev(browOuterUp0R=1),Ev(jawOpen=1),Ev(jawLeft=1),Ev(mouthSmile0L=1,cheekSquint0L=.4),Ev(mouthSmile0R=1,cheekSquint0R=.4),Ev(mouthFrown0L=1,mouthFrown0R=1),Ev(noseSneer0L=1,mouthUpperUp0L=.8),Ev(noseSneer0R=1,mouthUpperUp0R=.8),Ev(mouthLowerDown0L=1,mouthLowerDown0R=1),Ev(mouthStretch0L=1,mouthStretch0R=1),Ev(mouthPress0L=1,mouthPress0R=1,mouthRollLower=.35),Ev(mouthPucker=1),Ev(mouthFunnel=1),Ev(cheekPuff0L=1,cheekPuff0R=1),Ev(eyeLookDown0L=1,eyeLookDown0R=1),Ev(eyeLookUp0L=1,eyeLookUp0R=1),Ev(mouthLeft=1)]
MOR=np.stack([ME(m_) for m_ in MOR],1);sq_=np.where(Pi[:,1]>yb,.75,1.);MOR[:,:,1]*=sq_[:,None];nM=MOR.shape[1];sfm=sm(piano(Pi),2,14)[:,None,None];MOR=MOR*np.where((np.arange(len(Pi))<11248)[:,None,None],sfm,1)
nMo=np.stack([norm(Pi+MOR[:,i],FF_)-NI for i in range(nM)],1)
exec(open('peli.py').read())
exec(open('fine.py').read())
