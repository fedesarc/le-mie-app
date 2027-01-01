# occhi, vestiti di prima (solo pantaloni, cinta e scarponi, coi buchi chiusi) e scrittura
Fo=Tp[(po_>=21496)&(po_<24692)];uo,ivo=np.unique(Fo,return_inverse=True);El=np.zeros((len(uo),3))
_g=[]
for a_,s_,b_ in((21451,22221,23021),(23021,23791,24591)):
    q=Pi[a_:s_];A=np.c_[2*q,np.ones(len(q))];c_=np.linalg.lstsq(A,(q**2).sum(1),rcond=None)[0][:3];m=(uo>=a_)&(uo<b_);El[m]=nz(Pi[uo[m]]-c_);gi_=nz((Pi[s_:b_]-c_).mean(0));_g.append(gi_);print('occhio',gi_.round(2),c_.round(1),np.linalg.norm(q-c_,axis=1).mean().round(2))
for a_,b_,x_ in((21451,23021,3.12),(23021,24591,-3.12)):m=(uo>=a_)&(uo<b_);El[m]=nz(Ni[uo[m]]-np.array([x_,3.6,7.98]))
H['uman']=1;head={'nm':nM,'ril':1,'pezzi':[]};body=[];ln_=0
def agg(a):
    global ln_;b=np.ascontiguousarray(a).tobytes();o=ln_;b+=b'\0'*((4-len(b)%4)%4);body.append(b);ln_+=len(b);a=np.asarray(a);return[o,a.dtype.str[1:],int(a.size)]
def quattro(w):
    i4=np.argsort(-w,1)[:,:4];x=np.take_along_axis(w,i4,1);x/=x.sum(1,keepdims=True)+1e-9;y=np.round(x*255).astype(int);y[:,0]+=255-y.sum(1);return i4.astype(np.uint8),y.astype(np.uint8)
def pezzo(nome,P_,N_,I_,w_,m_=None,mn=None,**k):
    # cuciture della tavola: stessi punti, stessa normale
    if nome in('pelle','vesti','testa'):
        _q=np.round(np.asarray(P_)*50).astype(np.int64);_u,_iv=np.unique(_q,axis=0,return_inverse=True);_iv=_iv.ravel();_s=np.zeros((len(_u),3));np.add.at(_s,_iv,nz(np.asarray(N_)));_m=nz(_s)[_iv];N_=np.where(((_m*np.asarray(N_)).sum(1)>.3)[:,None],_m,N_)
    i4,w8=quattro(np.asarray(w_,float));d={'n':nome,'P':agg(np.round(P_*100).astype('<i2')),'N':agg(np.round(np.clip(nz(N_),-1,1)*127).astype('i1')),'I':agg(np.asarray(I_).astype('<u4')),'S':agg(i4),'W':agg(w8)}
    if m_ is not None:d['M']=[agg(np.round(np.clip(m_[:,i]*1200,-32767,32767)).astype('<i2')) for i in range(nM)]
    if mn is not None:d['Q']=[agg(np.round(np.clip(mn[:,i],-1.99,1.99)*63).astype('i1')) for i in range(nM)]
    for a_,b_ in k.items():d[a_]=agg(b_)
    head['pezzi'].append(d)
