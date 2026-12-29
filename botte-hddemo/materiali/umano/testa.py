# Testa di Bruno sul volto da scansioni ICT (MIT): identita' cercata sui 468 punti, poi piccolo ritocco liscio
exec(open('fondi.py').read().split("# --- adattamento: la pelle")[0])
from scipy.interpolate import RBFInterpolator
ID='ICT-FaceKit/FaceXModel/';
def obj(n):
    return np.array([[float(x) for x in l.split()[1:4]] for l in open(ID+n+'.obj') if l[:2]=='v '])
def neutro():
    f=[];VTi=[]
    for l in open(ID+'generic_neutral_mesh.obj'):
        if l[:3]=='vt ':VTi.append([float(x) for x in l.split()[1:3]])
        elif l[:2]=='f ':q=[tuple(int(z)-1 for z in x.split('/')[:2]) for x in l.split()[1:]];f.append(q)
    return np.array(VTi),f
if not os.path.exists('ict.npz'):
    N0i=obj('generic_neutral_mesh');I_=np.stack([obj(f'identity{i:03d}')-N0i for i in range(30)]);UVi,fq=neutro();tq=[];pol=[]
    for k,q in enumerate(fq):
        for i in range(1,len(q)-1):tq.append([q[0],q[i],q[i+1]]);pol.append(k)
    names=sorted(x[:-4] for x in os.listdir(ID) if x.endswith('.obj') and not x.startswith(('identity','generic')));np.savez('ict.npz',N=N0i,I=I_.astype('f4'),UV=UVi,T=np.array(tq),pol=np.array(pol),EN=names,E=np.stack([obj(k)-N0i for k in names]).astype('f4'))
Z=np.load('ict.npz');Ni=Z['N'];Ii=Z['I'].astype(float);Ti=Z['T'];Tp=Ti[:,:,0]
FA=np.flatnonzero(Tp.max(1)<11248);EYL,EYR=np.arange(21451,23021),np.arange(23021,24591)
def lm(P,k0):
    # punti del viso visti sul modello ICT
    Fa=np.vstack([Tp[(Tp.max(1)<11248)],Tp[(Tp.min(1)>=21451)&(Tp.max(1)<24591)],Tp[(Tp.min(1)>=25351)]]).astype(np.int32);Nn=norm(P,Fa);c=np.array([.80,.58,.46])*255*(.35+.75*np.clip(Nn@nz(np.array([-.3,.5,.8])),0,1))[:,None]
    for a,b_ in((21451,22221),(23021,23791)):c[a:b_]=[225,222,218]
    for a,b_ in((22221,23021),(23791,24591)):c[a:b_]=[50,34,28]
    c[25351:]=[30,20,16];fx,fy=0,P[EYL].mean(0)[1]-2.6*k0;l=23.*k0
    for _ in range(3):
        m=576;k=m/l;X=((P[:,0]-fx)*k+m/2).astype(np.float32);Y=(m/2-(P[:,1]-fy)*k).astype(np.float32);z=(400-P[:,2]).astype(np.float32);I=np.full((m,m),-1,np.int32);ZZ=np.full((m,m),1e9,np.float32);Bq=np.zeros((m,m,2),np.float32);L.vista(len(Fa),p_(Fa),p_(X),p_(Y),p_(z),m,m,p_(I),p_(ZZ),p_(Bq));M=I>=0;f=Fa[I[M]];bb=Bq[M];ww=np.stack([1-bb.sum(1),bb[:,0],bb[:,1]],1);im=np.full((m,m,3),120,np.float32);im[M]=np.einsum('nk,nkc->nc',ww,c[f])
        x=cv2.resize(im,(192,192),interpolation=cv2.INTER_AREA)/255.;it.set_tensor(it.get_input_details()[0]['index'],x.astype(np.float32)[None]);it.invoke();o=[it.get_tensor(d['index']).ravel() for d in it.get_output_details()];q=[u for u in o if u.size==1404][0].reshape(468,3);pr=[float(u[0]) for u in o if u.size==1][0];q=np.stack([fx+(q[:,0]-96)*l/192,fy-(q[:,1]-96)*l/192],1);lo,hi=q.min(0),q.max(0);fx,fy=(lo+hi)/2;l=float(max(hi-lo)*1.5)
    return q,pr,im
