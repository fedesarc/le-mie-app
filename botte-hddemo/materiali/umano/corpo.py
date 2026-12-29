import json,gzip,numpy as np
D='mpfb2/src/mpfb/data/'
V=[];F=[];G=[];g=None
for l in open(D+'3dobjs/base.obj'):
    if l[:2]=='v ':V.append([float(x) for x in l.split()[1:4]])
    elif l[:2]=='g ':g=l.split()[1]
    elif l[:2]=='f ':F.append([int(x.split('/')[0])-1 for x in l.split()[1:]]);G.append(g)
V=np.array(V);G=np.array(G);print(sorted(set(x for x in G if not x.startswith('joint')))[:40])
def tar(p):
    T=np.zeros_like(V)
    for l in gzip.open(D+'targets/'+p+'.target.gz','rt'):
        if l[0]=='#' or not l.strip():continue
        a=l.split();T[int(a[0])]=[float(x) for x in a[1:4]]
    return T
B=V+tar('macrodetails/caucasian-male-young')+tar('macrodetails/universal-male-young-maxmuscle-averageweight')
for q_ in 'lr':
    for n_,k_ in(('upperarm-muscle',.75),('upperarm-shoulder-muscle',.6),('lowerarm-muscle',.9)):B=B+k_*tar(f'arms/{q_}-{n_}-incr')
B=B+.4*tar('torso/torso-muscle-dorsi-incr')+.6*tar('torso/torso-muscle-pectoral-incr')
E={k:tar('expression/units/caucasian/'+k) for k in 'eye-left-closure eye-right-closure eye-left-opened-up eye-right-opened-up eye-left-slit eye-right-slit eyebrows-left-down eyebrows-right-down eyebrows-left-inner-up eyebrows-right-inner-up eyebrows-left-up eyebrows-right-up mouth-open mouth-corner-puller mouth-depression mouth-retraction mouth-elevation mouth-upward-retraction mouth-compression mouth-parling mouth-eversion nose-left-elevation nose-right-elevation nose-left-dilatation nose-right-dilatation neck-platysma nose-compression'.split()}
R=json.load(open(D+'rigs/standard/rig.default.json'));R=R.get('bones',R);W=json.load(open(D+'rigs/standard/weights.default.json'))['weights']
cubi={};
for f,g in zip(F,G):
    if g.startswith('joint'):cubi.setdefault(g,set()).update(f)
cubi={k:list(v) for k,v in cubi.items()}
def testa(B,b,e):
    q=b[e];s=q.get('strategy')
    if s=='CUBE':return B[cubi[q['cube_name']]].mean(0)
    if s=='VERTEX':return B[q['vertex_index']]
    if s=='MEAN':return B[q['vertex_indices']].mean(0)
    d=q['default_position'];return np.array([d[0],d[2],-d[1]])*10
nomi=list(R);figli={k:[c for c in nomi if R[c]['parent']==k] for k in nomi};rad=[k for k in nomi if not R[k]['parent']];ord_=[];st=rad[:]
while st:k=st.pop(0);ord_.append(k);st+=figli[k]
WM=np.zeros((len(V),len(nomi)),np.float32)
for k,v in W.items():
    for i,w in v:WM[i,nomi.index(k)]=w
WM/=WM.sum(1,keepdims=True)+1e-9
def asse(u,a):
    u=u/np.linalg.norm(u);K=np.array([[0,-u[2],u[1]],[u[2],0,-u[0]],[-u[1],u[0],0]]);return np.eye(3)+np.sin(a)*K+(1-np.cos(a))*K@K
def posa(B,rot):
    H={k:testa(B,R[k],'head') for k in nomi};T={k:testa(B,R[k],'tail') for k in nomi};M={}
    for k in ord_:
        P=M[R[k]['parent']] if R[k]['parent'] else np.eye(4);L=np.eye(4)
        if k in rot:
            Q=np.eye(3)
            for u,a in rot[k](H,T):Q=asse(np.array(u,float),np.radians(a))@Q
            L[:3,:3]=Q;L[:3,3]=H[k]-Q@H[k]
        M[k]=P@L
    A=np.stack([M[k] for k in nomi]);MM=np.einsum('vb,bij->vij',WM,A);return np.einsum('vij,vj->vi',MM[:,:3,:3],B)+MM[:,:3,3]
