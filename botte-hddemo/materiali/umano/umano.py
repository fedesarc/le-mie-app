# Bruno: testa ICT + corpo intero (anche sotto i vestiti) + canotta, guanti e fascia tagliati e orlati
MUTO=1
exec(open('testa.py').read())
from pezzi import *;from scipy.ndimage import map_coordinates,distance_transform_edt
rn=np.random.RandomState(4);sm=lambda x,a,b:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1));cx=viso[1][0];bi={k:i for i,k in enumerate(nomi)}
def vicini(F_,n_):
    A=sp.coo_matrix((np.ones(len(F_)*3),(np.r_[F_[:,0],F_[:,1],F_[:,2]],np.r_[F_[:,1],F_[:,2],F_[:,0]])),(n_,n_)).tocsr();A=((A+A.T)>0)*1.;return sp.diags(1/np.maximum(np.asarray(A.sum(1)).ravel(),1))@A
def scolpisci(X,F_,giri,k,mx):
    D=vicini(F_,len(X));b=X.copy()
    for _ in range(giri):b=.4*b+.6*(D@b)
    n=norm(X,F_);d=((X-b)*n).sum(1);l=d.copy()
    for _ in range(3):l=.5*l+.5*(D@l)
    return n*np.clip(l*k,-mx,mx)[:,None]
_FT=Tp[FA];_X=Pi[:11248].copy();_d=scolpisci(_X,_FT,14,.85,.55)+scolpisci(_X,_FT,70,.16,.8);_L=Pi[ii[:468]];_m=np.ones(11248)*sm(_X[:,2],-4,6)
for _e,_rx,_ry in(([33,133,159,145],4.6,2.3),([263,362,386,374],4.6,2.3),([13,14],6.2,2.4)):_c=_L[_e].mean(0);_m*=1-np.exp(-(((_X[:,0]-_c[0])/_rx)**2+((_X[:,1]-_c[1])/_ry)**2)**2)*(_X[:,2]>0)
Pi[:11248]=_X+_d*(_m*(1-np.clip((np.abs(_X[:,0]-cx)-17.5)/2,0,1)))[:,None]
# ---------- 1. corpo da scansioni (MHR), gia' nella posa del modello: vedi fisico.py
Zm=np.load('fisico.npz');P=Zm['P'].astype(float);F3=Zm['F'].astype(int);WM_=Zm['W'].astype(float);jn=[str(k) for k in Zm['jn']];Jm=Zm['J'];nv=len(P);uso=np.ones(nv,bool);jj_=lambda k:Jm[jn.index(k)];pw=lambda *k:WM_[:,[i for i,x in enumerate(jn) if any(x.startswith(q) for q in k)]].sum(1)
LA=['l','r'] if (jj_('l_uparm')[0]-cx)*(J[4][0]-cx)>0 else ['r','l'];DI=('thumb','index','middle','ring','pinky')
for h,i in((0,4),(1,7)):
    a=LA[h]
    for q,k in enumerate(('uparm','lowarm','wrist')):J[i+q]=jj_(a+'_'+k)
H['J']=J.round(4).tolist()
bracW=pw('l_uparm','l_lowarm','l_wrist','l_pinky','l_ring','l_middle','l_index','l_thumb','r_uparm','r_lowarm','r_wrist','r_pinky','r_ring','r_middle','r_index','r_thumb');manoH=[pw(*[a+'_'+k for k in('pinky','ring','middle','index','thumb')])+WM_[:,jn.index(a+'_wrist')]+WM_[:,jn.index(a+'_wrist_twist')] for a in LA];manoW=manoH[0]+manoH[1];avH=[pw(a+'_lowarm') for a in LA];testaW=pw('c_head','c_jaw','c_te','c_to','r_eye','l_eye')+pw('c_neck');gamW=pw('l_upleg','l_lowleg','l_foot','l_ball','l_ta','l_su','l_tr','r_upleg','r_lowleg','r_foot','r_ball','r_ta','r_su','r_tr')
Aad=sp.coo_matrix((np.ones(len(F3)*3),(np.r_[F3[:,0],F3[:,1],F3[:,2]],np.r_[F3[:,1],F3[:,2],F3[:,0]])),(nv,nv)).tocsr();Aad=((Aad+Aad.T)>0)*1.;Dm=sp.diags(1/np.maximum(np.asarray(Aad.sum(1)).ravel(),1))
def liscia(x,n):
    for _ in range(n):x=.5*x+.5*(Dm@(Aad@x))
    return x
# mani un po' piu' grandi e polsi pieni
MG=1.36;PM={}
for h,i in((0,4),(1,7)):
    a=LA[h];wr=J[i+2];ax_=nz(wr-J[i+1]);t=(P-wr)@ax_;k=np.clip(manoH[h],0,1)*sm(t,-2,5);P=P+(P-wr)*(k*(MG-1))[:,None]
    pass
    PM[h]=lambda x,wr=wr:wr+(x-wr)*MG
# muscoli: spalle, dorsali, trapezi, petto alto, bicipiti (rilievi larghi e morbidi)
N=norm(P,F3);sh_=(J[4]+J[7])/2
for h,i in((0,4),(1,7)):
    sg=np.sign(J[i][0]-cx);u=nz(J[i+1]-J[i]);G_=lambda c,r:np.exp(-(((P-c)/r)**2).sum(1))
    for c,r,am_ in((J[i]+u*9+[sg*7,2,0],[11,13,12],1.9),(J[i]+u*8+[0,0,9],[10,12,8],.9),(J[i]+u*8+[0,0,-9],[10,12,8],.9),([cx+sg*27,215,-14],[9,20,15],2.6),([cx+sg*13,250,-14],[11,8,9],1.3),([cx+sg*14,232,16],[13,10,9],1.2),(J[i]+u*27+[0,0,8],[10,11,8],1.3),(J[i]+u*24+[0,0,-9],[10,13,8],1.4)):
        P=P+N*(G_(np.array(c,float),np.array(r,float))*am_)[:,None]
# braccia: la circonferenza segue quella di un braccio allenato (raggi in cm), la forma dei muscoli resta quella della scansione
def profilo(P,a,b,peso,tt,rr,forza=1.):
    u=nz(b-a);l=np.linalg.norm(b-a);t=(P-a)@u/l;r=(P-a)-((P-a)@u)[:,None]*u;m_=peso>.5;g=np.linspace(-.1,1.1,37);c=np.zeros((37,3));R_=np.zeros(37)
    for q,x in enumerate(g):
        z_=m_&(np.abs(t-x)<.045)
        if z_.sum()>8:p=r[z_];c[q]=(p.max(0)+p.min(0))/2;R_[q]=np.linalg.norm(p-c[q],axis=1).mean()
    ok_=R_>0;R_=np.interp(g,g[ok_],R_[ok_]);c=np.stack([np.interp(g,g[ok_],c[ok_][:,z]) for z in range(3)],1);cc_=np.stack([np.interp(t,g,c[:,z]) for z in range(3)],1);k=np.interp(t,tt,np.array(rr)*1.74)/np.interp(t,g,R_);k=np.clip(1+(k-1)*forza,.7,1.7);w_=np.clip(peso,0,1)*sm(t,-.02,.16);return P+(r-cc_)*((k-1)*w_)[:,None],u,t
