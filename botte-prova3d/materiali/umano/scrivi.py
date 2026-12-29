import scipy.sparse.csgraph
exec(open('fondi.py').read().split("Q=np.array(viso);np.savez")[0])
rn=np.random.RandomState(4);ang=J[4];U6={}
# --- pesi sulle ossa del gioco
w=np.zeros((nv,56),np.float32);bi={k:i for i,k in enumerate(nomi)};d,j=cKDTree(sP).query(P,k=6);we=np.exp(-(d/(d[:,:1]+1))**2);bs=np.einsum('nkb,nk->nb',sw[j],we/we.sum(1,keepdims=True));bs[:,5]=bs[:,6]=bs[:,8]=bs[:,9]=0;bs[:,20:52]=0;tot=np.zeros(nv);H['dita']=[]
for h,i in((0,4),(1,7)):
    l=LR[h]
    def m(k,o):
        global tot;x=WM[:,bi[k+'.'+l]];w[:,o]+=x;tot=tot+x
    m('upperarm01',i);m('upperarm02',i);m('lowerarm01',i+1);m('lowerarm02',50+h);m('wrist',i+2)
    for q in range(1,5):m(f'metacarpal{q}',i+2)
    for b_ in range(5):
        for q in range(3):m(f'finger{b_+1}-{q+1}',20+15*h+3*b_+q)
    _,Am,p0,q0=gruppi_=T[2+3*h][0],T[2+3*h][1],T[2+3*h][2],T[2+3*h][3];G_=lambda x:(x-p0)@Am.T+q0
    pp=[J[i+2]]+[G_(testa(B,R[f'finger{b_+1}-{q+1}.{l}'],'head') if q<3 else testa(B,R[f'finger{b_+1}-3.{l}'],'tail')) for b_ in range(5) for q in range(4)]
    nn=nz(np.cross(pp[5]-pp[0],pp[17]-pp[0]));de=np.array([.8 if h else -.8,0,.6]);nn=nn if nn@de>0 else -nn;H['dita'].append(dict(ok=True,p=[np.round(q,3).tolist() for q in pp],n=nn.round(4).tolist()))
hh=np.clip(testaW*1.2-.1,0,1);bs[:,3]=np.maximum(bs[:,3],0)
bs/=bs.sum(1,keepdims=True)+1e-9;w[:,:52]+=bs*np.clip(1-tot,0,1)[:,None]
for e in(*occ,den,lin):w[e]=0;w[e,3]=1
fac=np.zeros(nv);fac=(P[:,1]>viso[152][1]-1)&(testaW>.7);w[fac]=0;w[fac,3]=1
def quattro(w):
    i4=np.argsort(-w,1)[:,:4];x=np.take_along_axis(w,i4,1);x/=x.sum(1,keepdims=True)+1e-9;y=np.round(x*255).astype(int);y[:,0]+=255-y.sum(1);return i4.astype(np.uint8),y.astype(np.uint8)
# --- espressioni
E['nose-left-dilatation'];e2=lambda a:E[a.replace('*','left')]+E[a.replace('*','right')] if '*' in a else E[a]
MF=[e2('eye-*-closure'),e2('eye-*-slit'),e2('eye-*-opened-up'),e2('eyebrows-*-down'),e2('eyebrows-*-inner-up'),e2('eyebrows-*-up'),e2('mouth-open') if 0 else E['mouth-open'],E['mouth-corner-puller'],E['mouth-upward-retraction']+.8*e2('nose-*-elevation')+.6*e2('nose-*-dilatation'),E['mouth-retraction']+.3*E['neck-platysma'],E['mouth-depression'],E['mouth-compression']]
MF=[(x@Sb.T)@Rt.T*ks for x in MF]
# --- pelle: solo quella che si vede
FV=[];FT=[];VT=[];o_=0
for l in open(D+'3dobjs/base.obj'):
    if l[:3]=='vt ':VT.append([float(x) for x in l.split()[1:3]])
