# lettura dei movimenti registrati (CMU, conversione BVH): rotazioni nel mondo rispetto alla posa a T e posizione del bacino, 30 al secondo
import numpy as np,glob
R0='/home/claude/mocap/r/data/'
OSSA={0:'Hips',16:'Spine',1:'Spine1',2:'Neck1',3:'Head',4:'LeftArm',5:'LeftForeArm',6:'LeftHand',7:'RightArm',8:'RightForeArm',9:'RightHand',10:'LeftUpLeg',11:'LeftLeg',12:'LeftFoot',13:'RightUpLeg',14:'RightLeg',15:'RightFoot'}
def rot(ax,a):
    c,s=np.cos(a),np.sin(a);M=np.zeros(a.shape+(3,3));i,j,k={'X':(0,1,2),'Y':(1,2,0),'Z':(2,0,1)}[ax];M[...,i,i]=1;M[...,j,j]=c;M[...,k,k]=c;M[...,j,k]=-s;M[...,k,j]=s;return M
C={}
def leggi(n,passo=4):
    if n in C:return C[n]
    f=glob.glob(R0+'*/'+n+'.bvh')[0];L=open(f).read().split('\n');J=[];st=[];i=0;nc=0
    while 'MOTION' not in L[i]:
        w=L[i].split()
        if w and w[0] in('ROOT','JOINT'):J.append(dict(n=w[1],p=st[-1] if st else -1,o=None,c=[]));cur=len(J)-1
        elif w and w[0]=='End':cur=-2
        elif w and w[0]=='{':st.append(cur if cur!=-2 else st[-1]);
        elif w and w[0]=='}':st.pop()
        elif w and w[0]=='OFFSET' and cur>=0 and J[cur]['o'] is None:J[cur]['o']=np.array([float(v) for v in w[1:]])
        elif w and w[0]=='CHANNELS':J[cur]['c']=[(q,nc+k) for k,q in enumerate(w[2:])];nc+=int(w[1])
        i+=1
    ft=float(L[i+2].split()[-1]);D=np.array([[float(v) for v in l.split()] for l in L[i+3:] if l.strip()]);p=max(1,round(1/30/ft));D=np.vstack([D[:1],D[1::p]]);G=[None]*len(J);X=[None]*len(J);N={}
    for k,j in enumerate(J):
        M=np.broadcast_to(np.eye(3),(len(D),3,3)).copy();t=np.broadcast_to(j['o'],(len(D),3)).copy()
        for q,c in j['c']:
            if 'pos' in q:t[:,'XYZ'.index(q[0])]=D[:,c]
            else:M=M@rot(q[0],np.radians(D[:,c]))
        if j['p']<0:G[k]=M;X[k]=t
        else:G[k]=G[j['p']]@M;X[k]=X[j['p']]+np.einsum('fij,fj->fi',G[j['p']],t)
        N[j['n']]=k
    r={b:np.einsum('fij,kj->fik',G[N[o]],G[N[o]][0]) for b,o in OSSA.items()};leg=np.linalg.norm(X[N['LeftLeg']][0]-X[N['LeftUpLeg']][0])+np.linalg.norm(X[N['LeftFoot']][0]-X[N['LeftLeg']][0])
    C[n]=dict(R={b:v[1:] for b,v in r.items()},x=X[N['Hips']][1:]*137/leg,T={o:X[N[o]][0] for o in N},X={o:X[N[o]][1:]*137/leg for o in N});return C[n]
if __name__=='__main__':
    d=leggi('79_36')
    for a,b in(('LeftArm','LeftForeArm'),('LeftForeArm','LeftHand'),('RightArm','RightForeArm'),('LeftUpLeg','LeftLeg'),('LeftLeg','LeftFoot'),('Spine1','Neck1'),('LeftFoot','LeftToeBase')):
        v=d['T'][b]-d['T'][a];print(a,(v/np.linalg.norm(v)).round(2))