for h,i in((0,4),(1,7)):
    a=LA[h];br=pw(a+'_uparm');av=avH[h];mn=manoH[h]
    P,u,t=profilo(P,J[i],J[i+1],br,[.0,.18,.42,.55,.75,.92,1.],[6.9,7.2,7.5,7.6,6.7,5.6,5.4],.95)
    P,u2,t2=profilo(P,J[i+1],J[i+2],np.clip(av+mn*sm(1.1-(P-J[i+1])@nz(J[i+2]-J[i+1])/np.linalg.norm(J[i+2]-J[i+1]),0,.2),0,1),[-.1,.0,.14,.26,.42,.62,.82,1.,1.1],[5.0,5.15,5.75,5.8,5.35,4.5,3.75,3.4,3.4],.97)
    # solchi fra i muscoli: bicipite/tricipite ai due lati, brachioradiale e flessori sull'avambraccio
    N=norm(P,F3);pi_=nz(np.array(np.cross(u,u2)));pi_=pi_ if np.linalg.norm(pi_)>.1 else np.array([1.,0,0]);fr_=nz(np.cross(pi_,u)*np.sign(np.cross(pi_,u)[2]+1e-6));la_=nz(np.cross(u,fr_))
    q=(P-J[i]);q=nz(q-(q@u)[:,None]*u);an=np.arctan2(q@la_,q@fr_)
    def riga(an,c,l):d=np.abs((an-c+np.pi)%(2*np.pi)-np.pi);return np.exp(-(d/l)**2)
    kb=sm(t,.22,.42)*(1-sm(t,.80,1.))*np.clip(br*1.6-.6,0,1);P=P+N*(kb*(-1.25*(riga(an,1.65,.24)+riga(an,-1.65,.24))+1.05*riga(an,0,.75)*np.exp(-((t-.58)/.22)**2)+.65*riga(an,np.pi-.45,.5)*np.exp(-((t-.42)/.2)**2)+.45*riga(an,-np.pi+.5,.5)*np.exp(-((t-.5)/.2)**2)))[:,None]
    # deltoide staccato dal braccio
    P=P-N*(np.exp(-((t-.36)/.07)**2)*(riga(an,1.2,.8)+riga(an,-1.2,.8))*np.clip(br*1.6-.6,0,1)*1.0)[:,None]
    fr2=nz(fr_-(fr_@u2)*u2);l2=nz(np.cross(u2,fr2));q=(P-J[i+1]);q=nz(q-(q@u2)[:,None]*u2);an=np.arctan2(q@l2,q@fr2);kf_=np.clip(av*1.6-.6,0,1)*sm(t2,.06,.2)*(1-sm(t2,.55,.85));sgx=1 if h==0 else -1
    P=P+N*(kf_*(1.1*riga(an,sgx*.9,.5)*np.exp(-((t2-.2)/.2)**2)+.6*riga(an,-sgx*1.2,.6)*np.exp(-((t2-.3)/.2)**2)-.95*riga(an,0,.20)-.85*riga(an,sgx*2.1,.23)))[:,None]
    # polso ovale
    nn_=nz(np.cross(PM[h](jj_(a+'_index1'))-J[i+2],PM[h](jj_(a+'_pinky1'))-J[i+2]));pz_=np.clip(av+mn,0,1)*np.exp(-((t2-1.)/.16)**2);rz=(P-J[i+2])@nn_;P=P-nn_*(rz*.16*pz_)[:,None]
_msk=(1-np.clip(manoW*2,0,1))*sm(P[:,1],120,150)*(1-np.clip(testaW*2,0,1));P=P+(scolpisci(P,F3,10,.9,.9)+scolpisci(P,F3,45,.30,1.1))*_msk[:,None]
P[:,0]=cx+(P[:,0]-cx)*(1-.05*np.exp(-((P[:,1]-194)/12)**2)*(1-np.clip(bracW*3,0,1)))
# collo: la pelle del corpo raggiunge quella della testa
FT_=Tp[FA];NT_=norm(Pi,FT_)[:11248];Tc=__import__('trimesh').Trimesh(Pi[:11248],FT_,process=False)
def piano(X):return X[:,1]-(257.-.42*(X[:,2]+4))-1.15*np.maximum(0,np.abs(X[:,0]-cx)-12.5)
# ---- il collo e' quello della scansione: trapezi, clavicole e collo restano una pelle sola e salgono fin sotto la mandibola ----
PT_=3.0                                  # dove finisce la testa (quota di piano)
_c0,_c1=Jm[jn.index('c_neck')],Jm[jn.index('c_head')];_ax=nz(_c1-_c0);_av=nz(np.cross([1.,0,0],_ax));_s=(P-_c0)@_ax;_cs=_c0+_ax*12;_vc=(bracW<.15)&(np.linalg.norm(P-_cs,axis=1)<34)
def _bordo_testa(PT_,na=144):
    H_=Pi[:11248];v=piano(H_);e=np.sort(np.vstack([FT_[:,[0,1]],FT_[:,[1,2]],FT_[:,[2,0]]]),1);e=np.unique(e,axis=0);a_,b_=v[e[:,0]]-PT_,v[e[:,1]]-PT_;k=(a_*b_<0);t=(a_/(a_-b_))[k][:,None];X=H_[e[k][:,0]]*(1-t)+H_[e[k][:,1]]*t;m=(np.abs(X[:,0]-cx)<16.5)&(np.hypot(X[:,0]-cx,X[:,2]+5)<19);X=X[m];c=np.array([cx,0,(X[:,2].min()+X[:,2].max())/2]);an=np.arctan2(X[:,0]-c[0],X[:,2]-c[2]);th=np.linspace(-np.pi,np.pi,na,endpoint=False);o=[]
    for q in th:
        d=np.abs((an-q+np.pi)%(2*np.pi)-np.pi);w_=np.exp(-(d/.06)**2);o.append((X*w_[:,None]).sum(0)/w_.sum())
    o=np.array(o)
    for _ in range(4):o=(np.roll(o,1,0)+2*o+np.roll(o,-1,0))/4
    return th,o,c
_LV=[_bordo_testa(PT_+q) for q in(0,1.5,3.,4.5)];_th,_ho,_hc=_LV[0];print('bordo testa',_ho.min(0).round(1),_ho.max(0).round(1))
def _su(an,k):
    k=np.clip(k/1.5,0,2.999);o=0
    for q,(th_,h_,_) in enumerate(_LV):t3=np.r_[th_-2*np.pi,th_,th_+2*np.pi];o=o+np.stack([np.interp(an,t3,np.tile(h_[:,c_],3)) for c_ in range(3)],1)*np.clip(1-np.abs(k-q),0,1)[:,None]
    return o
