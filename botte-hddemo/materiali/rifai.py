# rifai.py id... : lottatore nuovo dal modello pieno: nessun buco, vestiti sciolti dal corpo, viso piu' fitto
import sys,ctypes,time,xatlas;from pieno import *;import scipy.sparse as sp
L=ctypes.CDLL('./ras.so');p_=lambda a:a.ctypes.data_as(ctypes.c_void_p);TS=4096;PEL,STO,CUO,MET,CAP,ORO=range(6)
NB=52;OUT='/home/claude/prova3d/lott/'
def lab(c):return cv2.cvtColor((c[None]/255.).astype(np.float32),cv2.COLOR_RGB2LAB)[0]
def media(A,v,n,fisso=None):
    d=np.asarray(A.sum(1)).ravel()+1e-9
    for _ in range(n):
        q=A.dot(v)/d[:,None];q=.5*v+.5*q;v=q if fisso is None else np.where(fisso[:,None],v,q)
    return v
def fai(id):
    t0=time.time();g,X,F,Uv,Nv,H,P,N0,w0,I0=carica(id);J=np.array(H['J']);D=np.load(id+'_k.npz')
    _,ix,inv=np.unique(np.round(X,3),axis=0,return_index=True,return_inverse=True);F=inv.ravel()[F];F=F[(F[:,0]!=F[:,1])&(F[:,1]!=F[:,2])&(F[:,0]!=F[:,2])];V=X[ix]
    fn=np.cross(V[F[:,1]]-V[F[:,0]],V[F[:,2]]-V[F[:,0]]);N=np.zeros_like(V);[np.add.at(N,F[:,i],fn) for i in range(3)];N=nz(N)
    # materiale e colore di ogni punto
    s=np.random.RandomState(1).permutation(len(D['X']))[:1200000];tr=cKDTree(D['X'][s]);d,j=tr.query(V,k=6,workers=-1);kk=D['k'][s][j];vo=np.stack([(kk==q).sum(1) for q in range(6)],1).argmax(1);col=np.median(D['c'][s][j].astype(float),1);lb=lab(col.astype(np.float32))
    # pesi dal modello del gioco, solo da punti che guardano dalla stessa parte
    d,j=cKDTree(P).query(V,k=10,workers=-1);do=np.einsum('nkc,nc->nk',N0[j],N);we=np.exp(-(d/(d[:,:1]+.5))**2)*np.clip(do,.02,1)**2;w=np.einsum('nkb,nk->nb',w0[j],we/we.sum(1,keepdims=True)).astype(np.float32)
    n=len(V);E=np.vstack([F[:,[0,1]],F[:,[1,2]],F[:,[2,0]]]);A=sp.coo_matrix((np.ones(len(E)),(E[:,0],E[:,1])),(n,n)).tocsr();A=((A+A.T)>0).astype(np.float32)
    y=V[:,1];x=V[:,0];z=V[:,2]
    # --- vestiti sciolti
    st=np.zeros(n,bool);griglia=None
    if id=='nives':
        gi=(lb[:,2]>28)&(lb[:,2]>lb[:,1]*1.3);bl=lb[:,2]<-8;st=(vo==STO)&~bl&(y<152)&(y>50)&(w[:,[6,9]].sum(1)+w[:,20:50].sum(1)+w[:,[5,8]].sum(1)<.25);cy=152
    if id=='olaf':
        braccia=w[:,[5,6,8,9]].sum(1)+w[:,20:52].sum(1);zb=np.interp(y,[0,60,110,150,200,235],[-30,-22,-14,-9,-12,-16]);st=(vo!=PEL)&(z<zb)&(y<232)&(y>22)&(braccia<.4)&(lb[:,0]<34)&(vo!=MET)|(np.abs(x)>32)&(y<136)&(y>22)&(z<12)&(lb[:,0]<30)&(lb[:,1]>4)&(vo!=MET)&(vo!=PEL)&(w[:,[6,9]].sum(1)+w[:,20:50].sum(1)<.2)
    if st.any():
        # maggioranza dei vicini, poi solo il pezzo piu' grande: niente isole
        q=st.astype(np.float32)[:,None]
        for _ in range(6):q=(media(A,q,2)>.5).astype(np.float32)
        st=q[:,0]>.5;sf=st[F].sum(1)>=2;Fs=F[sf];nc,lc=sp.csgraph.connected_components(sp.coo_matrix((np.ones(len(Fs)*2),(np.r_[Fs[:,0],Fs[:,1]],np.r_[Fs[:,1],Fs[:,2]])),(n,n)),False);c=np.bincount(lc[Fs[:,0]],minlength=nc);sf[sf]=c[lc[Fs[:,0]]]>c.max()*.08
    else:sf=np.zeros(len(F),bool)
    # --- pesi piu' morbidi sotto le ascelle e sulle spalle: niente strappi quando il braccio si alza
    for a,b in((4,5),(7,8)):
        dist=np.linalg.norm(V-J[a],axis=1);zona=(dist<46)&~st;zz=np.flatnonzero(zona);m=sp.csr_matrix((np.ones(len(zz)),(zz,zz)),(n,n));ws=media(A,w,70 if id!='olaf' else 130);k=np.clip((46-dist)/20,0,1)[:,None]*zona[:,None];w=w*(1-k)+ws*k
    w=media(A,w,4);viso=np.array(H['viso'])
    if id=='nives':
        man=w[:,[5,6,8,9]].sum(1)+w[:,20:52].sum(1);k=np.clip((182-y)/26,0,1)*np.clip((y-138)/6,0,1)*(man<.3);k=(k*k*(3-2*k))[:,None];b=np.zeros(w.shape[1],np.float32);b[0]=1;w=w*(1-k)+b*k
    # capelli e pantaloni che restano un attimo indietro: quota di "ritardo" di ogni punto
    rit=np.zeros((n,2),np.float32) # capelli, stoffa
    te=w[:,3]>.5;ce=np.array([J[3][0],viso[10][1]-9,J[3][2]+1]);rr=np.linalg.norm((V-ce)*[1,1,1],axis=1);cap=(vo==CAP)&(y<viso[10][1]+30);rit[:,0]=np.where(cap,np.clip((viso[10][1]-y)/42,0,1)*.9+np.clip((rr-20)/18,0,1)*.35,0)*(~((np.abs(x-J[3][0])<11)&(z>J[3][2]+8)))
    gam=w[:,[10,11,13,14]].sum(1);pan=(vo==STO)&~st;rit[:,1]=np.where(pan,gam*np.clip(1-np.abs(y-70)/50,0,1)*.8,0);rit=media(A,rit,14);rit=np.clip(rit,0,1)
    print(id,'punti',n,'stoffa',int(sf.sum()),round(time.time()-t0),'s',flush=True)
    TAG=75.
    if id=='nives':
        for a,b in((10,11),(13,14)):
            zl=(np.sign(x-1)==np.sign(J[b][0]-1))&(y<100)&(y>56)&~st&(w[:,[5,6,8,9]].sum(1)+w[:,20:52].sum(1)<.2);an_=np.clip((J[b][1]+13-y)/26,0,1);an_=an_*an_*(3-2*an_);k=np.clip((y-56)/12,0,1)[:,None]*zl[:,None];q=np.zeros_like(w);q[:,a]=1-an_;q[:,b]=an_;w=w*(1-k)+q*k
        man=w[:,[5,6,8,9]].sum(1)+w[:,20:52].sum(1);cy_=y[F].mean(1);gf=gi[F].sum(1)>=2;sf|=gf&(cy_<147)&(cy_>TAG-18)&(man[F].max(1)<.3);rad=nz(np.stack([x-J[0][0],0*x,z-J[0][2]],1));dentro=(np.einsum('nc,nc->n',N,rad)[F].mean(1)<.25);tg=sf&(gi[F].sum(1)==0)&dentro;F=F[~tg];sf=sf[~tg];cy_=cy_[~tg];via=~sf&(cy_<147)&(y[F].min(1)>TAG)&(man[F].max(1)<.3);Fv=F[via];F=F[~via];sf=sf[~via]
    # --- due pezzi separati lungo il bordo della stoffa
    parti=[]
    for q in(0,1):
        f=F[sf==bool(q)]
        if not len(f):continue
        us,ri=np.unique(f,return_inverse=True);parti.append((us,ri.reshape(-1,3),q))
    Vv=np.vstack([V[u] for u,_,_ in parti]);Nn=np.vstack([N[u] for u,_,_ in parti]);Ww=np.vstack([w[u] for u,_,_ in parti]);Rr=np.vstack([rit[u] for u,_,_ in parti]);Ps=np.concatenate([np.full(len(u),q) for u,_,q in parti]);o=0;I=[]
    for u,f,_ in parti:I.append(f+o);o+=len(u)
    I=np.vstack(I)
    # --- riempitivi: gambe intere sotto il cappotto
    riemp=[]
    if id=='nives':
        mm=trimesh.Trimesh(V,np.vstack([F[~sf],Fv]),process=False);pt=trimesh.intersections.mesh_plane(mm,[0,1,0],[0,TAG+.6,0]).reshape(-1,3);fv=np.unique(Fv)
        for a,b,c in((10,11,12),(13,14,15)):
            K=24;asse=lambda yy:(J[a]+(J[b]-J[a])*(J[a][1]-yy)/(J[a][1]-J[b][1])) if yy>J[b][1] else (J[b]+(J[c]-J[b])*(J[b][1]-yy)/(J[b][1]-J[c][1]))
            c0=asse(TAG);qp=pt[lb[cKDTree(V).query(pt)[1],2]<-8];qp=qp[np.sign(qp[:,0]-1)==np.sign(J[b][0]-1)];cc=(qp.max(0)+qp.min(0))/2;an=np.linspace(-np.pi,np.pi,K,endpoint=False);th=np.arctan2(qp[:,2]-cc[2],qp[:,0]-cc[0]);rr=np.hypot(qp[:,2]-cc[2],qp[:,0]-cc[0]);o_=np.argsort(th);ra=np.interp(an,th[o_],rr[o_],period=2*np.pi);ra=np.clip(ra,np.median(ra)*.8,np.median(ra)*1.3);print('  gamba',a,'raggi',ra.round(1).min(),ra.round(1).max())
            Pg=[];Wg=[];YY=[TAG-2.5,TAG+.5,84,94,105,117,130,142,152,160]
            for i_,yy in enumerate(YY):
                t=np.clip((yy-TAG)/38,0,1);t=t*t*(3-2*t);ax=asse(yy);lato_=fv[(np.abs(V[fv,1]-yy)<3)&(np.sign(V[fv,0]-1)==np.sign(J[b][0]-1))];zf=np.quantile(V[lato_,2],.95) if len(lato_)>20 else ax[2]+17;zf=min(zf,ax[2]+22)
                R=np.interp(yy,[TAG,95,120,142,160],[13,14.6,16.6,17.6,16.5]);cx_=ax[0]*(1-.0);C_=np.array([cc[0]*(1-t)+cx_*t,yy,cc[2]*(1-t)+(zf-R)*t])
                for j_,q in enumerate(an):r=ra[j_]*(1-t)+R*(.94*abs(np.cos(q))+1.0*abs(np.sin(q)))/(abs(np.cos(q))+abs(np.sin(q)))*t;Pg.append(C_+[np.cos(q)*r*(.96 if i_==0 else 1),0,np.sin(q)*r*(.96 if i_==0 else 1)])
                # pesi come quelli della gamba vera a quell'altezza
                ww=np.zeros(NB,np.float32);an_=np.clip((J[b][1]+13-yy)/26,0,1);an_=an_*an_*(3-2*an_);ba=np.clip((yy-126)/30,0,1);ww[0]=ba;ww[a]=(1-ba)*(1-an_);ww[b]=(1-ba)*an_;Wg+= [ww]*K
            M=len(YY);Ig=[(i*K+j,(i+1)*K+j,i*K+(j+1)%K) for i in range(M-1) for j in range(K)]+[(i*K+(j+1)%K,(i+1)*K+j,(i+1)*K+(j+1)%K) for i in range(M-1) for j in range(K)];riemp.append((np.array(Pg),np.array(Ig),np.array(Wg)))
    nr=len(Vv)
    for Pg,Ig,Wg in riemp:
        ng=np.zeros_like(Pg);fn=np.cross(Pg[Ig[:,1]]-Pg[Ig[:,0]],Pg[Ig[:,2]]-Pg[Ig[:,0]]);[np.add.at(ng,Ig[:,i],fn) for i in range(3)];ng=nz(ng);c=Pg.mean(0)
        if ((Pg-c)*ng*[1,0,1]).sum()<0:Ig=Ig[:,::-1];ng=-ng
        I=np.vstack([I,Ig+len(Vv)]);Vv=np.vstack([Vv,Pg]);Nn=np.vstack([Nn,ng]);Ww=np.vstack([Ww,Wg]);Rr=np.vstack([Rr,np.zeros((len(Pg),2))]);Ps=np.r_[Ps,np.zeros(len(Pg),int)]
    # --- coordinate di colore: la testa prende piu' spazio
    c=J[3];hd=np.clip(Ww[:,3],0,1);d2=Vv+(Vv-c)*(hd*1.35)[:,None];a=xatlas.Atlas();a.add_mesh(d2.astype(np.float32),I.astype(np.uint32),Nn.astype(np.float32));co=xatlas.ChartOptions();co.max_iterations=1;co.max_cost=6.;po=xatlas.PackOptions();po.resolution=TS;po.padding=6;po.bilinear=True;po.bruteForce=False;a.generate(co,po);vm,Ii,U=a[0];Ii=Ii.astype(np.int32);print('  atlante',a.chart_count,round(a.utilization,2),round(time.time()-t0),'s',flush=True)
    Vv,Nn,Ww,Rr,Ps=Vv[vm],Nn[vm],Ww[vm],Rr[vm],Ps[vm];rie=vm>=nr
    # --- colore dal modello pieno: per ogni punto della texture nuova, la texture vecchia
    ma=g.visual.material;T4=np.asarray(ma.baseColorTexture.convert('RGB'));S4=T4.shape[0];nm=np.asarray(ma.normalTexture.convert('RGB'));Sn=nm.shape[0]
    IT=np.full((TS,TS),-1,np.int32);B=np.zeros((TS,TS,2),np.float32);Ut=np.ascontiguousarray(np.stack([U[:,0]*TS,(1-U[:,1])*TS],1),np.float32);L.atlante(len(Ii),p_(np.ascontiguousarray(Ii)),p_(Ut),TS,ctypes.c_float(4.),p_(IT),p_(B));qq=np.flatnonzero(IT.ravel()>=0).astype(np.int32)
    Fo=np.asarray(g.faces);Xf=X[Fo].astype(np.float32);jf=cKDTree(X[Fo].mean(1)).query(Vv[Ii].mean(1),workers=-1)[1];s=np.random.RandomState(2).permutation(len(D['X']))[:1200000];tr=cKDTree(D['X'][s]);li=lambda c:(c/255.)**2.2+.002
    dc,dc2,dN=D['c'][s].astype(np.float32),D['c2'][s].astype(np.float32),D['N'][s];lr=(np.log(li(dc2)/li(dc))*np.array([.38,.55,.35,.55,.15,.5])[D['k'][s]][:,None]).astype(np.float32);dm2,dm,dk2=D['m2'][s],D['m'][s],D['k2'][s];blu=np.median(col[(lb[:,2]<-20)&(y<80)],0) if len(riemp) else None
    Vf=Vv[Ii];Uf=U[Ii];E1,E2=Vf[:,1]-Vf[:,0],Vf[:,2]-Vf[:,0];A_,B_=Uf[:,1]-Uf[:,0],Uf[:,2]-Uf[:,0];rr_=A_[:,0]*B_[:,1]-B_[:,0]*A_[:,1];rr_=np.where(np.abs(rr_)<1e-12,1e-12,rr_)[:,None];TN=((E1*B_[:,1:]-E2*A_[:,1:])/rr_).astype(np.float32);BN=((E2*A_[:,:1]-E1*B_[:,:1])/rr_).astype(np.float32);del Vf,Uf,E1,E2,A_,B_
    # le uscite, una per immagine
    R6={k:np.zeros((TS*TS,3),np.uint8) for k in('c','c2','n','m','m2','k2')};u8=lambda A:np.clip(A,0,255).astype(np.uint8)
    def camp(T,uv):
        S=T.shape[0];n_=len(uv);w_=8192;h=(n_+w_-1)//w_;mx=np.zeros(h*w_,np.float32);my=mx.copy();mx[:n_]=uv[:,0]*S-.5;my[:n_]=(1-uv[:,1])*S-.5
        return cv2.remap(T,mx.reshape(h,w_),my.reshape(h,w_),cv2.INTER_LINEAR,borderMode=cv2.BORDER_REPLICATE).reshape(-1,3)[:n_].astype(np.float32)
    for r0 in range(0,len(qq),800000):
        q=qq[r0:r0+800000];fi=IT.ravel()[q];b=np.clip(B.reshape(-1,2)[q],0,1);bw=np.stack([1-b.sum(1),b[:,0],b[:,1]],1);fo=jf[fi]
        Xp=sum(Vv[Ii[fi][:,i]]*bw[:,i:i+1] for i in range(3)).astype(np.float32);Np=nz(sum(Nn[Ii[fi][:,i]]*bw[:,i:i+1] for i in range(3))).astype(np.float32)
        a0,e1,e2=Xf[fo][:,0],Xf[fo][:,1]-Xf[fo][:,0],Xf[fo][:,2]-Xf[fo][:,0];pp=Xp-a0;d11,d12,d22=(e1*e1).sum(1),(e1*e2).sum(1),(e2*e2).sum(1);p1,p2=(pp*e1).sum(1),(pp*e2).sum(1);de=d11*d22-d12*d12+1e-9;u1=np.clip((d22*p1-d12*p2)/de,-.1,1.1);u2=np.clip((d11*p2-d12*p1)/de,-.1,1.1);uo=Uv[Fo[fo]];uv=uo[:,0]*(1-u1-u2)[:,None]+uo[:,1]*u1[:,None]+uo[:,2]*u2[:,None]
        C=camp(T4,uv);nd=camp(nm,uv)/127.5-1
        a_,b_=uo[:,1]-uo[:,0],uo[:,2]-uo[:,0];r=a_[:,0]*b_[:,1]-b_[:,0]*a_[:,1];r=np.where(np.abs(r)<1e-12,1e-12,r)[:,None];To=(e1*b_[:,1:]-e2*a_[:,1:])/r;Bo=(e2*a_[:,:1]-e1*b_[:,:1])/r;To=nz(To-Np*(To*Np).sum(1,keepdims=True));Bk=np.cross(Np,To);Bk*=np.sign((Bk*Bo).sum(1,keepdims=True));Nm=nz(To*nd[:,:1]+Bk*nd[:,1:2]+Np*np.maximum(nd[:,2:],.05))
        Tn=TN[fi];Tn=nz(Tn-Np*(Tn*Np).sum(1,keepdims=True));Bq=np.cross(Np,Tn);Bq*=np.sign((Bq*BN[fi]).sum(1,keepdims=True));tn=nz(np.stack([(Nm*Tn).sum(1),(Nm*Bq).sum(1),np.maximum((Nm*Np).sum(1),.12)],1))
        d,j=tr.query(Xp,k=4,workers=-1);do=np.einsum('nkc,nc->nk',dN[j],Np);we=np.exp(-(d/(d[:,:1]+.08))**2)*np.clip(do,.02,1)**2;we=(we/we.sum(1,keepdims=True)).astype(np.float32);mi=lambda Aq:np.einsum('nkc,nk->nc',Aq[j].astype(np.float32),we)
        C2=np.clip(li(C)*np.exp(mi(lr))-.002,0,1)**(1/2.2)*255;Mv,Mm,Kk=mi(dm),mi(dm2),mi(dk2);z_=rie[Ii[fi][:,0]]
        if z_.any():C[z_]=blu;C2[z_]=blu;tn[z_]=[0,0,1];Mm[z_]=[150,220,0];Mv[z_]=[150,220,0];Kk[z_]=[0,0,255]
        for k_,v_ in(('c',C),('c2',C2),('n',tn*127.5+127.5),('m',Mv),('m2',Mm),('k2',Kk)):R6[k_][q]=u8(v_)
    del Xf,TN,BN,tr,dc,dc2,dN,lr;M=IT>=0;_,la=cv2.distanceTransformWithLabels((~M).astype(np.uint8),2,5,labelType=cv2.DIST_LABEL_PIXEL);yy,xx=np.nonzero(M);lu=np.zeros(la.max()+1,np.int32);lu[la[M]]=yy*TS+xx;ind=lu[la];del yy,xx,la,B
    for k_,t,ql in(('c',4096,86),('c2',4096,86),('n',2048,86),('m',1024,84),('m2',1024,86),('k2',1024,86)):
        i=Image.fromarray(R6.pop(k_)[ind]);i=i if t==TS else i.resize((t,t),1);i.save(OUT+f'{id}_{k_}.webp',quality=ql,method=4)
    # --- file del corpo
    def quattro(w):i4=np.argsort(-w,1)[:,:4];w4=np.take_along_axis(w,i4,1);w4[w4<.02]=0;w4/=w4.sum(1,keepdims=True)+1e-9;w8=np.round(w4*255).astype(int);w8[:,0]+=255-w8.sum(1);return i4.astype(np.uint8),np.clip(w8,0,255).astype(np.uint8)
    i4,w8=quattro(Ww);H['nv']=len(Vv);H['ni']=int(Ii.size);H['v']=2;Hb=json.dumps(H).encode();Hb+=b' '*((4-len(Hb)%4)%4);pad=lambda x:x+b'\0'*((4-len(x)%4)%4)
    Iw=Ii if (np.cross(Vv[Ii[0,1]]-Vv[Ii[0,0]],Vv[Ii[0,2]]-Vv[Ii[0,0]])*Nn[Ii[0,0]]).sum()>=0 else Ii[:,::-1]
    ex=np.c_[np.round(np.clip(Rr,0,1)*255),Ps*255,np.zeros(len(Vv))].astype(np.uint8)
    open(OUT+id+'.bin','wb').write(struct.pack('<I',len(Hb))+Hb+pad(np.round(Vv*80).astype('<i2').tobytes())+pad(np.round(np.c_[Nn,np.zeros(len(Nn))]*127).astype(np.int8).tobytes())+pad(np.round(np.clip(U,0,1)*65535).astype('<u2').tobytes())+i4.tobytes()+w8.tobytes()+pad((Iw.astype('<u2') if len(Vv)<65536 else Iw.astype('<u4')).tobytes())+ex.tobytes())
    os_=__import__('os');print('  fatto',len(Vv),len(Ii),[os_.path.getsize(OUT+f'{id}{e}')//1024 for e in('.bin','_c.webp','_c2.webp','_n.webp')],round(time.time()-t0),'s',flush=True)
    pal=np.array([[200,170,150],[220,60,60]],np.uint8);np.savez(id+'_r.npz',V=Vv,N=Nn,I=Ii,Ps=Ps,R=Rr)
    r=np.repeat((Rr.max(1)*255)[:,None],3,1).astype(np.uint8);Image.fromarray(np.hstack([vista(Vv,pal[Ps]),vista(Vv,pal[Ps],yaw=180),vista(Vv,pal[Ps],yaw=90),vista(Vv,r),vista(Vv,r,yaw=180)])).save(id+'_r.png')
for i in sys.argv[1:]:fai(i)