gg=None;TF=[];TU=[]
for l in open(D+'3dobjs/base.obj'):
    if l[:2]=='g ':gg=l.split()[1]
    elif l[:2]=='f ' and gg=='body':
        q=[tuple(int(z)-1 for z in x.split('/')[:2]) for x in l.split()[1:]]
        for i in range(1,len(q)-1):TF.append([q[0],q[i],q[i+1]])
TF=np.array(TF);VT=np.array(VT);dp=cKDTree(sP[pel]).query(P)[0];brac=manoW+sum(T[i][0] for i in(0,3));vis=(dp<2.6)|(brac>.3)|(testaW>.5);vis&=(P[:,1]>188)|(brac>.3)
TF=TF[vis[TF[:,:,0]].any(1)];key,inv=np.unique(TF.reshape(-1,2),axis=0,return_inverse=True);vi=key[:,0];uv=VT[key[:,1]];Fk=inv.ravel().reshape(-1,3).astype(np.int32);N=norm(P,F3)
# guanto senza dita: cuoio fino a meta' della prima falange
pr1=sum(WM[:,bi[f'finger{b_}-1.{l}']] for b_ in range(1,6) for l in 'LR');fin=sum(WM[:,bi[f'finger{b_}-{q}.{l}']] for b_ in range(1,6) for q in(2,3) for l in 'LR');mW=sum(T[i][0] for i in(2,5))
cu=np.zeros(nv)
for h,i in((0,4),(1,7)):
    ax=J[i+2]-J[i+1];la=np.linalg.norm(ax);t=((P-J[i+1])@ax)/la;lat=T[2+3*h][0]+T[1+3*h][0]>.5;cu=np.maximum(cu,(lat&(t>la-11))*1.)
    dt=np.array(H['dita'][h]['p'])
    for b_ in range(5):
        a_,b2=dt[1+4*b_],dt[2+4*b_];u=nz(b2-a_);q_=sum(WM[:,bi[f'finger{b_+1}-{q}.{LR[h]}']] for q in(1,2,3));cu[(q_>.5)&(((P-a_)@u)>np.linalg.norm(b2-a_)*.62)]=0
Pg=P+N*(cu*.5)[:,None];print('guanto',cu.sum(),mW.sum())
# --- colore della pelle
TS=4096;IT=np.full((TS,TS),-1,np.int32);BB=np.zeros((TS,TS,2),np.float32);Ut=np.ascontiguousarray(np.stack([uv[:,0]*TS,(1-uv[:,1])*TS],1),np.float32);L.atlante(len(Fk),p_(Fk),p_(Ut),TS,ctypes.c_float(3.),p_(IT),p_(BB));qq=np.flatnonzero(IT.ravel()>=0)
sel=(K['k'][st]==0)&~bafX(kX[st]);c2=K['c2'][st][sel].astype(np.float32);c1=kc[sel];cm=np.sqrt(c1*c2);xm=kX[st][sel];tk=cKDTree(xm);lum=cm.mean(1);med=np.median(cm[(lum>70)],0);print('pelle',med,'texel',len(qq))
# colore largo e morbido, per dove il modello di prima non ha pelle
rs=rn.permutation(len(xm))[:6000];tl=cKDTree(xm[rs]);sm=np.array([np.median(cm[tk.query_ball_point(x,5.)],0) for x in xm[rs][:0]]) if 0 else cm[tk.query(xm[rs],k=60)[1]].mean(1)
def rumore(X,f,s):
    r=np.random.RandomState(s);G=r.rand(64,64,64).astype(np.float32);from scipy.ndimage import map_coordinates;return map_coordinates(G,(X*f%64).T,order=1,mode='wrap')-.5
