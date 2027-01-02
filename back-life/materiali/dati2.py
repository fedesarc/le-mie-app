import numpy as np,json,struct,gzip,scipy.sparse as sp
from scipy.spatial import cKDTree
Z=np.load('/tmp/lma/botte-hddemo/materiali/umano/dati/ict.npz');N=Z['N'];T2=Z['T'];UV=Z['UV'];E=Z['E'];EN=[str(x) for x in Z['EN']];I=np.load('id100.npy')[:50]
M=np.load('mhr0.npz');P=M['P'].astype(float);J=M['J'];W=M['W'];S=M['S'][:20];F=M['F'];R=np.load('/tmp/mhrw/assets/rig.npz');jn=[str(x) for x in R['joint_names']];par=R['joint_parents']
TF=T2[:,:,0]
def norm(P,F):n=np.zeros_like(P);f=np.cross(P[F[:,1]]-P[F[:,0]],P[F[:,2]]-P[F[:,0]]);[np.add.at(n,F[:,i],f) for i in range(3)];return n/(np.linalg.norm(n,axis=1,keepdims=True)+1e-9)
# --- ICT sulla testa MHR: somiglianza (scala, rotazione sul piano sagittale, spostamento)
ce=[N[21451:23021].mean(0),N[23021:24591].mean(0)];print('occhi ICT',ce)
hm=W[:,[i for i,k in enumerate(jn) if k.startswith(('c_head','c_neck','c_jaw'))]].sum(1)>.5
src=np.arange(11248);src=src[(N[src,1]>-12)];s=1.;A=np.eye(3);t=np.array([0,162.5,10.5])-(ce[0]+ce[1])/2
NP=norm(P,F);tr=cKDTree(P[hm]);tp=P[hm]
for g in range(60):
    X=N[src]@A.T*s+t;d,j=tr.query(X);w=np.exp(-(d/1.5)**2);Y=tp[j]
    # occhi come ancora
    Xs=np.vstack([N[src],ce]);Ys=np.vstack([Y,[[3.21,162.53,10.53],[-3.21,162.53,10.53]] if ce[0][0]>0 else [[-3.21,162.53,10.53],[3.21,162.53,10.53]]]);ww=np.r_[w,w.sum()*.15,w.sum()*.15][:,None]
    a=(Xs*ww).sum(0)/ww.sum();b=(Ys*ww).sum(0)/ww.sum();U,Sg,V=np.linalg.svd(((Ys-b)*ww).T@(Xs-a));A=U@np.diag([1,1,np.linalg.det(U@V)])@V;s=Sg.sum()/((Xs-a)**2*ww).sum();A[0,1:]=0;A[1:,0]=0;U,_,V=np.linalg.svd(A);A=U@V;t=b-a@A.T*s;t[0]=0
print('scala',s,'rot',np.degrees(np.arctan2(A[2,1],A[1,1])),'scarto cm',np.median(d))
Q=lambda X:X@A.T*s+t
N1=Q(N)
# --- collo: da sotto la mandibola alla base passa sulla superficie del corpo
def chiudi(X,P,F):
    c=P[F].mean(1);tt=cKDTree(c);_,k=tt.query(X,k=24);best=np.full(len(X),1e9);bi=np.zeros((len(X),3));bf=np.zeros(len(X),int)
    for q in range(24):
        f=F[k[:,q]];a,b,c_=P[f[:,0]],P[f[:,1]],P[f[:,2]];e0=b-a;e1=c_-a;v=X-a;d00=(e0*e0).sum(1);d01=(e0*e1).sum(1);d11=(e1*e1).sum(1);d20=(v*e0).sum(1);d21=(v*e1).sum(1);de=d00*d11-d01**2+1e-12;u=(d11*d20-d01*d21)/de;w=(d00*d21-d01*d20)/de;B=np.clip(np.stack([1-u-w,u,w],1),0,1);B/=B.sum(1,keepdims=True);p=(B[:,:,None]*np.stack([a,b,c_],1)).sum(1);dd=((p-X)**2).sum(1);m=dd<best;best[m]=dd[m];bi[m]=B[m];bf[m]=k[m,q]
    return bf,bi,np.sqrt(best)