A_,F_=PEL;pezzo('pelle',A_[:,:3],A_[:,3:6],F_,A_[:,8:64],U=A_[:,6:8].astype('<f4'))
k=np.round(At[:,64]).astype(int);kk0=k<0;k=k.clip(0,len(Pi)-1);mo_=MOR[k].copy();mo_[kk0]=0;nm_=nMo[k].copy();nm_[kk0]=0;pezzo('testa',At[:,:3],At[:,3:6],FTs,At[:,8:64],mo_,nm_,U=At[:,6:8].astype('<f4'))
AA=np.vstack([p_z[0][:,:64] for p_z in pezzi_]);o_=0;FF=[]
for a_,f in pezzi_:FF.append(f+o_);o_+=len(a_)
FF=np.vstack(FF);pezzo('vesti',AA[:,:3],AA[:,3:6],FF,AA[:,8:64],U=AA[:,6:8].astype('<f4'))
pezzo('peli',X_['P'],X_['N'],X_['F'],X_['w'],X_['m'],C=np.clip(X_['C'],0,255).astype('u1'),T=np.round(X_['T']*255).astype('u1'));pezzo('chioma',CH['P'],CH['N'],CH['F'],CH['w'],C=np.clip(CH['C'],0,255).astype('u1'),T=np.zeros(len(CH['P']),'u1'));pezzo('occhi',Pi[uo],El,ivo.reshape(-1,3),np.eye(56)[np.full(len(uo),3)],E=El.astype('<f4'))
# pantaloni
jj=kT.query(sP,k=5)[1];ck=c2p[jj].mean(1);teal=(vk!=2)&(ck[:,2]>ck[:,0]*1.0)&(ck.mean(1)>55);bra=sw[:,[4,5,6,7,8,9]].sum(1)+sw[:,20:52].sum(1);ve=(vk!=0)&(vk!=4)&(sP[:,1]<178.4)&~teal&(bra<.3);fk=ve[sI].sum(1)>=2;fk&=(sP[sI][:,:,1].max(1)<179.4)
_,iv_=np.unique(np.round(sP,2),axis=0,return_inverse=True);iv_=iv_.ravel();f_=sI[fk];gq=iv_[f_];nn_=iv_.max()+1;nc,lb_=sp.csgraph.connected_components(sp.coo_matrix((np.ones(len(gq)*2),(np.r_[gq[:,0],gq[:,1]],np.r_[gq[:,1],gq[:,2]])),(nn_,nn_)),False);cn=np.bincount(lb_[gq[:,0]],minlength=nc);kp=cn[lb_[gq[:,0]]]>400;f_=f_[kp]
# ---- borsello: un oggetto a parte; sotto, il fianco si completa con quello opposto allo specchio
_lb=cv2.cvtColor((ck[None]/255.).astype(np.float32),cv2.COLOR_RGB2LAB)[0];rb=(_lb[:,1]>9)&(_lb[:,2]<_lb[:,1]*.95)&(_lb[:,0]<45)&(np.hypot(sP[:,0]-J[0][0],0)>16)&(sP[:,1]>128)&(sP[:,1]<181)&(sP[:,0]<cx-13)&(sP[:,1]>146)&(bra<.3)
_mv=sP[ve&(sP[:,0]>J[0][0]+6)];_mn=sN[ve&(sP[:,0]>J[0][0]+6)];_mv=_mv*[-1,1,1]+[2*J[0][0],0,0];_mn=_mn*[-1,1,1];_zn=(sP[:,1]>144)&(sP[:,1]<181)&(sP[:,0]<cx-11)&(bra<.3);_dd,_jj=cKDTree(_mv).query(sP,k=6);_so=np.einsum('nkc,nkc->nk',sP[:,None]-_mv[_jj],_mn[_jj]).mean(1);rb=rb|(_zn&((_so>1.5)|(_so<-4)|(_dd[:,0]>3.2)))
_nn=iv_.max()+1;_gv=iv_[f_];_A=sp.coo_matrix((np.ones(len(_gv)*3),(np.r_[_gv[:,0],_gv[:,1],_gv[:,2]],np.r_[_gv[:,1],_gv[:,2],_gv[:,0]])),(_nn,_nn)).tocsr();_A=((_A+_A.T)>0)*1.;_dg=np.maximum(np.asarray(_A.sum(1)).ravel(),1);_v=np.zeros(_nn);np.maximum.at(_v,iv_,rb*1.)
for _ in range(5):_v=(.5*_v+.5*(_A@_v)/_dg);_v=(_v>.33)*1.
_r=_v[iv_]>.5;fb_=_r[f_].sum(1)>=2;_q=iv_[f_[fb_]];_nc,_l=sp.csgraph.connected_components(sp.coo_matrix((np.ones(len(_q)*2),(np.r_[_q[:,0],_q[:,1]],np.r_[_q[:,1],_q[:,2]])),(_nn,_nn)),False);_c=np.bincount(_l[_q[:,0]],minlength=_nc);print('gruppi',sorted(_c)[-4:]);_sel=np.flatnonzero(fb_);fb_[:]=False;fb_[_sel[_c[_l[_q[:,0]]]>12]]=True;FB=f_[fb_];_cb3=sP[FB].mean(1);print('borsello',len(FB),_cb3.min(0).round(),_cb3.max(0).round())
mx_=2*J[0][0];_cm=sP[f_].mean(1);_mi=_cm.copy();_mi[:,0]=mx_-_mi[:,0];_d=cKDTree(_cb3[:,1:]).query(_mi[:,1:])[0];cop=(_d<5.5)&(_cm[:,0]>J[0][0]+9)&(sN[f_][:,:,0].mean(1)>-.1);FC=f_[cop];f_=f_[~fb_];print('toppa',len(FC))
# il borsello nuovo: corpo arrotondato, patta, bordino cucito, bottone d'ottone e due passanti
_low=_cb3[(_cb3[:,1]<168)&(_cb3[:,0]<np.quantile(_cb3[:,0],.4))];_c0=np.array([_low[:,0].mean(),0,_low[:,2].mean()]);_nx=nz((_c0-J[0])*[1,0,1]);_tx=np.cross([0,1,0],_nx);_pm=np.vstack([sP[FC]*[-1,1,1]+[mx_,0,0]]).reshape(-1,3);_v2=_pm[(_pm[:,1]>150)&(_pm[:,1]<172)&(np.abs((_pm-_c0)@_tx)<10)];_dep=np.quantile((_v2-J[0])@_nx,.97)
_LG,_HG,_DG=20.,21.,7.5;_base=J[0]*[1,0,1]+_nx*(_dep+.7)+_tx*((_c0-J[0])@_tx)+np.array([0,151.,0]);loc=lambda t,y,d:_base+np.multiply.outer(t,_tx)+np.multiply.outer(y,[0,1.,0])+np.multiply.outer(d,_nx)
_bz=[]
def pz5(q,PQ,larg=.8):return np.array(PZ[q][:2])+np.clip(PQ,-1,1)*PZ[q][2]*larg
def chiudi(G,q,uvw):
    # griglia (righe, colonne chiuse) -> pezzo
    nr_,nc_=G.shape[:2];V=G.reshape(-1,3);F_q=griglia(nr_,nc_);N_q=norm(V,F_q);ce=V.mean(0)
    if ((V-ce)*N_q).sum()<0:F_q=F_q[:,::-1];N_q=-N_q
    _bz.append((V,N_q,pz5(q,uvw),F_q))
