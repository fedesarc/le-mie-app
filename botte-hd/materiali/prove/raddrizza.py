# raddrizza.py            -> stima l'inclinazione di ogni modello in t/pz
# raddrizza.py nome:gradi[:rollio[:sotto]] ...  -> ruota (attorno a x, poi z), taglia cio' che sta sotto la quota "sotto" (frazione), riscrive il file e le misure
import sys,os,struct,json,re,numpy as np
D='/home/claude/t/pz/';J='/home/claude/le-mie-app/botte-hd/web/js/tre-ogg.js'
pad=lambda x:(x+3)&~3
def leggi(n):
    F=open(D+n+'.pz.bin','rb').read();H=struct.unpack('<4I',F[:16]);b=F[16:16+H[1]]
    v,k,big=struct.unpack('<3I',b[:12]);lo=np.frombuffer(b,'<f4',3,12).copy();hi=np.frombuffer(b,'<f4',3,24).copy();k2,=struct.unpack('<I',b[36:40]);o=40
    q=np.frombuffer(b,'<u2',v*3,o).reshape(-1,3);op=o;o+=pad(v*6);N=np.frombuffer(b,'i1',v*3,o).reshape(-1,3);on=o;o+=pad(v*3);o+=pad(v*4);I=np.frombuffer(b,'<u4' if big&1 else '<u2',k,o).reshape(-1,3).astype(int);oi=o
    return dict(F=F,H=H,b=bytearray(b),P=lo+q/65535*(hi-lo),N=N/127.,I=I,op=op,on=on,v=v,oi=oi,big=big&1,k=k,k2=k2)
def rot(p,r):
    p,r=np.radians(p),np.radians(r);X=np.array([[1,0,0],[0,np.cos(p),-np.sin(p)],[0,np.sin(p),np.cos(p)]]);Z=np.array([[np.cos(r),-np.sin(r),0],[np.sin(r),np.cos(r),0],[0,0,1]]);return Z@X
def stima(m):
    a,b,c=(m['P'][m['I'][:,i]] for i in range(3));n=np.cross(b-a,c-a);A=np.linalg.norm(n,axis=1);n=n[A>0]/A[A>0,None];A=A[A>0]
    best=[]
    for ax in(0,1):
        S=[]
        for g in np.arange(-20,20.5,.5):
            y=(n@rot(*( (g,0) if ax==0 else (0,g))).T)[:,1];S.append((A*(np.abs(y)**60+(1-y*y)**60*.6)).sum()/A.sum())
        i=int(np.argmax(S));best.append((float(i*.5-20),round(max(S)/np.median(S),2)))
    return best
if __name__=='__main__':
    if len(sys.argv)<2:
        for f in sorted(os.listdir(D)):
            n=f[:-7];b=stima(leggi(n))
            if abs(b[0][0])>=1.5 or abs(b[1][0])>=1.5:print(n,b)
        sys.exit()
    s=open(J).read();M=json.load(open('/home/claude/t/misure.json'))
    for a in sys.argv[1:]:
        t=a.split(':');n=t[0];p=float(t[1]);r=float(t[2]) if len(t)>2 and t[2] else 0;m=leggi(n);R=rot(p,r);P=m['P']@R.T;N=m['N']@R.T
        if len(t)>3:
            y0,y1=P[:,1].min(),P[:,1].max();q=y0+(y1-y0)*float(t[3]);P[:,1]=np.maximum(P[:,1],q)
        lo,hi=P.min(0),P.max(0);q=np.round((P-lo)/(hi-lo)*65535).astype('<u2').tobytes();nn=np.clip(np.round(N*127),-127,127).astype('i1').tobytes();b=m['b']
        b[12:24]=lo.astype('<f4').tobytes();b[24:36]=hi.astype('<f4').tobytes();b[m['op']:m['op']+len(q)]=q;b[m['on']:m['on']+len(nn)]=nn
        open(D+n+'.pz.bin','wb').write(m['F'][:16]+bytes(b)+m['F'][16+m['H'][1]:]);h=hi[1]-lo[1];w=[(hi[0]-lo[0])/h,(hi[2]-lo[2])/h];M[n]=[round(float(x),3) for x in w]
        s,c=re.subn(r'(?<![\w])'+n+r':\[[\d.]+,[\d.]+\]',f'{n}:[{w[0]:.3f},{w[1]:.3f}]',s,count=1);assert c,n;print(n,p,r,w)
    open(J,'w').write(s);json.dump(M,open('/home/claude/t/misure.json','w'))
