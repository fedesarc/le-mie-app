import sys,struct,numpy as np;sys.path.insert(0,'/home/claude/t')
from raddrizza import *
# togli.py nome soglia : toglie i pezzetti staccati (componenti con meno di soglia dei triangoli e lontani dal corpo)
n,so=sys.argv[1],float(sys.argv[2]);m=leggi(n);P=m['P'];h=np.ptp(P[:,1]);K=np.round(P/h*400).astype(int);_,W=np.unique(K,axis=0,return_inverse=True);W=W.ravel();I=W[m['I']]
from scipy.sparse import coo_matrix;from scipy.sparse.csgraph import connected_components
N=W.max()+1;r=np.r_[I[:,0],I[:,1]];c=np.r_[I[:,1],I[:,2]];k,L=connected_components(coo_matrix((np.ones(len(r)),(r,c)),(N,N)),directed=False);t=L[I[:,0]];cnt=np.bincount(t,minlength=k);big=cnt.argmax();lab=L[W];via=[]
for q in range(k):
    if q!=big and 0<cnt[q]<so*len(I):
        p=P[lab==q].mean(0);d=np.linalg.norm(P[lab==big]-p,axis=1).min()/h
        if d>.03:via.append(q);print('via',cnt[q],round(float(d),2))
g=np.isin(lab,via)
if g.any():
    rif=P[lab==big][0];P=P.copy();P[g]=rif;R=np.array(m['b']);lo,hi=P.min(0),P.max(0);q=np.round((P-lo)/(hi-lo)*65535).astype('<u2').tobytes();b=m['b'];b[12:24]=lo.astype('<f4').tobytes();b[24:36]=hi.astype('<f4').tobytes();b[m['op']:m['op']+len(q)]=q;open(D+n+'.pz.bin','wb').write(m['F'][:16]+bytes(b)+m['F'][16+m['H'][1]:])
