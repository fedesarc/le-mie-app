# ossa.py id... : scheletro e pesi dei lottatori. giunti/<id>.json (giunti.py) + fin/<id>.glb -> ossa/<id>.npz
# Le ossa sono quelle del gioco (0 bacino 1 busto 2 collo 3 testa 4-6 braccio 7-9 braccio 10-12 gamba 13-15 gamba 16 vita) piu' le dita: 20+15*mano+3*dito+falange
import sys,json,os,numpy as np,trimesh
from scipy import ndimage as nd,sparse as sp
from skimage.graph import MCP_Geometric
Q='/home/claude/lott/';os.makedirs(Q+'ossa',exist_ok=True);AGG=json.load(open(Q+'aggiusta.json')) if os.path.exists(Q+'aggiusta.json') else {}
ss=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1));nz=lambda v:v/(np.linalg.norm(v)+1e-9)
def seg(P,a,b):
    d=b-a;t=np.clip((P-a)@d/(d@d),0,1);return np.linalg.norm(P-a-t[:,None]*d,axis=1),t
def fai(id):
    o=AGG.get(id,{});G=json.load(open(Q+f'giunti/{id}.json'));g=next(iter(trimesh.load(Q+f'fin/{id}.glb',process=False).geometry.values()));P=np.asarray(g.vertices,float).copy();F=np.asarray(g.faces)
    R=np.array(G['posa'])[:,:2].copy();fl=P[:,1].min();h=np.ptp(P[:,1])
    for k,v in o.get('posa',{}).items():R[int(k)]=v
    sy=(R[11,1]+R[12,1])/2-fl;hy=(R[23,1]+R[24,1])/2-fl;f=o.get('f',2/(sy/246+hy/151)) if 0 else o.get('f',246/sy);P=(P-[0,fl,0])*f;R=(R-[0,fl])*f
    for a,b in((11,12),(13,14),(15,16),(17,18),(19,20),(23,24),(25,26),(27,28)):
        if R[a,0]<R[b,0]:R[[a,b]]=R[[b,a]]
    m=trimesh.Trimesh(P,F,process=False)
    def zeta(x,y,r=0):# profondita' del centro del pezzo davanti in quel punto
        zz=[]
        for dx,dy in((0,0),(2,0),(-2,0),(0,2),(0,-2)):
            loc=m.ray.intersects_location([[x+dx,y+dy,400]],[[0,0,-1]],multiple_hits=True)[0]
            if len(loc)<2:continue
            z=np.sort(loc[:,2])[::-1];i=0
            while i+1<len(z) and z[i]-z[i+1]<r:i+=1
            zz.append(((z[0]+z[min(i+1,len(z)-1)])/2,(z[0]-z[min(i+1,len(z)-1)])/2))
        return np.median(zz,0) if zz else np.array([0,8.])
    J={};ra={}
    def g_(k,i,r=4):z,t=zeta(*R[i],r);J[k]=np.array([R[i,0],R[i,1],z]);ra[k]=t
    for s,(a,b,c) in((4,(11,13,15)),(7,(12,14,16))):
        for q,i in enumerate((a,b,c)):
            g_(s+q,i)
            if q and not o.get('noz'):
                w=np.hypot(P[:,0]-R[i,0],P[:,1]-R[i,1])<6;mz=np.median(P[w,2]) if w.sum()>5 else J[s+q][2]
                if abs(mz-J[s+q][2])>7:print(id,'z',s+q,J[s+q][2].round(),mz.round());J[s+q][2]=mz;ra[s+q]=8
        J[s][2]=np.clip(J[s][2],J[s+1][2]-14,J[s+1][2]+14)
    for s,(a,b,c) in((10,(23,25,27)),(13,(24,26,28))):
        for q,i in enumerate((a,b,c)):g_(s+q,i,6)
    gon=o.get('gonna',0)
    if gon:# sotto la gonna si va a occhio
        for s in(10,13):J[s+1][2]=J[s+2][2];J[s][2]=J[s+2][2]
    for s in(10,13):J[s][2]=(J[10][2]+J[13][2])/2
    pel=(J[10]+J[13])/2;sp_=(J[4]+J[7])/2;fa=np.array(G['viso'])*f-[0,fl*f];oc=fa[[33,263,133,362]].mean(0);men=fa[152]
    if 'mentoraw' in o:men=np.array([o['mentoraw'][0]*f,(o['mentoraw'][1]-fl)*f])
    nk=np.array([(sp_[0]*.5+men[0]*.5),lambda_(sp_[1],men[1]),0]) if 0 else np.array([sp_[0]*.6+men[0]*.4,sp_[1]*.75+men[1]*.25+2,sp_[2]]);te=np.array([men[0],men[1]+4,sp_[2]+4]);J[0]=pel;J[16]=pel;J[1]=pel;J[2]=nk;J[3]=te
    # --- griglia: quanto e' lontano ogni punto, camminando dentro il corpo, da braccia e tronco
    v=1.8;lo=P.min(0)-3*v;N=np.ceil((P.max(0)-lo)/v).astype(int)+3;S=np.zeros(N,bool)
    pts=np.vstack([P,P[F].mean(1),(P[F[:,0]]+P[F[:,1]])/2,(P[F[:,1]]+P[F[:,2]])/2,(P[F[:,0]]+P[F[:,2]])/2]);S[tuple(((pts-lo)/v).astype(int).T)]=1;S=nd.binary_closing(S,iterations=1);S=nd.binary_fill_holes(S)
    for a in range(3):S|=np.stack([nd.binary_fill_holes(S.take(i,a)) for i in range(N[a])],a) if a==1 else S*False
    if 'chiudi' in o:
        k=o['chiudi'];S3=np.pad(S,k);S3=np.stack([nd.binary_fill_holes(nd.binary_closing(S3[:,i],iterations=k)) for i in range(S3.shape[1])],1);S|=nd.binary_erosion(S3,iterations=1)[k:-k,k:-k,k:-k]
    print(id,'pieno',round(S.mean()*100,1));cost=np.where(S,1.,o.get('fuori',9.))
    def geo(L):
        q=np.unique(((np.vstack(L)-lo)/v).astype(int),axis=0);q=q[((q>=0)&(q<N)).all(1)];D=MCP_Geometric(cost).find_costs([tuple(t) for t in q])[0];return D[tuple(((P-lo)/v).astype(int).T)]*v
    line=lambda a,b,n=80:a+(b-a)*np.linspace(0,1,n)[:,None]
    man={}
    for s,(i1,i2) in((4,(19,17)),(7,(20,18))):t=(R[i1]+R[i2])/2;man[s]=np.array([t[0],t[1],J[s+2][2]])
    dA={};rA={}
    for s in(4,7):
        mez=[zeta(*(J[s]*(1-t)+J[s+1]*t)[:2],4)[1] for t in(.55,.8)]+[zeta(*(J[s+1]*(1-t)+J[s+2]*t)[:2],4)[1] for t in(.1,.35,.6)];r=np.clip(max(np.median(mez)*1.2,np.sort(mez)[-2]*1.05),5,30)*o.get('rb',1);rA[s]=r;A=J[s]+(J[s+1]-J[s])*.12;dA[s]=geo([line(A,J[s+1]),line(J[s+1],J[s+2]),line(J[s+2],man[s]+(man[s]-J[s+2])*.6)])-r
    # tronco: un foglio largo quanto il busto alla sua altezza, un po' rientrato
    qz=(np.abs(P[:,0]-pel[0])<10)&(np.abs(P[:,1]-(pel[1]*.4+sp_[1]*.6))<10);rt=o.get('rt',np.clip(np.ptp(np.quantile(P[qz,2],[.02,.98]))/2*.8,15,34))
    T=[]
    ys=np.arange(min(J[10][1],J[13][1])-10,J[2][1],2.5)
    for y in ys:
        for s,sg in((4,1),(7,-1)):
            w=np.abs(P[:,1]-y)<2;x=np.sort((sg*(P[w,0]-pel[0])));x=x[x>0]
            if len(x)<3:continue
            b=np.linspace(0,x.max(),60);gap=np.where(np.diff(np.r_[0,x])>6)[0];xm=x[gap[0]-1] if len(gap) and gap[0]>0 else x.max()
            A,B,C=J[s],J[s+1],J[s+2];xa=1e9
            for a_,b_ in((A,B),(B,C)):
                if min(a_[1],b_[1])-1<=y<=max(a_[1],b_[1])+1:t=np.clip((a_[1]-y)/(a_[1]-b_[1]+1e-6),0,1);xa=min(xa,sg*(a_[0]+(b_[0]-a_[0])*t-pel[0])-rA[s]*1.25)
            if y>A[1]-6:xa=min(xa,sg*(A[0]-pel[0])-rA[s]*1.1)
            ls=sg*(A[0]-pel[0])
            if y>A[1]-38 or o.get('stretto'):xm=min(xm,ls-rA[s]*(.8 if y>A[1]-38 else 0)+rt*.5)
            xm=min(xm,xa);xi=max(2,xm-rt*.9);T.append(np.c_[pel[0]+sg*np.arange(0,xi+1,1.5),np.full(len(np.arange(0,xi+1,1.5)),y),np.full(len(np.arange(0,xi+1,1.5)),pel[2]+(sp_[2]-pel[2])*np.clip((y-pel[1])/(sp_[1]-pel[1]),0,1))])
    if 'fuori' in o:
        for q_ in(10,13):T+=[line(J[q_],J[q_+1]),line(J[q_+1],J[q_+2])]
    T.append(line(J[2],J[3]+[0,30,0]));print(id,'busto',round(rt,1),'braccia',np.round(list(rA.values()),1));dT=geo(T)-rt
    if o.get('cape'):pass
    x,y,z=P.T;W0=np.zeros((len(P),5))# tronco, braccio, braccio, gamba, gamba
    lab=np.argmin(np.stack([dT,dA[4],dA[7]],1),1)
    for s,i in((4,1),(7,2)):# niente braccio oltre la spalla, o lontano dall'asse (mantelli, capelli)
        u=nz(J[s+1]-J[s]);d1,_=seg(P,J[s],J[s+1]);d2,_=seg(P,J[s+1],J[s+2]);d3,_=seg(P,J[s+2],man[s]+(man[s]-J[s+2])*1.2);lon=(np.minimum(d1,d2)>o.get('lonabs',o.get('lon',3.4)*rA[s]+4))&(d3>o.get('lon',3.4)*rA[s]+4);lon|=y<min(J[s+2][1],man[s][1]*1.6-J[s+2][1]*.6)-o.get('sottomano',30);lab[(lab==i)&((((P-J[s])@u)<-6)|lon)]=0
    if 'mantello' in o:# stoffa dietro: del busto
        lab[eval(o['mantello'],dict(x=x,y=y,z=z,np=np,J=J,P=P))]=0
    for i in range(3):W0[:,i]=lab==i
    # gambe
    E=np.vstack([F[:,[0,1]],F[:,[1,2]],F[:,[2,0]]]);
    # punti doppi (cuciture del colore): stessi pesi
    key=np.round(P,2);_,inv=np.unique(key,axis=0,return_inverse=True);inv=inv.ravel();nu=inv.max()+1;Pu=np.zeros((nu,3));Pu[inv]=P;Eu=np.sort(inv[E],1);Eu=np.unique(Eu[Eu[:,0]!=Eu[:,1]],axis=0);Lg=1/(np.linalg.norm(Pu[Eu[:,0]]-Pu[Eu[:,1]],axis=1)+.15);A=sp.coo_matrix((np.r_[Lg,Lg],(np.r_[Eu[:,0],Eu[:,1]],np.r_[Eu[:,1],Eu[:,0]])),(nu,nu)).tocsr();A=sp.diags(1/np.maximum(np.asarray(A.sum(1)).ravel(),1e-9))@A
    # isolotti minuscoli di etichetta sbagliata: via (maggioranza)
    Wu=np.zeros((nu,3));Wu[inv]=W0[:,:3]
    for _ in range(12):Wu=.5*Wu+.5*(A@Wu)
    lb=Wu.argmax(1);Wu=np.eye(3)[lb]
    # pelli fra parti che si muovono per conto loro (avambraccio e fianco, coscia e coscia): si tagliano
    lf=lb[inv][F];xcF=pel[0];via=np.zeros(len(F),bool);lon_=np.zeros(len(P))
    for s,i in((4,1),(7,2)):u=nz(J[s+1]-J[s]);lon_=np.where(lb[inv]==i,((P-J[s])@u)/np.linalg.norm(J[s+1]-J[s]),lon_)
    via|=(np.ptp(lf,axis=1)>0)&(lon_[F].max(1)>o.get('stoffa',.55))
    hy_=(J[10][1]+J[13][1])/2;cx_=np.interp(y,[J[12][1],min(J[11][1],J[14][1]),hy_],[(J[12][0]+J[15][0])/2,(J[11][0]+J[14][0])/2,xcF]);la=(x>cx_)&(lb[inv]==0);ym=P[F][:,:,1].max(1);or_=o.get('orlo',0)
    dd=dict(x=x,y=y,z=z,np=np,J=J,P=P,ss=ss);lg=eval(o['largo'],dd) if 'largo' in o else np.zeros(len(P),bool);lg=lg|(eval(o['coda'],dd)>.3) if 'coda' in o else lg;via|=(np.ptp(la[F].astype(int),axis=1)>0)&(ym<(or_ if or_ else hy_-o.get('cavallo',20)))&~lg[F].any(1)
    F=F[~via];E=np.vstack([F[:,[0,1]],F[:,[1,2]],F[:,[2,0]]]);Eu=np.sort(inv[E],1);Eu=np.unique(Eu[Eu[:,0]!=Eu[:,1]],axis=0);Lg=1/(np.linalg.norm(Pu[Eu[:,0]]-Pu[Eu[:,1]],axis=1)+.15);A=sp.coo_matrix((np.r_[Lg,Lg],(np.r_[Eu[:,0],Eu[:,1]],np.r_[Eu[:,1],Eu[:,0]])),(nu,nu)).tocsr();A=sp.diags(1/np.maximum(np.asarray(A.sum(1)).ravel(),1e-9))@A
    for _ in range(int(o.get('mor',34))):Wu=.45*Wu+.55*(A@Wu)
    W0[:,:3]=Wu[inv]
    xc=pel[0];hw=np.abs(J[10][0]-J[13][0])/2;hyp=(J[10][1]+J[13][1])/2;y0=hyp+np.clip((np.abs(x-xc)-hw)*.5,-6,12)-4
    l=1-ss(y0-(34 if gon else 16),y0+(8 if gon else 12),y);kn=min(J[11][1],J[14][1]);orl=o.get('orlo',0)
    cx=np.interp(y,[J[12][1],kn,hyp],[(J[12][0]+J[15][0])/2,(J[11][0]+J[14][0])/2,xc]);lar=np.where(y<orl,.05,o.get('ampia',46)) if gon or orl else np.interp(y,[kn,hyp-24,hyp],[.05,2,8])
    lar=np.where(eval(o['largo'],dict(x=x,y=y,z=z,np=np,J=J,P=P)),24,lar) if 'largo' in o else lar;sg=ss(-1,1,(x-cx)/lar);W=np.zeros((len(P),20));tr=W0[:,0];yy=y
    te_=ss(J[3][1]-13,J[3][1]+1,y+np.maximum(0,z-J[3][2])*.5);co=ss(J[2][1]-9,J[2][1]+5,y);hb=J[2][1]-hyp;pt=ss(hyp+hb*.30,hyp+hb*.62,y);pa=ss(hyp+2,hyp+hb*.34,y)
    # barbe, capelli lunghi, orecchini: seguono la testa anche sotto il mento
    ch=np.zeros(len(P))
    if 'testa' in o:ch=eval(o['testa'],dict(x=x,y=y,z=z,np=np,J=J,ss=ss)).astype(float)
    te_=np.maximum(te_,ch)
    W[:,3]=te_;W[:,2]=co*(1-te_);W[:,1]=pt*(1-np.maximum(co,te_));r_=1-W[:,1:4].sum(1);W[:,16]=pa*r_;W[:,0]=(1-pa)*r_;W*=(1-l)[:,None]
    for s,q in((10,sg),(13,1-sg)):
        if J[10][0]<J[13][0]:q=1-q
        u=nz(J[s+1]-J[s]);kl=22 if gon else 10;t=1-ss(-kl,kl,(P-J[s+1])@-nz(J[s+2]-J[s]));f_=1-ss(J[s+2][1]-1,J[s+2][1]+9,y)
        if gon:f_=f_*(y<J[s+2][1]+12)
        W[:,s]=l*q*(1-t);W[:,s+1]=l*q*t*(1-f_);W[:,s+2]=l*q*t*f_
    if gon or orl or 'largo' in o:# la stoffa larga resta in parte col bacino
        lg_=np.ones(len(P),bool) if gon else np.zeros(len(P),bool)
        if orl:lg_|=y>orl
        if 'largo' in o:lg_|=eval(o['largo'],dict(x=x,y=y,z=z,np=np,J=J,P=P))
        q_=.22*lg_*(y>orl if orl else 1);g_=W[:,10:16].sum(1);W[:,10:16]*=(1-q_)[:,None];W[:,0]+=g_*q_
    if 'coda' in o:
        cd=eval(o['coda'],dict(x=x,y=y,z=z,np=np,J=J,P=P,ss=ss))*1.;cd=np.clip(cd,0,1);W[:,:17]*=(1-cd)[:,None];W[:,19]=cd
    W*=tr[:,None]
    for s,i in((4,1),(7,2)):
        u2=nz(nz(J[s+1]-J[s])+nz(J[s+2]-J[s+1]));e=ss(-8,8,(P-J[s+1])@u2);w=ss(-5,4,(P-J[s+2])@nz(J[s+2]-J[s+1]));b=W0[:,i];W[:,s]=b*(1-e);W[:,s+1]=b*e*(1-w);W[:,s+2]=b*e*w
    sto=lg_&(y>orl+1) if (gon or orl or 'largo' in o) else np.zeros(len(P),bool);sto=sto|((lon_<o['stoffa'])&(y>hyp-40)) if 'stoffa' in o else sto
    W/=np.maximum(W.sum(1,keepdims=True),1e-6);np.savez_compressed(Q+f'ossa/{id}.npz',P=P.astype(np.float32),F=F,W=W.astype(np.float32),J=np.array([J.get(k,np.zeros(3)) for k in range(17)]),man=np.array([man[4],man[7]]),f=f,fl=fl,viso=fa,ra=np.array([rA[4],rA[7]]),gon=gon,sto=sto)
    print(id,'alto',round(np.ptp(P[:,1])),'anca',round(hyp),'spalle',round(J[4][0]-J[7][0]),'braccio',*(round(np.linalg.norm(J[a]-J[a+1])) for a in(4,5)),'gamba',*(round(np.linalg.norm(J[a]-J[a+1])) for a in(10,11)),flush=1);return P,F,W
