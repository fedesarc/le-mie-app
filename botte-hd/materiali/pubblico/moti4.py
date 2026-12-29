# moti4.py : tutti i movimenti della gente in un file solo (img/gente/moti.bin). Corpo intero registrato su attori veri; per applausi, telefoni, calici... le braccia si calcolano (IK) sopra un corpo vero che sta fermo
import sys,json,struct,numpy as np;sys.path.insert(0,__file__.rsplit('/',1)[0])
from bvh import leggi
from scipy.spatial.transform import Rotation as Ro,Slerp
from scipy.ndimage import gaussian_filter1d as gf
BO=[0,16,1,2,3,4,5,6,7,8,9,10,11,12,13,14,15];SC={4:np.array([30.,216,0]),7:np.array([-30.,216,0])};L1,L2,LM=43.,36.,12.;PC=np.array([0,182.,-2]);P0=np.array([0,151.,0]);PG=np.array([0,161.,0])
def fra(a,b):
    a=a/np.linalg.norm(a);b=b/np.linalg.norm(b);v=np.cross(a,b);K=np.array([[0,-v[2],v[1]],[v[2],0,-v[0]],[-v[1],v[0],0]]);return np.eye(3)+K+K@K/(1+a@b)
Y=lambda a:Ro.from_euler('y',a).as_matrix()
def clip(n,a,b,mir=0,vai=0,yaw=None,am=1.):
    d=leggi(n);F=len(d['x']);b=min(b,F-1);i=np.arange(a,b);R={k:v[i].copy() for k,v in d['R'].items()}
    for k,o,p in((4,'LeftArm','LeftForeArm'),(5,'LeftForeArm','LeftHand'),(7,'RightArm','RightForeArm'),(8,'RightForeArm','RightHand')):
        t=d['T'][p]-d['T'][o];C=fra(np.array([1. if k<7 else -1,0,0]),t);R[k]=R[k]@C
        if k in(5,8):R[k+1]=R[k+1]@C
    x=((d['X']['LeftUpLeg']+d['X']['RightUpLeg'])/2)[i].copy();fy=np.minimum(d['X']['LeftFoot'][:,1],d['X']['RightFoot'][:,1])[i];x[:,1]+=14-np.percentile(fy,8)
    fw=R[0]@np.array([0,0,1.])+.6*(R[1]@np.array([0,0,1.]))
    if vai:v=x[-1]-x[0];an=np.arctan2(v[0],v[2])
    else:m=fw.mean(0);an=np.arctan2(m[0],m[2])
    if yaw is not None:an+=yaw
    Q=Y(-an);R={k:Q@v for k,v in R.items()};x=x@Q.T
    if vai:
        t=np.linspace(0,1,len(x))[:,None];v=x[-1]-x[0];lun=v[2]/(len(x)-1);x=x-np.arange(len(x))[:,None]*np.array([0,0,lun]);x[:,[0,2]]-=x[:,[0,2]].mean(0)
    else:
        lun=0;lo=gf(x,45,axis=0);x[:,[0,2]]=(x-lo)[:,[0,2]]*.9+np.clip((lo-lo.mean(0))[:,[0,2]],-9,9)*am
    if mir:
        S=np.diag([-1,1,1.]);R={k:S@v@S for k,v in R.items()};x[:,0]*=-1;W={4:7,5:8,6:9,10:13,11:14,12:15};
        for p,q in W.items():R[p],R[q]=R[q],R[p]
    if not vai:# chi sta fermo pende meno: busto e testa tornano piu' dritti, senza perdere il dondolio
        kb,kt=(.45,.40) if n[:3] in('40_','41_') or n=='113_21' else (.8,.65)
        for i in range(len(x)):
            u=R[1][i]@np.array([0,1.,0]);w=u*kb+np.array([0,1.,.02])*(1-kb);D=fra(u,w);h=Ro.from_rotvec(Ro.from_matrix(D).as_rotvec()*.5).as_matrix();R[16][i]=h@R[16][i]
            for b in(1,2,3,4,5,6,7,8,9):R[b][i]=D@R[b][i]
            u=R[3][i]@np.array([0,1.,0]);w=u*kt+np.array([0,1.,.04])*(1-kt);D=fra(u,w);R[3][i]=D@R[3][i];R[2][i]=Ro.from_rotvec(Ro.from_matrix(D).as_rotvec()*.5).as_matrix()@R[2][i]
    return dict(R=R,x=x,lun=lun)