_an=np.arctan2(P[:,0]-_cs[0],(P-_cs)@_av);_nuo=_vc&(_s>11.8);_tar=_su(_an,_s-12);_fo=np.stack([np.sin(_an),0*_an,np.cos(_an)],1);_tar=_tar-_fo*.06
_lib=(bracW<.5)&(_s<=11.8)&(_s>-46)&(np.linalg.norm((P-_cs)*[.62,1,.9],axis=1)<46)&(P[:,1]>200)|(_vc&(_s<=11.8)&(_s>-20))
Lp=sp.identity(nv).tocsr()-Dm@Aad;B2=(Lp@Lp).tocsr();de0=B2@P;li_=np.flatnonzero(_lib);fi=np.flatnonzero(~_lib);Pf=P.copy();Pf[_nuo]=_tar[_nuo];al_=(_s>11.8)&~_nuo&(testaW>.2);Pf[al_]=P[al_]+(_hc-_cs+np.array([0,_ho[:,1].mean(),0]))*[1,0,1]
A_ll=B2[li_][:,li_];rhs=de0[li_]-B2[li_][:,fi]@Pf[fi];import scipy.sparse.linalg as spl_;so_=spl_.splu(A_ll.tocsc());Pn=Pf.copy();Pn[li_]=so_.solve(rhs);print('collo: vertici mossi',len(li_),'spostamento massimo',np.linalg.norm(Pn-P,axis=1)[_lib].max().round(1));P=Pn
# ogni vertice sa se sta sotto il taglio del collo
COLLO_S=_s-12.2
tH=cKDTree(Pi[:11248]);import trimesh
def su_testa(X):
    p,_,t=trimesh.proximity.closest_point(Tc,X);n=Tc.face_normals[t];e=X-p;tg=np.linalg.norm(e-n*(e*n).sum(1,keepdims=True),axis=1);return p,1-sm(tg,.4,1.6)
c2p=K['c2'][st].astype(np.float32);te_=(kk!=2)&(kk!=4)&(c2p[:,2]>c2p[:,0]*1.12)&(c2p[:,1]>c2p[:,0])&(kX[st][:,1]>172)&(kX[st][:,1]<262);tX=kX[st][te_];tC=c2p[te_];tT=cKDTree(tX[::4]);tX4=tX[::4];dk=np.zeros(nv);tv=cKDTree(sP)
for h,i in((0,10),(1,13)):
    a=LA[h]
    for q,(k0,k1,kk_) in enumerate((('_upleg','_lowleg',('_upleg',)),('_lowleg','_foot',('_lowleg',)),('_foot','_ball',('_foot','_ball','_ta','_su','_tr')))):
        A0,B0=jj_(a+k0),jj_(a+k1);u=nz(B0-A0);wl=pw(*[a+x for x in kk_]);t=np.clip((P-A0)@u,0,None if q==2 else np.linalg.norm(B0-A0));c_=A0+t[:,None]*u;P=P+(c_-P)*(wl*.20*sm(-P[:,1],-168,-140))[:,None]
for _ in range(8):
    N=norm(P,F3);d,j=tv.query(P);dn=((sP[j]-P)*sN[j]).sum(1);y_=P[:,1];sot=(y_<182)&(bracW<.3);want=2.2;mm=np.where(sot&(dn<want),dn-want,0);P=P+sN[j]*np.clip(liscia(mm,2),-5,0)[:,None]*(1-sm(y_,180,190))[:,None]*(bracW<.3)[:,None]
N=norm(P,F3)
# ---------- 2. pesi: dalle ossa del corpo a quelle del gioco, con la torsione distribuita lungo avambraccio e collo
w=np.zeros((nv,56));H['dita']=[]
def m_(k,**o):
    if k in jn:
        for q,v in o.items():w[:,int(q[1:])]+=WM_[:,jn.index(k)]*v
for k in jn:
    if k in('body_world','root'):m_(k,_0=1)
    elif k=='c_spine0':m_(k,_0=.5,_16=.5)
    elif k=='c_spine1':m_(k,_16=1)
    elif k in('c_spine2','c_spine3'):m_(k,_1=1)
    elif k.startswith(('c_','l_eye','r_eye')):m_(k,_3=1)
for h,(i,g) in enumerate(((4,10),(7,13))):
    a=LA[h]+'_';m_(a+'clavicle',**{'_1':.8,f'_{i}':.2})
    for k in jn:
        if not k.startswith(a):continue
        b0=k[2:]
        if b0.startswith('uparm'):m_(k,**{f'_{i}':1})
        elif b0=='lowarm':m_(k,**{f'_{i+1}':1})
        elif b0.startswith('lowarm_twist'):q=int(b0[12]);m_(k,**{f'_{50+h}':.24*q,f'_{i+1}':1-.24*q})
        elif b0 in('wrist_twist',):m_(k,**{f'_{i+2}':.6,f'_{50+h}':.4})
        elif b0 in('wrist','pinky0','thumb0'):m_(k,**{f'_{i+2}':1})
        elif b0.startswith('upleg'):m_(k,**{f'_{g}':1})
        elif b0.startswith('lowleg'):m_(k,**{f'_{g+1}':1})
        elif b0.startswith(('foot','talo','sub','trans','ball')):m_(k,**{f'_{g+2}':1})
        else:
            for b_,D_i in enumerate(DI):
                if b0.startswith(D_i):q=b0[len(D_i):];q=3 if q=='_null' else int(q);m_(k,**{f'_{20+15*h+3*b_+min(q,3)-1}':1})
    pp=[J[i+2]]+[PM[h](jj_(a+D_i+q)) for D_i in DI for q in('1','2','3','_null')];nn=nz(np.cross(pp[5]-pp[0],pp[17]-pp[0]));de=np.array([.8 if h else -.8,0,.6]);nn=nn if nn@de>0 else -nn;H['dita'].append(dict(ok=True,p=[np.round(q,3).tolist() for q in pp],n=nn.round(4).tolist()));print('mano',np.linalg.norm(pp[12]-pp[0]).round(1))
w[:,3]+=np.clip(1-w.sum(1),0,1)
def collo(X):
    """petto, collo, testa: la stessa regola per la pelle del corpo e per quella della testa"""
    h_=7.5+piano(X)+1.15*np.maximum(0,np.abs(X[:,0]-cx)-12.5)*(X[:,1]>262);t=sm(h_,3,21);p_=1-sm(h_,-20,7);o=np.zeros((len(X),56));o[:,1]=p_*(1-t);o[:,3]=t;o[:,2]=1-o[:,1]-o[:,3];return o
_rc=np.sqrt((P[:,0]-cx)**2+((P[:,2]+4)*1.05)**2+np.maximum(0,238-P[:,1])**2*.9);kc_=((1-sm(_rc,13,34))*(1-np.clip(bracW*2,0,1)))[:,None];w=w*(1-kc_)+collo(P)*kc_
_zl=(sm(P[:,1],186,206)*(1-np.clip(manoW*3,0,1))*(1-np.clip((pw('l_lowarm','r_lowarm')-.2)*3,0,1)))[:,None];_wl=w.copy()
for _ in range(16):_wl=.45*_wl+.55*(Dm@(Aad@_wl))
w=w*(1-_zl)+_wl*_zl
d,j=tv.query(P,k=6);we=np.exp(-(d/(d[:,:1]+1))**2);bs=np.zeros((nv,56));bs[:,:52]=np.einsum('nkb,nk->nb',sw[j],we/we.sum(1,keepdims=True));bs[:,[4,5,6,7,8,9]]=0;bs[:,20:]=0;bs[:,0]+=1e-6;bs/=bs.sum(1,keepdims=True);t_=((1-sm(P[:,1],176,194))*(bracW<.3))[:,None];w=w*(1-t_)+bs*t_;w/=w.sum(1,keepdims=True)
pesi_T=cKDTree(P);wU=w
def pesi(X,k=5):d,j=pesi_T.query(X,k=k);we=np.exp(-(d/(d[:,:1]+.6))**2);return np.einsum('nkb,nk->nb',wU[j],we/we.sum(1,keepdims=True))
# ---------- 3. stessi nomi di prima, senza suddivisione: la rete e' gia' fitta
P2,W2,F2,N2=P,w,F3,N;UF2=Zm['UV'][Zm['FU']].astype(float);S=sp.identity(nv).tocsr();tW2,bW2,mW2,gW2=testaW,bracW,manoW,gamW;print('corpo',len(P2),len(F2),'uv',UF2.min((0,1)),UF2.max((0,1)))
def sotto(ok,extra=()):
    f=ok[F2].all(1);p_i,u,F_=salda(F2[f],UF2[f]);return np.c_[P2[p_i],N2[p_i],u,W2[p_i]].astype(float),F_,p_i
