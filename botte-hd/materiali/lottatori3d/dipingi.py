# dipingi.py: colore dei lottatori 3D. Uso:
#  a <id>  foto davanti sul modello + colore del resto accordato alla foto; disegna le viste da rifinire (viste/<id>_<v>.png)
#  b <id>  riporta sul modello le viste rifinite da Comfy (rif/<id>_<v>.png) e scrive fin/<id>.glb
import sys,ctypes,json,os,numpy as np,cv2,trimesh
from PIL import Image
from scipy.optimize import minimize
from scipy import ndimage as nd
from scipy.spatial import cKDTree
Q='/home/claude/lott/';UP='/mnt/user-data/uploads/output/';L=ctypes.CDLL(Q+'ras.so');p_=lambda a:a.ctypes.data_as(ctypes.c_void_p)
S=4096;ss=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1))
METALLO={'olaf':1,'lavastov':1}
SCELTA=json.load(open(Q+'scelta.json')) if os.path.exists(Q+'scelta.json') else {} # seme diverso scelto per qualcuno (es. cerotti: s11)
def carica(id):
    g=next(iter(trimesh.load(SCELTA.get(id) and UP+f'botte3d/lt{id}_{SCELTA[id]}_00001_.glb' or UP+f'botte3d/lt{id}_a_00001_.glb',process=False).geometry.values()));m=g.visual.material
    if id=='furio':# Pixal3D gli fa sempre un codino: schiaccio quella parte sulla nuca
        P=np.asarray(g.vertices).copy();h=np.ptp(P[:,1]);a=(P[:,1].max()-P[:,1])/h;zm=.02-(.046+.022*ss(.204,.214,a))*np.sqrt(np.clip(1-(P[:,0]/.05)**2,0,1));k=(a>.128)&(a<.216)&(P[:,2]<zm)&(np.abs(P[:,0])<.05);P[k,2]=zm[k];g=trimesh.Trimesh(P,g.faces,process=False,visual=g.visual);N=np.asarray(g.vertex_normals,np.float32).copy();q=np.stack([P[k,0],np.zeros(k.sum()),P[k,2]-.02],1);N[k]=q/(np.linalg.norm(q,axis=1,keepdims=True)+1e-9);return dict(P=P.astype(np.float32),F=np.ascontiguousarray(g.faces,np.int32),N=N,U=np.asarray(g.visual.uv,np.float32),m=m)
    return dict(P=np.asarray(g.vertices,np.float32),F=np.ascontiguousarray(g.faces,np.int32),N=np.asarray(g.vertex_normals,np.float32),U=np.asarray(g.visual.uv,np.float32),m=m)
PZ=1<<20
def atl(g,ombra=0):
    I=np.full((S,S),-1,np.int32);B=np.zeros((S,S,2),np.float32);U=np.ascontiguousarray(np.stack([g['U'][:,0]*S,(1-g['U'][:,1])*S],1),np.float32)
    L.atlante(len(g['F']),p_(g['F']),p_(U),S,ctypes.c_float(3.),p_(I),p_(B));k=np.flatnonzero(I.ravel()>=0).astype(np.int32);n=len(k);P=np.empty((n,3),np.float32);N=np.empty((n,3),np.float32);nz=lambda a:a/(np.linalg.norm(a,axis=1,keepdims=True)+1e-9)
    if ombra:# normale di dettaglio (capelli, pieghe) dalla mappa: serve a ombreggiare le viste da rifinire
        g['nd']=np.empty((n,3),np.float32);nm=np.asarray(g['m'].normalTexture.convert('RGB')).reshape(-1,3);g['ao']=(np.asarray(g['m'].occlusionTexture.convert('L').resize((S,S))).ravel()[k]/255.).astype(np.float32)
        Pf=g['P'][g['F']];Uf=g['U'][g['F']];e1,e2=Pf[:,1]-Pf[:,0],Pf[:,2]-Pf[:,0];a,b=Uf[:,1]-Uf[:,0],Uf[:,2]-Uf[:,0];d=a[:,0]*b[:,1]-b[:,0]*a[:,1];d=np.where(np.abs(d)<1e-12,1e-12,d)[:,None];Ta=((e1*b[:,1:]-e2*a[:,1:])/d).astype(np.float32);Bi=((e2*a[:,:1]-e1*b[:,:1])/d).astype(np.float32)
    for q in range(0,n,PZ):
        kk=k[q:q+PZ];fi=I.ravel()[kk];f=g['F'][fi];b=B.reshape(-1,2)[kk];w=np.stack([1-b.sum(1),b[:,0],b[:,1]],1);m=lambda A:sum(A[f[:,i]]*w[:,i:i+1] for i in range(3));P[q:q+PZ]=m(g['P']);nn=nz(m(g['N']));N[q:q+PZ]=nn
        if ombra:t=Ta[fi];t=nz(t-nn*(t*nn).sum(1,keepdims=True));c=np.cross(nn,t);c*=np.sign((c*Bi[fi]).sum(1,keepdims=True));v=nm[kk].astype(np.float32)/127.5-1;g['nd'][q:q+PZ]=nz(t*v[:,:1]+c*v[:,1:2]+nn*v[:,2:])
    return k,P,N
