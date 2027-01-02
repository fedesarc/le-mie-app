import numpy as np,http.server,threading,functools,json
from playwright.sync_api import sync_playwright
Z=np.load('/tmp/lma/botte-hddemo/materiali/umano/dati/ict.npz');N=Z['N'];T=Z['T'][:,:,0];I=np.load('id100.npy');rn=np.random.RandomState(1)
T=T[(T.max(1)<14062)|((T.min(1)>=21451)&(T.max(1)<24591))|(T.min(1)>=25351)]
mp=[1225,1888,1052,367,1719,1722,2199,1447,966,3661,4390,3927,3924,2608,3272,4088,3443,268,493,1914,2044,1401,3615,4240,4114,2734,2509,978,4527,4942,4857,1140,2075,1147,4269,3360,1507,1542,1537,1528,1518,1511,3742,3751,3756,3721,3725,3732,5708,5695,2081,0,4275,6200,6213,6346,6461,5518,5957,5841,5702,5711,5533,6216,6207,6470,5517,5966]
C=np.tile([.72,.47,.34],(len(N),1))
def seg(ix,r,c,clo=False):
    pts=N[ix];
    if clo:pts=np.vstack([pts,pts[:1]])
    q=np.vstack([a+(b-a)*t for a,b in zip(pts,pts[1:]) for t in np.linspace(0,1,12)]);d=np.sqrt(((N[:9409,None]-q[None])**2).sum(2)).min(1);w=np.clip(1.3-d/r,0,1)[:,None];C[:9409]=C[:9409]*(1-w)+np.array(c)*w
seg(mp[17:22],.42,[.08,.05,.03]);seg(mp[22:27],.42,[.08,.05,.03])
o=mp[48:60];i=mp[60:68];seg(o,.15,[.5,.16,.14],True);seg(i,.35,[.5,.16,.14],True)
C[21451:22221]=C[23021:23791]=.85;
for a,b in((21451,24591),):pass
for a,b,ir in((21451,22221,0),(23021,23791,0)):pass
# iride e pupilla visibili sul davanti dell'occhio
for a,b in((21451,23021),(23021,24591)):
    c=N[a:b].mean(0);v=N[a:b]-c;ang=np.degrees(np.arccos(v[:,2]/np.linalg.norm(v,axis=1)));C[a:b]=np.where((ang<28)[:,None],[.12,.06,.03],[.85,.83,.8])
C[25351:]=[.05,.03,.02]
P=np.stack([N+np.einsum('i,ivc->vc',rn.randn(40)*(k>0)*.8,I[:40]) for k in range(15)])
T.astype('u4').tofile('web/t_F.bin');C.astype('f4').tofile('web/t_C.bin');P.astype('f4').tofile('web/t_P.bin')
import shutil;shutil.copy('lm.html','web/lm.html')
h=functools.partial(http.server.SimpleHTTPRequestHandler,directory='web');h.log_message=lambda *a:None
class Q(http.server.SimpleHTTPRequestHandler):
    def __init__(s,*a,**k):super().__init__(*a,directory='web',**k)
    def log_message(s,*a):pass
S=http.server.ThreadingHTTPServer(('127.0.0.1',8123),Q);threading.Thread(target=S.serve_forever,daemon=True).start()
with sync_playwright() as p:
    b=p.chromium.launch(args=['--use-gl=swiftshader','--enable-webgl','--ignore-gpu-blocklist','--enable-unsafe-swiftshader']);g=b.new_page(viewport={'width':520,'height':520});g.on('console',lambda m:m.type=='error' and print(m.text[:200]));g.on('pageerror',lambda e:print('ERR',e));g.goto('http://127.0.0.1:8123/lm.html');g.wait_for_function('window.out',timeout=120000);o=g.evaluate('out');g.screenshot(path='lm.png');b.close()
print('visi',len(o));L=[]
for k in range(478):
    X=[q[k] for q in o if q[k]];
    pts=np.array([N[np.array(x[:3],int)]. T@np.array(x[3:]) for x in X]);med=np.median(pts,0);j=((pts-med)**2).sum(1).argmin();L.append(X[j]+[float(np.sqrt(((pts-med)**2).sum(1)).mean())])
L=np.array(L);np.save('lm478.npy',L);print('dispersione cm',np.percentile(L[:,6],[10,50,90]).round(2),'max',L[:,6].argmax(),L[:,6].max())
