# Bruno su un corpo umano vero: testa, collo, busto, braccia e mani dalla base CC0; vestiti e capelli dal modello di prima
import sys,ctypes,struct,cv2;sys.path.insert(0,'/home/claude/lav');import os;from corpo import *;from scipy.spatial import cKDTree;import scipy.sparse as sp,scipy.sparse.linalg as sl;from PIL import Image
from ai_edge_litert.interpreter import Interpreter
L=ctypes.CDLL('/home/claude/lav/ras.so');p_=lambda a:a.ctypes.data_as(ctypes.c_void_p);nz=lambda a:a/(np.linalg.norm(a,axis=-1,keepdims=True)+1e-9);LOT='/home/claude/prova3d/lott/'
# --- modello di prima
b=open('/home/claude/base/orig/bruno.bin','rb').read();hl=struct.unpack('<I',b[:4])[0];H=json.loads(b[4:4+hl]);n=H['nv'];o=4+hl;a4=lambda x:(x+3)&~3
sP=np.frombuffer(b,'<i2',n*3,o).reshape(-1,3)/80.;o=a4(o+n*6);sN=nz(np.frombuffer(b,'i1',n*4,o).reshape(-1,4)[:,:3]/127.);o+=n*4;sU=np.frombuffer(b,'<u2',n*2,o).reshape(-1,2);o+=n*4;sS=np.frombuffer(b,'u1',n*4,o).reshape(-1,4);o+=n*4;sW=np.frombuffer(b,'u1',n*4,o).reshape(-1,4);o+=n*4
sI=np.frombuffer(b,'<u2' if n<65536 else '<u4',H['ni'],o).reshape(-1,3).astype(int);o=a4(o+H['ni']*(2 if n<65536 else 4));sX=np.frombuffer(b,'u1',n*4,o).reshape(-1,4)
J=np.array(H['J']);viso=np.array(H['viso']);K=dict(np.load('/home/claude/base/bruno_k_ridotto.npz'));K['X']=(K['Xq']*K['s']+K['a']).astype(np.float32);kX,kk,kc=K['X'],K['k'],K['c'];st=np.arange(len(kX));kT=cKDTree(kX[st]);kk=kk[st];kc=kc[st].astype(np.float32)
vk=np.stack([(kk[kT.query(sP,k=5)[1]]==q).sum(1) for q in range(6)],1).argmax(1);sw=np.zeros((n,52),np.float32);[np.add.at(sw,(np.arange(n),sS[:,i]),sW[:,i]/255.) for i in range(4)]
# --- base nella posa del modello
hd=lambda k:testa(B,R[k],'head');nm=lambda *P:[nomi.index(k) for k in nomi if any(k.startswith(q) for q in P)]
sgn=1 if J[4][0]*hd('upperarm01.L')[0]>0 else -1;LR=['L','R'] if sgn>0 else ['R','L']
s=(J[4][1]-(J[10][1]+J[13][1])/2)/(hd('upperarm01.L')[1]-hd('upperleg01.L')[1]);col=lambda *i:WM[:,list(i)].sum(1)
def rot(a,b):a,b=nz(a),nz(b);v=np.cross(a,b);c=a@b;k=np.array([[0,-v[2],v[1]],[v[2],0,-v[0]],[-v[1],v[0],0]]);return np.eye(3)+k+k@k/(1+c+1e-9)
T=[];pt=(hd('upperarm01.L')+hd('upperarm01.R'))/2;qt=(J[4]+J[7])/2;sx=abs(J[4][0]-J[7][0])/abs(hd('upperarm01.L')[0]-hd('upperarm01.R')[0])
Sb=np.diag([sx,s,s*1.0]);res=np.ones(len(V))
gruppi={}
for h,(i,l) in enumerate(((4,LR[0]),(7,LR[1]))):
    a,b_,c=[hd(k+l) for k in('upperarm01.','lowerarm01.','wrist.')]
    M1=rot(b_-a,J[i+1]-J[i]);M2=rot(c-b_,J[i+2]-J[i+1])
    for M,p0,p1,q0,q1,ks in((M1,a,b_,J[i],J[i+1],['upperarm01.'+l,'upperarm02.'+l]),(M2,b_,c,J[i+1],J[i+2],['lowerarm01.'+l,'lowerarm02.'+l])):
        u=nz(p1-p0);f=np.linalg.norm(q1-q0)/np.linalg.norm(p1-p0);A=M@(s*1.05*(np.eye(3)-np.outer(u,u))+f*np.outer(u,u));w=col(*[nomi.index(k) for k in ks]);T.append((w,A,p0,q0));res-=w
    w=WM[:,[nomi.index(k) for k in nomi if k.endswith('.'+l) and(k.startswith('wrist') or k.startswith('metacarpal') or k.startswith('finger'))]].sum(1);T.append((w,M2*s*1.06,c,J[i+2]));res-=w
    gruppi[h]=(l,M2*s*1.06,c,J[i+2])
