# attrezzi: suddivisione liscia, taglio lungo una linea, orli
import numpy as np,scipy.sparse as sp
nz=lambda a:a/(np.linalg.norm(a,axis=-1,keepdims=True)+1e-9)
def cc(Q,nv):
    """Catmull-Clark: matrice S (nuovi x vecchi) e facce nuove; Q facce a 4 (triangoli = ultimo ripetuto). ritorna S,Fq,(angoli per le uv)"""
    nf=len(Q);tri=Q[:,3]==Q[:,2];fp=np.full((nf,4),.25);fp[tri]=[1/3,1/3,1/6,1/6]
    FP=sp.coo_matrix((fp.ravel(),(np.repeat(np.arange(nf),4),Q.ravel())),(nf,nv)).tocsr()
    e=np.stack([Q,np.roll(Q,-1,1)],2).reshape(-1,2);fe=np.repeat(np.arange(nf),4);ok=e[:,0]!=e[:,1];es=np.sort(e,1);u,inv=np.unique(es[ok],axis=0,return_inverse=True);inv=inv.ravel();ne=len(u);EI=np.full(len(e),-1);EI[ok]=inv;EI=EI.reshape(nf,4);cn=np.bincount(inv,minlength=ne)
    M=sp.coo_matrix((np.full(2*ne,.5),(np.r_[np.arange(ne),np.arange(ne)],u.T.ravel())),(ne,nv)).tocsr();EF=sp.coo_matrix((1/cn[inv],(inv,fe[ok])),(ne,nf)).tocsr()@FP;b=cn!=2;D=sp.diags((~b)*.5);EP=D@M+D@EF+sp.diags(b*1.)@M
    n=np.bincount(u.ravel(),minlength=nv).astype(float);bv=np.zeros(nv,bool);bv[u[b].ravel()]=1;VF=sp.coo_matrix((np.ones(ok.sum()),(e[ok][:,0],fe[ok])),(nv,nf)).tocsr();k=np.asarray(VF.sum(1)).ravel();VF=sp.diags(1/np.maximum(k,1))@VF@FP;VE=sp.coo_matrix((np.ones(2*ne),(u.T.ravel(),np.r_[np.arange(ne),np.arange(ne)])),(nv,ne)).tocsr();VM=sp.diags(1/np.maximum(n,1))@VE@M
    ii=sp.diags(((~bv)&(n>2))*1.);n_=np.maximum(n,3);VP=ii@(sp.diags(1/n_)@VF+sp.diags(2/n_)@VM+sp.diags((n_-3)/n_))
    ub=u[b];VB=sp.coo_matrix((np.ones(2*len(ub)),(np.r_[ub[:,0],ub[:,1]],np.r_[ub[:,1],ub[:,0]])),(nv,nv)).tocsr();kb=np.asarray(VB.sum(1)).ravel();cb=(kb==2);VP=VP+sp.diags(cb*.75)+sp.diags(cb*.125)@VB;re=(~cb)&~((~bv)&(n>2));VP=VP+sp.diags(re*1.)
    S=sp.vstack([VP,EP,FP]).tocsr();fq=[];co=[]
    for i in range(4):
        j=(i-1)%4;jj=np.where(tri&(i==0),2,j);kp=~(tri&(i==3));a=EI[:,i].copy();p=EI[np.arange(nf),jj].copy();
        if i==0:p=np.where(tri,EI[:,3],p);jj=np.where(tri,3,j)
        # nel triangolo il lato 2-3 e' vuoto: l'angolo 2 usa il lato 3
        if i==2:a=np.where(tri,EI[:,3],a)
        fq.append(np.stack([Q[:,i],nv+a,nv+ne+np.arange(nf),nv+p],1)[kp]);co.append((np.flatnonzero(kp),i))
    return S,np.vstack(fq),co
def uv4(co,U,tri):
    out=[];c=U.mean(1);c[tri]=U[tri][:,:3].mean(1)
    for f,i in co:
        t=tri[f];nx=np.where(t&(i==2),0,(i+1)%4);pr=np.where(t&(i==0),2,(i-1)%4);a=U[f,i];out.append(np.stack([a,(a+U[f,nx])/2,c[f],(a+U[f,pr])/2],1))
    return np.vstack(out)
def salda(F,U):
    """facce (n,3) + uv per angolo -> vertici unici (indice posizione, uv)"""
    k=np.c_[F.ravel(),np.round(U.reshape(-1,2)*1e5)].astype(np.int64);u,ix,inv=np.unique(k,axis=0,return_index=True,return_inverse=True);return F.ravel()[ix],U.reshape(-1,2)[ix],inv.ravel().reshape(-1,3)