_a=np.linspace(0,2*np.pi,44,endpoint=False);_rows=[]
for _y,_k in [(-.2,0.),(-.2,.55),(0,.82),(.6,.95),(1.8,1.),(5,1.02),(10,1.),(15,.97),(19,.94),(20.4,.86),(21,.6),(21,0.)]:
    _p=lambda z,e:np.sign(z)*np.abs(z)**e;_dd=_DG*(1.10-.25*_y/21)*_k;_ww=_LG*(1-.07*_y/21)*(.5 if _k else .5)*(_k*.10+.90 if _k>.5 else _k*1.6);_rows.append(loc(_ww*_p(np.cos(_a),.42),np.full(44,_y),_DG*.5*1.0+_dd*.5*_p(np.sin(_a),.55)))
_G=np.array(_rows);_q=(_G-_base).reshape(-1,3);chiudi(_G,4,np.c_[_q@_tx/11,_q[:,1]/11-1])
# patta: parte dietro, passa sopra e scende davanti con il bordo tondo
_us=np.linspace(-1,1,25);_ss=np.linspace(0,1,22);_top=[];_bot=[]
def linea(L,sp):
    # profilo lungo la profondita': (altezza, sporgenza)
    _pt=np.array([[17.,.2-0*sp],[20.6,.3],[21.6+sp,1.6],[21.8+sp,_DG*.5],[21.2+sp,_DG*.95],[19.6,_DG*1.05+sp],[19.6-L*.5,_DG*1.10+sp],[19.6-L,_DG*1.12+sp]]);d=np.r_[0,np.cumsum(np.linalg.norm(np.diff(_pt,axis=0),axis=1))];from scipy.interpolate import CubicSpline as _CS;return _CS(d/d[-1],_pt)(_ss)