pezzi_=[]
# ---------- 5. canotta
X=P2;ax=np.abs(X[:,0]-cx);dav=sm(X[:,2],-10,2);spalla=(J[4][1]+J[7][1])/2
f_=(26.-2.5*(1-dav))+30*np.clip((spalla+4-X[:,1])/34,0,2)**2.6;_r=sm(f_-ax,-3,9)*sm(X[:,1],180,205)*(1-sm(X[:,1],248,258))*(piano(X)<0)*(1-sm(bW2,.45,.75))
for _i in(4,7):_m=W2[:,_i]*_r*.45;W2[:,_i]-=_m;W2[:,1]+=_m
v1=np.minimum(f_-ax,(.60-bW2)*22)
n0=(spalla-15)*dav+(spalla+2)*(1-dav);v2=n0+30*(ax/14.)**3.6-X[:,1];v2=np.minimum(v2,-7.5-piano(X));v3=X[:,1]-(176.6+.5*np.sin(np.arctan2(X[:,0]-cx,X[:,2]+6)*3))
ok=(X[:,1]>166)&(X[:,1]<268)&(bW2<.995)&~((COLLO_S>3)&(X[:,1]>225)&(bW2<.2));A_,F_,pi_=sotto(ok);val=np.stack([v1,v2,v3],1)[pi_]
kc2=kk;off2=S@np.clip(dk-1.2,-5,5);d,j=tT.query(X,k=6);r=tX4[j]-X[:,None];of=np.einsum('nkc,nc->nk',r,N2).mean(1);cw=((np.linalg.norm(r.mean(1)-N2*of[:,None],axis=1)<2)&(of>-.5)&(of<6))*1.
A2=sp.coo_matrix((np.ones(len(F2)*3),(np.r_[F2[:,0],F2[:,1],F2[:,2]],np.r_[F2[:,1],F2[:,2],F2[:,0]])),(len(P2),)*2).tocsr();A2=((A2+A2.T)>0)*1.;D2=sp.diags(1/np.maximum(np.asarray(A2.sum(1)).ravel(),1));L2=D2@A2
def lis(x,n):
    for _ in range(n):x=.5*x+.5*(L2@x)
    return x
nu,de_=lis(of*cw,3),lis(cw,3);nu8,de8=lis(of*cw,40),lis(cw,40);alto=np.where(de_>.3,nu/np.maximum(de_,.3),nu8/np.maximum(de8,1e-3));alto=lis(np.clip(alto,.95,5),2);bordo=np.minimum(v1,v2);alto=.95+(alto-.95)*sm(bordo,0,7);
Xl=lis(X,7);Xl=Xl+N2*np.clip(((X-Xl)*N2).sum(1),-.6,.35)[:,None]*(1-.0);mo=sm(bordo,-2,5)[:,None];Xb=X*(1-mo)+(lis(X,7)+N2*.45)*mo;Nl=nz(lis(N2,8));Xb=X*(1-mo)+(lis(X,9)+Nl*.5)*mo;P3=Xb+(N2*(1-mo)+Nl*mo)*alto[:,None];mz=mo*(ok[:,None]);Pp=X*(1-mz)+(lis(X,9)-Nl*.35)*mz;d,j=tv.query(P3);dn=((sP[j]-P3)*sN[j]).sum(1);giu=(1-sm(X[:,1],177,183));P3=P3+sN[j]*(np.clip(lis(np.where(X[:,1]<186,dn-1.,0),3),-5,0)*giu)[:,None];N3=norm(P3,F2);A_[:,:3]=P3[pi_];A_[:,3:6]=N3[pi_];_al=sm(-X[:,1],-184,-179);val[:,2]=val[:,2]*(1-_al[pi_])+(lis(P3[:,1],6)[pi_]-176.6)*_al[pi_];A_=np.c_[A_,val]
sgT=[]
for c_ in(0,1,2):
    A_,F_,sg=taglia(A_,F_,A_[:,64+c_])
    sgT.append([(A_[a_].copy(),A_[b_].copy()) for a_,b_ in sg])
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
_kv=((P2[:,1]>225)&(bW2<.2));Ap,Fp,pi_=sotto(~(_kv&(COLLO_S>5)));Ap[:,:3]=Pp[pi_];_sb=(sm(bordo,-7,3)*(X[:,1]>170))[pi_]
for _i in(4,7):_m=Ap[:,8+_i]*.42*_sb;Ap[:,8+_i]-=_m;Ap[:,8+1]+=_m
Ap,Fp,sgC=taglia(Ap,Fp,np.where(_kv[pi_],-COLLO_S[pi_],9.));PEL=(Ap,Fp)
# posti liberi nella tavola: riquadri di colore pieno
usa=np.zeros((512,512),np.uint8);
for f in (np.stack([A_[F_][:,:,6]*512,(1-A_[F_][:,:,7])*512],2)).astype(np.int32):cv2.fillConvexPoly(usa,f,1)
Ah,Fh,ph=sotto(mW2>.3)
for f in (np.stack([Ah[Fh][:,:,6]*512,(1-Ah[Fh][:,:,7])*512],2)).astype(np.int32):cv2.fillConvexPoly(usa,f,1)
PZ=[]
for _ in range(6):
    e=distance_transform_edt(np.pad(usa,1,constant_values=1)==0)[1:-1,1:-1];y,x=np.unravel_index(e.argmax(),e.shape);r=int(min(e[y,x]*.7,26));PZ.append((x/512,1-y/512,r/512));usa[y-r-3:y+r+4,x-r-3:x+r+4]=1
print('riquadri',[tuple(round(z_,3) for z_ in q) for q in PZ]);uP=lambda i:np.array(PZ[i][:2])
pezzi_.append(CAN);
for sg in sgT[:2]:pezzi_+=orli(sg,1.15,.62,uP(0),fuori=.05)
for _z in pezzi_:
    for _i in(4,7):_m=_z[0][:,8+_i]*.42;_z[0][:,8+_i]-=_m;_z[0][:,8+1]+=_m
# ---------- 6. guanti di cuoio a mezze dita
val=np.full(len(P2),-9.)
for h,i in((0,4),(1,7)):
    ax_=J[i+2]-J[i+1];la=np.linalg.norm(ax_);ax_/=la;la_w=manoH[h]+avH[h];v=np.where(la_w>.5,(P2-J[i+1])@ax_-(la-8.5),-9);dt=np.array(H['dita'][h]['p'])
    for b_ in range(5):
        a_,b2_=dt[1+4*b_],dt[2+4*b_];u=nz(b2_-a_);qf=W2[:,20+15*h+3*b_:23+15*h+3*b_].sum(1);v=np.where(qf>.5,np.minimum(v,np.linalg.norm(b2_-a_)*.72-(P2-a_)@u),v)
    val=np.maximum(val,v)