# camera: rot = giro intorno a y, c = centro, d = distanza, f = focale in pixel, W,H, ox,oy = centro in pixel, tilt
def pro(P,c):
    a=np.radians(c['yaw']);X=P[:,0]*np.cos(a)-P[:,2]*np.sin(a);Zz=P[:,0]*np.sin(a)+P[:,2]*np.cos(a);t=c.get('t',0);Y=P[:,1]*np.cos(t)-Zz*np.sin(t);Zz=P[:,1]*np.sin(t)+Zz*np.cos(t);z=c['d']-Zz
    return c['ox']+c['f']*(X-c['x'])/z,c['oy']-c['f']*(Y-c['y'])/z,z
def occhio(c):
    a=np.radians(c['yaw']);t=c.get('t',0);v=np.array([c['x'],c['y'],c['d']]);y=v[1]*np.cos(t)+v[2]*np.sin(t);z=-v[1]*np.sin(t)+v[2]*np.cos(t);return np.array([v[0]*np.cos(a)+z*np.sin(a),y,-v[0]*np.sin(a)+z*np.cos(a)])
def ras(g,c,s=1):
    X,Y,z=[np.ascontiguousarray(v,np.float32) for v in pro(g['P'],c)];X*=s;Y*=s;X=np.ascontiguousarray(X);W,H=c['W']*s,c['H']*s;I=np.full((H,W),-1,np.int32);D=np.full((H,W),1e9,np.float32);B=np.zeros((H,W,2),np.float32)
    L.vista(len(g['F']),p_(g['F']),p_(X),p_(Y),p_(z),W,H,p_(I),p_(D),p_(B));return I,D,B
def disegna(g,c,T,s=2,fondo=(168,168,168)):
    I,D,B=ras(g,c,s);M=I>=0;f=g['F'][I[M]];b=B[M];w=np.stack([1-b.sum(1),b[:,0],b[:,1]],1);uv=sum(g['U'][f[:,i]]*w[:,i:i+1] for i in range(3))
    mx=np.zeros(M.shape,np.float32);my=mx.copy();mx[M]=uv[:,0]*S-.5;my[M]=(1-uv[:,1])*S-.5;o=cv2.remap(T,mx,my,cv2.INTER_LINEAR);o[~M]=fondo
    return cv2.resize(o,(c['W'],c['H']),interpolation=cv2.INTER_AREA),cv2.resize(M.astype(np.uint8)*255,(c['W'],c['H']),interpolation=cv2.INTER_AREA)
def guarda(g,c,A,P,N,raggio=4,tol=.006):# campiona l'immagine A nei punti P: colore, coseno verso la camera, peso (visibile, lontano dai bordi)
    I,D,_=ras(g,c,1);W,H=c['W'],c['H'];Dm=cv2.erode(D,np.ones((raggio*2+1,)*2,np.uint8));Dv=cv2.erode(D,np.ones((3,3),np.uint8));Dx=cv2.dilate(np.where(D>1e8,0,D),np.ones((3,3),np.uint8));dentro=cv2.distanceTransform((I>=0).astype(np.uint8),cv2.DIST_L2,5);oc=occhio(c).astype(np.float32);R=np.empty((len(P),3),np.float32);C=np.empty(len(P),np.float32);E=C.copy()
    for q in range(0,len(P),PZ):
        p=P[q:q+PZ];X,Y,z=pro(p,c);ins=(X>2)&(Y>2)&(X<W-3)&(Y<H-3);xi=np.clip(X.astype(int),0,W-1);yi=np.clip(Y.astype(int),0,H-1);v=oc-p;v/=np.linalg.norm(v,axis=1,keepdims=True);co=(v*N[q:q+PZ]).sum(1)
        vis=ins&(z<Dx[yi,xi]+tol)&(z<Dv[yi,xi]+tol*2.5)&(co>0);R[q:q+PZ]=campiona(A,X,Y);C[q:q+PZ]=co*vis;E[q:q+PZ]=(1-ss(.012,.03,z-Dm[yi,xi]))*ss(1,1+raggio,dentro[yi,xi])*vis
    return R,C,E