for _sp,_li in((1.25,_top),(.45,_bot)):
    for _u1 in _us:_L=4.+8.6*np.sqrt(max(0,1-abs(_u1)**2.4));_pr=linea(_L,_sp);_li.append(loc(np.full(22,_u1*_LG*.515),_pr[:,0],_pr[:,1]))
_t=np.array(_top);_b=np.array(_bot);_gg=np.concatenate([_t,_b[:,::-1]],1);_q=(_gg-_base).reshape(-1,3);chiudi(_gg,4,np.c_[_q@_tx/11,_q[:,1]/11-1])
# bordino lungo la patta
_or=np.vstack([_t[0,8:],_t[1:-1,-1],_t[-1,8:][::-1]]);_nn=np.tile(_nx,(len(_or),1));_B,_N1,_F1=orlo(np.c_[_or,np.zeros((len(_or),61))],np.arange(len(_or)),False,_nn,.42,.42,passo=.8);_bz.append((_B[:,:3],_N1,pz5(1,np.zeros((len(_B),2))),_F1))
# bottone
_ph=np.linspace(0,np.pi/2,6);_bt=np.array([loc(1.35*np.cos(_z)*np.cos(_a),19.6-10.3+1.35*np.cos(_z)*np.sin(_a),np.full(44,_DG*1.12+1.25+.75*np.sin(_z))) for _z in _ph]);chiudi(_bt,5,np.zeros((44*6,2)))
# passanti sulla cinta
for _x0 in(-5.2,5.2):
    _w=np.linspace(0,2*np.pi,12,endpoint=False);_R=[]
    for _y,_d in((14,.1),(19,-.1),(24,-.25),(27.2,-.1),(28.2,.9),(27.4,1.9),(24,2.1),(20.5,1.9),(16.5,1.7)):_R.append(loc(_x0+1.5*np.cos(_w),np.full(12,_y),_d+.38*np.sin(_w)))
    chiudi(np.array(_R),4,np.zeros((12*9,2)))
_P=np.vstack([z[0] for z in _bz]);_N=np.vstack([z[1] for z in _bz]);_U=np.vstack([z[2] for z in _bz]);_o=np.r_[0,np.cumsum([len(z[0]) for z in _bz])];_F=np.vstack([z[3]+_o[q] for q,z in enumerate(_bz)]);_pv=loc(0.,25.,.5);H['borsa']=dict(p=[float(z) for z in _pv],c=[float(z) for z in _P.mean(0)]);print('borsello nuovo',len(_F),_P.min(0).round(),_P.max(0).round());pezzo('borsa',_P,_N,_F,np.eye(56)[np.zeros(len(_P),int)],U=_U.astype('<f4'))
hb=json.dumps(head).encode();hb+=b' '*((4-len(hb)%4)%4);import gzip as gz_;open(LOT+'bruno_u.gz','wb').write(gz_.compress(struct.pack('<I',len(hb))+hb+b''.join(body),9));print('gz KB',os.path.getsize(LOT+'bruno_u.gz')>>10)
# buchi: ogni anello di bordo corto si chiude con un ventaglio
e=np.stack([f_,np.roll(f_,-1,1)],2).reshape(-1,2);g=iv_[e];es=np.sort(g,1);ke=es[:,0]*nn_+es[:,1];_,ix,ct=np.unique(ke,return_inverse=True,return_counts=True);bo=(ct[ix.ravel()]==1)&(g[:,0]!=g[:,1]);sg=e[bo][:,::-1];AS=np.c_[sP,np.arange(n)];nu_F=[];nu_V=[];ch_=0
for L_,chi in anelli(AS,sg):
    lung=np.linalg.norm(np.diff(sP[L_],axis=0),axis=1).sum()
    if chi and lung<75:
        ch_+=1;c_=n+len(nu_V);nu_V.append(L_);nu_F+=[[L_[i],L_[(i+1)%len(L_)],c_] for i in range(len(L_))]