L=np.load('lm478.npy');ch=Q(np.einsum('k,kc->c',L[152,3:6],N[L[152,:3].astype(int)][:]) [None])[0];print('mento',ch)
nh=11248;X=N1[:nh]
# quota della fine della testa: davanti sotto il mento, dietro alla nuca
zf=(X[:,2]-P[hm][:,2].mean());lim=np.interp(X[:,2],[-8,0,6,12],[155,153.5,150.8,149]);r=np.clip((lim-X[:,1])/3.8,0,1);r=r*r*(3-2*r)
bf,bb,_=chiudi(X,P,F);neck=np.zeros(len(N),np.float32);neck[:nh]=r
# bordo del busto ICT
fa=TF[TF.max(1)<nh];ed={}
for a in fa:
    for i in range(3):e=(a[i],a[(i+1)%3]);ed[tuple(sorted(e))]=ed.get(tuple(sorted(e)),0)+1
bo=np.unique([v for e,c in ed.items() if c==1 for v in e]);bo=bo[X[bo,1]<150];print('bordo',len(bo))
dist=cKDTree(X[bo]).query(X)[0]
# --- ossa ridotte
keep=['root','c_spine0','c_spine1','c_spine2','c_spine3','c_neck','c_head']+[h+k for h in('l_','r_') for k in('clavicle','uparm','lowarm','wrist','thumb0','thumb1','thumb2','thumb3','index1','index2','index3','middle1','middle2','middle3','ring1','ring2','ring3','pinky0','pinky1','pinky2','pinky3','upleg','lowleg','foot','ball')]
ki={k:i for i,k in enumerate(keep)}
def su(j):
    while jn[j] not in ki:
        if par[j]<0:return 0
        j=par[j]
    return ki[jn[j]]
def mappa(j):
    k=jn[j]
    for a,b in(('_uparm_twist','_uparm'),('_lowarm_twist','_lowarm'),('_upleg_twist','_upleg'),('_lowleg_twist','_lowleg'),('_wrist_twist','_lowarm'),('_talocrural','_foot'),('_subtalar','_foot'),('_transversetarsal','_foot')):
        if a in k:return ki[k[0]+b]
    if k.startswith('c_neck'):return ki['c_neck']
    if k.startswith(('c_head','c_jaw','c_teeth','c_tongue','l_eye','r_eye')):return ki['c_head']
    return su(j)
W2=np.zeros((len(P),len(keep)));[np.add.at(W2.T,mappa(j),W[:,j]) for j in range(127)]
def parent(k):
    j=par[jn.index(k)]
    while j>=0 and mappa(j)==ki[k]:j=par[j]
    return -1 if k=='root' else mappa(j)
bones=[dict(n=k,p=parent(k),j=J[jn.index(k)].round(3).tolist()) for k in keep];print([(b['n'],keep[b['p']]) for b in bones][:16])
def top4(W):
    i=np.argsort(-W,1)[:,:4];w=np.take_along_axis(W,i,1);w/=w.sum(1,keepdims=True);q=np.round(w*255);q[:,0]+=255-q.sum(1);return i.astype('u1'),q.astype('u1')
Wh=(bb[:,:,None]*W2[F[bf]]).sum(1);hd=np.zeros(len(keep));hd[ki['c_head']]=1
al=np.clip((X[:,1]-(lim-2))/5,0,1)[:,None];Wh=Wh*(1-al)+hd*al;WH=np.tile(hd,(len(N),1));WH[:nh]=Wh
# --- corpo: facce nascoste sotto testa e busto
bh=(hm&(P[:,1]>150));bfi,bbi,dd=chiudi(P,X,fa);ins=dist[fa[bfi]].min(1)>1.2;cop=(dd<2.0)&ins&(P[:,1]>128)|(hm&(P[:,1]>149.2));Fb=F[~cop[F].all(1)];print('facce corpo',len(F),len(Fb))
# --- proporzioni: campi lineari su vertici e giunture
jj=lambda k:J[jn.index(k)];PR={}
def campo(f):return f(P),f(np.array([b['j'] for b in bones])) 
def gambe(X):  # piu' lunghe: tutto cio' che sta sopra sale
    return np.stack([0*X[:,0],np.clip(X[:,1]/88,0,1)*5.,0*X[:,0]],1)
def busto(X):return np.stack([0*X[:,0],np.clip((X[:,1]-92)/45,0,1)*4.,0*X[:,0]],1)
def spalle(X):
    w=np.clip((X[:,1]-112)/18,0,1)*np.clip((160-X[:,1])/14,0,1)*np.clip(np.abs(X[:,0])/17,0,1);ar=np.abs(X[:,0])>22;w=np.where(ar,1,w);return np.stack([np.sign(X[:,0])*w*2.2,0*w,0*w],1)
