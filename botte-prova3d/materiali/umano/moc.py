import numpy as np,json
def bvh(p):
    J=[];st=[];ch=[];it=iter(open(p));n=None
    for l in it:
        a=l.split()
        if not a:continue
        if a[0] in('ROOT','JOINT'):J.append([a[1],st[-1] if st else -1,None]);cur=len(J)-1
        elif a[0]=='End':J.append(['End'+J[st[-1]][0],st[-1],None]);cur=len(J)-1
        elif a[0]=='{':st.append(cur)
        elif a[0]=='}':st.pop()
        elif a[0]=='OFFSET':J[st[-1]][2]=np.array([float(x) for x in a[1:]])
        elif a[0]=='CHANNELS':ch+=[(st[-1],c) for c in a[2:]]
        elif a[0]=='Frame':dt=float(a[2]);break
    M=np.array([[float(x) for x in l.split()] for l in it if l.strip()])
    F=len(M);R=[None]*len(J);X=[None]*len(J);by={}
    for k,(j,c) in enumerate(ch):by.setdefault(j,[]).append((c,M[:,k]))
    def ro(ax,d):
        d=np.radians(d);c,s=np.cos(d),np.sin(d);Q=np.zeros((F,3,3));i={'X':0,'Y':1,'Z':2}[ax];a,b=(i+1)%3,(i+2)%3;Q[:,i,i]=1;Q[:,a,a]=c;Q[:,b,b]=c;Q[:,a,b]=-s;Q[:,b,a]=s;return Q
    for j,(nm,p_,of) in enumerate(J):
        L=np.tile(np.eye(3),(F,1,1));t=np.tile(of,(F,1)).astype(float)
        for c,v in by.get(j,[]):
            if 'position' in c:t[:,'XYZ'.index(c[0])]=v if p_<0 else t[:,'XYZ'.index(c[0])]
            else:L=L@ro(c[0],v)
        if p_<0:R[j]=L;X[j]=t
        else:R[j]=R[p_]@L;X[j]=X[p_]+np.einsum('fij,fj->fi',R[p_],t)
    return {J[i][0]:X[i] for i in range(len(J))},dt
nz=lambda a:a/(np.linalg.norm(a,axis=-1,keepdims=True)+1e-9)
def sedici(p):
    X,dt=bvh(p);k=max(1,round(1/60/dt));g=lambda n:X[n][::k]
    hd=g('Head');top=g('EndHead') if 'EndHead' in X else hd+(hd-g('Neck1'))
    # 0 bacino 1 collo 2 testa 3 cima, 4-6 braccio +, 7-9 braccio -, gambe 10-15
    return np.stack([g('Hips'),g('Neck'),hd,top,g('LeftArm'),g('LeftForeArm'),g('LeftHand'),g('RightArm'),g('RightForeArm'),g('RightHand'),g('LeftUpLeg'),g('LeftLeg'),g('LeftFoot'),g('RightUpLeg'),g('RightLeg'),g('RightFoot')],1),k*dt
if __name__=='__main__':
    H=json.loads(open('/home/claude/prova3d/lott/bruno.bin','rb').read()[4:].split(b'\n')[0][:200000].decode('latin1').rsplit('}',1)[0]+'}') if 0 else None
    G=[];C=[]
    for f in('013/13_17','013/13_18','014/14_01','014/14_02','014/14_03'):
        try:P,dt=sedici(f'cmu/data/{f}.bvh')
        except Exception as e:print(f,repr(e)[:100]);continue
        h=np.quantile(P[:,3,1],.9)-np.quantile(P[:,[12,15],1],.05);P=P/h;U=P[:,1]-P[:,0];S=P[:,4]-P[:,7];fr=np.cross(S,U);fr[:,1]=0;fr=nz(fr);n=len(P)
        gu=np.minimum(P[:,6,1],P[:,9,1])>P[:,1,1]-.17;vel=np.linalg.norm(np.diff(P[:,[6,9]],axis=0),axis=2).max(1)/dt
        ex=np.stack([((P[:,j]-P[:,1])*fr).sum(1) for j in(6,9)],1)
        # pugni: picchi di allungamento
        pk=[]
        for q in(0,1):
            e=ex[:,q]
            for t in range(24,n-30):
                if e[t]==e[t-12:t+13].max() and e[t]>.30 and e[t]-e[t-14:t].min()>.13 and P[t,6+3*q,1]>P[t,1,1]-.13:pk.append((round(float(e[t]),2),q,t))
        # guardia: tratto che si chiude su se stesso
        ve=np.r_[vel,0];cal=np.convolve(ve>1.1,np.ones(20),'same')==0;okk=gu&cal;best=None
        rel=(P-P[:,:1]);dirz=np.arctan2(fr[:,0],fr[:,2])
        for a in range(0,n-100,6):
            for L in range(80,260,10):
                if a+L+1>=n or not okk[a:a+L].all():continue
                d=np.linalg.norm(rel[a]-rel[a+L],axis=1).mean()+np.linalg.norm((rel[a+1]-rel[a])-(rel[a+L]-rel[a+L-1]),axis=1).mean()*3-L*.0001
                if best is None or d<best[0]:best=(round(float(d),3),a,L)
        print(f,n,round(dt,4),'guardia',best,'pugni',len(pk),sorted(pk)[-4:]);G.append((f,P,fr,best,pk))
    import pickle;pickle.dump(G,open('moc.pkl','wb'))