cuoioC=np.median(kc[(kk==2)&(np.abs(kX[st][:,0])>55)&(kX[st][:,1]<J[5][1])],0);print('cuoio',cuoioC)
img=np.zeros((TS*TS,3),np.uint8);mk=np.zeros_like(img);kk2=np.zeros_like(img);lab_=i0[[61,185,40,39,37,0,267,269,270,409,291,375,321,405,314,17,84,181,91,146]];lc=P[lab_].mean(0);lw=np.abs(P[lab_][:,0]-lc[0]).max();lh=np.abs(P[lab_][:,1]-lc[1]).max()
for r0 in range(0,len(qq),700000):
    q=qq[r0:r0+700000];f=Fk[IT.ravel()[q]];b=np.clip(BB.reshape(-1,2)[q],0,1);ww=np.stack([1-b.sum(1),b[:,0],b[:,1]],1).astype(np.float32);v3=vi[f];X=np.einsum('nk,nkc->nc',ww,P[v3]).astype(np.float32);g=np.einsum('nk,nk->n',ww,cu[v3]);ma=np.einsum('nk,nk->n',ww,mW[v3])
    d,j=tk.query(X,k=5,workers=-1);we=np.exp(-(d/(d[:,:1]+.12))**2);c=np.einsum('nkc,nk->nc',cm[j],we/we.sum(1,keepdims=True));d2,j2=tl.query(X,k=8,workers=-1);we=1/(d2+2);la=np.einsum('nkc,nk->nc',sm[j2],we/we.sum(1,keepdims=True));k=np.clip((d[:,0]-.7)/1.6,0,1)[:,None];k=np.maximum(k,np.clip(ma*3-.5,0,1)[:,None]);la=la*.6+med*.4;c=c*(1-k)+la*k;c=c*np.array([.80,.74,.70])
    c=c*(1+.10*rumore(X,1.3,1)+.10*rumore(X,4.1,2)+.09*rumore(X,9.,3))[:,None];c[:,0]*=1+.10*rumore(X,.9,5);c[:,1]*=1-.05*rumore(X,.9,5)
    # labbra
    dl=((X[:,0]-lc[0])/lw)**2+((X[:,1]-lc[1])/(lh*.95))**2;lp=np.clip((1.0-dl)*3,0,1)*(X[:,2]>lc[2]-9);c=c*(1-lp[:,None]*.55)+np.array([150,84,74])*lp[:,None]*.55
    gl=np.clip((g-.45)*8,0,1)[:,None];c=c*(1-gl)+cuoioC*1.15*(1+.35*rumore(X,1.1,7)+.3*rumore(X,5.,8))[:,None]*gl
    img[q]=np.clip(c,0,255);ro=.47+.10*rumore(X,2.,9)-.13*lp;ro=ro*(1-gl[:,0])+(.46+.2*rumore(X,3.,10))*gl[:,0];mk[q]=np.stack([235+0*ro,np.clip(ro,0,1)*255,0*ro],1);kk2[q]=np.stack([(1-gl[:,0])*255,0*ro,0*ro],1)
M=IT>=0;_,la_=cv2.distanceTransformWithLabels((~M).astype(np.uint8),2,5,labelType=cv2.DIST_LABEL_PIXEL);lu=np.zeros(la_.max()+1,np.int64);lu[la_[M]]=np.flatnonzero(M.ravel());ind=lu[la_]
for a_,nme,t in((img,'uc',4096),(mk,'um',1024),(kk2,'uk',1024)):
    i=Image.fromarray(a_[ind]);(i if t==TS else i.resize((t,t),1)).save(LOT+f'bruno_{nme}.webp',quality=88)
# --- peli veri: sopracciglia, baffi, capelli
cio=[]
def nastri(rad,dirv,lun,largh,col_,seg,wv,mv,curva,Nr):
    n_=len(rad);t=np.linspace(0,1,seg+1);PP=np.zeros((n_,seg+1,2,3));p=rad.copy();dd=nz(dirv);lat=nz(np.cross(dd,Nr))
    for i_,x in enumerate(t):
        l_=largh*(1-x**2*.85);PP[:,i_,0]=p-lat*l_/2;PP[:,i_,1]=p+lat*l_/2;p=p+dd*(lun[:,None]/seg);dd=nz(dd+curva(p,x))
    ba=np.arange(n_)[:,None]*2*(seg+1)+np.arange(seg)[None]*2;F_=np.stack([ba,ba+1,ba+2,ba+1,ba+3,ba+2],-1).reshape(-1,3);r=2*(seg+1);cio.append(dict(P=PP.reshape(-1,3),F=F_,C=np.repeat(col_,r,0)*np.tile(np.repeat(.62+.5*t,2),n_)[:,None],w=np.repeat(wv,r,0),m=np.repeat(mv,r,0),N=np.repeat(Nr,r,0)))