def bacino(X):w=np.exp(-((X[:,1]-88)/16)**2)*np.clip(np.abs(X[:,0])/12,0,1)*(np.abs(X[:,0])<26);return np.stack([np.sign(X[:,0])*w*1.8,0*w,0*w],1)
def braccia(X):
    o=np.zeros_like(X)
    for h in(1,-1):
        a,b,c=[jj(('l_' if h>0 else 'r_')+k) for k in('uparm','lowarm','wrist')];m=X[:,0]*h>15.5;u=b-a;l1=np.linalg.norm(u);u=u/l1;v=c-b;l2=np.linalg.norm(v);v=v/l2;t1=np.clip((X-a)@u/l1,0,1);t2=np.clip((X-b)@v/l2,0,1)*(t1>.97);o[m]=(t1[:,None]*u*2.+t2[:,None]*v*2.)[m]
    return o
PRO=[campo(f) for f in(gambe,busto,spalle,bacino,braccia)]
# --- vestiti: tagliati lungo curve vere, ogni vertice e' un punto su uno spigolo del corpo
jx=lambda *k:W2[:,[ki[q] for q in k]].sum(1)
def lungo(a,b,X):
    A,B=jj(a),jj(b);return (X-A)@(B-A)/((B-A)@(B-A))
arm={h:jx(h+'uparm',h+'lowarm',h+'wrist',*[h+k for k in('thumb0','thumb1','thumb2','thumb3','index1','index2','index3','middle1','middle2','middle3','ring1','ring2','ring3','pinky0','pinky1','pinky2','pinky3')]) for h in('l_','r_')}
def manica(lim_):
    o=np.full(len(P),9.)
    for h,sg in(('l_',1),('r_',-1)):
        m=(arm[h]>.3);u=lungo(h+'uparm',h+'lowarm',P);v=1+lungo(h+'lowarm',h+'wrist',P);d=np.where(u<1,u,np.maximum(1,v));o[m]=((lim_-d)*25)[m]
    return o
nb=jj('c_neck')
def scollo(r,g):  # distanza dal collo: girocollo r cm, davanti scende di g
    c=np.array([0,nb[1]+.5,nb[2]-2.]);v=P-c;zz=np.clip((P[:,2]-c[2]+2)/8,0,1);dy=g*zz*zz*(3-2*zz)*np.exp(-(v[:,0]/8)**2);return np.sqrt(v[:,0]**2+(v[:,2]*.95)**2+(np.minimum(v[:,1]+dy,0)*.75)**2)-r
basso=lambda y:P[:,1]-y
testa_=np.where((P[:,1]>151)|(hm&(P[:,1]>147.5)&(P[:,2]>6.5)),-9,9.)
VE={'maglietta':np.minimum.reduce([manica(.62),scollo(8.6,2.2),basso(84),testa_]),'maglia':np.minimum.reduce([manica(1.96),scollo(8.2,1.6),basso(83),testa_]),'canotta':np.minimum.reduce([np.where(np.abs(P[:,0])>0,13.2-np.abs(P[:,0])+np.clip((128-P[:,1])*.55,0,14),9),scollo(10.2,7),basso(84),testa_,manica(.10)]),
 'pantaloni':np.minimum(101-P[:,1],P[:,1]-7.5),'corti':np.minimum(101-P[:,1],P[:,1]-50),'scarpe':9.2-P[:,1]}
braccio=np.maximum(arm['l_'],arm['r_'])>.5
for k in('pantaloni','corti','scarpe'):VE[k]=np.where(braccio,-9,VE[k])
def taglia(f):
    V={};out=[];vv=[]
    def v(i,j):
        if i==j:k=(i,i)
        else:k=(min(i,j),max(i,j))
        if k not in V:
            a,b=k;t_=0 if a==b else f[a]/(f[a]-f[b]);V[k]=len(vv);vv.append((a,b,t_))
        return V[k]
    for q in F:
        p=f[q]>0
        if p.all():out.append([v(i,i) for i in q]);continue
        if not p.any():continue
        po=[]
        for a in range(3):
            i,j=q[a],q[(a+1)%3]
            if f[i]>0:po.append(v(i,i))
            if (f[i]>0)!=(f[j]>0):po.append(v(i,j))
        for a in range(1,len(po)-1):out.append([po[0],po[a],po[a+1]])
    return np.array(vv),np.array(out)
abiti={};
for k,f in VE.items():
    vv,ff=taglia(f);abiti[k]=dict(vv=vv,ff=ff,cop=f>(1.6 if k in("pantaloni","corti","scarpe") else 3.6));print(k,len(vv),len(ff))
# --- scrittura
buf=[];H={};off=0
def metti(n,a,t):
    global off
    a=np.ascontiguousarray(a,t);b=a.tobytes();H[n]=[t,off,int(a.size)];buf.append(b);p=(-len(b))%4;buf.append(b'\0'*p);off+=len(b)+p