def giro(c,n=12):# chiude il ciclo: la fine sfuma nell'inizio
    L=len(c['x']);m=L-n;R={};w=(np.arange(n)+.5)/n;w=w*w*(3-2*w)
    for k,v in c['R'].items():
        o=v[:m].copy();a=Ro.from_matrix(v[m:]);b=Ro.from_matrix(v[:n]);o[:n]=(a*Ro.from_rotvec((a.inv()*b).as_rotvec()*w[:,None])).as_matrix();R[k]=o
    x=c['x'][:m].copy();x[:n]=c['x'][m:]*(1-w[:,None])+x[:n]*w[:,None];return dict(R=R,x=x,lun=c['lun'])
def liscia(c,s):
    for k,v in c['R'].items():
        q=Ro.from_matrix(v).as_quat()
        for i in range(1,len(q)):
            if q[i]@q[i-1]<0:q[i]*=-1
        q=gf(q,s,axis=0,mode='nearest');c['R'][k]=Ro.from_quat(q).as_matrix()
    c['x']=gf(c['x'],s,axis=0,mode='nearest');return c
def mani(c,f,solo=None,peso=None):# f(i,t,lato)-> (mano, gomito verso, dita, palmo) nello spazio del petto dritto (y dal suolo); lato 1=sinistra
    n=len(c['x']);ric={}
    for i in range(n):
        x=c['x'][i];Rp=c['R'][0][i];Rc=c['R'][1][i];pc=x+Rp@(PC-P0)
        for s,k in((1,4),(-1,7)):
            if solo and s not in solo:continue
            r=f(i,i/n,s)
            if r is None:continue
            T,po,di,pa=[np.array(v,float) for v in r];an=np.arctan2(Rc[0,2],Rc[2,2]);Q=Y(an);T=np.array([x[0],x[1]-151,x[2]])*[1,1,1]+Q@T;po=Q@po;di=Q@di;pa=Q@pa
            sp=pc+Rc@(SC[k]-PC);v=T-sp;D=np.linalg.norm(v);D=min(D,L1+L2-.5);D=max(D,16);u=v/np.linalg.norm(v);a=(L1*L1-L2*L2+D*D)/(2*D);h=np.sqrt(max(1,L1*L1-a*a));p=po-u*(po@u);p/=np.linalg.norm(p);E=sp+u*a+p*h;H=sp+u*D
            ud=(E-sp)/L1;fd=(H-E)/np.linalg.norm(H-E);nn=np.cross(ud,fd);nn/=np.linalg.norm(nn)+1e-9;rd=np.array([s,0,0.]);hr=np.cross(rd,[0,0,1.]);B0=np.stack([rd,hr,np.cross(rd,hr)],1);fr=lambda d,m:np.stack([d,m,np.cross(d,m)],1)@B0.T
            Ru=fr(ud,nn);Rf=fr(fd,nn);di=di/np.linalg.norm(di);pa=pa-di*(pa@di);pa/=np.linalg.norm(pa)+1e-9;h0=np.stack([rd,[0,-1.,0],np.cross(rd,[0,-1.,0])],1);Rh=np.stack([di,pa,np.cross(di,pa)],1)@h0.T
            # torsione dell'avambraccio: segue la mano per due terzi
            dR=Rf.T@Rh;rv=Ro.from_matrix(dR).as_rotvec();tw=np.clip((rv@rd)*.66,-1.7,1.7);Rf=Rf@Ro.from_rotvec(rd*tw).as_matrix()
            w=1 if peso is None else peso(i/n)
            for b,M in((k,Ru),(k+1,Rf),(k+2,Rh)):
                if w>=1:c['R'][b][i]=M
                else:# stesso verso di rotazione del fotogramma prima: vicino al mezzo giro altrimenti il braccio salta
                    a_=Ro.from_matrix(c['R'][b][i]);v_=(a_.inv()*Ro.from_matrix(M)).as_rotvec();pv=ric.get(b)
                    if pv is not None and np.linalg.norm(v_)>1e-6:
                        alt=v_*(1-2*np.pi/np.linalg.norm(v_))
                        if np.linalg.norm(alt-pv)<np.linalg.norm(v_-pv):v_=alt
                    ric[b]=v_;c['R'][b][i]=(a_*Ro.from_rotvec(v_*w)).as_matrix()
    return c
