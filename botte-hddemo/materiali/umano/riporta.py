# riporta.py : il dettaglio delle foto rifinite (Comfy) torna sulla pelle del viso. Si usa il rapporto foto/scatto: le luci dello scatto si annullano.
import numpy as np,gzip,json,struct,sys
from PIL import Image
from scipy.ndimage import gaussian_filter as G,map_coordinates as mc,binary_erosion as er
L='/home/claude/prova3d/lott/';V='/tmp/viste/';C=json.load(open(V+'cam.json'));F_='/mnt/user-data/uploads/output/botte/'
b=gzip.open(L+'bruno_u.gz').read();hl=struct.unpack('<I',b[:4])[0];H=json.loads(b[4:4+hl]);z=4+hl;T={'f4':'<f4','i1':'i1','u1':'u1','i2':'<i2','u4':'<u4','b1':'u1'}
A=lambda q:np.frombuffer(b,T[q[1]],q[2],z+q[0]);t=[q for q in H['pezzi'] if q['n']=='testa'][0]
P=A(t['P']).reshape(-1,3)/H.get('sp',100);N=A(t['N']).reshape(-1,3)/127.;U=A(t['U']).reshape(-1,2);I=A(t['I']).reshape(-1,3)
im=Image.open(L+'bruno_tc.webp').convert('RGB');c=np.asarray(im).astype(float)/255;S=c.shape[0];print('tela',c.shape,'uv',U.min(0),U.max(0),'P',P.min(0),P.max(0),C)
# posizione e normale di ogni punto della tela
pos=np.zeros((S,S,3));nor=np.zeros((S,S,3));ok=np.zeros((S,S),bool)
uv=U*[S,S];flip=True
for f in I:
    a=uv[f];x0,y0=np.floor(a.min(0)).astype(int);x1,y1=np.ceil(a.max(0)).astype(int)
    if x1-x0>200 or y1-y0>200:continue
    X,Y=np.meshgrid(np.arange(x0,x1+1)+.5,np.arange(y0,y1+1)+.5);d=(a[1,0]-a[0,0])*(a[2,1]-a[0,1])-(a[2,0]-a[0,0])*(a[1,1]-a[0,1])
    if abs(d)<1e-9:continue
    w1=((X-a[0,0])*(a[2,1]-a[0,1])-(a[2,0]-a[0,0])*(Y-a[0,1]))/d;w2=((a[1,0]-a[0,0])*(Y-a[0,1])-(X-a[0,0])*(a[1,1]-a[0,1]))/d;w0=1-w1-w2;m=(w0>-.15)&(w1>-.15)&(w2>-.15)
    yy=(Y[m]-.5).astype(int);xx=(X[m]-.5).astype(int);k=(yy>=0)&(yy<S)&(xx>=0)&(xx<S);W=np.stack([w0[m],w1[m],w2[m]],1)[k];pos[yy[k],xx[k]]=W@P[f];nor[yy[k],xx[k]]=W@N[f];ok[yy[k],xx[k]]=True
# la tela e' salvata capovolta rispetto alle v (flipY): riga = S-1-v
pos=pos[::-1];nor=nor[::-1];ok=ok[::-1];nor/=np.linalg.norm(nor,axis=2,keepdims=True)+1e-9
som=np.zeros((S,S,3));pes=np.zeros((S,S))
for a,fo in((0,'hdl0_62'),(-50,'hdl-50_62'),(50,'hdl50_62')):
    W=C['W'];g=lambda p:np.asarray(Image.open(p).convert('RGB').resize((W,W),3)).astype(float)/255
    f=g(F_+fo+'_00001_.png')**2.2;v=g(V+f'bruno_v{a}.png')**2.2;ma=g(V+f'bruno_m{a}.png')[...,0]>.5;ma=G(er(ma,iterations=7).astype(float),4)*er(ma,iterations=4)
    th=np.radians(a);d=np.array([np.sin(th),0,np.cos(th)]);r=np.array([np.cos(th),0,-np.sin(th)]);ce=np.array([C['cx'],C['cy'],C['cz']]);q=pos-ce;de=C['d']-q@d;fx=W/2/np.tan(np.radians(C['fov']/2))
    sx=W/2+(q@r)/de*fx;sy=W/2-q[...,1]/de*fx;ca=ce+d*C['d']-pos;nv=(nor*ca).sum(2)/np.linalg.norm(ca,axis=2)
    # rapporto: bassa frequenza attenuata (niente luci), alta dalla foto
    lo=lambda x,s:np.stack([G(x[...,i],s) for i in range(3)],2)
    ra=lo(f,1.)/(lo(v,4)+.01);med=np.median(ra[ma>.9],0);ra=ra/med;sm=lambda x,l:mc(x,[sy,sx],order=1,mode='constant',cval=0)
    w=sm(ma,0)*np.clip((nv-.35)/.4,0,1)**1.5*ok*(1.3 if a==0 else 1)*np.clip((pos[...,1]-np.where(pos[...,2]<9,264-np.clip(pos[...,2]+2,0,11),253))/5,0,1)
    for i in range(3):som[...,i]+=w*np.log(np.clip(sm(ra[...,i],0),.25,2.6))
    pes+=w;print(a,'punti',(w>.1).sum(),'mediana',med.round(2))
R=som/np.maximum(pes,1e-6)[...,None];k=np.clip(pes/.5,0,1);k=G(k,3);forza=float(sys.argv[1]) if len(sys.argv)>1 else .75
# sotto la foto la vecchia pelle si leviga: le sue chiazze non devono sommarsi
li=c**2.2;be=np.stack([G(li[...,i]*ok,7)/np.maximum(G(ok.astype(float),7),1e-3) for i in range(3)],2)
base=li*(1-k[...,None]*.7)+be*k[...,None]*.7;o=base*np.exp(R*forza*k[...,None]);o=np.clip(o,0,1)**(1/2.2)
Image.fromarray((o*255).astype('u1')).save(sys.argv[2] if len(sys.argv)>2 else L+'bruno_tc.webp',quality=90,method=6)
Image.fromarray((np.hstack([c,o,np.repeat(k[...,None],3,2)])*255).astype('u1')).resize((1800,600)).save('/tmp/c.jpg')