def campiona(A,X,Y):
    n=len(X);h=-(-n//4096);a=np.zeros(h*4096,np.float32);b=a.copy();a[:n]=X-.5;b[:n]=Y-.5;return cv2.remap(A,a.reshape(h,4096),b.reshape(h,4096),cv2.INTER_CUBIC,borderMode=cv2.BORDER_REPLICATE).reshape(-1,3)[:n].astype(np.float32)
def leggi(id):
    A=np.asarray(Image.open(UP+f'botte/lt{id}_rit_00001_.png').convert('RGB'));M=np.asarray(Image.open(UP+f'botte/lt{id}_msk_00001_.png').convert('L'))>127;l,k=nd.label(M);return A,nd.binary_fill_holes(l==1+np.argmax(nd.sum(M,l,range(1,k+1)))) if 0 else l==1+np.argmax(nd.sum(M,l,range(1,k+1)))
def camera_foto(g,A,M):# la foto ritagliata (quadrata, fondo nero): trova distanza, spostamento, inclinazione
    W=A.shape[0];f=W/2/np.tan(np.radians(15));q=512;Mq=cv2.resize(M.astype(np.uint8),(q,q),interpolation=cv2.INTER_AREA)>0
    c0=lambda p:dict(yaw=0,d=p[0],x=p[1],y=p[2],t=p[3],f=f*q/W,W=q,H=q,ox=q/2,oy=q/2)
    def err(p):
        if p[0]<1:return 9
        I,_,_=ras(g,c0(p));return ((I>=0)^Mq).sum()/Mq.sum()
    best=min((minimize(err,[d,0,0,0],method='Nelder-Mead',options=dict(initial_simplex=np.array([[d,0,0,0],[d*1.04,0,0,0],[d,.02,0,0],[d,0,.02,0],[d,0,0,.04]]),maxiter=160)) for d in(1.8,1.95)),key=lambda r:r.fun);p=best.x
    return dict(yaw=0,d=float(p[0]),x=float(p[1]),y=float(p[2]),t=float(p[3]),f=float(f),W=W,H=W,ox=W/2,oy=W/2),M,best.fun
def pulisci(A,M,n=3):
    i=nd.distance_transform_edt(~nd.binary_erosion(M,iterations=n),return_distances=False,return_indices=True);return A[i[0],i[1]]
def viste(g):
    P=g['P'];lo,hi=P.min(0),P.max(0);cy=(lo[1]+hi[1])/2;h=hi[1]-lo[1];R=[];d=3.2
    def corpo(n,yaw):
        a=np.radians(yaw);X=P[:,0]*np.cos(a)-P[:,2]*np.sin(a);w=X.max()-X.min();W=int(np.clip(np.ceil(1408*w/h*1.06/64)*64,576,1408));f=1408*.95/h*d*.93;R.append((n,dict(yaw=yaw,d=d,x=float((X.max()+X.min())/2),y=float(cy),f=float(f),W=W,H=1408,ox=W/2,oy=704)))
    corpo('dietro',180);corpo('sx',90);corpo('dx',-90)
    # testa: dalla cima fino a poco sotto il mento
    b=P[P[:,1]>hi[1]-.17*h];cx=float(np.median(b[:,0]));cz=float(np.median(b[:,2]));ty=float(hi[1]-.105*h);f=1024/(.245*h)*d
    for n,yaw in(('tsx',65),('tdx',-65),('tdietro',180)):
        a=np.radians(yaw);R.append((n,dict(yaw=yaw,d=d,x=float(cx*np.cos(a)-cz*np.sin(a)),y=ty,f=float(f),W=1024,H=1024,ox=512,oy=512)))
    return R
def sfuma(A,s):return cv2.GaussianBlur(A.astype(np.float32),(0,0),s)
def alone(A,M,s):# media sfocata solo dentro la sagoma
    m=M.astype(np.float32);return sfuma(A*m[...,None],s)/np.maximum(sfuma(m,s),1e-3)[...,None]
def passoA(id):
    g=carica(id);m=g['m'];k,P,N=atl(g,1);T0=np.asarray(m.baseColorTexture.convert('RGB'));A,M=leggi(id)
    c,M,e=camera_foto(g,A,M);T=T0.reshape(-1,3)[k].astype(np.float32);col,co,bo=guarda(g,c,pulisci(A,M,7),P,N,9);w=ss(.32,.68,co)*bo
    # accordo dei colori: raggruppo i colori del modello dove si vede la foto e per ogni gruppo prendo lo spostamento mediano verso la foto (niente chiazze)
    lab=lambda a:cv2.cvtColor((np.clip(a,0,255)/255).astype(np.float32).reshape(-1,1,3),cv2.COLOR_RGB2LAB).reshape(-1,3)
    rng=np.random.RandomState(0);v=np.flatnonzero(w>.75);v=v[rng.choice(len(v),min(len(v),60000),False)];tv=lab(T[v]);cv=lab(col[v]);y0,h=P[:,1].min(),np.ptp(P[:,1]);chi=lambda t,p:np.concatenate([t*np.array([.45,1.6,1.6]),(p[:,1:2]-y0)/h*22],1).astype(np.float32)
    X_=chi(tv,P[v]);cv2.setRNGSeed(3);_,et,ce=cv2.kmeans(X_,28,None,(3,40,.1),3,cv2.KMEANS_PP_CENTERS);et=et.ravel();De=np.array([np.median(cv[et==i]-tv[et==i],0) for i in range(28)],np.float32);nu=np.bincount(et,minlength=28).astype(np.float32)
    no=np.flatnonzero(w<.999);R=col.copy()
    for q in range(0,len(no),PZ):
        j=no[q:q+PZ];t=lab(T[j]);x=chi(t,P[j]);d2=(x**2).sum(1)[:,None]+(ce**2).sum(1)[None]-2*x@ce.T;d2-=d2.min(1,keepdims=True);a=np.exp(-d2/(2*7**2))*np.sqrt(nu)[None];a/=a.sum(1,keepdims=True);n=(t+a@De).astype(np.float32);n[:,0]=np.clip(n[:,0],0,100);o=np.clip(cv2.cvtColor(n.reshape(-1,1,3),cv2.COLOR_LAB2RGB).reshape(-1,3)*255,0,255);R[j]=o*(1-w[j,None])+col[j]*w[j,None]
    T1=np.zeros((S*S,3),np.uint8);T1[k]=np.clip(R,0,255);T1=T1.reshape(S,S,3);cv2.imwrite(Q+f'tmp/{id}_t1.png',T1[...,::-1],[cv2.IMWRITE_PNG_COMPRESSION,1]);np.save(Q+f'tmp/{id}_w.npy',w.astype(np.float16))
    for n,c2 in viste(g):
        v=occhio(c2)-np.array([0,c2['y'],0]);v/=np.linalg.norm(v);l=v+np.array([0,.7,0]);l/=np.linalg.norm(l);om=(.5+.62*np.clip(g['nd']@l.astype(np.float32),0,1))*(.55+.45*g['ao'])
        T2=np.zeros((S*S,3),np.uint8);T2[k]=np.clip(R*om[:,None],0,255);a,_=disegna(g,c2,T1);Image.fromarray(a).save(Q+f'tmp/{id}_{n}_piatta.png');a,_=disegna(g,c2,T2.reshape(S,S,3));Image.fromarray(a).save(Q+f'viste/{id}_{n}.png')
    json.dump(c,open(Q+f'tmp/{id}_cam.json','w'));print(id,'sagoma',round(e,3),'d',round(c['d'],3),'foto',round(float((w>.5).mean()),2),flush=True)
def passoB(id):
    g=carica(id);m=g['m'];k,P,N=atl(g);T1=cv2.imread(Q+f'tmp/{id}_t1.png')[...,::-1].reshape(-1,3)[k].astype(np.float32);w0=np.load(Q+f'tmp/{id}_w.npy').astype(np.float32)
    num=np.zeros_like(T1);den=np.zeros(len(k),np.float32);cam=dict(viste(g))
    for n in('dietro','sx','dx','tsx','tdx','tdietro'):
        f=Q+f'rif/{id}_{n}.png'
        if not os.path.exists(f):print('manca',f);continue
        c=cam[n];b=np.asarray(Image.open(Q+f'tmp/{id}_{n}_piatta.png').convert('RGB'));r=np.asarray(Image.open(f).convert('RGB').resize((c['W'],c['H']),Image.LANCZOS));I,_,_=ras(g,c);M=I>=0;s=26 if n[0]=='t' else 14
        r=np.clip(r.astype(np.float32)+(alone(b,M,s)-alone(r,M,s))*.85,0,255).astype(np.uint8);r=pulisci(r,M,2)
        col,co,bo=guarda(g,c,r,P,N,8);q=ss(.18,.5,co)*np.clip(co,0,1)**4*bo*(1-ss(50,95,np.abs(col-T1).max(1)))# lontano dal colore del modello = Comfy ha spostato o inventato qualcosa: non lo prendo
        if n[0]=='t':X,Y,_=pro(P,c);q=q*ss(10,150,c['H']-Y)*ss(4,40,np.minimum(X,c['W']-X))*8*(ss(c['H']*.62,c['H']*.48,Y) if n=='tdietro' else 1)
        num+=col*q[:,None];den+=q
    con=ss(.0,.06,den);mix=np.where(den[:,None]>1e-6,num/np.maximum(den,1e-6)[:,None],T1);R=T1*(1-con[:,None])+mix*con[:,None];R=R*(1-w0[:,None])+T1*w0[:,None]
    tf=Q+f'rif/{id}_testa.png'
    if os.path.exists(tf):# testa davanti ingrandita e rifinita: solo il dettaglio fine, i toni restano della foto
        c=json.load(open(Q+f'tmp/{id}_cam.json'));q=json.load(open(Q+f'viste/{id}_testa.json'));H=np.asarray(Image.open(tf).convert('RGB').resize((1024,1024)));b=np.asarray(Image.open(Q+f'viste/{id}_testa.png').convert('RGB'));H=np.clip(H.astype(np.float32)+sfuma(b,14)-sfuma(H,14),0,255).astype(np.uint8)
        s=1024/q['l'];ct=dict(c,W=1024,H=1024,f=c['f']*s,ox=(c['ox']-q['x'])*s,oy=(c['oy']-q['y'])*s);cH,_,b2=guarda(g,ct,H,P,N,12);X,Y,_=pro(P,ct);dn=np.minimum(np.minimum(X,1024-X),np.minimum(Y,1024-Y));wt=(ss(20,110,dn)*(b2>0)*w0)[:,None];R=R*(1-wt)+cH*wt;del cH
    T=np.zeros((S*S,3),np.float32);pieno=np.zeros(S*S,bool);T[k]=R;pieno[k]=1;i=nd.distance_transform_edt(~pieno.reshape(S,S),return_distances=False,return_indices=True);T=np.clip(T.reshape(S,S,3)[i[0],i[1]],0,255).astype(np.uint8)
    a=np.asarray(m.metallicRoughnessTexture.convert('RGB').resize((2048,2048),Image.LANCZOS)).copy();a[...,2]=(ss(.7,.95,a[...,2]/255.)*230).astype(np.uint8) if id in METALLO else 0;a[...,1]=cv2.GaussianBlur(np.clip(a[...,1],105,235),(0,0),1.5);a[...,0]=255
    from trimesh.visual.material import PBRMaterial as Mt
    import io
    def jpg(x,q):
        o=io.BytesIO();Image.fromarray(x).save(o,'JPEG',quality=q,subsampling=0);o.seek(0);return Image.open(o)
    nm=np.asarray(m.normalTexture.convert('RGB'))
    mat=Mt(baseColorTexture=jpg(T,93),normalTexture=jpg(nm,92),occlusionTexture=jpg(np.asarray(m.occlusionTexture.convert('RGB').resize((2048,2048))),88),metallicRoughnessTexture=jpg(a,90),metallicFactor=1.,roughnessFactor=1.)
    trimesh.Trimesh(g['P'],g['F'],vertex_normals=g['N'],process=False,visual=trimesh.visual.TextureVisuals(uv=g['U'],material=mat)).export(Q+f'fin/{id}.glb');print(id,'fatto',os.path.getsize(Q+f'fin/{id}.glb')>>20,'MB',flush=True)
def testa(id):# ritaglio della testa dalla foto grande (2048), da ingrandire e rifinire
    A,M=leggi(id);A=pulisci(A,M,4);ys=np.where(M.any(1))[0];h=ys[-1]-ys[0];b=M[ys[0]:ys[0]+int(.12*h)];xs=np.where(b.any(0))[0];cx=int(np.median(np.where(b)[1]));l=int(.235*h);x=cx-l//2;y=ys[0]-int(.02*h)
    P=np.pad(A,((l,l),(l,l),(0,0)));Mp=np.pad(M,l);C=P[y+l:y+2*l,x+l:x+2*l].copy();C[~Mp[y+l:y+2*l,x+l:x+2*l]]=168;Image.fromarray(C).resize((1024,1024),Image.LANCZOS).save(Q+f'viste/{id}_testa.png');json.dump(dict(x=int(x),y=int(y),l=l),open(Q+f'viste/{id}_testa.json','w'))
if __name__=='__main__':
    for d in('viste','rif','tmp','fin'):os.makedirs(Q+d,exist_ok=True)
    for i in sys.argv[2:]:dict(a=passoA,b=passoB,t=testa)[sys.argv[1]](i)