def gambe(c,d):# gambe e bacino di un altro movimento, dalla vita in su resta questo
    n=min(len(c['x']),len(d['x']));q=dict(R={k:v[:n].copy() for k,v in c['R'].items()},x=d['x'][:n].copy(),lun=0)
    for b in(0,10,11,12,13,14,15):q['R'][b]=d['R'][b][:n].copy()
    return q
def braccia(c,d,lati=(1,-1),sfasa=0):# braccia prese da un altro movimento, riportate sul busto di questo
    n=len(c['x']);m=len(d['x'])
    for s,k in((1,4),(-1,7)):
        if s not in lati:continue
        for b in(k,k+1,k+2):
            for i in range(n):
                j=(i+sfasa)%m;c['R'][b][i]=c['R'][1][i]@d['R'][1][j].T@d['R'][b][j]
    return c
def dritto(c,k=.92,s=9):# toglie il voltarsi sul posto: resta solo il movimento veloce del busto
    fw=c['R'][0]@np.array([0,0,1.])+.8*(c['R'][1]@np.array([0,0,1.]));y=np.unwrap(np.arctan2(fw[:,0],fw[:,2]));y=gf(y,s,mode='nearest')*k
    for i in range(len(y)):
        Q=Y(-y[i])
        for b in c['R']:c['R'][b][i]=Q@c['R'][b][i]
        c['x'][i]=[*(Q@c['x'][i])]
    return c
def testa(c,f):
    for i in range(len(c['x'])):
        e=f(i/len(c['x']))
        for b,w in((2,.35),(3,1)):c['R'][b][i]=c['R'][b][i]@Ro.from_euler('xyz',np.radians(e)*w).as_matrix()
    return c
def busto(c,f):
    for i in range(len(c['x'])):
        E=Ro.from_euler('xyz',np.radians(f(i/len(c['x'])))).as_matrix()
        for b in(1,2,3,4,5,6,7,8,9):c['R'][b][i]=E@c['R'][b][i]
        c['R'][16][i]=Ro.from_euler('xyz',np.radians(f(i/len(c['x'])))*.5).as_matrix()@c['R'][16][i]
    return c
S=np.sin;TA=2*np.pi;ss=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1))
def passo(n,a,b):# un ciclo di passo: comincia quando il piede sinistro tocca terra davanti
    d=leggi(n);X=d['X'];h=(X['LeftUpLeg']+X['RightUpLeg'])/2;v=X['Hips'][b-1]-X['Hips'][a];v[1]=0;v/=np.linalg.norm(v);z=((X['LeftFoot']-h)@v)[a:b];z=gf(z,1);pk=[i for i in range(2,len(z)-2) if z[i]==z[max(0,i-9):i+10].max()];p=[a+i for i in pk];print(n,'passi',p);return p