T.append((np.clip(res,0,1),Sb,pt,qt));D_=lambda X:sum(w[:,None]*((X-p)@A.T+q) for w,A,p,q in T)/sum(w for w,*_ in T)[:,None]
P0=D_(B)
# --- viso: gli stessi 468 punti su tutti e due
F3=np.array([[f[0],f[i],f[i+1]] for f,g in zip(F,G) if g=='body' for i in range(1,len(f)-1)]);uso=np.zeros(len(V),bool);uso[np.unique(F3)]=1
occ=[np.unique([i for f,g in zip(F,G) if g=='helper-%s-eye'%q for i in f]) for q in('l','r')];den=np.unique([i for f,g in zip(F,G) if g in('helper-upper-teeth','helper-lower-teeth') for i in f]);lin=np.unique([i for f,g in zip(F,G) if g=='helper-tongue' for i in f])
def norm(P,F):N=np.zeros_like(P);f=np.cross(P[F[:,1]]-P[F[:,0]],P[F[:,2]]-P[F[:,0]]);[np.add.at(N,F[:,i],f) for i in range(3)];return nz(N)
it=Interpreter('mp/r1.tflite');it.allocate_tensors()
def punti(P):
    Fa=np.vstack([F3]+[np.array([[f[0],f[i],f[i+1]] for f,g in zip(F,G) if g=='helper-%s-eye'%q for i in range(1,len(f)-1)]) for q in('l','r')]).astype(np.int32);N=norm(P,Fa);c=np.array([.80,.58,.46])*255*(.35+.75*np.clip(N@nz(np.array([-.3,.5,.8])),0,1))[:,None]
    for e in occ:ce=P[e].mean(0);r=np.linalg.norm(P[e][:,:2]-ce[:2],axis=1);fr=P[e][:,2]>ce[2];c[e]=np.where(((r<np.ptp(P[e][:,0])*.26)&fr)[:,None],[45,30,25],[225,222,218])
    te=P[occ[0]].mean(0)/2+P[occ[1]].mean(0)/2;fx,fy=te[0],te[1]-7;l=62.
    for _ in range(3):
        m=576;k=m/l;X=((P[:,0]-fx)*k+m/2).astype(np.float32);Y=(m/2-(P[:,1]-fy)*k).astype(np.float32);z=(400-P[:,2]).astype(np.float32);I=np.full((m,m),-1,np.int32);Z=np.full((m,m),1e9,np.float32);Bq=np.zeros((m,m,2),np.float32);L.vista(len(Fa),p_(Fa),p_(X),p_(Y),p_(z),m,m,p_(I),p_(Z),p_(Bq));M=I>=0;f=Fa[I[M]];bb=Bq[M];ww=np.stack([1-bb.sum(1),bb[:,0],bb[:,1]],1);im=np.full((m,m,3),120,np.float32);im[M]=np.einsum('nk,nkc->nc',ww,c[f])
        x=cv2.resize(im,(192,192),interpolation=cv2.INTER_AREA)/255.;it.set_tensor(it.get_input_details()[0]['index'],x.astype(np.float32)[None]);it.invoke();o=[it.get_tensor(d['index']).ravel() for d in it.get_output_details()];q=[u for u in o if u.size==1404][0].reshape(468,3);pr=[float(u[0]) for u in o if u.size==1][0];q=np.stack([fx+(q[:,0]-96)*l/192,fy-(q[:,1]-96)*l/192],1);lo,hi=q.min(0),q.max(0);fx,fy=(lo+hi)/2;l=float(max(hi-lo)*1.5)
    return q,pr,im
q,pr,im=punti(P0);cv2.imwrite('lm.png',im[:,:,::-1]);print('volto',round(pr,2),'lati',LR,'scala',round(s,2),round(sx,2))
def davanti(P,q,ok,N):
    id_=np.flatnonzero(ok&(N[:,2]>.05));t=cKDTree(P[id_][:,:2]);d,j=t.query(q,k=12);z=P[id_][j][:,:,2];z=np.where(d<np.maximum(d[:,:1]+1.2,1.2),z,-1e9);k=z.argmax(1);return id_[j[np.arange(len(q)),k]]