qi,pr,im=lm(Ni,1.);print('ICT volto',round(pr,2));cv2.imwrite('lmi.png',im[:,:,::-1])
Nn=norm(Ni,Tp[FA]);oki=np.zeros(len(Ni),bool);oki[:9409]=1;id_=np.flatnonzero(oki&(Nn[:,2]>.05));t=cKDTree(Ni[id_][:,:2]);d,j=t.query(qi,k=8);z=np.where(d<np.maximum(d[:,:1]+.25,.25),Ni[id_][j][:,:,2],-1e9);ii=id_[j[np.arange(468),z.argmax(1)]]
# identita': minimi quadrati alternati
lab468=[61,185,40,39,37,0,267,269,270,409,291,375,321,405,314,17,84,181,91,146,78,191,80,81,82,13,312,311,310,415,308,324,318,402,317,14,87,178,88,95]
wz=np.full(468,.25);wx=np.ones(468);wx[BAF]=.5;wz[BAF]=0;occhi_=[33,133,159,145,263,362,386,374,160,158,144,153,385,387,380,373];wx[occhi_]=2
top_=int(np.argmax(np.where(np.arange(len(Ni))<11248,Ni[:,1],-99)));nuc=int(np.argmin(np.where((np.arange(len(Ni))<11248)&(Ni[:,1]>4),Ni[:,2],99)));ear=[int(np.argmax(np.where((np.arange(len(Ni))<9409),s_*Ni[:,0],-99))) for s_ in(1,-1)];n_o=len(ii)
ii=np.r_[ii,top_,nuc,ear];bersaglio=np.vstack([bersaglio,[viso[1][0],295.5,0],[viso[1][0],0,-26.],[viso[1][0]+18.6,0,0],[viso[1][0]-18.6,0,0]])
w3=np.vstack([np.stack([wx,wx,wz],1),[[0,3,0],[0,0,2],[3,0,0],[3,0,0]]]);al=np.zeros(30);
for g_ in range(25):
    S=Ni[ii]+np.einsum('i,ivc->vc',al,Ii[:,ii]);ww=np.r_[w3[:n_o].mean(1),0,0,0,0];am,bm=(S*ww[:,None]).sum(0)/ww.sum(),(bersaglio*ww[:,None]).sum(0)/ww.sum();U_,S_,Vt=np.linalg.svd(((bersaglio-bm)*ww[:,None]).T@(S-am));Ri=U_@np.diag([1,1,np.sign(np.linalg.det(U_@Vt))])@Vt;kr=S_.sum()/((S-am)**2*ww[:,None]).sum()
    A=np.einsum('ab,ivb->iva',Ri*kr,Ii[:,ii]);A_=(A*np.sqrt(w3)).reshape(30,-1).T;y=((bersaglio-bm-(Ni[ii]-am)@Ri.T*kr)*np.sqrt(w3)).ravel();al=np.linalg.solve(A_.T@A_+np.eye(30)*4,A_.T@y)
Q=lambda X:(X-am)@Ri.T*kr+bm
Pi=Q(Ni+np.einsum('i,ivc->vc',al,Ii));print('scala',kr.round(3),'pesi',al.round(1),'scarto',np.abs(Pi[ii]-bersaglio).mean(0).round(2))
# ritocco liscio, solo di fronte
r_=(bersaglio-Pi[ii])*np.array([.75,.75,.12]);r_[BAF,2]=0;r_=r_[:n_o];ii=ii[:n_o];bersaglio=bersaglio[:n_o];u_,k_=np.unique(ii,return_index=True);rb=RBFInterpolator(Pi[u_],r_[k_],kernel='gaussian',epsilon=1/9.,smoothing=6.,neighbors=None,degree=-1);Pi=Pi+rb(Pi)
print('dopo',np.abs(Pi[ii]-bersaglio).mean(0).round(2));# tratti piu' virili: mandibola e mento larghi, arcata delle sopracciglia, zigomi, labbra sottili, solchi del viso
Lq=Pi[ii].copy();mx=Lq[1][0];virile=[]
def spingi(X,k,d,r):
    for i in np.atleast_1d(k):
        c=Lq[i];s_=np.sign(c[0]-mx) if abs(c[0]-mx)>.8 else 0;X=X+np.exp(-(((X-c)/r)**2).sum(1))[:,None]*np.array([d[0]*s_,d[1],d[2]])
    return X