C={};base=lambda a=20,b=330:clip('40_12',a+1300,b+1300);bas2=lambda a=100,b=400:clip('41_10',a+460,b+460);bas3=lambda a=8,b=330:clip('41_11',a+300,b+300) # attori che stanno davvero fermi: quelli di prima si voltavano sul posto (fino a 180 gradi)
C['fermo']=(giro(base(10,395),24),2);C['fermo2']=(giro(bas2(),24),2);C['fermo3']=(giro(braccia(bas3(8,300),bas2(100,400)),24),2);C['fianchi']=(giro(braccia(bas2(170,370),clip('40_11',490,690)),20),2)
C['parla']=(giro(gambe(dritto(clip('19_08',30,165)),bas3(30,200)),14),2);C['parla2']=(giro(gambe(dritto(clip('19_08',165,440)),bas2(100,390)),16),2);C['ride']=(giro(dritto(clip('79_70',14,190)),8),2);C['esulta']=(giro(dritto(clip('79_69',22,184)),10),2)
# braccia conserte: ogni mano sull'altro braccio, avambracci uno sopra l'altro
C['conserte']=(giro(mani(base(20,320),lambda i,t,s:([-s*17,186+(4 if s<0 else -5)+.7*S(TA*2*t),25+(4 if s<0 else 0)],[s*.9,-1,.15],[-s*1,.25,-.10],[0,-.2,-1])),24),2)
C['scalda']=(giro(mani(bas2(100,300),lambda i,t,s:([s*(7+2*S(TA*9*t)),176+2*S(TA*2*t),52+4*S(TA*9*t+s)],[s*.7,-1,-.2],[-s*.25,.1,1],[-s*.8,-.8,.1])),20),2)
C['applaude']=(giro(mani(base(200,290),lambda i,t,s:([s*(2.5+11*abs(S(TA*i/26.))**.8),192+(3 if s<0 else 0)+2*S(TA*i/90.),43],[s*1,-1,-.1],[-s*.25,.75,.65],[-s*1,0,.05])),13),1)
C['incita']=(giro(mani(busto(dritto(clip('79_69',84,184)),lambda t:(0,0,0)),lambda i,t,s:([s*(26+3*S(TA*i/29.)),252+22*S(TA*i/29.),26+10*S(TA*i/29.+.6)] if s<0 else [22,196+8*S(TA*i/29.),40],[s*1,-.4,.1],[-s*.1,1,.1] if s<0 else [-.3,.8,.6],[-s*.4,0,1] if s<0 else [-1,0,.1])),12),1)
C['stupore']=(giro(mani(testa(bas3(20,150),lambda t:(-8*ss(.05,.2,t)*(1-ss(.8,.95,t)),0,0)),lambda i,t,s:([s*17,270,-2],[s*1,-.35,.15],[-s*.45,.9,-.25],[-s*.9,-.2,.25]),peso=lambda t:ss(.04,.16,t)*(1-ss(.80,.96,t))),6),3)
wv=clip('111_37',0,68);C['saluta']=(giro(mani(base(30,190),lambda i,t,s:([-(40+9*S(TA*i/22.)),250,26],[-1,-.8,-.1],[-.35*S(TA*i/22.)-.1,1,.12],[0,.1,1]),(-1,),lambda t:ss(.04,.17,t)*(1-ss(.80,.95,t))),6),3)
C['indica']=(giro(mani(testa(bas2(120,290),lambda t:(0,-10*ss(.1,.25,t)*(1-ss(.8,.95,t)),0)),lambda i,t,s:([-30-3*S(TA*2*t),219+3*S(TA*3*t),74],[-.6,-1,0],[-.12,.42,1],[.55,-1,0]),(-1,),lambda t:ss(.05,.18,t)*(1-ss(.76,.94,t))),6),3)
def cam(n,a,b):p=passo(n,a,b);k=len(p)//2-1 if len(p)>2 else 0;return p[k],p[k+1]
def ciclo(n,a,b):
    p,q=cam(n,a,b);d=leggi(n);m=5;c=clip(n,max(0,p-0),q+1,vai=1);L=q-p;R={};
    # chiusura morbida: la differenza fra fine e inizio si distribuisce su tutto il ciclo
    for k,v in c['R'].items():
        A=Ro.from_matrix(v);D=(A[L].inv()*A[0]).as_rotvec();t=np.arange(L)/L;t=t*t*(3-2*t);R[k]=(A[:L]*Ro.from_rotvec(D[None]*t[:,None])).as_matrix()
    x=c['x'];x=x[:L]+(x[0]-x[L])*(np.arange(L)/L)[:,None];c=dict(R=R,x=x,lun=c['lun']);c['passo']=c['lun']*L;return c