print('buchi chiusi',ch_)
eP=np.vstack([sP]+[sP[l].mean(0)-sN[l].mean(0)*.2 for l in nu_V]);eN=np.vstack([sN]+[nz(sN[l].mean(0)) for l in nu_V]);eU=np.vstack([sU]+[sU[l[0]][None] for l in nu_V]);eS=np.vstack([sS]+[sS[l[0]][None] for l in nu_V]);eW=np.vstack([sW]+[sW[l[0]][None] for l in nu_V]);eX=np.vstack([sX]+[sX[l[0]][None] for l in nu_V]);f_=np.vstack([f_]+([np.array(nu_F)] if nu_F else []))
_u,_i=np.unique(FC,return_inverse=True);_o=len(eP);_p=sP[_u].copy();_p[:,0]=mx_-_p[:,0];_n=sN[_u]*[-1,1,1];_p=_p-_n*.35;_sw={10:13,13:10,11:14,14:11,12:15,15:12,53:54,54:53};_s=sS[_u].copy();_s=np.vectorize(lambda q:_sw.get(int(q),int(q)))(_s).astype(sS.dtype);eP=np.vstack([eP,_p]);eN=np.vstack([eN,_n]);eU=np.vstack([eU,sU[_u]]);eS=np.vstack([eS,_s]);eW=np.vstack([eW,sW[_u]]);eX=np.vstack([eX,sX[_u]]);f_=np.vstack([f_,_i.reshape(-1,3)[:,::-1]+_o])
uv_,Iw=np.unique(f_,return_inverse=True);H['nv']=len(uv_);H['ni']=int(Iw.size);hb=json.dumps(H).encode();hb+=b' '*((4-len(hb)%4)%4);pad=lambda x:x+b'\0'*((4-len(x)%4)%4)
open(LOT+'bruno.bin','wb').write(struct.pack('<I',len(hb))+hb+pad(np.round((eP[uv_]+eN[uv_]*.2)*80).astype('<i2').tobytes())+np.round(np.c_[eN[uv_],0*eN[uv_][:,:1]]*127).astype('i1').tobytes()+eU[uv_].astype('<u2').tobytes()+eS[uv_].tobytes()+eW[uv_].tobytes()+pad(Iw.astype('<u2' if len(uv_)<65536 else '<u4').tobytes())+eX[uv_].tobytes())
print('triangoli: pantaloni',len(f_),{d['n']:d['I'][2]//3 for d in head['pezzi']},'KB',ln_>>10,[os.path.getsize(LOT+f'bruno_{e}.webp')>>10 for e in('uc','um','uk','tc','tm','tk','vc','vm','vk')])
# controllo a occhio
def pz(P_,F_,c):return P_,F_,np.tile(np.array(c,float),(len(P_),1))
L_=[pz(PEL[0][:,:3],PEL[1],[205,160,140]),pz(At[:,:3],FTs,[205,165,145]),pz(CAN[0][:,:3],CAN[1],[80,130,125]),pz(GUA[0][:,:3],GUA[1],[80,45,38]),pz(eP[uv_],Iw.reshape(-1,3),[120,85,55]),(X_['P'],X_['F'],X_['C']*1.6),pz(Pi[uo],ivo.reshape(-1,3),[225,220,215])]
for p_z in pezzi_[2:] :
    if p_z is not GUA:L_.append(pz(p_z[0][:,:3],p_z[1],[90,30,25]))
L_.append((CH['P'],CH['F'],CH['C']*1.5));L_.append(pz(pezzi_[1][0][:,:3],pezzi_[1][1],[215,205,190]));o_=0;Fz=[];
for a_,f,c in L_:Fz.append(f+o_);o_+=len(a_)
Pz=np.vstack([a_ for a_,_,_ in L_]);Cz=np.vstack([c for *_,c in L_]);Fz=np.vstack(Fz)
v=[vedi(Pz,Fz,cx,205,185,a,m=800,col=Cz) for a in(0,.8,3.14)];cv2.imwrite('v.jpg',np.hstack(v)[:,:,::-1])
h9=np.array(H['dita'][1]['p'])[9];v=[vedi(Pz,Fz,cx,Lm[1][1]+4,44,a,m=700,col=Cz) for a in(0,.7)];g9=(Pz-0);sv=J[3][2];im=vedi(Pz,Fz,h9[0],h9[1],52,0,m=700,col=Cz);cv2.imwrite('w.jpg',np.hstack(v+[im])[:,:,::-1])