Sg=np.arange(len(Pi))
for k,d,r in(([172,397],[1.5,-.5,.5],[5,5,6]),([150,379],[1.0,-.7,.4],[4,4,5]),([148,377],[.9,-.6,.5],[3.5,3.5,4]),([152],[0,-1.0,1.0],[4.5,3.5,4]),([63,293],[.1,-.35,.75],[4,1.8,4]),([66,296],[0,-.45,.80],[3,1.7,4]),([9],[0,-.2,.5],[3,2.5,4]),([116,345],[.5,.2,.5],[3.5,2.5,4]),([205,425],[-.35,0,-.45],[3.2,3.5,4]),([195],[0,.1,.55],[1.8,2.4,4]),([98,327],[.35,0,0],[1.6,1.6,3])):Pi=spingi(Pi,k,d,np.array(r,float))
# labbra
bo=(Lq[13]+Lq[14])/2;hw_=abs(Lq[61][0]-Lq[291][0])/2;kl=np.exp(-((Pi[:,0]-mx)/(hw_*1.05))**4-((Pi[:,1]-bo[1])/2.6)**4)*(Pi[:,2]>bo[2]-5);kl[11248:21451]*=.0;Pi[:,1]-=(Pi[:,1]-bo[1])*.20*kl;Pi[:,2]-=.35*kl
# solchi: naso-labbra, sotto gli occhi, fra le sopracciglia
def solco(X,a,b_,pr,r):
    u=b_-a;l=np.linalg.norm(u);u=u/l;t=np.clip((X-a)@u,0,l);d=np.linalg.norm((X-a-t[:,None]*u)*[1,1,.5],axis=1);X=X.copy();X[:,2]-=pr*np.exp(-(d/r)**2)*np.sin(np.pi*np.clip(t/l*.9+.05,0,1))*(np.arange(len(X))<9409);return X
for a_,b_ in((129,61),(358,291)):
    s_=np.sign(Lq[a_][0]-mx);Pi=solco(Pi,Lq[a_]+[s_*.5,.2,0],Lq[b_]+[s_*1.7,.2,-.5],.42,.75)
for a_ in(107,336):Pi=solco(Pi,Lq[a_]+[-np.sign(Lq[a_][0]-mx)*.6,-1.0,0],Lq[a_]+[-np.sign(Lq[a_][0]-mx)*.7,1.6,0],.28,.45)
for a_,b_ in((133,111),(362,340)):Pi=solco(Pi,Lq[a_]+[0,-1.4,0],Lq[b_]+[0,-.3,0],.25,.7)
yb=viso[105][1]+1;yt=Pi[:11248,1].max();cc=max(0,1-(300-yb)/(yt-yb));CR=lambda Y:np.where(Y>yb,yb+(Y-yb)*(1-cc*np.clip((Y-yb)/(yt-yb),0,1)),Y)
Pi[:,1]=CR(Pi[:,1]);print('cima',yt,cc)
ME=lambda X:X@Ri.T*kr
np.savez('testa.npz',P=Pi,ii=ii,A=Ri*kr,bers=bersaglio)
print('testa alta',Pi[:11248,1].min().round(1),Pi[:11248,1].max().round(1),'mento',viso[152].round(1),'larga',np.ptp(Pi[:9409,0]).round(1))
def vedi(P,Fa,cx,cy,l,ang,m=560,col=None):
    c_,s_=np.cos(ang),np.sin(ang);o=np.array([cx,0,J[3][2]+3]);R_=np.array([[c_,0,s_],[0,1,0],[-s_,0,c_]]);G_=(P-o)@R_.T;Fa=Fa.astype(np.int32);Nn=norm(G_,Fa);k=m/l;X=(G_[:,0]*k+m/2).astype(np.float32);Y=(m/2-(P[:,1]-cy)*k).astype(np.float32);z=(400-G_[:,2]).astype(np.float32);I=np.full((m,m),-1,np.int32);ZZ=np.full((m,m),1e9,np.float32);Bq=np.zeros((m,m,2),np.float32);L.vista(len(Fa),p_(Fa),p_(X),p_(Y),p_(z),m,m,p_(I),p_(ZZ),p_(Bq));M=I>=0;f=Fa[I[M]];bb=Bq[M];ww=np.stack([1-bb.sum(1),bb[:,0],bb[:,1]],1);im=np.full((m,m,3),90,np.float32);n_=nz(np.einsum('nk,nkc->nc',ww,Nn[f]));sh=(.25+.8*np.clip(n_@nz(np.array([-.5,.5,.7])),0,1)+.15*np.clip(n_@nz(np.array([.8,.1,.3])),0,1))[:,None];im[M]=np.clip(sh*(np.einsum('nk,nkc->nc',ww,col[f]) if col is not None else np.array([205,175,160])),0,255);return im.astype(np.uint8)
if not globals().get('MUTO'):
    TF_=Tp[(Tp.max(1)<11248)|((Tp.min(1)>=14062)&(Tp.max(1)<24591))|(Tp.min(1)>=25351)];cy=Pi[ii[1]][1]+3
    col=np.full((len(Pi),3),[205,175,160.]);col[21451:24591]=[230,225,220];col[22221:23021]=col[23791:24591]=[70,45,30];col[25351:]=[40,25,20]
    v=[vedi(sP,sI,viso[1][0],cy,46,a) for a in(0,.7)]+[vedi(Pi,TF_,viso[1][0],cy,46,a,col=col) for a in(0,.7,1.57)];cv2.imwrite('v.jpg',np.hstack(v)[:,:,::-1])
