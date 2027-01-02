# persone4.py nome... : da un modello di Comfy (persona a braccia aperte, foto gia' proiettata) a un corpo pronto per muoversi
# trova le giunture, raddrizza la posa (braccia orizzontali, gambe dritte, palmi in giu', dita rilassate), assegna i punti alle ossa, uniforma i colori fra davanti e dietro
import sys,json,os,numpy as np,trimesh
from PIL import Image
from scipy.cluster.vq import kmeans2
U='/mnt/user-data/uploads/output/botte3d/';OUT='/home/claude/folla4/';AGG=json.load(open(OUT+'aggiusta.json')) if os.path.exists(OUT+'aggiusta.json') else {}
ss=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1))
def Rx(t):c,s=np.cos(t),np.sin(t);return np.array([[1,0,0],[0,c,-s],[0,s,c]])
def fra(a,b):# rotazione minima da a verso b
    a=a/np.linalg.norm(a);b=b/np.linalg.norm(b);v=np.cross(a,b);c=a@b;K=np.array([[0,-v[2],v[1]],[v[2],0,-v[0]],[-v[1],v[0],0]]);return np.eye(3)+K+K@K/(1+c)
for n in sys.argv[1:]:
    o=AGG.get(n,{});g=next(iter(trimesh.load(U+n+'_00009_.glb',process=False).geometry.values()));P=np.asarray(g.vertices,float).copy();F=np.asarray(g.faces);UV=np.asarray(g.visual.uv,float);T=np.asarray(g.visual.material.baseColorTexture.convert('RGB'))
    # --- colori: il retro inventato dal modello prende le tinte della foto
    g0=next(iter(trimesh.load(U+n+'1_px_00001_.glb',process=False).geometry.values()));T0=np.asarray(g0.visual.material.baseColorTexture.convert('RGB'));U0=np.asarray(g0.visual.uv);F0=np.asarray(g0.faces);S=T.shape[0]
    px=lambda T,u:T[np.clip(((1-u[:,1])*T.shape[0]).astype(int),0,T.shape[0]-1),np.clip((u[:,0]*T.shape[1]).astype(int),0,T.shape[1]-1)]
    vF=1-UV[:,1];hF=.72 if True else 0
    # altezza della fascia con la foto: si ricava dalle facce che non coincidono con l'atlante vecchio
    c0=U0[F0].mean(1);c1=UV[F].mean(1);k=None
    r=np.random.RandomState(1)
    ok=np.abs(c1[:,0]-c0[:,0])>1e-4 # facce con foto (la u e' cambiata)
    q=~ok;kk=np.median(c1[q,1]/np.maximum(c0[q,1],1e-4)) if q.any() else .3 # quota dell'atlante vecchio in basso
    A=px(T,c1[ok]).astype(float);B=px(T0,c0[ok]).astype(float);ce,_=kmeans2(B[r.choice(len(B),min(4000,len(B)),False)],10,seed=3,minit='++');lab=((B[:,None]-ce[None])**2).sum(2).argmin(1);de=np.zeros_like(ce);nn=np.zeros(len(ce))
    for i in range(len(ce)):
        w=lab==i;nn[i]=w.sum()
        if nn[i]>25:de[i]=np.median(A[w]-B[w],0)
    y0=int(round(S*(1-kk)));bas=T[y0:].reshape(-1,3).astype(np.float32);out=np.empty_like(bas)
    for i in range(0,len(bas),200000):
        b=bas[i:i+200000];d=((b[:,None]-ce[None])**2).sum(2);d+=1e5*(nn<=25);w=np.exp(-(d-d.min(1,keepdims=True))/600.);w/=w.sum(1,keepdims=True);out[i:i+200000]=b+w@de
    T=T.astype(np.float32);T[y0:]=out.reshape(T[y0:].shape);T=np.clip(T,0,255)
    # verde -> verde puro con la sola luce: nel gioco diventa la tinta del vestito
    R,G,Bl=T[...,0],T[...,1],T[...,2];mx,mn=T.max(2),T.min(2);D=mx-mn+1e-3;hu=np.where(mx==G,120+60*(Bl-R)/D,0);m=ss(78,95,hu)*(1-ss(172,186,hu))*ss(.22,.38,D/(mx+1))*ss(16,34,D)*(mx==G);m=m*(0 if o.get('noverde') else 1);L=.30*R+.59*G+.11*Bl
    if (m>.6).mean()>.01:me=np.median(L[m>.6]);V=np.clip(L/me*.60,0,1)**.9*255;T=T*(1-m[...,None])+np.stack([V*.03,V,V*.03],2)*m[...,None]
    im=Image.fromarray(T.astype('uint8')).resize((1536,1536),Image.LANCZOS)
    # per la versione leggera (folle): tutto il corpo prende la foto da davanti, senza cuciture; la nuca prende i capelli
    vi=np.unique(F[ok]);B_=lambda P:np.c_[np.ones(len(P)),P,P[:,0]*P[:,2],P[:,1]*P[:,2],P[:,2]**2];cf=np.linalg.lstsq(B_(P[vi]),UV[vi],rcond=None)[0];U2=B_(P)@cf;U2=np.clip(U2,[.002,1-y0/S+.002],[.998,.998]);Y0=P[:,1];nu=(np.asarray(g.vertex_normals)[:,2]<-.15)&(Y0>Y0.min()+np.ptp(Y0)*.865);ci=B_(np.array([[0,Y0.max()-np.ptp(Y0)*.022,P[np.argmax(Y0),2]]]))@cf;U2[nu,1]=ci[0,1];U2[nu,0]=ci[0,0]+(U2[nu,0]-ci[0,0])*.35
    # --- misure
    P-=[0,P[:,1].min(),0];P[:,0]-=(P[:,0].max()+P[:,0].min())/2;top=P[:,1].max()
    span=np.ptp(P[P[:,1]>top*.5][:,0]);H=o.get('H',None) or min(top,span*1.05) ;H=max(H,top*.86)
    sl=lambda a,b:(P[:,1]>a*H)&(P[:,1]<b*H)
    cen=lambda w:np.array([(P[w,k].max()+P[w,k].min())/2 for k in range(3)])
    # beccheggio: la testa sta sopra le caviglie
    a=cen(sl(.07,.11)&(np.abs(P[:,0])<.25*H));b=cen(sl(.835,.86)&(np.abs(P[:,0])<.05*H));t=np.arctan2(b[2]-a[2]-.004*H,b[1]-a[1]);P=P@Rx(-t).T;P[:,1]-=P[:,1].min();P[:,2]-=cen(sl(.07,.11)&(np.abs(P[:,0])<.25*H))[2]
    f=285/H;P*=f;H=285.
    J={};L_={}
    for s,k in((1,4),(-1,7)):
        w=(s*P[:,0]>.17*H)&(P[:,1]>.55*H);Q=P[w];tip=(s*Q[:,0]).max();bx=np.arange(.17*H,tip,4.);C=[]
        for x in bx:
            e=Q[np.abs(s*Q[:,0]-x-2)<3.5]
            if len(e)<4:continue
            C.append([x+2,(e[:,1].max()+e[:,1].min())/2,(e[:,2].max()+e[:,2].min())/2,np.ptp(e[:,1])*np.ptp(e[:,2])+0*x])
        C=np.array(C);p=np.polyfit(C[:7,0],C[:7,1],1);pz=np.polyfit(C[:9,0],C[:9,2],1);sx=o.get('sx',.121*H);S_=np.array([sx,min(np.polyval(p,sx),o.get('sy',.835*H)),np.polyval(pz,sx)])
        lo=np.r_[0,np.cumsum(np.linalg.norm(np.diff(np.vstack([S_,C[:,:3]]),axis=0),axis=1))][1:];tot=lo[-1];z=(lo<tot-.080*H)&(lo>tot-.135*H);iw=np.where(z)[0][C[z,3].argmin()] if z.any() else np.abs(lo-(tot-.105*H)).argmin()
        Wd=lo[iw];ie=np.abs(lo-Wd*.555).argmin();J[k]=S_*[s,1,1];J[k+1]=C[ie,:3]*[s,1,1];J[k+2]=C[iw,:3]*[s,1,1];L_[k]=[tip,tot-Wd]
    pel=cen(sl(.50,.54)&(np.abs(P[:,0])<.16*H));gon=(sl(.27,.30)&(np.abs(P[:,0])<.012*H)).sum()>3;gon=o.get('gonna',bool(gon))
    for s,k in((1,10),(-1,13)):
        hx=s*.052*H;ca=cen(sl(.05,.08)&(s*P[:,0]>0));kn=cen(sl(.27,.30)&(s*P[:,0]>0))
        if gon:kn=np.array([hx,.285*H,pel[2]]);ca=np.array([ca[0] if abs(ca[0])<.12*H else hx,.05*H,0])
        J[k]=np.array([hx,.53*H,pel[2]*.5+kn[2]*.5]);J[k+1]=np.array([kn[0],.285*H,kn[2]]);J[k+2]=np.array([ca[0],.049*H,ca[2]])
    nk=cen(sl(.825,.85)&(np.abs(P[:,0])<.05*H));te=cen(sl(.88,.92)&(np.abs(P[:,0])<.08*H))
    J[0]=np.array([0,.53*H,pel[2]]);J[16]=np.array([0,.565*H,pel[2]]);J[1]=np.array([0,.64*H,cen(sl(.62,.66)&(np.abs(P[:,0])<.11*H))[2]]);J[2]=np.array([0,.835*H,nk[2]-2]);J[3]=np.array([0,.872*H,(nk[2]+te[2])/2])
    if o.get('J'):
        for k,v in o['J'].items():J[int(k)]=np.array(v,float)
    def pesi(P,J,can):
        W=np.zeros((len(P),20));x,y,z=P.T;sy=(J[4][1]+J[7][1])/2
        # tronco
        te=ss(J[3][1]-7,J[3][1]+5,y);co=ss(J[2][1]-7,J[2][1]+4,y);pt=ss(J[1][1]-14,J[1][1]+12,y);pa=ss(J[0][1]-2,J[0][1]+20,y)
        W[:,3]=te;W[:,2]=co*(1-te);W[:,1]=pt*(1-co);W[:,16]=pa*(1-pt);W[:,0]=1-pa
        # gambe
        hy=J[10][1];l=1-ss(hy-30,hy+10,y);lar=20 if gon else np.where(y>o['orlo'],22,5) if 'orlo' in o else 5
        # sotto l'orlo ogni punto e' di una gamba sola: il confine passa dove c'e' meno roba (lo spazio fra le scarpe, fra i pantaloni)
        lim=o['orlo']-2 if 'orlo' in o and not gon else 0 if gon else hy-40;x0=np.zeros(len(P))
        if lim>0:
            yy=np.arange(0,lim+8,8.);c0=[]
            for v in yy:
                q=x[(y>=v-5)&(y<v+13)&(np.abs(x)<12)];cc=np.arange(-7,7.1,1);c0.append(cc[np.argmin([(np.abs(q-c)<1.6).sum()+abs(c)*.6 for c in cc])] if len(q) else 0.)
            c0=np.convolve(np.pad(c0,1,mode='edge'),[.25,.5,.25],'valid');x0=np.interp(y,yy+4,c0)*(y<lim+6);lar=np.where(y<lim,.4,lar)
        sg=ss(-lar,lar,x-x0);kl=24 if gon else 9
        for s,k in((1,10),(-1,13)):
            si=sg if s>0 else 1-sg;f=1-ss(J[k+2][1]+2,J[k+2][1]+13,y);t=1-ss(J[k+1][1]-kl,J[k+1][1]+kl,y)
            if gon:f=f*(np.hypot(x-J[k+2][0],z*0)<16)
            W[:,k]=l*si*(1-t);W[:,k+1]=l*si*t*(1-f);W[:,k+2]=l*si*t*f
        W[:,[0,1,2,3,16]]*=(1-l)[:,None]
        # braccia: posizione lungo l'asse del braccio
        for s,k in((1,4),(-1,7)):
            A,B,C=J[k],J[k+1],J[k+2];u1=(B-A)/np.linalg.norm(B-A);u2=(C-B)/np.linalg.norm(C-B);a1=(P-A)@u1;l1=np.linalg.norm(B-A);l2=np.linalg.norm(C-B);a2=(P-B)@u2;so=np.where(a1<l1,y-(A+a1[:,None]*u1)[:,1],y-(B+a2[:,None]*u2)[:,1])
            ar=ss(-9,11,a1)*np.where(a1<24,ss(-27,-15,so),ss(-o.get('braccio',60),-o.get('braccio',60)*.75,so))*(s*x>A[0]*s-14)
            ar=np.where(y>A[1]+24,0,ar) if can else ar
            e=ss(-8,8,a2);w=ss(-5,5,a2-l2);W*=(1-ar)[:,None];W[:,k]+=ar*(1-e);W[:,k+1]+=ar*e*(1-w);W[:,k+2]+=ar*e*w
        return W/np.maximum(W.sum(1,keepdims=True),1e-6)
    W=pesi(P,J,0)
    # --- posa di riferimento
    M={k:(np.eye(3),J.get(k,np.zeros(3)),J.get(k,np.zeros(3))) for k in range(20)};K={k:v.copy() for k,v in J.items()}
    def seg(a,b,di):# osso a che va verso b, da mettere nella direzione di
        R=fra(J[b]-J[a],np.array(di,float));K[b]=K[a]+np.array(di,float)*np.linalg.norm(J[b]-J[a]);M[a]=(R,J[a],K[a]);return R
    for s,k in((1,4),(-1,7)):seg(k,k+1,[s,0,0]);R=seg(k+1,k+2,[s,0,0]);M[k+2]=(R,J[k+2],K[k+2])
    for k in(10,13):seg(k,k+1,[0,-1,0]);seg(k+1,k+2,[0,-1,0]);fw=np.array([np.sign(J[k][0])*o.get('piede',.0),0,0]);M[k+2]=(np.eye(3),J[k+2],K[k+2])
    N=np.asarray(g.vertex_normals,float);Q=np.zeros_like(P);Nn=np.zeros_like(P)
    for k in range(20):
        R,a,b=M[k]
        if W[:,k].max()<1e-4:continue
        Q+=W[:,[k]]*((P-a)@R.T+b);Nn+=W[:,[k]]*(N@R.T)
    # piedi in avanti: ogni piede gira sulla caviglia
    for s,k in((1,10),(-1,13)):
        c=K[k+2];w=(Q[:,1]<c[1]+3)&(s*Q[:,0]>0);v=Q[w]-c
        if gon or len(v)<20:continue
        d=v[np.argsort(-np.hypot(v[:,0],v[:,2]))[:max(8,len(v)//12)]];d=d[d[:,2]>0].mean(0) if (d[:,2]>0).any() else np.array([0,0,1.]);an=np.arctan2(d[0],d[2])-s*.12;f_=1-ss(c[1]+2,c[1]+12,Q[:,1]);f_=f_*(s*Q[:,0]>0);c_,s_=np.cos(-an*f_),np.sin(-an*f_)
        for A,ce_ in((Q,c),(Nn,np.zeros(3))):x,z=A[:,0]-ce_[0],A[:,2]-ce_[2];A[:,0]=x*c_+z*s_+ce_[0];A[:,2]=z*c_-x*s_+ce_[2]
    # quote delle gambe: anca 151, ginocchio 81, caviglia 14
    y=Q[:,1];ya=np.interp(y,[0,K[12][1],K[11][1],K[10][1],K[10][1]+60],[0,14,81,151,K[10][1]+60]);bot=y[y<20].min() if (y<20).any() else 0
    Q[:,1]=np.where(y<K[10][1]+60,ya+0*y,y);Q[:,1]=np.where(y<0,y*.6,Q[:,1])
    mp=lambda v:np.interp(v,[0,K[12][1],K[11][1],K[10][1],K[10][1]+60],[0,14,81,151,K[10][1]+60])
    for k in K:K[k]=K[k].copy();K[k][1]=mp(K[k][1]) if K[k][1]<K[10][1]+60 and k not in(10,13,11,14,12,15) else K[k][1]
    for k in(10,13):
        K[k][1]=151;K[k+1][1]=81;K[k+2][1]=14
    mf=np.quantile(Q[Q[:,1]<14][:,1],.02);Q[Q[:,1]<14,1]=np.interp(Q[Q[:,1]<14,1],[mf,14],[0,14])
    # palmi in giu' (la torsione si distribuisce lungo l'avambraccio) e dita rilassate
    for s,k in((1,4),(-1,7)):
        E_,C=K[k+1],K[k+2];w=(s*Q[:,0]>s*E_[0]-2)&(Q[:,1]>E_[1]-45);u=(s*Q[:,0]-s*E_[0])/(s*C[0]-s*E_[0]);t=np.where(w,ss(.0,1.0,u),0)*np.radians(o.get('torci',84));c_,s_=np.cos(t),np.sin(t)
        for A,ce_ in((Q,C),(Nn,np.zeros(3))):y,z=A[:,1]-ce_[1],A[:,2]-ce_[2];A[:,1]=y*c_-z*s_+ce_[1];A[:,2]=y*s_+z*c_+ce_[2]
        d=s*Q[:,0]-s*C[0];hl=L_[k][1];no=.42*hl;pol=(Q[:,2]-C[2]>.24*hl)&(d<.72*hl)&w;v=np.where(w&~pol,np.maximum(0,d-no),0);an=np.radians(o.get('dita',52))*v/(hl-no+1e-6);R_=(hl-no)/np.radians(o.get('dita',52));spe=Q[:,1]-C[1];i=v>0
        Q[i,0]=s*(s*C[0]+no+(R_+spe[i])*np.sin(an[i]));Q[i,1]=C[1]-R_+(R_+spe[i])*np.cos(an[i]);x,y=s*Nn[i,0],Nn[i,1];Nn[i,0]=s*(x*np.cos(an[i])+y*np.sin(an[i]));Nn[i,1]=y*np.cos(an[i])-x*np.sin(an[i])
        q=pol;a_=np.radians(18);dx,dy=s*Q[q,0]-s*C[0],Q[q,1]-C[1];Q[q,0]=s*(s*C[0]+dx*np.cos(a_)+dy*np.sin(a_));Q[q,1]=C[1]+dy*np.cos(a_)-dx*np.sin(a_)
    Nn/=np.linalg.norm(Nn,axis=1,keepdims=True)+1e-9
    W=pesi(Q,K,1)
    if not gon:# fili e lembi che spuntano dai fianchi: rientrano nella sagoma
        to=W[:,[0,1,16,10,13]].sum(1)>.6
        for y in np.arange(110,205,5.):
            q=to&(Q[:,1]>=y)&(Q[:,1]<y+5)
            if q.sum()>20:l=np.quantile(np.abs(Q[q,0]),.93)+1.5;Q[q,0]=np.clip(Q[q,0],-l,l)
    W[W<.03]=0;i=np.argsort(-W,1)[:,:3];w=np.take_along_axis(W,i,1);w/=w.sum(1,keepdims=True)
    # posa di partenza a braccia mezze abbassate: le spalle si deformano meno (moti4.py ne tiene conto)
    Wf=np.zeros((len(Q),20));np.put_along_axis(Wf,i,w,1);Q2=np.zeros_like(Q);N2=np.zeros_like(Q);GA=np.radians(42)
    # membrane fra parti che si muovono per conto loro (scarpa con scarpa, polso con fianco): nel modello sono incollate, camminando si stirerebbero. Le taglio
    gl,gr,bl,br=[Wf[:,k:k+3].sum(1) for k in(10,13,4,7)];sal=lambda w,m=.55:np.ptp(w[F],axis=1)>m;yF=Q[F][:,:,1].mean(1);ponte=(sal(gl)&sal(gr)&(yF<(70 if gon else 135)))|((sal(bl)|sal(br))&(yF<K[4][1]-46))|(sal(bl,.4)&sal(br,.4))
    if ponte.any():F=F[~ponte];print(n,'membrane tolte',int(ponte.sum()))
    for k in range(20):
        if Wf[:,k].max()<=0:continue
        if 4<=k<=9:s=1 if k<7 else -1;c_,s_=np.cos(-s*GA),np.sin(-s*GA);R=np.array([[c_,-s_,0],[s_,c_,0],[0,0,1.]]);o_=K[4 if s>0 else 7]
        else:R=np.eye(3);o_=np.zeros(3)
        ca_=np.array([-s*3.,-6.,0]) if 4<=k<=9 else np.zeros(3) # la clavicola scende insieme al braccio
        Q2+=Wf[:,[k]]*((Q-o_)@R.T+o_+ca_);N2+=Wf[:,[k]]*(Nn@R.T)
    # spalle e ascelle: la piega nata a braccia aperte si distende (solo dove braccio e busto si dividono la pelle)
    br_=Wf[:,4:10].sum(1);zo=np.clip(1-np.abs(br_-.5)*2,0,1)**.6;zo*=(Q2[:,1]>K[4][1]-38);ky=np.round(Q*40).astype(np.int64);_,wi=np.unique(ky,axis=0,return_inverse=True);wi=wi.ravel();nw=wi.max()+1
    import scipy.sparse as sp_
    Fw=wi[F];A_=sp_.coo_matrix((np.ones(len(Fw)*3),(Fw.ravel(),np.roll(Fw,-1,1).ravel())),(nw,nw)).tocsr();A_=((A_+A_.T)>0)*1.;D_=sp_.diags(1/np.maximum(np.asarray(A_.sum(1)).ravel(),1))@A_;cn=np.maximum(np.bincount(wi,minlength=nw),1);zw=np.bincount(wi,zo,nw)/cn
    for _ in range(4):zw=np.maximum(zw,D_@zw)
    X_=np.stack([np.bincount(wi,Q2[:,k],nw)/cn for k in range(3)],1)
    for it in range(14):X_+=(zw*(.62 if it%2==0 else -.50))[:,None]*(D_@X_-X_)
    for _ in range(5):X_+=(zw*.45)[:,None]*(D_@X_-X_)
    Q2=Q2*(zw[wi]<=.001)[:,None]+X_[wi]*(zw[wi]>.001)[:,None];fn_=np.cross(X_[Fw[:,1]]-X_[Fw[:,0]],X_[Fw[:,2]]-X_[Fw[:,0]]);nv_=np.zeros((nw,3))
    for k in range(3):np.add.at(nv_,Fw[:,k],fn_)
    nv_/=np.linalg.norm(nv_,axis=1,keepdims=True)+1e-9;zz_=np.clip(zw[wi]*1.5,0,1)[:,None];N2=N2/(np.linalg.norm(N2,axis=1,keepdims=True)+1e-9)*(1-zz_)+nv_[wi]*zz_
    Q=Q2;Nn=N2/(np.linalg.norm(N2,axis=1,keepdims=True)+1e-9);mm=[]
    for s,k in((1,4),(-1,7)):
        c_,s_=np.cos(-s*GA),np.sin(-s*GA);R=np.array([[c_,-s_,0],[s_,c_,0],[0,0,1.]])
        for b in(k+1,k+2):K[b]=K[k]+R@(K[b]-K[k])
        for b in(k,k+1,k+2):K[b]=K[b]+np.array([-s*3.,-6.,0])
        c=K[k+2]+R@np.array([s*6,-2,0]);M4=np.eye(4);M4[:3,:3]=R@np.stack([[0,0,-s],[s,0,0],[0,-1,0]],1);M4[:3,3]=c;mm.append(M4.T.ravel().round(4).tolist())
    K[17]=K[0];K[18]=K[3];K[19]=K[0]
    json.dump(dict(P=Q.round(3).ravel().tolist(),N=Nn.round(3).ravel().tolist(),U=UV.round(5).ravel().tolist(),U2=U2.round(5).ravel().tolist(),B=i.ravel().tolist(),W=w.round(4).ravel().tolist(),J=F.ravel().tolist(),bb=[K[k].round(2).tolist() for k in range(20)],mm=mm,gonna=bool(gon)),open(OUT+n+'.json','w'));im.save(OUT+n+'.png')
    print(n,'top',round(top*f,1),'tilt',round(np.degrees(t if np.isscalar(t) else 0),1),'gonna',gon,{k:v.round(0).astype(int).tolist() for k,v in J.items() if k in(4,5,6,7,8,9,11,12,14,15)},'mano',round(L_[4][1]),round(L_[7][1]))
    # controllo a occhio: davanti e di fianco, con le giunture
    im2=Image.new('RGB',(900,640),(90,96,104))
    from PIL import ImageDraw
    dr=ImageDraw.Draw(im2);Tt=np.asarray(im);col=px(Tt,UV);ov=np.argsort(Q[:,2])
    for a in ov:
        x,y=int(300+Q[a,0]*1.9),int(600-Q[a,1]*1.9);dr.rectangle([x,y,x+1,y+1],fill=tuple(int(v) for v in col[a]))
    for a in np.argsort(Q[:,0]):
        x,y=int(740-Q[a,2]*1.9),int(600-Q[a,1]*1.9);dr.rectangle([x,y,x+1,y+1],fill=tuple(int(v) for v in col[a]))
    for k in K:
        for X in(300+K[k][0]*1.9,740-K[k][2]*1.9):dr.ellipse([X-4,596-K[k][1]*1.9,X+4,604-K[k][1]*1.9],outline=(255,0,0))
    im2.save(OUT+n+'_v.jpg')
