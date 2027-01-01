# riporta2.py : dettaglio fotografico (Comfy) su un pezzo qualunque. riporta(...) per viso, pelle, vesti, e corpo unico degli altri lottatori
import numpy as np,gzip,json,struct,os
from PIL import Image
from scipy.ndimage import gaussian_filter as G,map_coordinates as mc,binary_erosion as er,distance_transform_edt as dt
L='/home/claude/prova3d/lott/'
_T={'f4':'<f4','i1':'i1','u1':'u1','i2':'<i2','u4':'<u4','b1':'u1','u2':'<u2'}
def pezzo(id,nome):
    b=gzip.open(L+id+'_u.gz').read();hl=struct.unpack('<I',b[:4])[0];H=json.loads(b[4:4+hl]);z=4+hl;A=lambda q:np.frombuffer(b,_T[q[1]],q[2],z+q[0]);t=[q for q in H['pezzi'] if q['n']==nome][0]
    return A(t['P']).reshape(-1,3)/H.get('sp',100),A(t['N']).reshape(-1,3)/127.,A(t['U']).reshape(-1,2),A(t['I']).reshape(-1,3)
def stendi(P,N,U,I,S):
    """posizione e normale di ogni punto della tela (riga = S-1-v)"""
    import ctypes
    pos=np.zeros((S,S,3),np.float32);nor=np.zeros((S,S,3),np.float32);ok=np.zeros((S,S),bool);uv=U*[S,S];cn=np.zeros((S,S),np.int16)
    for f in I:
        a=uv[f];x0,y0=np.floor(a.min(0)).astype(int);x1,y1=np.ceil(a.max(0)).astype(int)
        if x1-x0>260 or y1-y0>260:continue
        X,Y=np.meshgrid(np.arange(x0,x1+1)+.5,np.arange(y0,y1+1)+.5);d=(a[1,0]-a[0,0])*(a[2,1]-a[0,1])-(a[2,0]-a[0,0])*(a[1,1]-a[0,1])
        if abs(d)<1e-9:continue
        w1=((X-a[0,0])*(a[2,1]-a[0,1])-(a[2,0]-a[0,0])*(Y-a[0,1]))/d;w2=((a[1,0]-a[0,0])*(Y-a[0,1])-(X-a[0,0])*(a[1,1]-a[0,1]))/d;w0=1-w1-w2;m=(w0>-.12)&(w1>-.12)&(w2>-.12);yy=(Y[m]-.5).astype(int);xx=(X[m]-.5).astype(int);k=(yy>=0)&(yy<S)&(xx>=0)&(xx<S);W=np.stack([w0[m],w1[m],w2[m]],1)[k];pos[yy[k],xx[k]]=W@P[f];nor[yy[k],xx[k]]=W@N[f];ok[yy[k],xx[k]]=True;cn[yy[k],xx[k]]+=1
    ok&=~__import__('scipy.ndimage').ndimage.binary_dilation(__import__('scipy.ndimage').ndimage.binary_opening(cn>4,iterations=2),iterations=6);pos=pos[::-1];nor=nor[::-1];nor/=np.linalg.norm(nor,axis=2,keepdims=True)+1e-9;return pos,nor,ok[::-1]
def riporta(tela,geo,viste,foto,cam,forza=.8,leviga=.7,tieni=None,bassa=14,nitido=3,lim=(.3,2.4),ero=6,mk=None,muscoli=.45):
    """tela: immagine 0..1; geo: pos,nor,ok; viste: f(a)->(scatto,maschera); foto: {angolo:file}; cam: cam.json"""
    c=tela;S=c.shape[0];pos,nor,ok=geo;som=np.zeros((S,S,3));pes=np.zeros((S,S));W=cam['W'];ce=np.array([cam['cx'],cam['cy'],cam['cz']]);fx=W/2/np.tan(np.radians(cam['fov']/2));g=lambda p:np.asarray(Image.open(p).convert('RGB').resize((W,W),3)).astype(np.float32)/255
    for a,fo in foto.items():
        vi,ma_=viste(a);f=g(fo)**2.2;v=g(vi)**2.2;M=g(ma_)[...,0]>.5;ma=G(er(M,iterations=ero).astype(np.float32),3)*er(M,iterations=3);th=np.radians(a);d=np.array([np.sin(th),0,np.cos(th)]);r=np.array([np.cos(th),0,-np.sin(th)]);q=pos-ce;de=cam['d']-q@d;sx=W/2+(q@r)/de*fx;sy=W/2-q[...,1]/de*fx;ca=ce+d*cam['d']-pos;nv=(nor*ca).sum(2)/np.linalg.norm(ca,axis=2)
        me=M.astype(np.float32);lo=lambda x,s:np.stack([G(x[...,i]*me,s)/np.maximum(G(me,s),.02) for i in range(3)],2)
        # alte frequenze dalla foto, basse in parte (muscoli e pieghe), luci dello scatto annullate
        fb,vb=lo(f,bassa),lo(v,bassa);med=np.median((fb/(vb+.01))[ma>.9],0) if (ma>.9).any() else 1.;ra=(f/(fb+.006))*(fb/(vb+.01)/med)**muscoli;sm=lambda x:mc(x,[sy,sx],order=1,mode='constant',cval=0)
        # profondita': solo la faccia davanti
        w=sm(ma)*np.clip((nv-.25)/.5,0,1)**nitido*ok
        if mk is not None:w=w*mk
        for i in range(3):som[...,i]+=w*np.log(np.clip(sm(ra[...,i].astype(np.float32)),*lim))
        pes+=w;print(a,'punti',int((w>.1).sum()),'tinta',np.round(med,2))
    R=som/np.maximum(pes,1e-6)[...,None];R=R-np.median(R[pes>.4],0);k=G(np.clip(pes/.25,0,1),6);li=c**2.2;be=np.stack([G(li[...,i]*ok,9)/np.maximum(G(ok.astype(float),9),1e-3) for i in range(3)],2);ba=li*(1-k[...,None]*leviga)+be*k[...,None]*leviga;o=np.clip(ba*np.exp(R*forza*k[...,None]),0,1)**(1/2.2)
    # fuori dai pezzi si allarga il colore del bordo: niente cuciture
    d_,i=dt(~ok,return_indices=True);z=o[i[0],i[1]];o=np.where((d_<5)[...,None],z,c);return o,k,R
def rilievo(o,ok,s=2.2,f=1.6):
    l=o.mean(2);b=G(l*ok,s)/np.maximum(G(ok.astype(float),s),1e-3);h=(l-b)/np.maximum(b,.05);return np.clip(G(h,.6)*f,-.5,.5)*ok