ca=ciclo('35_01',0,90);cf=ciclo('105_29',250,540);C['cammina']=(ca,1);C['cammina2']=(cf,1)
cp=lambda c:dict(R={k:v.copy() for k,v in c['R'].items()},x=c['x'].copy(),lun=c['lun'],passo=c.get('passo'))
tz=clip('79_80',150,190);C['camtel']=(testa(braccia(cp(ca),dict(R={k:np.repeat(v[:1],99,0) for k,v in tz['R'].items()},x=np.zeros((99,3)))),lambda t:(22,0,0)),1)
C['spinge']=(mani(busto(cp(ca),lambda t:(5,0,0)),lambda i,t,s:([s*20,143,56],[s*.6,-1,-.2],[0,.0,1],[-s*.1,-1,.1])),1)
C['porta']=(mani(cp(ca),lambda i,t,s:([s*13,172,40],[s*.6,-1,-.2],[-s*.55,0,1],[-s*.4,1,0])),1)
C['tiene']=(giro(mani(base(20,300),lambda i,t,s:([31,192+3*S(TA*2*t),34],[.8,-1,-.1],[-.1,.9,.55],[-1,0,.2]),(1,)),20),2)
C['telefona']=(giro(mani(testa(gambe(dritto(clip('80_25',92,222,mir=1)),bas3(40,180)),lambda t:(0,0,4)),lambda i,t,s:([-14,238+1.5*S(TA*2*t),9],[-1,-1,.15],[.12,1,-.18],[1,0,.1]),(-1,)),16),2);C['scrive']=(giro(testa(gambe(clip('79_80',62,214),bas3(20,200)),lambda t:(8,0,0)),18),2);C['foto']=(giro(gambe(clip('79_78',82,152),bas3(100,200)),12),2);C['video']=(giro(gambe(clip('79_78',160,294),bas3(60,230)),16),2)
C['selfie']=(giro(mani(testa(bas2(100,280),lambda t:(-6,-8,6*S(TA*t))),lambda i,t,s:([-36+3*S(TA*t),247+2*S(TA*2*t),66],[-.7,-1,0],[.15,.85,.5],[.45,.1,-1]),(-1,)),18),2)
def cal(i,t,s):
    k=ss(.55,.66,t)*(1-ss(.76,.88,t));return([-26+15*k,187+37*k,36-14*k],[-1,-.8,-.05],[.75,.15+.2*k,.65],[.65,.05,-.75])
