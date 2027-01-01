# ripara.py id... : lottatori con modello unico. Chiude i buchi (ascelle, interno gambe), rifa' i pesi di braccia e gambe, toglie gli strappi
import numpy as np,json,struct,sys,os,scipy.sparse as sp,scipy.sparse.linalg as spl
from scipy.spatial import cKDTree
O='/home/claude/lott_orig/';L='/home/claude/prova3d/lott/';PO='/home/claude/pose/'
nz=lambda a:a/(np.linalg.norm(a,axis=-1,keepdims=True)+1e-9);sm=lambda x,a,b:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1))
def leggi(id,D=O):
    b=open(D+id+'.bin','rb').read();hl=struct.unpack('<I',b[:4])[0];H=json.loads(b[4:4+hl]);o=4+hl;n=H['nv'];a4=lambda x:(x+3)&~3
    P=np.frombuffer(b,'<i2',n*3,o).reshape(-1,3)/80.;o=a4(o+n*6);N=np.frombuffer(b,'i1',n*4,o).reshape(-1,4)[:,:3]/127.;o+=n*4;U=np.frombuffer(b,'<u2',n*2,o).reshape(-1,2)/65535.;o+=n*4;S=np.frombuffer(b,'u1',n*4,o).reshape(-1,4);o+=n*4;W=np.frombuffer(b,'u1',n*4,o).reshape(-1,4)/255.;o+=n*4
    I=np.frombuffer(b,'<u2' if n<65536 else '<u4',H['ni'],o).reshape(-1,3).astype(int);o=a4(o+H['ni']*(2 if n<65536 else 4));X=np.frombuffer(b,'u1',n*4,o).reshape(-1,4) if H.get('v')==2 else None;w=np.zeros((n,56));np.add.at(w,(np.arange(n)[:,None],S),W);return H,P.copy(),nz(N),U.copy(),w,I,X
def scrivi(id,H,P,N,U,w,I,X):
    i4=np.argsort(-w,1)[:,:4];x=np.take_along_axis(w,i4,1);x/=x.sum(1,keepdims=True)+1e-9;y=np.round(x*255).astype(int);y[:,0]+=255-y.sum(1);H=dict(H);H['nv']=len(P);H['ni']=int(I.size);pad=lambda x:x+b'\0'*((4-len(x)%4)%4);hb=json.dumps(H).encode();hb+=b' '*((4-len(hb)%4)%4);b=struct.pack('<I',len(hb))+hb+pad(np.round(P*80).astype('<i2').tobytes())+np.round(np.c_[N,0*N[:,:1]]*127).astype('i1').tobytes()+np.round(U*65535).astype('<u2').tobytes()+i4.astype('u1').tobytes()+y.astype('u1').tobytes()+pad(I.astype('<u2' if len(P)<65536 else '<u4').tobytes())
    if X is not None:b+=X.astype('u1').tobytes()
    open(L+id+'.bin','wb').write(b)
def salda(P,I,e=.02):
    """punti uguali -> un punto solo (le cuciture della tavola spariscono)"""
    q=np.round(P/e).astype(np.int64);u,i=np.unique(q,axis=0,return_inverse=True);i=i.ravel();return i,len(u)
def posa(P,w,B):return np.einsum('nb,bij,nj->ni',w[:,:B.shape[0]],B,np.c_[P,np.ones(len(P))])
def ossa(id):return {k:np.array(v).reshape(-1,4,4).transpose(0,2,1)[:,:3] for k,v in json.load(open(PO+id+'.json')).items()}
def stira(P,w,I,Bs):
    e=np.vstack([I[:,[0,1]],I[:,[1,2]],I[:,[2,0]]]);l=np.linalg.norm(P[e[:,0]]-P[e[:,1]],axis=1)+.15;m=np.zeros(len(I))
    for k,B in Bs.items():Q=posa(P,w,B);r=np.linalg.norm(Q[e[:,0]]-Q[e[:,1]],axis=1)/l;m=np.maximum(m,r.reshape(3,-1).max(0)*(np.linalg.norm(Q[e[:,0]]-Q[e[:,1]],axis=1).reshape(3,-1).max(0)>1.5))
    return m
def bordi(I):
    """anelli di bordo della rete saldata"""
    e=np.vstack([I[:,[0,1]],I[:,[1,2]],I[:,[2,0]]]);s=np.sort(e,1);_,i,c=np.unique(s,axis=0,return_inverse=True,return_counts=True);b=e[c[i.ravel()]==1];nx={}
    for a,z in b:nx.setdefault(z,[]).append(a)
    A=[];us=set()
    for a in list(nx):
        while nx.get(a):
            L_=[a];x=nx[a].pop()
            while x!=a and nx.get(x):L_.append(x);x=nx[x].pop()
            if x==a and len(L_)>2:A.append(L_)
    return A