MA=np.stack(MF,1)
def semina(poli,nn_,ids=None):
    from matplotlib.path import Path;pa=Path(poli);c=P[F3];ce=c.mean(1);ok=pa.contains_points(ce[:,:2])&(ce[:,2]>lc[2]-16)&(N[F3[:,0],2]>.1);f=F3[ok];ar=np.linalg.norm(np.cross(P[f[:,1]]-P[f[:,0]],P[f[:,2]]-P[f[:,0]]),axis=1);k=rn.choice(len(f),nn_,p=ar/ar.sum());b=rn.dirichlet((1,1,1),nn_);f=f[k];return np.einsum('nk,nkc->nc',b,P[f]),nz(np.einsum('nk,nkc->nc',b,N[f])),np.einsum('nk,nkmc->nmc',b,MA[f])
scu=np.array([46,29,20.]);W3=np.zeros((1,56));W3[0,3]=1
for a_,b_ in(([70,63,105,66,107],[55,65,52,53,46]),([300,293,334,296,336],[285,295,282,283,276])):
    r_,Nr,mv=semina(P[i0[a_+b_]][:,:2],520);sx_=np.sign(r_[:,:1]-viso[1][0]);nastri(r_+Nr*.05,np.c_[sx_*1.,.25+.3*rn.rand(len(r_)),0*sx_]+Nr*.28,2.+1.2*rn.rand(len(r_)),.13,scu*(.8+.5*rn.rand(len(r_)))[:,None],3,np.repeat(W3,len(r_),0),mv,lambda p,x:np.array([0,-.10,-.10]),Nr)
nb=P[i0[2]];co1,co2=P[i0[61]],P[i0[291]];s1=min(co1[0],co2[0]);s2=max(co1[0],co2[0]);yl=P[i0[0]][1];yc=(co1[1]+co2[1])/2
for g_ in(0,1):
    r_,Nr,mv=semina([[s1-1.2,yc-1.0],[s1-.6,yc+1.3],[nb[0]-3,nb[1]-.5],[nb[0]+3,nb[1]-.5],[s2+.6,yc+1.3],[s2+1.2,yc-1.0],[s2-.6,yc+.4],[nb[0]+2,yl+.1],[nb[0]-2,yl+.1],[s1+.6,yc+.4]],1500);sx_=np.clip((r_[:,:1]-nb[0])/2.5,-1,1);nastri(r_,np.c_[sx_*1.1,-.55-.2*rn.rand(len(r_)),0*sx_]+Nr*.55,3.4+1.8*rn.rand(len(r_)),.17,scu*(.75+.6*rn.rand(len(r_)))[:,None],4,np.repeat(W3,len(r_),0),mv,lambda p,x:np.array([0,-.10,-.16]),Nr)