N0=norm(P0,F3);i0=davanti(P0,q,uso,N0);te=sw[:,3]>.4;i1=davanti(sP,viso,te,sN);bersaglio=np.c_[viso,sP[i1][:,2]];BAF=np.flatnonzero((np.abs(viso[:,0]-viso[1][0])<13)&(viso[:,1]<viso[2][1]+.6)&(viso[:,1]>viso[17][1]-1.5))
# --- adattamento: la pelle va sui punti del viso e sulla superficie di prima, restando liscia
E_=np.vstack([F3[:,[0,1]],F3[:,[1,2]],F3[:,[2,0]]]);nv=len(V);A=sp.coo_matrix((np.ones(len(E_)),(E_[:,0],E_[:,1])),(nv,nv)).tocsr();A=((A+A.T)>0).astype(float);Lp=sp.diags(np.asarray(A.sum(1)).ravel())-A;LL=Lp.T@Lp
testaW=col(*[i for i,k in enumerate(nomi) if k=='head' or k=='jaw' or any(k.startswith(z) for z in('neck','levator','oculi','orbicularis','oris','risorius','special','temporalis','tongue','eye'))]);manoW=sum(T[i][0] for i in(1,2,4,5));busto=1-testaW-manoW
# prima un allineamento della testa intera
a,b2=P0[i0],bersaglio;am,bm=a.mean(0),b2.mean(0);U_,S_,Vt=np.linalg.svd((b2-bm).T@(a-am));Rt=U_@np.diag([1,1,np.sign(np.linalg.det(U_@Vt))])@Vt;ks=S_.sum()/((a-am)**2).sum();k=np.clip(testaW*1.15-.1,0,1)[:,None];P1=P0*(1-k)+k*((P0-am)@Rt.T*ks+bm);print('testa scala',round(ks,2))
ofz=np.median(bersaglio[:,2]-P1[i0][:,2]);bersaglio[BAF,2]=P1[i0][BAF,2]+ofz*.6
aperto=np.array([13,14,82,87,312,317,81,178,311,402,80,88,310,318,191,95,415,324,78,308]);peso=np.ones(468);sopr=[70,63,105,66,107,336,296,334,293,300,46,53,52,65,55,285,295,282,283,276];peso[sopr]=.4
P=P1.copy();pel=vk==0;tp=cKDTree(sP[pel]);tt=cKDTree(sP);bafX=lambda X:(np.abs(X[:,0]-viso[1][0])<15)&(X[:,1]<viso[2][1]+1)&(X[:,1]>viso[17][1]-2)&(X[:,2]>J[3][2]+8)
for g_ in range(9):
    N=norm(P,F3);lam=[60,30,15,8,5,3,2,1.5,1.2][g_];W_=np.zeros(nv)+1e-6;Tg=P.copy();np.add.at(W_,i0,0)
    d,j=tp.query(P);cs=(sN[pel][j]*N).sum(1);ok=uso&(cs>.5)&(d<7)&(manoW<.5)&~bafX(P)&(~((np.abs(P[:,0]-viso[1][0])<30)&(np.abs(P[:,1]-viso[33][1])<4)&(P[:,2]>J[3][2]+8)));Tg[ok]=P[ok]+N[ok]*((sP[pel][j]-P)*N).sum(1)[ok][:,None];W_[ok]=.35
    # sotto vestiti e capelli la pelle sta un poco piu' dentro
    d,j=tt.query(P);v=vk[j];dn=((sP[j]-P)*sN[j]).sum(1);so=uso&(v!=0)&(manoW<.5)&(~bafX(P))&(d<16);want=np.where(v==4,2.2,2.6);fu=so&(dn<want);Tg[fu]=P[fu]+sN[j][fu]*(dn-want)[fu][:,None];W_[fu]=.6
    fermo=manoW>.6;Tg[fermo]=P0[fermo];W_[fermo]=1.5
    AA=lam*LL+sp.diags(W_);bb=lam*(LL@P)+W_[:,None]*Tg
    C=sp.coo_matrix((np.ones(468)*np.sqrt(peso*2.2),(np.arange(468),i0)),(468,nv)).tocsr();AA=(AA+C.T@C).tocsc();bb=bb+C.T@(np.sqrt(peso*2.2)[:,None]*bersaglio);lu=sl.splu(AA+sp.eye(nv).tocsc()*1e-6);Pn=np.stack([lu.solve(bb[:,i]+1e-6*P[:,i]) for i in range(3)],1);Pn[~uso]=P[~uso];P=Pn
print('scarto viso',np.linalg.norm(P[i0]-bersaglio,axis=1).mean().round(2))
# occhi, denti, lingua seguono la zona attorno
def segui(ids,giro,sc=None):
    a,b2=P1[giro],P[giro];am,bm=a.mean(0),b2.mean(0);k=sc or np.sqrt(((b2-bm)[:,:2]**2).sum()/((a-am)[:,:2]**2).sum());P[ids]=(P1[ids]-am)*k+bm;return k
for q_,e in zip('lr',occ):
    ce=P1[e].mean(0);r=np.linalg.norm(P1-ce,axis=1);giro=np.flatnonzero(uso&(r<np.ptp(P1[e][:,0])*.72));k=segui(e,giro)
    # l'occhio tocca appena le palpebre
    ce=P[e].mean(0);ra=np.ptp(P[e][:,0])/2;v=np.flatnonzero(uso&(np.linalg.norm(P-ce,axis=1)<ra*1.6)&(P[:,2]>ce[2]));dd=np.linalg.norm(P[v]-ce,axis=1);P[e]+=[0,0,np.quantile(dd,.06)-ra-.15];print('occhio',q_,round(k,2),round(ra,2))
boc=i0[[61,291,0,17,37,267,84,314,13,14]];kb=segui(np.r_[den,lin],boc,1.0)
Q=np.array(viso);np.savez('fit.npz',P=P,P1=P1,ks=ks,Rt=Rt,vk=vk,i0=i0,testaW=testaW,manoW=manoW);import pickle;pickle.dump(gruppi,open('gr.pkl','wb'))