def area3(a,b,c):return .5*np.linalg.norm(np.cross(b-a,c-a),axis=-1)
def riempi(Q):
    """triangolazione di area minima di un anello"""
    n=len(Q);W=np.zeros((n,n));K=np.zeros((n,n),int)
    for d in range(2,n):
        for i in range(0,n-d):
            k=i+d;j=np.arange(i+1,k);c=W[i,j]+W[j,k]+area3(Q[i],Q[j],Q[k][None])+.02*(np.linalg.norm(Q[i]-Q[j],axis=1)+np.linalg.norm(Q[j]-Q[k],axis=1));q=c.argmin();W[i,k]=c[q];K[i,k]=j[q]
    T=[];st=[(0,n-1)]
    while st:
        i,k=st.pop()
        if k-i<2:continue
        j=K[i,k];T.append((i,j,k));st+=[(i,j),(j,k)]
    return T
def componenti(ok,E,n):
    k=ok[E[:,0]]&ok[E[:,1]];G=sp.coo_matrix((np.ones(k.sum()),(E[k,0],E[k,1])),(n,n));from scipy.sparse.csgraph import connected_components as cc;c,l=cc(G,directed=False);l=np.where(ok,l,-1);return l
def armonica(E,n,fis,val,len_):
    w=1/np.maximum(len_,.3);A=sp.coo_matrix((np.r_[w,w],(np.r_[E[:,0],E[:,1]],np.r_[E[:,1],E[:,0]])),(n,n)).tocsr();D=sp.diags(np.asarray(A.sum(1)).ravel()+1e-9);Lq=(D-A).tocsr();li=np.flatnonzero(~fis);fi=np.flatnonzero(fis);x=val.copy()
    if len(li):x[li]=spl.spsolve(Lq[li][:,li].tocsc()+sp.identity(len(li))*1e-9,-Lq[li][:,fi]@val[fi])
    return x
from PIL import Image
import cv2,gzip
from scipy.ndimage import distance_transform_edt as edt,gaussian_filter as gf
class Tavole:
    def __init__(s,id,U,I):
        s.id=id;s.S=2048;s.im={k:np.asarray(Image.open(f'{O}{id}_{k}.webp').convert('RGB')).copy() for k in('c','n','m','k2')};us=np.zeros((1024,1024),np.uint8);t=[(U,I)]
        b=gzip.open(O+id+'_u.gz').read();hl=struct.unpack('<I',b[:4])[0];H=json.loads(b[4:4+hl]);z=4+hl;ty={'f4':'<f4','u4':'<u4'}
        for p in H['pezzi']:
            if 'U' in p:A=lambda q:np.frombuffer(b,ty[q[1]],q[2],z+q[0]);t.append((A(p['U']).reshape(-1,2),A(p['I']).reshape(-1,3).astype(int)))
        for u,i in t:
            f=np.stack([u[i][:,:,0]*1024,(1-u[i][:,:,1])*1024],2).astype(np.int32)
            for q in f:cv2.fillConvexPoly(us,q,1)
        s.us=us;s.n=0
    def px(s,k,uv):h,w=s.im[k].shape[:2];return np.clip(((1-uv[:,1])*h).astype(int),0,h-1),np.clip((uv[:,0]*w).astype(int),0,w-1)
    def leggi(s,k,uv):
        if k not in getattr(s,'sf',{}):s.sf=getattr(s,'sf',{});s.sf[k]=np.stack([gf(s.im[k][...,i].astype(np.float32),2.5) for i in range(3)],2)
        y,x=s.px(k,uv);return s.sf[k][y,x]
    def riquadro(s,q,cv,ub):
        e=edt(np.pad(s.us,1,constant_values=1)==0)[1:-1,1:-1];y,x=np.unravel_index(e.argmax(),e.shape);r=int(min(e[y,x]*.68,46 if s.id in('piumino','mannaggia') else 34))
        if r<5:return None
        # trama vera (pelo, maglia, pieghe): si copia da un punto buono della stessa stoffa
        if not hasattr(s,'us0'):s.us0=s.us.copy();ii=np.pad(s.us0.astype(np.int64).cumsum(0).cumsum(1),((1,0),(1,0)));s.ii=ii
        md_=np.median(cv,0);rr=np.random.RandomState(3);yc=rr.randint(r+1,1023-r,9000);xc=rr.randint(r+1,1023-r,9000);ii=s.ii;pi_=(ii[yc+r,xc+r]-ii[yc-r,xc+r]-ii[yc+r,xc-r]+ii[yc-r,xc-r])/(4.*r*r);c_=s.leggi('c',np.stack([(xc+.5)/1024,1-(yc+.5)/1024],1));pt=np.abs(c_-md_).mean(1)+(pi_<.995)*999
        for dx_,dy_ in((.6,.6),(-.6,.6),(.6,-.6),(-.6,-.6)):pt+=.35*np.abs(s.leggi('c',np.stack([(xc+.5+dx_*r)/1024,1-(yc+.5+dy_*r)/1024],1))-md_).mean(1)
        bs=pt.argmin();so=(yc[bs],xc[bs]) if pt[bs]<90 else None
        s.us[max(0,y-r):y+r+1,max(0,x-r):x+r+1]=1;s.n+=1;t=cKDTree(q);a=.72
        for k in s.im:
            h,w=s.im[k].shape[:2];f=w/1024;y0,y1,x0,x1=[int(round(z*f)) for z in(y-r,y+r,x-r,x+r)];yy,xx=np.mgrid[y0:y1,x0:x1]
            if k=='c':
                gx=((xx+.5)/f-x)/(r*a)*.5+.5;gy=.5-((yy+.5)/f-y)/(r*a)*.5;d,j=t.query(np.stack([gx.ravel(),gy.ravel()],1),k=min(6,len(q)));w_=1/(d+.04)**2;w_/=w_.sum(1,keepdims=True);o=(cv[j]*w_[...,None]).sum(1).reshape(yy.shape+(3,));o*=1+.05*(np.random.RandomState(s.n).rand(*yy.shape,1)-.5)
            elif k=='n':o=np.zeros(yy.shape+(3,))+[128,128,255]
            else:o=np.zeros(yy.shape+(3,))+np.median(s.leggi(k,ub),0)
            if so and k in('c','n'):
                a0,b0=int(round((so[0]-r)*f)),int(round((so[1]-r)*f));w_=s.im[k][a0:a0+y1-y0,b0:b0+x1-x0].astype(np.float32)
                if w_.shape==o.shape:
                    if k=='n':o=w_
                    else:o=o+np.clip(w_-np.stack([gf(w_[...,i],r*f*.45,mode='nearest') for i in range(3)],2),-60,60)
            s.im[k][y0:y1,x0:x1]=np.clip(o,0,255)
        return np.stack([(x+(q[:,0]-.5)*2*r*a)/1024,1-(y-(q[:,1]-.5)*2*r*a)/1024],1)
    def salva(s):
        for k,i in s.im.items():Image.fromarray(i).save(f'{L}{s.id}_{k}.webp',quality=90,method=4)