nM=len(MF);rosso=sP[vk==1];rosso=rosso[rosso[:,1]>viso[105][1]-2];dr=cKDTree(rosso).query(sP)[0];ca=(vk==4)&~bafX(sP)&(sP[:,1]>240);fc=sI[ca[sI].all(1)];ar=np.linalg.norm(np.cross(sP[fc[:,1]]-sP[fc[:,0]],sP[fc[:,2]]-sP[fc[:,0]]),axis=1);nh=9000;k=rn.choice(len(fc),nh,p=ar/ar.sum());b_=rn.dirichlet((1,1,1),nh);f=fc[k];r_=np.einsum('nk,nkc->nc',b_,sP[f]);Nr=nz(np.einsum('nk,nkc->nc',b_,sN[f]));gi=np.c_[rn.randn(nh)*.25,-np.ones(nh),rn.randn(nh)*.25];ce_=J[3]+[0,12,0];via_=nz(r_-ce_);gi=gi+via_*[.5,.35,.5];tg=nz(gi-Nr*(gi*Nr).sum(1,keepdims=True));ww=np.zeros((nh,56));sc_=np.einsum('nk,nkc->nc',b_,sw[f]);ww[:,:52]=sc_;ri=np.clip((viso[10][1]-r_[:,1])/34,0,.75)[:,None];ww[:,52:53]=ww[:,3:4]*ri;ww[:,3:4]*=1-ri;fa=rn.rand(nh)*6.3
cc_=kc[kT.query(r_)[1]];nastri(r_-Nr*.25,tg+Nr*.10,np.minimum(6+6*rn.rand(nh),np.where(r_[:,1]>viso[10][1]-6,2.5+cKDTree(rosso).query(r_)[0]*.8,99)),.24,(cc_*.45+scu*.65)*(.75+.6*rn.rand(nh))[:,None],6,ww,np.zeros((nh,nM,3)),lambda p,x:np.c_[np.sin(p[:,1]*.55+fa),-.35+0*fa,np.cos(p[:,1]*.55+fa)]*.24-Nr*.05,Nr)
# --- denti e lingua
Fd=np.array([[f[0],f[i],f[i+1]] for f,g in zip(F,G) if g in('helper-upper-teeth','helper-lower-teeth','helper-tongue') for i in range(1,len(f)-1)]);u_,iv=np.unique(Fd,return_inverse=True);ND=norm(P,Fd);cd=np.where(np.isin(u_,lin)[:,None],[150,62,60],[186,174,150]).astype(float);cio.append(dict(P=P[u_],F=iv.reshape(-1,3),C=cd,w=w[u_],m=MA[u_],N=ND[u_]))
CH=cio.pop(4);o_=0;Fx=[]
for c in cio:Fx.append(c['F']+o_);o_+=len(c['P'])
X_=dict(P=np.vstack([c['P'] for c in cio]),N=np.vstack([c['N'] for c in cio]),C=np.vstack([c['C'] for c in cio]),w=np.vstack([c['w'] for c in cio]),m=np.vstack([c['m'] for c in cio]),F=np.vstack(Fx));X_['T']=np.concatenate([np.full(len(c['P']),i==len(cio)-1) for i,c in enumerate(cio)])
# --- occhi
Fo=np.array([[f[0],f[i],f[i+1]] for f,g in zip(F,G) if g in('helper-l-eye','helper-r-eye') for i in range(1,len(f)-1)]);uo,iv=np.unique(Fo,return_inverse=True);El=np.zeros((len(uo),3))
for e in occ:
    z=np.isin(uo,e);c=(P[e].max(0)+P[e].min(0))/2;El[z]=nz(P[uo[z]]-c)
# --- scrittura
H['uman']=1;head={'nm':nM,'pezzi':[]};body=b''
def agg(a):
    global body;a=np.ascontiguousarray(a);o=len(body);body+=a.tobytes();body+=b'\0'*((4-len(body)%4)%4);return[o,a.dtype.str[1:],int(a.size)]
nmN=[norm(P+m_,F3)-N for m_ in MF]
def pezzo(nome,P_,N_,I_,w_,m_=None,mn=None,**k):
    i4,w8=quattro(w_);d={'n':nome,'P':agg(P_.astype('<f4')),'N':agg(np.round(N_*127).astype('i1')),'I':agg(I_.astype('<u4')),'S':agg(i4),'W':agg(w8)}
    if m_ is not None:d['M']=[agg(np.round(np.clip(m_[:,i]*1200,-32767,32767)).astype('<i2')) for i in range(nM)]
    if mn is not None:d['Q']=[agg(np.round(np.clip(x,-1.99,1.99)*63).astype('i1')) for x in mn]
    for a_,b_ in k.items():d[a_]=agg(b_)
    head['pezzi'].append(d)