A_,F_,pi_=sotto(val>-6);A_[:,:3]+=A_[:,3:6]*.42;A_=np.c_[A_,val[pi_]];A_,F_,sg=taglia(A_,F_,A_[:,64]);GUA=(A_,F_);pezzi_.append(GUA)
pezzi_+=orli([(A_[a_],A_[b_]) for a_,b_ in sg],.5,.3,uP(1),minimo=5,giri=2)
# ---------- 7. fascia rossa sulla fronte
wi=np.zeros((len(Pi),56));wi=collo(Pi);wi[11248:]=np.eye(56)[3]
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
c0=np.array([J[0][0],0,-6.]);na=140;an_=np.linspace(0,2*np.pi,na,endpoint=False);yy=np.linspace(178.2,184.6,7);q1=np.vstack([sP[(vk!=0)&(sP[:,1]>177)&(sP[:,1]<186)&(np.abs(sP[:,0]-cx)<37)],CAN[0][(CAN[0][:,1]>176)&(CAN[0][:,1]<187)][:,:3]])-c0;aq=np.arctan2(q1[:,0],q1[:,2])%(2*np.pi);rq=np.hypot(q1[:,0],q1[:,2]);Ry=[]
R0=np.array([np.quantile(rq[np.abs((aq-a_+np.pi)%(2*np.pi)-np.pi)<.05],.93) for a_ in an_])
for _ in range(5):R0=np.maximum((np.roll(R0,1)+2*R0+np.roll(R0,-1))/4,R0-.25)
for _ in range(3):R0=(np.roll(R0,1)+2*R0+np.roll(R0,-1))/4
q=CAN[0];an2=np.arctan2(q[:,0]-c0[0],q[:,2]-c0[2])%(2*np.pi);r2=np.hypot(q[:,0]-c0[0],q[:,2]-c0[2]);rr=np.interp(an2,np.r_[an_,2*np.pi],np.r_[R0,R0[0]]);y2=q[:,1];z_=1-sm(y2,184,203);tr_=np.maximum(r2,rr+.25+.3*np.sin(an2*9+1)*np.sin(an2*4));tr_=np.maximum(r2,rr+1.35+(.22*np.sin(an2*9+1)*np.sin(an2*4)+.14*np.sin(an2*17))*.42);nr_=np.where(y2>184.9,r2+(tr_-r2)*z_,np.maximum(r2*0,rr+1.35+(.22*np.sin(an2*9+1)*np.sin(an2*4)+.14*np.sin(an2*17))*np.clip((190-y2)/12,0,1)));q[:,0]=c0[0]+(q[:,0]-c0[0])*nr_/r2;q[:,2]=c0[2]+(q[:,2]-c0[2])*nr_/r2;q[:,3:6]=norm(q[:,:3],CAN[1])
Vc=np.array([[c0[0]+np.sin(a_)*(r_+.6),y_,c0[2]+np.cos(a_)*(r_+.6)] for y_ in yy for a_,r_ in zip(an_,R0)]);i=np.arange(6)[:,None];j=np.arange(na)[None];q=lambda i,j:(i*na+j%na).ravel();Fc=np.stack([q(i+0*j,j),q(i+0*j,j+1),q(i+1+0*j,j+1),q(i+0*j,j),q(i+1+0*j,j+1),q(i+1+0*j,j)],1).reshape(-1,3);Nc=norm(Vc,Fc);px,py,pr_=PZ[3];uvc=np.c_[px+np.sin(np.tile(an_,7)*3)*pr_*.8,py+(np.repeat(yy,na)-181.6)/4.2*pr_*.8];Ac=np.c_[Vc,Nc,uvc,pesi(Vc)];print('cinta',R0.min().round(1),R0.max().round(1))
q_=CAN[0];eb=[(a_.copy(),b_.copy()) for a_,b_ in sgT[2]]
for c_ in eb:
    for a_ in c_:
        a2=np.arctan2(a_[0]-c0[0],a_[2]-c0[2])%(2*np.pi);l_=np.hypot(a_[0]-c0[0],a_[2]-c0[2]);t_r=np.interp(a2,np.r_[an_,2*np.pi],np.r_[R0,R0[0]])+1.35+(.22*np.sin(a2*9+1)*np.sin(a2*4)+.14*np.sin(a2*17));a_[0]=c0[0]+(a_[0]-c0[0])*t_r/l_;a_[2]=c0[2]+(a_[2]-c0[2])*t_r/l_;a_[3:6]=[np.sin(a2),0,np.cos(a2)]
pezzi_+=orli(eb,.75,.32,uP(3),minimo=40)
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
sel=(K['k'][st]==0)&(c2p[:,0]>c2p[:,2]*1.25)&(c2p[:,0]>c2p[:,1]*1.12)&~((c2p[:,0]>c2p[:,1]*1.62)&(kXs[:,1]>viso[105][1]-3.5))&~((kXs[:,1]>viso[105][1]+1.2))&~bafX(kXs)&~occ_&(~te_);c2_=c2p[sel];c1=kc[sel];cmx=np.sqrt(c1*c2_);xm=kXs[sel];sc=np.array([1,1,.45]);tk=cKDTree(xm*sc);lum=cmx.mean(1);med=np.median(cmx[lum>70],0);rs=rn.permutation(len(xm))[:6000];tl=cKDTree(xm[rs]);smo=cmx[tk.query(xm[rs]*sc,k=60)[1]].mean(1);print('pelle',med)
def pelle(X,testa_=False,ma=None):
    d,j=tk.query(X*sc,k=6,workers=-1);we=np.exp(-(d/(d[:,:1]+.14))**2);c=np.einsum('nkc,nk->nc',cmx[j],we/we.sum(1,keepdims=True));d2,j2=tl.query(X,k=10,workers=-1);we=1/(d2+2.5);la=np.einsum('nkc,nk->nc',smo[j2],we/we.sum(1,keepdims=True));k=np.clip((d[:,0]-(1. if testa_ else .7))/2.,0,1)[:,None]
    if ma is not None:k=np.maximum(k,sm(ma,.05,.5)[:,None]);la=la*(1-sm(ma,.05,.5)[:,None])+med*sm(ma,.05,.5)[:,None]
    la=la*.5+med*.5
    # le ombre dipinte del modello di prima si schiariscono: le fa la luce vera
    lu_=c.mean(1,keepdims=True);ll=la.mean(1,keepdims=True);c=c*np.clip(ll/np.maximum(lu_,1),.6,2.2)**(.62 if testa_ else .5);c=c*(1-k)+la*k;c=c*np.array([.80,.74,.70])
    if not testa_:c=c*(1-.8)+np.median(c,0)*.8
    c=c*(1+.06*rumore(X,.35,1)+.05*rumore(X,1.1,2)+.03*rumore(X,3.,3))[:,None];c[:,0]*=1+.06*rumore(X,.5,5);c[:,1]*=1-.04*rumore(X,.5,5);return c
def cavita(P_,F_,passi):
    n_=len(P_);A=sp.coo_matrix((np.ones(len(F_)*3),(np.r_[F_[:,0],F_[:,1],F_[:,2]],np.r_[F_[:,1],F_[:,2],F_[:,0]])),(n_,n_)).tocsr();A=((A+A.T)>0)*1.;D=sp.diags(1/np.maximum(np.asarray(A.sum(1)).ravel(),1));q=P_.copy()
    for _ in range(passi):q=.4*q+.6*(D@(A@q))
    return ((q-P_)*norm(P_,F_)).sum(1)