COL=np.array([[90,90,220],[80,200,80],[240,240,120],[255,190,150],[255,60,60],[255,150,0],[255,255,0],[0,190,255],[0,110,255],[160,0,255],[255,0,160],[0,255,190],[120,60,0],[160,255,0],[255,120,200],[60,60,60],[150,230,230],[0,0,0],[0,0,0],[0,0,0]],float)
if __name__=='__main__':
    from giunti import orto
    import cv2
    fo=[]
    for id in sys.argv[1:]:
        P,F,W=fai(id);C=W@COL
        # disegno a colori con ombreggiatura
        n=520
        for gi in(0,1):
            Pp=P.copy()
            if gi:Pp[:,0]*=-1;Pp[:,2]*=-1
            U=np.zeros((len(P),2),np.float32);import giunti as gg;k=n/330;X=np.ascontiguousarray(Pp[:,0]*k+n/2,np.float32);Y=np.ascontiguousarray(n-6-Pp[:,1]*k,np.float32);zc=np.ascontiguousarray(900-Pp[:,2],np.float32);I=np.full((n,n),-1,np.int32);D=np.full((n,n),1e9,np.float32);B=np.zeros((n,n,2),np.float32);Fc=np.ascontiguousarray(F,np.int32);gg.L.vista(len(Fc),gg.p_(Fc),gg.p_(X),gg.p_(Y),gg.p_(zc),n,n,gg.p_(I),gg.p_(D),gg.p_(B));M=I>=0;f=Fc[I[M]];nn=np.cross(Pp[f[:,1]]-Pp[f[:,0]],Pp[f[:,2]]-Pp[f[:,0]]);nn/=np.linalg.norm(nn,axis=1,keepdims=True)+1e-9;im=np.full((n,n,3),40.);im[M]=C[f].mean(1)*(.35+.65*np.abs(nn[:,2:]));fo.append(im.astype(np.uint8))
        cv2.putText(fo[-2],id,(10,30),0,1,(255,255,255),2)
    c=8;H=-(-len(fo)//c);m=np.zeros((H*n,c*n,3),np.uint8)
    for i,f in enumerate(fo):m[i//c*n:i//c*n+n,i%c*n:i%c*n+n]=f
    cv2.imwrite('/tmp/ossa.jpg',cv2.resize(m,None,fx=.9,fy=.9,interpolation=cv2.INTER_AREA)[...,::-1],[1,88])