LT=1.0
GA={4:[4,5,6,50]+list(range(20,35)),7:[7,8,9,51]+list(range(35,50))};GL={10:[10,11,12],13:[13,14,15]}
def ripara(id,via=None,giro=0):
    H,P,N,U,w,I,X=leggi(id);
    if via is not None:I=I[~via]
    J=np.array(H['J'],float);B=ossa(id);B={k:v[:56] for k,v in B.items()};s0=stira(P,w,I,B);g,n=salda(P,I);I0=I;Pg=np.zeros((n,3));Pg[g]=P;wg=np.zeros((n,56));np.add.at(wg,g,w);wg/=wg.sum(1,keepdims=True);Ig=g[I];buo=(Ig[:,0]!=Ig[:,1])&(Ig[:,1]!=Ig[:,2])&(Ig[:,0]!=Ig[:,2]);rap=np.zeros(n,int);rap[g]=np.arange(len(P));n0g=n;rgu=np.random.RandomState(2)
    def pj2(X_,S_,E_,W_):
        def pj(A_,B_):d_=B_-A_;t_=np.clip((X_-A_)@d_/(d_@d_),0,1);return A_+t_[:,None]*d_
        p1,p2=pj(S_,E_),pj(E_,W_);return np.where((np.linalg.norm(X_-p1,axis=1)<np.linalg.norm(X_-p2,axis=1))[:,None],p1,p2)
    # ---- buchi
    br=lambda a:wg[a][:,GA[4]+GA[7]].sum(1);A=bordi(Ig[buo]);NF=[];cen=H.get('viso');ym=min(v[1] for v in cen) if cen else 255
    from PIL import Image
    c_=np.asarray(Image.open(O+id+'_c.webp').convert('RGB').resize((1024,1024),1)).astype(float);ctex=c_;col=lambda i:c_[np.clip(((1-U[i][:,1])*1023).astype(int),0,1023),np.clip((U[i][:,0]*1023).astype(int),0,1023)]
    fatti=0;TOP=[]
    TV=Tavole(id,U,I0)
    def dipingi(F_,bd,u,uvn):
        '''il pezzo nuovo ha il suo riquadro nella tavola: tinta che sfuma fra quelle del bordo, rilievo piatto'''
        v_=np.unique(F_);bd=bd[bd<n0g]
        if len(bd)<3:return uvn
        cb=TV.leggi('c',U[rap[bd]]);md=np.median(cb,0);ok=np.abs(cb-md).mean(1)<60;bd,cb=bd[ok],cb[ok]
        if len(bd)<3:return uvn
        X=Pg[v_];c0=X.mean(0);_,_,Vt=np.linalg.svd(X-c0,full_matrices=False);q=(X-c0)@Vt[:2].T;lo,hi=q.min(0),q.max(0);q=(q-lo)/(hi-lo+1e-6)
        d,jj=cKDTree(Pg[bd]).query(X,k=min(8,len(bd)));w=1/(d+1.)**2;w/=w.sum(1,keepdims=True);cv=(cb[jj]*w[...,None]).sum(1);cv=cv*.85+md*.15
        r_=TV.riquadro(q,cv,U[rap[bd]])
        if r_ is None:return uvn
        uu=np.zeros((len(Pg),2));uu[v_]=r_;return uu[F_]
    # taglio lisciato: il bordo seghettato diventa una curva
    bor=np.zeros(n,bool)
    for a in A:
        if len(a)<5 or Pg[a][:,1].mean()>J[2][1]+6 or Pg[a][:,1].mean()>ym-3:continue
        a=np.array(a);Q=Pg[a].copy();Q0=Q.copy()
        for _ in range(10):Q=.4*Q+.3*(np.roll(Q,1,0)+np.roll(Q,-1,0))
        m_=Q-Q0;l_=np.linalg.norm(m_,axis=1,keepdims=True);Pg[a]=Q0+m_*np.minimum(1,6/(l_+1e-6));bor[a]=1
    P=np.where(bor[g][:,None],Pg[g],P)
    for a in A:
        Q=Pg[a];per=np.linalg.norm(np.diff(Q[list(range(len(a)))+[0]],axis=0),axis=1).sum()
        if len(a)>420 or Q[:,1].mean()>ym-3 and wg[a][:,3].mean()>.3 or Q[:,1].mean()>J[2][1]+6 or per>700:continue   # testa, collo: li copre il viso
        k=len(a);dd=np.linalg.norm(Q[:,None]-Q[None],axis=2);x=Q[:,0]-J[0][0];lobi=[list(range(k))]
        # due lobi: braccio e fianco, oppure gamba e gamba
        lab=None
        if per>60:
            s=np.sign(x.mean());i=4 if (J[4][0]-J[0][0])*s>0 else 7
            if Q[:,1].mean()>165 and abs(x.mean())>12:lab=br(a)>.5
            elif Q[:,1].mean()<160:lab=x>0
        if lab is not None and .12<lab.mean()<.88:
            l=lab.astype(float)*2-1;cs=np.r_[0,np.cumsum(l)];b=(1e9,)
            for i in range(k):
                for j in range(i+3,min(k,i+k-2)):
                    s_=cs[j]-cs[i];m=(j-i);ok_=abs(s_)+abs(cs[k]-s_);b=min(b,(dd[i,j%k]+(k-ok_)*.9,i,j))
            _,i,j=b;lobi=[list(range(i,j+1)),list(range(j,k))+list(range(0,i+1))]
        for lo in lobi:
            if len(lo)<3:continue
            T=riempi(Q[lo]);r=np.array([rap[a[q]] for q in lo]);cc_=col(r);md=np.median(cc_,0);u=U[r[np.abs(cc_-md).sum(1).argmin()]];ar=br(a)[lo].mean()>.5 and len(lo)>6;TOP.append((np.array([[a[lo[t]] for t in t3] for t3 in T]),u,4 if (Q[lo][:,0].mean()>(J[4][0]+J[7][0])/2)==(J[4][0]>J[7][0]) else 7,ar));fatti+=1
    Fn=[];uf=[];Ob=[];fo=Ig[buo];io=I[buo];Uo=U[io];co_=Pg[fo].mean(1);no_=nz(np.cross(Pg[fo[:,1]]-Pg[fo[:,0]],Pg[fo[:,2]]-Pg[fo[:,0]]));to=cKDTree(co_);wf=wg[fo].mean(1)
    for F0,u,i,ar in TOP:
        V=Pg.copy() if False else Pg;F_=F0;giri_=0
        # suddivisione finche' i lati sono corti
        while giri_<3 and len(F_)<900:
            e=np.vstack([F_[:,[0,1]],F_[:,[1,2]],F_[:,[2,0]]]);l_=np.linalg.norm(Pg[e[:,0]]-Pg[e[:,1]],axis=1)
            if np.quantile(l_,.8)<5.5:break
            se=np.sort(e,1);un,inv=np.unique(se,axis=0,return_inverse=True);inv=inv.ravel().reshape(3,-1).T+len(Pg);Pg=np.vstack([Pg,(Pg[un[:,0]]+Pg[un[:,1]])/2]);wg=np.vstack([wg,(wg[un[:,0]]+wg[un[:,1]])/2]);a_,b_,c_=F_.T;x_,y_,z_=inv.T;F_=np.vstack([np.c_[a_,x_,z_],np.c_[x_,b_,y_],np.c_[z_,y_,c_],np.c_[x_,y_,z_]]);giri_+=1
        nuovi=np.unique(F_);nuovi=nuovi[nuovi>=n0g]
        bd=np.setdiff1d(np.unique(F0),nuovi)
        def leviga(k):
            e=np.vstack([F_[:,[0,1]],F_[:,[1,2]],F_[:,[2,0]]]);e=np.vstack([e,e[:,::-1]]);mp=np.full(len(Pg),-1);mp[nuovi]=np.arange(len(nuovi));q=mp[e[:,0]]>=0;e=e[q]
            for _ in range(k):
                so=np.zeros((len(nuovi),3));ct=np.zeros(len(nuovi));np.add.at(so,mp[e[:,0]],Pg[e[:,1]]);np.add.at(ct,mp[e[:,0]],1);Pg[nuovi]=.3*Pg[nuovi]+.7*so/np.maximum(ct,1)[:,None]
        if len(nuovi):leviga(12)
        if ar and len(nuovi):
            # la manica torna un tubo: i punti nuovi si gonfiano fino al raggio del braccio
            S_,E_,W_=J[i],J[i+1],J[i+2];X_=Pg[nuovi]
            def pj(A_,B_):d_=B_-A_;t_=np.clip((X_-A_)@d_/(d_@d_),0,1);return A_+t_[:,None]*d_
            p1,p2=pj(S_,E_),pj(E_,W_);ax_=np.where((np.linalg.norm(X_-p1,axis=1)<np.linalg.norm(X_-p2,axis=1))[:,None],p1,p2);rv=X_-ax_;rr=np.linalg.norm(rv,axis=1);R_=np.median(np.linalg.norm(Pg[bd]-pj2(Pg[bd],S_,E_,W_),axis=1));db=cKDTree(Pg[bd]).query(X_)[0];k_=sm(db,0,7);mi=nz(rv+1e-6);Pg[nuovi]=ax_+mi*(rr*(1-k_)+np.maximum(rr,R_*.96)*k_)[:,None]
        if ar and len(nuovi):leviga(3)
        if id=='piumino' and len(nuovi):Pg[nuovi]+=np.random.RandomState(5).randn(len(nuovi),3)*1.3
        ce=Pg[F_].mean(1);nf=nz(np.cross(Pg[F_[:,1]]-Pg[F_[:,0]],Pg[F_[:,2]]-Pg[F_[:,0]]))
        # da dove si copia la stoffa: lo stesso punto specchiato sul lato buono
        if ar:
            S_,E_,W_=J[i],J[i+1],J[i+2];q_=pj2(ce,S_,E_,W_);sp_=q_-(ce-q_)*[1,0,0]*1.0+(ce-q_)*[0,1,1]
        else:sp_=ce+nz(np.c_[0*ce[:,0],0*ce[:,0],np.sign(ce[:,2]-J[1][2]+.01)])*14
        ok_=np.ones(len(fo),bool);gr_=wf[:,GA[i][:4]].sum(1)>.6 if ar else (wf[:,GA[4]+GA[7]].sum(1)<.3);ok_=gr_&(np.linalg.norm(Uo[:,0]-Uo[:,1],axis=1)<.06)
        if ok_.sum()>20:
            id_=np.flatnonzero(ok_);z=id_[cKDTree(co_[id_]).query(sp_)[1]]
            # tinta di partenza simile a quella del bordo, altrimenti il colore pieno
            uv0=Uo[z];cs=c_[0] if False else None
            A_=Pg[fo[z]];e1=A_[:,1]-A_[:,0];e2=A_[:,2]-A_[:,0];g11=(e1*e1).sum(1);g12=(e1*e2).sum(1);g22=(e2*e2).sum(1);de=g11*g22-g12**2+1e-6;uvn=np.zeros((len(F_),3,2));d0=Pg[F_]-ce[:,None]
            fr_=nz(e1);up_=nz(np.cross(no_[z],fr_));f1=nz(d0[:,0]);f2=nz(np.cross(nf,f1))
            for c3 in range(3):
                a1=(d0[:,c3]*f1).sum(1);a2=(d0[:,c3]*f2).sum(1);v_=fr_*a1[:,None]+up_*a2[:,None];b1=((v_*e1).sum(1)*g22-(v_*e2).sum(1)*g12)/de;b2=((v_*e2).sum(1)*g11-(v_*e1).sum(1)*g12)/de;uvn[:,c3]=uv0.mean(1)+(uv0[:,1]-uv0[:,0])*b1[:,None]+(uv0[:,2]-uv0[:,0])*b2[:,None]
            cz=ctex[np.clip(((1-uvn.mean(1)[:,1])*1023).astype(int),0,1023),np.clip((uvn.mean(1)[:,0]*1023).astype(int),0,1023)];cu=ctex[int(np.clip((1-u[1])*1023,0,1023)),int(np.clip(u[0]*1023,0,1023))];brutto=(np.abs(cz-cu).mean(1)>34)|(np.abs(uvn-uvn.mean(1,keepdims=True)).max((1,2))>.03);brutto[:]=True;uvn[brutto]=u;uvn[:]=u
        else:uvn=np.tile(u,(len(F_),3,1))
        uvn=dipingi(F_,bd,u,uvn);Fn.append(F_);uf.append(uvn)
    Fn=np.vstack(Fn) if Fn else np.zeros((0,3),int);uf=np.vstack(uf) if uf else np.zeros((0,3,2));n=len(Pg);rap=np.r_[rap,np.zeros(n-n0g,int)]
    if n>n0g:rap[n0g:]=rap[:n0g][cKDTree(Pg[:n0g]).query(Pg[n0g:])[1]]
    Iw=np.vstack([Ig[buo],Fn]);E=np.unique(np.sort(np.vstack([Iw[:,[0,1]],Iw[:,[1,2]],Iw[:,[2,0]]]),1),axis=0);le=np.linalg.norm(Pg[E[:,0]]-Pg[E[:,1]],axis=1)
    # ---- pesi: quanto un punto e' braccio, gamba o busto si decide camminando sulla pelle
    wn=wg.copy();info=[];T_=[0,16,1,2,3];qu={}
    def dseg(a,b):u=b-a;q=np.clip((Pg-a)@u/(u@u),0,1);return np.linalg.norm(Pg-a-q[:,None]*u,axis=1),q
    cx=(J[4][0]+J[7][0])/2
    for i in(4,7):
        S,Eb,Wr=J[i],J[i+1],J[i+2];sg=np.sign(S[0]-cx);ax=nz(Eb-S);la=np.linalg.norm(Eb-S);t=(Pg-S)@ax/la;d1,_=dseg(S,Eb);d2,_=dseg(Eb,Wr+nz(Wr-Eb)*14);da=np.minimum(d1,d2);arm=wg[:,GA[i]].sum(1)
        # raggio del braccio (o della manica) misurato sul lato esterno, dove non c'e' il busto
        c_ax=S+np.clip(t,0,1)[:,None]*(Eb-S);fu=((Pg-c_ax)[:,0]*sg>0)&(arm>.7);ra1=np.quantile(d1[fu&(t>.45)&(t<.95)],.75) if (fu&(t>.45)&(t<.95)).sum()>10 else 9.;t2=(Pg-Eb)@nz(Wr-Eb)/np.linalg.norm(Wr-Eb);m=(arm>.7)&(t2>.1)&(t2<.9);ra2=np.quantile(d2[m],.7) if m.sum()>10 else 7.
        ra=np.where(d1/ra1<d2/ra2,ra1,ra2);rel=np.minimum(d1/ra1,d2/ra2);lat=(Pg[:,0]-cx)*sg;sx=abs(S[0]-cx)
        co=((t>.50)|(t2>.05))&(rel<1.35)&(lat>sx*.75)&(arm>.25);bu=(lat<sx*.60)&(arm<.97)|((t>.30)&(rel>1.75))|(rel>2.6)|(Pg[:,1]>S[1]+ra1*1.9);ma_=(t2>.75)&(arm>.5)|((t>.55)|(t2>-.05))&(arm>.9)&(rel<2.4)&(lat>sx*.9);bu&=~ma_;co=(co&~bu)|ma_
        # isolotti staccati (borse, mantelle, code): restano di chi sono oggi
        l=componenti(np.ones(n,bool),E,n);_s=np.bincount(l,weights=(co|bu)*1.);solo=_s[l]==0;co|=solo&(arm>.5);bu|=solo&(arm<=.5)
        a_=armonica(E,n,co|bu,np.where(co,1.,0.),le);qu[i]=sm(a_,.06,.94);info.append(f'{i}:r{ra1:.0f}/{ra2:.0f}')
    mx=(J[10][0]+J[13][0])/2;hy=(J[10][1]+J[13][1])/2;ky=(J[11][1]+J[14][1])/2;fa_=(Pg[:,1]<hy-32)&(Pg[:,1]>hy-46)&(np.abs(Pg[:,0]-mx)<4);gonna=id in('nives','olaf','ciro','cerotti','bislacco','colombella') or fa_.sum()>6 and np.ptp(np.quantile(Pg[fa_,2],[.1,.9]))>16
    for i in(10,13):
        if gonna:info.append('gonna') if i==10 else 0;continue
        S=J[i];sg=np.sign(S[0]-mx);leg=wg[:,GL[i]].sum(1);co=(Pg[:,1]<hy-34)&((Pg[:,0]-mx)*sg>1.5);bu=(Pg[:,1]>hy+7)|((Pg[:,0]-mx)*sg<-2)&(Pg[:,1]<hy-12)
        vec=(Pg[:,1]<hy-5)&(leg+wg[:,GL[23-i]].sum(1)<.35);bu|=vec;co&=~vec   # code di giacca, mantelli
        a_=armonica(E,n,co|bu,np.where(co,1.,0.),le);qu[i]=sm(a_,.05,.95);qu[i][vec]=np.nan
    tot=np.zeros(n);gr=np.zeros((n,56));tocca=np.zeros(n,bool)
    for i,q in qu.items():
        G_=GA.get(i) or GL[i];v=np.isfinite(q)&((q>.001)|(wg[:,G_].sum(1)>.02));q=np.nan_to_num(q)
        if i in GA:
            S,Eb,Wr=J[i],J[i+1],J[i+2];u=nz(nz(Eb-S)+nz(Wr-Eb));d=(Pg-Eb)@u;r=7.;k5=sm(d,-r,r*.9);di=wg[:,GA[i][1:]].copy();z=di.sum(1)<.05;di[z]=0;di[z,0]=1;di/=di.sum(1,keepdims=True);near=d<r*1.5;di[near]=0;di[near,0]=1;p=np.zeros((n,56));p[:,i]=1-k5;p[:,GA[i][1:]]+=di*k5[:,None]
        else:
            K_=J[i+1];u=nz(nz(K_-J[i])+nz(J[i+2]-K_));d=(Pg-K_)@u;k5=sm(d,-9,8);di=wg[:,[i+1,i+2]].copy();z=di.sum(1)<.05;di[z]=[1,0];di/=di.sum(1,keepdims=True);di[d<12]=[1,0];p=np.zeros((n,56));p[:,i]=1-k5;p[:,[i+1,i+2]]+=di*k5[:,None]
        gr+=p*(q*v)[:,None];tot+=q*v;tocca|=v;wn[np.ix_(v,G_)]=0
    tg=wg[:,T_].copy();po=tg.sum(1)<.12
    if po.any() and (~po).any():d,jj=cKDTree(Pg[~po]).query(Pg[po],k=4);tg[po]=tg[~po][jj].mean(1)
    tg/=tg.sum(1,keepdims=True)+1e-9;al_=np.setdiff1d(np.arange(56),T_);resto=wn[:,al_].sum(1);v=tocca;wn[np.ix_(v,T_)]=tg[v]*np.clip(1-np.minimum(tot,1)-resto,0,1)[v][:,None];wn[v]+=gr[v]/np.maximum(tot,1)[v][:,None];wn/=wn.sum(1,keepdims=True)+1e-9
    # cuciture morbide fra zone toccate e no
    Am=sp.coo_matrix((np.ones(len(E)*2),(np.r_[E[:,0],E[:,1]],np.r_[E[:,1],E[:,0]])),(n,n)).tocsr();Dm=sp.diags(1/np.maximum(np.asarray(Am.sum(1)).ravel(),1))@Am;mano=np.clip(wg[:,20:50].sum(1)*3,0,1)[:,None]
    for _ in range(3):wn=wn*(.5+.5*mano)+(Dm@wn)*(.5-.5*mano)
    wn/=wn.sum(1,keepdims=True);s1=stira(P,wn[g],I,B)
    if giro<2:
        # i lembi che uniscono braccio e fianco, o le due gambe, si tagliano e il vuoto si richiude con pelle nuova
        c=P[I].mean(1);lim=3.2 if giro==0 else 3.6;zo=np.zeros(len(I),bool)
        for i in(4,7):zo|=(c[:,1]<J[i][1]-9)&(c[:,1]>150)&(np.linalg.norm(c-J[i],axis=1)<75)&((c[:,0]-cx)*np.sign(J[i][0]-cx)>abs(J[i][0]-cx)*.45)&(wg[g[I]][:,:,GA[i][2:]].sum(2).max(1)<.3)
        if not gonna:zo|=(c[:,1]<hy-2)&(c[:,1]>hy-60)&(np.abs(c[:,0]-mx)<22)
        b=(s1>lim)&zo;vb=np.zeros(n,bool);vb[g[I[b]].ravel()]=1;b|=zo&(vb[g[I]].sum(1)>=2)&(s1>2.)
        # brandelli isolati
        Ir=g[I[~b]];Er=np.vstack([Ir[:,[0,1]],Ir[:,[1,2]]]);l=componenti(np.ones(n,bool),Er,n);nt=np.bincount(l[Ir[:,0]],minlength=l.max()+1);br_=np.zeros(len(I),bool);br_[~b]=(nt[l[Ir[:,0]]]<70)&zo[~b];b|=br_
        for _ in range(5):
            f=g[I[~b]];e=np.vstack([f[:,[0,1]],f[:,[1,2]],f[:,[2,0]]]);_,i_,c_n=np.unique(np.sort(e,1),axis=0,return_inverse=True,return_counts=True);bo=(c_n[i_.ravel()]==1).reshape(3,-1).sum(0);k_=np.flatnonzero(~b);den=(bo>=2)&zo[k_]
            if not den.any():break
            b[k_[den]]=1
        if id=='piumino':
            lt=np.abs(c[:,0]-cx)/abs(J[4][0]-cx);wb=wn[g[I]].mean(1)[:,GA[4]+GA[7]].sum(1)
            b|=(wb<.5)&(lt>LT)&(c[:,1]<J[4][1]-35)&(c[:,1]>60)
            f=g[I];l=componenti(np.ones(n,bool),np.vstack([f[:,[0,1]],f[:,[1,2]]]),n);nt=np.bincount(l[f[:,0]],minlength=l.max()+1);b|=(nt[l[f[:,0]]]<400)&(wn[g[I]].mean(1)[:,[6,9,50,51]+list(range(20,50))].sum(1)>.3)
        # lembi sottili che pendono dal taglio: via tutto cio' che e' piu' stretto di due dita
        zt=np.zeros(len(I),bool)
        for i in(4,7):zt|=(c[:,1]<J[i][1]+6)&(c[:,1]>138)&(np.linalg.norm(c-J[i],axis=1)<100)&((c[:,0]-cx)*np.sign(J[i][0]-cx)>abs(J[i][0]-cx)*.4)&(wg[g[I]][:,:,GA[i][2:]].sum(2).max(1)<.35)
        from scipy.sparse.csgraph import dijkstra
        for _ in range(2):
            k_=np.flatnonzero(~b);f=g[I[k_]];e=np.vstack([f[:,[0,1]],f[:,[1,2]],f[:,[2,0]]]);es=np.sort(e,1);_,i_,c_n=np.unique(es,axis=0,return_inverse=True,return_counts=True);bv=np.unique(e[c_n[i_.ravel()]==1]);zv=np.zeros(n,bool);zv[g[I[zt]].ravel()]=1;bv=bv[zv[bv]]
            if not len(bv):break
            le_=np.linalg.norm(Pg[es[:,0]]-Pg[es[:,1]],axis=1)+1e-3;M=sp.coo_matrix((le_,(es[:,0],es[:,1])),(n,n)).tocsr();M.data[:]=M.data;M=M.minimum(M) if False else sp.coo_matrix((np.ones(0),(np.zeros(0,int),np.zeros(0,int))),(n,n)).tocsr()+sp.csr_matrix((le_/np.maximum(np.bincount(i_.ravel())[i_.ravel()],1),(es[:,0],es[:,1])),(n,n))
            R_=8.;d=dijkstra(M,directed=False,indices=bv,min_only=True,limit=R_*3);ero=(d[f].max(1)<R_);nu=np.unique(f[~ero]);d2=dijkstra(M,directed=False,indices=nu,min_only=True,limit=R_*3);via_=ero&(d2[f].min(1)>R_*.9)&zt[k_]
            if not via_.any():break
            b[k_[via_]]=1
        v2=np.zeros(len(leggi(id)[5]),bool) if via is None else via.copy();k=np.flatnonzero(~v2);v2[k[b]]=1
        if b.any():return ripara(id,v2,giro+1)
    # ---- scrittura
    P2=np.vstack([P,Pg[Fn.ravel()]]);w2=np.vstack([wn[g],wn[Fn.ravel()]]);nn=np.zeros((n,3));f=Iw;fa=np.cross(Pg[f[:,1]]-Pg[f[:,0]],Pg[f[:,2]]-Pg[f[:,0]])
    for q in range(3):np.add.at(nn,f[:,q],fa)
    N=np.where(bor[g][:,None],nz(nn)[g],N)
    N2=np.vstack([N,nz(nn)[Fn.ravel()]]);rg=np.random.RandomState(1);U2=np.vstack([U,np.clip(uf.reshape(-1,2),0,1)]);I2=np.vstack([I,np.arange(len(Fn)*3).reshape(-1,3)+len(P)]);X2=None if X is None else np.vstack([X,X[rap[Fn.ravel()]]])
    if id=='piumino' and len(Fn):
        # ciuffi veri: pezzi del pelo della pancia ripiantati sulle parti nuove, all'ingiu'
        q_=Pg[Fn].mean(1);nq=nz(nz(nn)[Fn].mean(1));sc=[];li=np.full(len(q_),1e9);p0=0
        while len(sc)<420:
            sc.append(p0);li=np.minimum(li,np.linalg.norm(q_-q_[p0],axis=1));p0=li.argmax()
            if li[p0]<4.6:break
        pa=np.flatnonzero((c_of:=P[I].mean(1))[:,1]>0);co3=P[I].mean(1);NF=nz(np.cross(P[I[:,1]]-P[I[:,0]],P[I[:,2]]-P[I[:,0]]));cx_=(J[4][0]+J[7][0])/2;F0_=np.flatnonzero((np.abs(co3[:,0]-cx_)<24)&(co3[:,1]>110)&(co3[:,1]<165)&(co3[:,2]>J[1][2]+12));rg=np.random.RandomState(4);tz=cKDTree(co3);nP,nN,nU,nW,nI=[],[],[],[],[];b0=len(P2)
        def base_(n_):
            d=np.array([0,-1.,0]);d=d-n_*(d@n_);d=d/np.linalg.norm(d) if np.linalg.norm(d)>.1 else nz(np.cross(n_,[1.,0,0]));return np.stack([np.cross(d,n_),d,n_])
        for z_ in sc:
            if wn[Fn[z_]].mean(0)[[6,9,50,51]+list(range(20,50))].sum()>.25:continue
            src=co3[F0_[rg.randint(len(F0_))]];ff=np.array(tz.query_ball_point(src,7.5));n_=nz(NF[ff].mean(0));A_=base_(n_);B_=base_(nq[z_]);vv,iv=np.unique(I[ff],return_inverse=True);X_=(P[vv]-src)@A_.T;X_[:,2]-=np.median(X_[:,2])-.5;X_[:,2]-=np.clip(np.hypot(X_[:,0],X_[:,1])-3,0,9)*.42
            nP.append(q_[z_]+X_@B_);nN.append((N[vv]@A_.T)@B_);nU.append(U[vv]);nW.append(np.repeat(wn[Fn[z_]].mean(0)[None],len(vv),0));nI.append(iv.reshape(-1,3)+b0);b0+=len(vv)
        nX=sum(map(len,nP));P2=np.vstack([P2]+nP);N2=np.vstack([N2]+nN);U2=np.vstack([U2]+nU);w2=np.vstack([w2]+nW);I2=np.vstack([I2]+nI);X2=None if X2 is None else np.vstack([X2,np.repeat(X2[-1:],nX,0)]);print('ciuffi',len(sc),nX,len(I2))
    TV.salva();scrivi(id,H,P2,N2,U2,w2,I2,X2);s2=stira(P2,w2,I2,B);print(id,'buchi',fatti,'facce nuove',len(Fn),'strappi >3: prima',int((s0>3).sum()),'dopo',int((s2>3).sum()),'>5',int((s0>5).sum()),int((s2>5).sum()),'tolte',0 if via is None else int(via.sum()),' '.join(info),flush=True)
if __name__=='__main__':
    import traceback
    for id in sys.argv[1:]:
        try:ripara(id)
        except Exception as e:print('KO',id,repr(e)[:200],traceback.format_exc().splitlines()[-3][:160],flush=True)