_cb=cavita(P,F3,5)*.55+cavita(P,F3,22)*.30;_ct=cavita(Pi[:11248],FT_,4)*1.1+cavita(Pi[:11248],FT_,18)*.5;tCa=cKDTree(np.vstack([P[piano(P)<-6],Pi[:11248][piano(Pi[:11248])>1]]));vCa=np.r_[_cb[piano(P)<-6],_ct[piano(Pi[:11248])>1]]
def vivo(c,X):
    d,j=tCa.query(X,k=4,workers=-1);we=1/(d+.15);cv_=(vCa[j]*we).sum(1)/we.sum(1);cv_=np.clip(cv_*.7,-.8,.55);m=np.median(c,0);l=c.mean(1,keepdims=True)/m.mean();c=c*np.clip(l,.4,1.8)**.45;s_=np.clip(cv_,0,1.2)[:,None];c=c*(1-s_*np.array([.34,.46,.50]))*(1+np.clip(-cv_,0,1)[:,None]*np.array([.20,.17,.13]));g=c.mean(1,keepdims=True);c=g+(c-g)*1.0
    for _i in(5,8):r=np.exp(-(np.linalg.norm(X-J[_i],axis=1)/8.)**2)[:,None];c=c*(1-r*np.array([.02,.16,.14]))
    return c*(1+.06*rumore(X,.25,61))[:,None]
A_,F_=PEL;TS=2048;qq,f,ww,X=tavola(A_[:,:3],A_[:,6:8],F_,TS);mW_=A_[:,[8+6,8+9]].sum(1)+A_[:,8+20:8+50].sum(1);c=pelle(X,False,np.einsum('nk,nk->n',ww,mW_[f]));c=vivo(c,X);gi=(1-sm(X[:,1],180,186))*(np.einsum('nk,nk->n',ww,(A_[:,8+4:8+10].sum(1)+A_[:,8+20:8+52].sum(1))[f])<.5);c=c*(1-gi[:,None])+np.array([88,58,33])*gi[:,None];ro=.47+.10*rumore(X,2.,9);salva(TS,qq,[c,np.stack([235+0*ro,ro*255+gi*110,0*ro],1),np.stack([(1-gi)*255,0*ro,gi*255],1)],['uc','um','uk'])
def grigi(TS,qq,h,nm,t=None):
    v=np.clip(h,-.5,.5)+.5;salva(TS,qq,[np.repeat((v*255)[:,None],3,1)],[nm],(t,))
def segni(X,linee,largo):
    o=np.zeros(len(X))
    for L_,f in linee:
        L_=np.asarray(L_,float);d=np.full(len(X),1e9)
        for a_,b_ in zip(L_[:-1],L_[1:]):
            e=b_-a_;t=np.clip(((X[:,:2]-a_)@e)/(e@e+1e-9),0,1);d=np.minimum(d,np.linalg.norm(X[:,:2]-a_-t[:,None]*e,axis=1))
        o+=f*(-np.exp(-(d/largo)**2)+.55*np.exp(-((d-largo*2.1)/(largo*1.3))**2))
    return o
_h=.05*rumore(X,1.6,71)
for h_,i_ in((0,4),(1,7)):
    a_,b_=J[i_+1],J[i_+2];u_=nz(b_-a_);l_=np.linalg.norm(b_-a_);f_2=nz(np.array([0,0,1.])-u_*u_[2]);l_2=np.cross(u_,f_2)*(1 if h_==0 else -1);q_=X-a_;t_2=q_@u_/l_;an_2=np.arctan2(q_@l_2,q_@f_2);av_=np.einsum('nk,nk->n',ww,(A_[:,[8+i_+1,8+50+h_]].sum(1))[f]);w_2=np.clip(av_*2-.5,0,1)*sm(t_2,.05,.2)
    for c0_,c1_,am_,fr_2 in((.9,.35,.10,5.),(1.7,1.25,.16,4.),(-.5,-.15,.12,6.),(2.5,2.2,.2,3.5)):
        c_2=c0_+(c1_-c0_)*t_2+am_*np.sin(t_2*fr_2*2+c0_*5);d_2=np.abs((an_2-c_2+np.pi)%(2*np.pi)-np.pi)*7.;_h+=.20*np.exp(-(d_2/.55)**2)*w_2
    for c_2 in(-.12,.12):_h+=.14*np.exp(-(np.abs(an_2-c_2)*7/.5)**2)*w_2*sm(t_2,.6,.8)
    a_,b_=J[i_],J[i_+1];u_=nz(b_-a_);l_=np.linalg.norm(b_-a_);f_2=nz(np.array([0,0,1.])-u_*u_[2]);l_2=np.cross(u_,f_2)*(1 if h_==0 else -1);q_=X-a_;t_2=q_@u_/l_;an_2=np.arctan2(q_@l_2,q_@f_2);br_=np.einsum('nk,nk->n',ww,A_[:,8+i_][f]);_h+=.20*np.exp(-(np.abs(an_2-(.25+.16*np.sin(t_2*9)))*9/.6)**2)*np.clip(br_*2-1,0,1)*sm(t_2,.3,.45)
    _h+=.05*np.sin(an_2*34+rumore(X,.5,72)*6)*np.exp(-((t_2-.22)/.13)**2)*np.clip(br_*2-1,0,1)
grigi(TS,qq,_h,'ub')
# testa: due riquadri della tavola ICT nella stessa immagine
UI_=Z['UV'];mF=(Z['pol']<11144);TA=Ti[mF];uvT=UI_[TA[:,:,1]].copy();neck=uvT[:,:,0].mean(1)>1;uvT[neck,:,0]-=1;uvT[:,:,0]=np.where(neck[:,None],.715+uvT[:,:,0]*.155,.005+uvT[:,:,0]*.70);pT,uT,FTs=salda(TA[:,:,0],uvT)
At=np.c_[Pi[pT],NI[pT],uT,wi[pT],pT.astype(float)];At,FTs,sgH=taglia(At,FTs,piano(At[:,:3])-PT_-.6)
# ---- collo: una superficie sola fra il bordo del busto e quello della testa ----
def anello(A,sg,na=112):
    L_=max(anelli(A,sg),key=lambda q:len(q[0]))[0];X=A[L_];c=np.array([cx,0,(X[:,2].min()+X[:,2].max())/2]);an=np.arctan2(X[:,0]-c[0],X[:,2]-c[2]);o=np.argsort(an);an=an[o];X=X[o];an=np.r_[an-2*np.pi,an,an+2*np.pi];X=np.vstack([X,X,X]);t=np.linspace(-np.pi,np.pi,na,endpoint=False);R=np.stack([np.interp(t,an,X[:,k]) for k in range(64)],1)
    for _ in range(3):R[:,:6]=(np.roll(R[:,:6],1,0)+2*R[:,:6]+np.roll(R[:,:6],-1,0))/4
    n=nz(R[:,3:6]);g=nz(np.roll(R[:,:3],-1,0)-np.roll(R[:,:3],1,0));u=nz(np.cross(n,g));u*=np.sign(u[:,1:2]+1e-6);return R,n,u,t