pezzo('pelle',Pg[vi],N[vi],Fk,w[vi],MA[vi],[x[vi] for x in nmN],U=uv.astype('<f4'));pezzo('peli',X_['P'],X_['N'],X_['F'],X_['w'],X_['m'],C=np.clip(X_['C'],0,255).astype('u1'),T=X_['T'].astype('u1'));pezzo('chioma',CH['P'],CH['N'],CH['F'],CH['w'],C=np.clip(CH['C'],0,255).astype('u1'),T=np.zeros(len(CH['P']),'u1'));pezzo('occhi',P[uo],El,iv.reshape(-1,3),w[uo],E=El.astype('<f4'))
hb=json.dumps(head).encode();hb+=b' '*((4-len(hb)%4)%4);open(LOT+'bruno_u.bin','wb').write(struct.pack('<I',len(hb))+hb+body)
# --- vestiti: dal modello di prima, senza guanti, baffi e pelle
bra=sw[:,[5,6,8,9]].sum(1)+sw[:,20:52].sum(1);ve=(vk!=0)&~((bra>.4)&(vk==2))&~((bra>.4))&~bafX(sP)&~((sP[:,1]>viso[152][1]-1)&(sP[:,2]>J[3][2]+10)&(sP[:,1]<viso[105][1]+3)&(np.abs(sP[:,0]-viso[1][0])<15));fk=(ve[sI].sum(1)>=2)|(ve[sI].any(1)&(sP[sI][:,:,1].min(1)>viso[105][1]-1));f_=sI[fk];_,iv_=np.unique(np.round(sP,2),axis=0,return_inverse=True);iv_=iv_.ravel();nn_=iv_.max()+1;gq=iv_[f_];nc,lb_=sp.csgraph.connected_components(sp.coo_matrix((np.ones(len(gq)*2),(np.r_[gq[:,0],gq[:,1]],np.r_[gq[:,1],gq[:,2]])),(nn_,nn_)),False);cn=np.bincount(lb_[gq[:,0]],minlength=nc);kp=cn[lb_[gq[:,0]]]>260;fi_=np.flatnonzero(fk);fk[fi_[~kp]]=False;print('pezzetti tolti',(~kp).sum());uv_=np.unique(sI[fk]);nw=np.full(n,-1);nw[uv_]=np.arange(len(uv_));Iw=nw[sI[fk]];sp_=sP[uv_]+sN[uv_]*np.where(ve[uv_],.25,-.35)[:,None]
H['nv']=len(uv_);H['ni']=int(Iw.size);hb=json.dumps(H).encode();hb+=b' '*((4-len(hb)%4)%4);pad=lambda x:x+b'\0'*((4-len(x)%4)%4)
open(LOT+'bruno.bin','wb').write(struct.pack('<I',len(hb))+hb+pad(np.round(sp_*80).astype('<i2').tobytes())+np.round(np.c_[sN[uv_],0*sN[uv_][:,:1]]*127).astype('i1').tobytes()+sU[uv_].tobytes()+sS[uv_].tobytes()+sW[uv_].tobytes()+pad(Iw.astype('<u2' if len(uv_)<65536 else '<u4').tobytes())+sX[uv_].tobytes())
print('vestiti',len(Iw),'pelle',len(Fk),'peli',len(X_['F']),'KB',(len(body)>>10),[os.path.getsize(LOT+f'bruno_{e}.webp')>>10 for e in('uc','um','uk')])

u_=np.asarray(Image.open(LOT+'bruno_uc.webp').convert('RGB'));z=cu[vi]>.9;pu=(np.c_[1-uv[z][:,1],uv[z][:,0]]*TS).astype(int).clip(0,TS-1);print('mano colore',np.median(u_[pu[:,0],pu[:,1]],0),'uv',uv.min(0),uv.max(0));z=(brac[vi]>.9)&(cu[vi]<.1);pu=(np.c_[1-uv[z][:,1],uv[z][:,0]]*TS).astype(int).clip(0,TS-1);print('braccio',np.median(u_[pu[:,0],pu[:,1]],0))