def q8(n,a):  # modi a 8 bit con scala propria
    sc=np.abs(a).reshape(len(a),-1).max(1)/127;metti(n,np.round(a/sc[:,None,None]),'i1');metti(n+'_s',sc,'f4')
# ICT portato nello spazio del corpo; UV: un vertice per coppia (posizione, uv)
D=lambda d:d@A.T*s
pai,inv=np.unique(T2.reshape(-1,2),axis=0,return_inverse=True);Tn=inv.reshape(-1,3);print('vertici con uv',len(pai))
metti('hP',N1,'f4');q8('hI',np.stack([D(x) for x in I]));
us=[k for k in EN if not k.startswith('Pupil')];q8('hE',np.stack([D(E[EN.index(k)]) for k in us]))
metti('hV',pai[:,0],'u2');metti('hU',UV[pai[:,1]],'f4');pol=TF.min(1);zone=dict(pelle=(0,9409,11248),bocca=(11248,0,17039),denti=(17039,0,21451),occhi=(21451,0,24591),lacrima=(24591,0,24999),ombra=(25047,0,25351),ciglia=(25351,0,26719))
for k,(a,_,b) in zone.items():metti('hF_'+k,Tn[(TF.min(1)>=a)&(TF.max(1)<b)] if k not in('pelle','bocca') else Tn[(TF.max(1)<11248) if k=='pelle' else (TF.max(1)<17039)&(TF.max(1)>=11248)],'u4' if len(pai)>65535 else 'u2')
i_,w_=top4(WH);metti('hS',i_,'u1');metti('hW',w_,'u1');metti('hK',neck[:nh]*255,'u1');metti('hKf',F[bf],'u2');metti('hKb',bb,'f4')
metti('lmV',L[:,:3],'u2');metti('lmB',L[:,3:6],'f4');metti('lmQ',L[:,6],'f4')
metti('bP',P,'f4');q8('bI',S);metti('bF',Fb,'u2');metti('bFf',F,'u2');i_,w_=top4(W2);metti('bS',i_,'u1');metti('bW',w_,'u1');q8('bR',np.stack([p for p,_ in PRO]));metti('bRj',np.stack([j for _,j in PRO]),'f4')
for k,d in abiti.items():metti('v_'+k,d['vv'][:,:2],'u2');metti('t_'+k,d['vv'][:,2],'f4');metti('f_'+k,d['ff'],'u2');metti('c_'+k,d['cop'],'u1')
hj=json.dumps(dict(a=H,bones=bones,E=us,abiti=list(abiti),id=50,zone={k:[a,b] for k,(a,_,b) in zone.items()},occhi=[Q(c[None])[0].tolist() for c in ce])).encode();hj+=b' '*((-len(hj))%4)
raw=struct.pack('<I',len(hj))+hj+b''.join(buf);g=gzip.compress(raw,9);open('web/umano.bin','wb').write(g);print('MB',len(raw)/1e6,len(g)/1e6)
np.savez('unione.npz',N1=N1,neck=neck,X=X,r=r,bf=bf,bb=bb,Fb=Fb)
from vedi import *
Xm=X*(1-r[:,None])+(bb[:,:,None]*P[F[bf]]).sum(1)*r[:,None]+norm(X,fa)*.03*r[:,None]
foto([dict(a=a,parts=[part(Xm,fa,'#d8b49a'),part(P,Fb,'#b08a9a')]) for a in(0,.8,1.57,3.1)]+[dict(parts=[part(Xm,fa),part(P,Fb)])],'u1.png',[0,152,0],62)
pz=[dict(a=a,parts=[part(P,Fb),part(Xm,fa)]+[part((P[d['vv'][:,0].astype(int)]*(1-d['vv'][:,2:])+P[d['vv'][:,1].astype(int)]*d['vv'][:,2:]),d['ff'],c) for k,c in z_ for d in[abiti[k]]]) for a in(0,2.6) for z_ in([('maglietta','#e43'),('corti','#36c'),('scarpe','#222')],[('canotta','#e43'),('pantaloni','#36c')],[('maglia','#3a3')])]
foto(pz,'u2.png',[0,86,0],185,360,420)
d=abiti['maglietta'];foto([dict(a=a,parts=[part(P,Fb,'#888888'),part(Xm,fa),part((P[d['vv'][:,0].astype(int)]*(1-d['vv'][:,2:])+P[d['vv'][:,1].astype(int)]*d['vv'][:,2:])+.4*norm(P,F)[d['vv'][:,0].astype(int)],d['ff'],'#e43')]) for a in(0,.6)],'u3.png',[0,146,0],36,700,500)