RB,nB,uB,tt=anello(PEL[0],sgC);RH,nH,uH,_=anello(At,sgH);na=len(tt);dl=np.linalg.norm(RH[:,:3]-RB[:,:3],axis=1,keepdims=True);nr=5;rows=[];NC=[];WC=[]
for q in range(nr):
    x=q/(nr-1);h0,h1,h2,h3=2*x**3-3*x*x+1,x**3-2*x*x+x,-2*x**3+3*x*x,x**3-x*x;p=h0*RB[:,:3]+h1*uB*dl*.9+h2*RH[:,:3]+h3*uH*dl*.8
    # muscoli del collo e pomo d'Adamo
    fo=nz(np.c_[np.sin(tt),0*tt,np.cos(tt)]);at=np.abs(tt);cen=.24+1.5*x;am=np.sin(np.pi*x)**.7*(.75*np.exp(-((at-cen)/.20)**2)-.35*np.exp(-((at-cen+.42)/.22)**2))+.65*np.exp(-(at/.16)**2-((x-.55)/.16)**2);rows.append(p);b_=RB[:,8:64];h_=RH[:,8:64];k=collo(p);WC.append(b_*(1-sm(x,0,.35))+k*sm(x,0,.35)*(1-sm(x,.65,1.))+h_*sm(x,.65,1.) if 0 else b_*max(0,1-x/.35)+k*(1-max(0,1-x/.35)-max(0,(x-.7)/.3))+h_*max(0,(x-.7)/.3))
rows=[rows[0]-uB*.15]+rows+[rows[-1]+uH*.15];WC=[RB[:,8:64]]+WC+[RH[:,8:64]];nr=len(rows);V_=np.vstack(rows);Fk=griglia(nr,na);Nk=norm(V_,Fk)
if (Nk*nz(V_-np.array([cx,0,-4])*[1,0,1]-V_*[0,1,0])).sum()<0:Fk=Fk[:,::-1];Nk=-Nk
Nk=Nk.reshape(nr,na,3)
for q,(k,n_) in {q_:(1,nB*(1-min(max(q_-1,0)/(nr-3),1))+nH*min(max(q_-1,0)/(nr-3),1)) for q_ in range(nr)}.items():Nk[q]=nz(n_)
# la colonna finale ripetuta per la tavola
vg=np.vstack(rows).reshape(nr,na,3);cg=np.concatenate([vg,vg[:,:1]],1);ng=np.concatenate([Nk,Nk[:,:1]],1);wg=np.stack(WC);wg=np.concatenate([wg,wg[:,:1]],1);uu,vv_=np.meshgrid(np.linspace(.885,.99,na+1),np.linspace(.03,.97,nr));i_=np.arange(nr-1)[:,None];j_=np.arange(na)[None];q_i=lambda i,j:(i*(na+1)+j).ravel();Fg=np.stack([q_i(i_,j_),q_i(i_,j_+1),q_i(i_+1,j_+1),q_i(i_,j_),q_i(i_+1,j_+1),q_i(i_+1,j_)],1).reshape(-1,3)
e_=np.cross(cg.reshape(-1,3)[Fg[:,1]]-cg.reshape(-1,3)[Fg[:,0]],cg.reshape(-1,3)[Fg[:,2]]-cg.reshape(-1,3)[Fg[:,0]]);Fg=Fg if (e_*ng.reshape(-1,3)[Fg[:,0]]).sum()>0 else Fg[:,::-1]
Ak=np.c_[cg.reshape(-1,3),ng.reshape(-1,3),uu.ravel(),vv_.ravel(),wg.reshape(-1,56),np.full(cg.shape[0]*cg.shape[1],-1.)];FTs=np.vstack([FTs,Fg+len(At)]);At=np.vstack([At,Ak]);print('collo nuovo',len(Fg),'altezza',dl.min().round(1),dl.max().round(1))
qq,f,ww,X=tavola(At[:,:3],At[:,6:8],FTs,TS);c=vivo(pelle(X,True),X);Lm=Pi[ii[:468]]
q_=sm(piano(X),-7,10);Lb=med*np.array([.80,.74,.70])*1.04;mf=np.median(c[(X[:,2]>J[3][2]+4)&(X[:,1]>viso[152][1])&(X[:,1]<yf)],0);print('viso',mf,'corpo',Lb);c=c*(1+(Lb/mf-1)*q_[:,None]*.95);fro=(X[:,2]>J[3][2]+4)
def macchia(i,rx,ry):q=Lm[i] if np.ndim(i)==0 else Lm[i].mean(0);return np.exp(-((X[:,0]-q[0])/rx)**2-((X[:,1]-q[1])/ry)**2)*fro
def tinta(c,k,mul):return c*(1+(np.array(mul)-1)*np.clip(k,0,1)[:,None])
c=tinta(c,macchia(1,2.6,2.2)+macchia(205,4,3.4)*.8+macchia(425,4,3.4)*.8+macchia([98,327],3,1.5)*.5,[1.05,.90,.87])
for e_ in([33,133,159,145],[263,362,386,374]):c=tinta(c,macchia(e_,4.3,2.6)*.75,[.80,.70,.70])
bar=sm(-X[:,1],-(Lm[2][1]-1),-(Lm[17][1]))*sm(X[:,2],-6,3)*sm(X[:,1],viso[152][1]-7,viso[152][1]-1)*(X[:,1]<Lm[2][1]);bar=bar*sm(piano(X),5,15);c=tinta(c,bar*(.75+.5*rumore(X,14.,21)+.4*rumore(X,1.2,22)),[.58,.62,.68])
lab=Lm[lab468[:20]];lin_=lab[:,:2];from matplotlib.path import Path as PT
dl=cv2.distanceTransform;Hh=512;x0,y0=lin_.min(0)-3;ex=(np.ptp(lin_,0)+6).max();im=np.zeros((Hh,Hh),np.uint8);cv2.fillPoly(im,[((lin_-[x0,y0])/ex*Hh).astype(np.int32)],1);im=cv2.GaussianBlur(im.astype(np.float32),(0,0),9);lp=map_coordinates(im,[(X[:,1]-y0)/ex*Hh,(X[:,0]-x0)/ex*Hh],order=1)*(X[:,2]>lab[:,2].min()-3);c=c*(1-lp[:,None]*.38)+np.array([140,86,72])*(1+.25*rumore(X,6.,31))[:,None]*lp[:,None]*.38
# orlo delle palpebre umido e rosato, cuoio capelluto scuro
palp=[[33,246,161,160,159,158,157,173,133,155,154,153,145,144,163,7],[263,466,388,387,386,385,384,398,362,382,381,380,374,373,390,249]];pd=np.min([np.linalg.norm(X[:,None,:2]-Lm[q][None,:,:2],axis=2).min(1) if 0 else cKDTree(Lm[q][:,:2]).query(X[:,:2])[0] for q in palp],0);c=tinta(c,np.exp(-(pd/.55)**2)*fro,[.86,.68,.64])
hai=sm(X[:,1],yf+2,yf+5)+sm(-X[:,2],-1,5)*sm(X[:,1]+.35*X[:,2],252,257);hai=np.clip(hai,0,1)*sm(piano(X),6,13)*((np.abs(X[:,0]-cx)<17.6)|(X[:,1]>289));c=c*(1-.85*hai[:,None])+np.array([30,19,13])*.85*hai[:,None]
olio=macchia(1,2.5,4)+macchia([9,8],6,4)+macchia([205,425],20,3)*.3;ro=.50+.10*rumore(X,2.,9)-.10*np.clip(olio,0,1)-.16*lp+.2*hai;salva(TS,qq,[c,np.stack([238+0*ro,ro*255,0*ro],1),np.stack([255+0*ro,0*ro,0*ro],1)],['tc','tm','tk'])
_P2=lambda *k:[Lm[q][:2] for q in k];_off=lambda k,dx,dy:Lm[k][:2]+np.array([dx,dy])
_ln=[(_P2(129,203,206,216,212),.34),(_P2(358,423,426,436,432),.34),(_P2(226,31,228,229,230,231,232),.16),(_P2(446,261,448,449,450,451,452),.16),([_off(9,-1.5,-2),_off(9,-1.1,1),_off(9,-1.5,3.2)],.26),([_off(9,1.4,-2),_off(9,1.1,1),_off(9,1.6,3.4)],.26),(_P2(194,201,200,421,418),.15)]
for _k,_dy in enumerate((3.2,5.6,8.)):_ln.append(([_off(8,x_,_dy+2.0-.012*x_*x_+.35*np.sin(x_*.9+_k*2)) for x_ in np.linspace(-11,11,15)],.24-.04*_k))
for _e,_s in((33,-1),(263,1)):
    for _a in(-.45,0.,.42):_ln.append(([_off(_e,_s*(1.1+t_),_a*1.2+np.tan(_a*.75)*t_*1.1) for t_ in np.linspace(0,2.6,5)],.11))