def taglia(A,F,val,seg=False):
    """tiene val>0. A: attributi per vertice, interpolati sul bordo. Ritorna A,F e i segmenti di bordo"""
    s=val[F]>0;c=s.sum(1);nA=[A];nF=[F[c==3]];sg=[];n0=len(A);ed={};ex=[]
    def cut(a,b):
        k=(min(a,b),max(a,b))
        if k not in ed:t=val[k[0]]/(val[k[0]]-val[k[1]]);ed[k]=n0+len(ex);ex.append(A[k[0]]*(1-t)+A[k[1]]*t)
        return ed[k]
    f2=[]
    for f in F[(c==1)|(c==2)]:
        i=[int(x) for x in f];p=[val[x]>0 for x in i];n=sum(p);k=p.index(n==1);a,b,d=i[k],i[(k+1)%3],i[(k+2)%3];x,y=cut(a,b),cut(a,d)
        if n==1:f2.append([a,x,y]);sg.append((x,y))
        else:f2+=[[x,b,d],[x,d,y]];sg.append((y,x))
    if ex:nA.append(np.array(ex));nF.append(np.array(f2))
    A=np.vstack(nA);F=np.vstack(nF);u,inv=np.unique(F,return_inverse=True);m=np.full(len(A),-1);m[u]=np.arange(len(u));sg=m[np.array(sg)] if sg else np.zeros((0,2),int);return A[u],inv.ravel().reshape(-1,3),sg
def anelli(A,sg):
    from scipy.spatial import cKDTree as T_;from scipy.sparse.csgraph import connected_components as cc_;u=np.unique(sg);pr=T_(A[u,:3]).query_pairs(.03,output_type='ndarray');lb=cc_(sp.coo_matrix((np.ones(len(pr)),(pr[:,0],pr[:,1])),(len(u),)*2),False)[1];inv=np.zeros(len(A),int);inv[u]=lb;from collections import defaultdict
    ad=defaultdict(dict)
    for a,b in sg:
        i,j=inv[a],inv[b]
        if i!=j:ad[i][j]=a;ad[j][i]=b
    # via i vicoli ciechi, poi ogni anello
    fo=[k for k in ad if len(ad[k])==1]
    out=[];vis=set()
    for s0 in fo+list(ad):
        if s0 in vis:continue
        L=[];c=s0;pr_=None
        while c not in vis:
            vis.add(c);L.append(next(iter(ad[c].values())));nx_=[k for k in ad[c] if k not in vis]
            if not nx_:break
            if len(nx_)>1 and pr_ is not None:
                d=A[L[-1],:3]-A[pr_,:3];nx_.sort(key=lambda k:-float((A[next(iter(ad[k].values())),:3]-A[L[-1],:3])@d))
            pr_=L[-1];c=nx_[0]
        if len(L)>6:out.append((np.array(L),bool(np.linalg.norm(A[L[0],:3]-A[L[-1],:3])<4)))
    return out
def orlo(A,L,chiuso,N,larg,alt,passo=1.2,lati=8,giri=4,fuori=.0):
    """fettuccia arrotondata lungo il bordo. A[:, :3] posizioni; N normali; ritorna attributi, normali, facce"""
    X=np.c_[A[L],N[L]];
    if chiuso:X=np.vstack([X,X[:1]])
    d=np.r_[0,np.cumsum(np.linalg.norm(np.diff(X[:,:3],axis=0),axis=1))];n=max(8,int(d[-1]/passo));t=np.linspace(0,d[-1],n+1)[:-1] if chiuso else np.linspace(0,d[-1],n)
    X=np.stack([np.interp(t,d,X[:,i]) for i in range(X.shape[1])],1)
    for _ in range(giri):
        if chiuso:X=(np.roll(X,1,0)+2*X+np.roll(X,-1,0))/4
        else:X[1:-1]=(X[:-2]+2*X[1:-1]+X[2:])/4
    P=X[:,:3];n_=nz(X[:,-3:]);T=nz(np.roll(P,-1,0)-np.roll(P,1,0)) if chiuso else nz(np.gradient(P,axis=0));b=nz(np.cross(T,n_));n_=nz(np.cross(b,T));a=np.linspace(0,2*np.pi,lati,endpoint=False);m=len(P)
    c,s=np.cos(a),np.sin(a);V=P[:,None]+b[:,None]*(c*larg)[None,:,None]+n_[:,None]*(s*alt+fuori)[None,:,None];NN=nz(b[:,None]*(c/larg)[None,:,None]+n_[:,None]*(s/alt)[None,:,None]);B=np.repeat(X[:,:-3],lati,0);B[:,:3]=V.reshape(-1,3);i=np.arange(m if chiuso else m-1)[:,None];j=np.arange(lati)[None];i2=(i+1)%m;j2=(j+1)%lati;q=lambda i,j:(i*lati+j).ravel();F=np.stack([q(i,j),q(i2,j),q(i2,j2),q(i,j),q(i2,j2),q(i,j2)],1).reshape(-1,3);NN=NN.reshape(-1,3)
    f=np.cross(B[F[:,1],:3]-B[F[:,0],:3],B[F[:,2],:3]-B[F[:,0],:3]);
    if (f*NN[F[:,0]]).sum()<0:F=F[:,::-1]
    return B,NN,F