C['calice']=(giro(mani(testa(base(10,390),lambda t:(-10*ss(.60,.68,t)*(1-ss(.74,.84,t)),0,0)),cal,(-1,)),20),2)
C['balla']=(giro(clip('15_04',4520,4740,am=1.6),16),1);C['balla2']=(giro(clip('15_04',5120,5330,am=1.6),16),1);C['balla3']=(giro(clip('55_02',10,230,am=1.6),16),1)
def siedi(c,h=73.):c['x'][:,1]+=h-c['x'][:,1].mean();return c
sed=lambda a=702,b=806,n='13_04':siedi(clip(n,a,b))
C['seduto']=(giro(sed(),20),2);C['seduto2']=(giro(sed(425,512,'14_30'),18),2);C['sedparla']=(giro(sed(122,280,'19_12'),18),2)
C['sedapp']=(giro(mani(sed(),lambda i,t,s:([s*(2.5+11*abs(S(TA*i/27.))**.8),188+(3 if s<0 else 0),44],[s*1,-1,-.1],[-s*.25,.75,.65],[-s*1,0,.05])),14),1)
C['sedesu']=(giro(mani(sed(),lambda i,t,s:([s*(28+3*S(TA*i/27.)),256+12*S(TA*i/27.+s*.4),18],[s*1,-.3,.2],[s*.1,1,.1],[-s*.4,0,1])),14),1)
C['lavorao']=(giro(clip('62_07',74,206),10),1);C['lavorac']=(giro(clip('80_02',36,152),12),2);C['affetta']=(giro(gambe(clip('79_10',36,152),bas3(60,230)),12),1);C['mescola']=(giro(clip('80_16',104,274),14),2)
C['salta']=(giro(mani(testa(base(20,150),lambda t:(14,0,0)),lambda i,t,s:([-16,172+7*max(0,S(TA*i/33.))**2,50+9*S(TA*i/33.+.8)],[-.8,-1,-.2],[.05,-.05,1],[.2,1,.1]) if s<0 else([28,172,30],[.8,-1,-.4],[-.3,-.3,1],[0,-1,-.2])),12),1)
bob=lambda k:lambda t:(7+4*S(TA*k*t),0,2*S(TA*k*t/2))
C['dj']=(giro(mani(testa(busto(base(20,192),lambda t:(9,0,0)),bob(6)),lambda i,t,s:([s*24+(6*S(TA*3*t) if s<0 else 0),176+(3*abs(S(TA*6*t)) if s>0 else 0),50],[s*.8,-1,-.2],[-s*.2,-.15,1],[0,-1,0])),14),1)
C['dj2']=(giro(mani(testa(busto(base(200,372),lambda t:(5,0,0)),bob(6)),lambda i,t,s:([30,262+16*S(TA*6*t),24],[1,-.3,.1],[-.1,1,.15],[-.3,0,1]) if s>0 else([-24+5*S(TA*2*t),176,50],[-.8,-1,-.2],[.2,-.15,1],[0,-1,0])),14),1)
def racc(sp):
    def f(i,t,s):
        if s>0:return([30,186,34],[.9,-1,-.1],[-.2,.5,1],[-1,0,.2])
        u=(t*2+sp)%1;k=ss(.30,.44,u)*(1-ss(.52,.80,u));a=ss(.10,.30,u)*(1-ss(.32,.46,u));return([-38-16*a+30*k,186+6*a+22*k,34-26*a+34*k],[-1,-.8,-.3],[-.3+.7*k,.55,.8],[.3,-.1,1])
    return f
C['racchetta']=(giro(mani(busto(clip('15_04',4520,4620,am=1),lambda t:(8,-10*S(TA*2*t),0)),racc(0)),12),1)
GA=np.radians(42)
for c,_ in C.values():# i corpi partono a braccia mezze abbassate
    for b in range(4,10):s=1 if b<7 else -1;c['R'][b]=c['R'][b]@Ro.from_euler('z',s*GA).as_matrix()
E=[];out=[];off=0
for n,(c,st) in C.items():
    x=c['x'][::st];m=len(x);Q=np.zeros((m,17,4))
    for j,b in enumerate(BO):
        q=Ro.from_matrix(c['R'][b][::st]).as_quat()
        for i in range(1,m):
            if q[i]@q[i-1]<0:q[i]*=-1
        Q[:,j]=q
    A=np.concatenate([np.clip(x*50,-32000,32000).round(),(Q*32000).round().reshape(m,-1)],1).astype('<i2');out.append(A.tobytes());E.append(dict(n=n,f=m,d=round(m*st*2,1),o=off,p=round(c.get('passo') or 0,2)));off+=A.nbytes
h=json.dumps(dict(v=4,os=BO,c=E),separators=(',',':')).encode();h+=b' '*(-(len(h)+4)%4)
f=sys.argv[1] if len(sys.argv)>1 else '/home/claude/le-mie-app/botte-hd/web/img/gente/moti.bin';open(f,'wb').write(struct.pack('<I',len(h))+h+b''.join(out));print(len(C),'gesti',off//1024,'KB',[(e['n'],e['f'],e['p']) for e in E if e['p']])