_hl=segni(X,_ln,.34)*fro*(1-hai)*sm(X[:,2],J[3][2]+6,J[3][2]+12);_po=np.clip(macchia(1,4,4)+macchia([205,425,50,280],22,6)+macchia(9,10,5)*.6,0,1)
_hp=_hl+.07*rumore(X,1.7,73)+(.10*rumore(X,7.5,74)+.10*rumore(X,13.,75))*(.35+.9*_po)*(1-lp)+lp*.16*np.sin((X[:,0]-cx)*5.+rumore(X,1.2,76)*4)+bar*.10*rumore(X,16.,77)
grigi(TS,qq,_hp,'tb');c=c*(1+np.clip(_hl,-.5,.2)*.75)[:,None]
salva(TS,qq,[c],['tc'],(None,))
# vestiti
qs=[];cs=[];ms=[];ks3=[]
A_,F_=CAN;qq,f,ww,X=tavola(A_[:,:3],A_[:,6:8],F_,TS);tq=cKDTree(tX);d,j=tq.query(X,k=5,workers=-1);we=np.exp(-(d/(d[:,:1]+.15))**2);c=np.einsum('nkc,nk->nc',tC[j],we/we.sum(1,keepdims=True));md=np.median(tC,0);k=np.clip((d[:,0]-1.2)/2.5,0,1)[:,None];c=c*(1-k)+md*k;c=c*(md.mean()/np.maximum(c.mean(1,keepdims=True),20))**.35;c=c*(1+.10*rumore(X,.6,3)+.10*rumore(X,3.,4)+.08*rumore(X,11.,5))[:,None];_g=c.mean(1,keepdims=True);c=np.clip(_g+(c-_g)*1.35,0,255);c=c*(c.mean(1,keepdims=True)/c.mean())**.35;qs.append(qq);cs.append(c);ro=.64+.12*rumore(X,1.,6);ms.append(np.stack([235+0*ro,ro*255,0*ro],1));ks3.append(np.tile([0,0,255.],(len(qq),1)))
A_,F_=GUA;qq,f,ww,X=tavola(A_[:,:3],A_[:,6:8],F_,TS);cu=np.array([62,31,25.]);c=cu*(1+.55*rumore(X,1.1,7)+.4*rumore(X,5.,8)+.3*rumore(X,13.,9))[:,None];qs.append(qq);cs.append(c);ro=.50+.22*rumore(X,3.,10);ms.append(np.stack([235+0*ro,ro*255,0*ro],1));ks3.append(np.zeros((len(qq),3)))
for i_,(cl,mt,kt) in enumerate((([160,154,134],[240,215,0],[0,0,255]),([44,22,18],[240,125,0],[0,0,0]),([150,14,18],[240,175,0],[0,0,255]),([56,96,93],[240,215,0],[0,0,255]),([88,34,24],[240,118,0],[0,0,0]),([196,158,84],[240,70,255],[0,0,0]))):
    x_,y_,r_=PZ[i_];g=int(r_*TS);yy,xx=np.mgrid[-g:g,-g:g];qq=(((1-y_)*TS+yy).astype(int)*TS+(x_*TS+xx).astype(int)).ravel();n_=cv2.GaussianBlur(rn.rand(2*g,2*g).astype(np.float32),(0,0),2)*4-1.5;qs.append(qq);cs.append(np.array(cl)[None]*(.92+.16*n_.ravel())[:,None]);ms.append(np.tile(np.array(mt,float),(len(qq),1)));ks3.append(np.tile(np.array(kt,float),(len(qq),1)))
salva(TS,np.concatenate(qs),[np.vstack(x) for x in(cs,ms,ks3)],['vc','vm','vk'])
# ---------- 9. espressioni
EN=list(Z['EN']);EE=Z['E'];Ev=lambda **k:sum(EE[EN.index(q.replace('0','_'))]*v for q,v in k.items())
MOR=[Ev(eyeBlink0L=1),Ev(eyeBlink0R=1),Ev(eyeSquint0L=1,eyeSquint0R=1,cheekSquint0L=.5,cheekSquint0R=.5),Ev(eyeWide0L=1,eyeWide0R=1),Ev(browDown0L=1),Ev(browDown0R=1),Ev(browInnerUp0L=1,browInnerUp0R=1),Ev(browOuterUp0L=1),Ev(browOuterUp0R=1),Ev(jawOpen=1),Ev(jawLeft=1),Ev(mouthSmile0L=1,cheekSquint0L=.4),Ev(mouthSmile0R=1,cheekSquint0R=.4),Ev(mouthFrown0L=1,mouthFrown0R=1),Ev(noseSneer0L=1,mouthUpperUp0L=.8),Ev(noseSneer0R=1,mouthUpperUp0R=.8),Ev(mouthLowerDown0L=1,mouthLowerDown0R=1),Ev(mouthStretch0L=1,mouthStretch0R=1),Ev(mouthPress0L=1,mouthPress0R=1,mouthRollLower=.35),Ev(mouthPucker=1),Ev(mouthFunnel=1),Ev(cheekPuff0L=1,cheekPuff0R=1),Ev(eyeLookDown0L=1,eyeLookDown0R=1),Ev(eyeLookUp0L=1,eyeLookUp0R=1),Ev(mouthLeft=1)]
MOR=np.stack([ME(m_) for m_ in MOR],1);sq_=np.where(Pi[:,1]>yb,.75,1.);MOR[:,:,1]*=sq_[:,None];nM=MOR.shape[1];sfm=sm(piano(Pi),1.2,9)[:,None,None];MOR=MOR*np.where((np.arange(len(Pi))<11248)[:,None,None],sfm,1)
nMo=np.stack([norm(Pi+MOR[:,i],FF_)-NI for i in range(nM)],1)
exec(open('peli.py').read())
exec(open('fine.py').read())
if os.environ.get('DBG'):
    m=(np.abs(P[:,0]-cx)<1.6)&(P[:,2]>0)&(P[:,1]>222)&(P[:,1]<262);o=np.argsort(P[m][:,1]);print('corpo',np.c_[P[m][o],piano(P[m])[o],testaW[m][o]].round(1).tolist())
    m=(np.arange(len(Pi))<11248)&(np.abs(Pi[:,0]-cx)<1.2)&(Pi[:,2]>0)&(Pi[:,1]<256);o=np.argsort(Pi[m][:,1]);print('testa',np.c_[Pi[m][o],piano(Pi[m])[o]].round(1).tolist())
