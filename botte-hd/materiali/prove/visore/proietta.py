# proietta.py modello.glb ritaglio.png uscita.glb [fov] [quotaFoto] : proietta la fotografia di partenza (nitida) sulle facce che si vedono da davanti; le altre tengono la texture del modello
import sys,numpy as np,trimesh
from PIL import Image
from scipy.optimize import minimize
from scipy import ndimage as nd
gf,ph,out=sys.argv[1:4];fov=float(sys.argv[4]) if len(sys.argv)>4 else 30
g=next(iter(trimesh.load(gf,process=False).geometry.values()));m=g.visual.material
P=np.asarray(g.vertices,float);F=np.asarray(g.faces);U=np.asarray(g.visual.uv,float);N=np.asarray(g.vertex_normals,float)
A=np.asarray(Image.open(ph).convert('RGB'));W=A.shape[0];M=nd.binary_opening(A.max(2)>10,iterations=2);l,k=nd.label(M);s=nd.sum(M,l,range(1,k+1));M=nd.binary_fill_holes(l==1+np.argmax(s))
f=W/2/np.tan(np.radians(fov/2))
def pr(P,p):
    d,x,y,t=p;c,s_=np.cos(t),np.sin(t);Y=P[:,1]*c-P[:,2]*s_;Z=P[:,1]*s_+P[:,2]*c;z=d-Z;return W/2+f*(P[:,0]-x)/z,W/2-f*(Y-y)/z,z
S=256;Ms=nd.zoom(M.astype(float),S/W,order=1)>.5
def ras(p,n,ids=False):
    X,Y,z=pr(P,p);q=n/W;X=X*q;Y=Y*q;B=np.full((n,n),1e9);I=np.full((n,n),-1,int)
    for i,(a,b,c) in enumerate(F):
        x0,x1,x2,y0,y1,y2=X[a],X[b],X[c],Y[a],Y[b],Y[c];D=(x1-x0)*(y2-y0)-(x2-x0)*(y1-y0)
        if abs(D)<1e-9:continue
        l_,r=int(max(0,np.floor(min(x0,x1,x2)))),int(min(n-1,np.ceil(max(x0,x1,x2))));t,b_=int(max(0,np.floor(min(y0,y1,y2)))),int(min(n-1,np.ceil(max(y0,y1,y2))))
        if l_>r or t>b_:continue
        gx=np.arange(l_,r+1)+.5;gy=(np.arange(t,b_+1)+.5)[:,None];u=((gx-x0)*(y2-y0)-(x2-x0)*(gy-y0))/D;v=((x1-x0)*(gy-y0)-(gx-x0)*(y1-y0))/D;k=(u>=-1e-6)&(v>=-1e-6)&(u+v<=1+1e-6)
        if not k.any():continue
        zz=z[a]+u*(z[b]-z[a])+v*(z[c]-z[a]);w=k&(zz<B[t:b_+1,l_:r+1]);B[t:b_+1,l_:r+1][w]=zz[w];I[t:b_+1,l_:r+1][w]=i
    return (I,B)
# misura veloce: riquadro e sagoma con i soli vertici
ys,xs=np.where(M);T=np.array([xs.min(),xs.max(),ys.min(),ys.max()],float);sotto=P[np.random.RandomState(0).choice(len(P),min(len(P),20000),False)]
dt=nd.distance_transform_edt(~Ms)-0;di=nd.distance_transform_edt(Ms)
def err(p):
    X,Y,z=pr(sotto,p);b=np.array([np.percentile(X,.05),np.percentile(X,99.95),np.percentile(Y,.05),np.percentile(Y,99.95)]);e=((b-T)**2).mean()/W/W*4000
    i=np.clip((Y*S/W).astype(int),0,S-1);j=np.clip((X*S/W).astype(int),0,S-1);h=np.zeros((S,S),bool);h[i,j]=1;h=nd.binary_closing(h,iterations=3);return e+ (h^Ms).sum()/Ms.sum()
best=min((minimize(err,[d0,0,0,t0],method='Nelder-Mead',options=dict(initial_simplex=np.array([[d0,0,0,t0],[d0*1.08,0,0,t0],[d0,.04,0,t0],[d0,0,.04,t0],[d0,0,0,t0+.06]]),maxiter=260)) for d0 in(1.7,2.1) for t0 in(0,)),key=lambda r:r.fun);p=best.x;print('camera',p.round(3),'errore',round(best.fun,4))
I,B=ras(p,1024);X,Y,z=pr(P,p);vis=np.zeros(len(F),bool);cnt=np.bincount(I[I>=0],minlength=len(F))
ar=.5*np.abs((X[F[:,1]]-X[F[:,0]])*(Y[F[:,2]]-Y[F[:,0]])-(X[F[:,2]]-X[F[:,0]])*(Y[F[:,1]]-Y[F[:,0]]))*(1024/W)**2
fn=np.cross(P[F[:,1]]-P[F[:,0]],P[F[:,2]]-P[F[:,0]]);fn/=np.linalg.norm(fn,axis=1,keepdims=True)+1e-12;C=P[F].mean(1);d=p[0];t=p[3];cam=np.array([p[1],p[2]*np.cos(t)+d*np.sin(t),-p[2]*np.sin(t)+d*np.cos(t)]);vv=cam-C;vv/=np.linalg.norm(vv,axis=1,keepdims=True);co=(fn*vv).sum(1)
q=np.clip((np.stack([X,Y],1)[F].mean(1)*S*4/W).astype(int),0,S*4-1);zc=z[F].mean(1);front=zc<B[q[:,1],q[:,0]]+.012
vis=(co>.06)&((cnt>ar*.1)&(cnt>0)|(ar<3)&front)
print('facce',len(F),'con foto',vis.sum())
# colore: riempi oltre la sagoma per non prendere il nero
idx=nd.distance_transform_edt(~nd.binary_erosion(M,iterations=3),return_distances=False,return_indices=True);A2=A[idx[0],idx[1]]
x0,x1,y0,y1=[int(v) for v in(max(0,T[0]-8),min(W,T[1]+8),max(0,T[2]-8),min(W,T[3]+8))];L=2048;foto=Image.fromarray(A2[y0:y1,x0:x1]);hF=int(L*(y1-y0)/(x1-x0));quota=min(.72,hF/L);hF=int(L*quota);foto=foto.resize((L,hF),Image.LANCZOS);hA=L-hF
def comp(t,fondo,con):
    o=Image.new('RGB',(L,L),fondo)
    if con:o.paste(foto,(0,0))
    if t is not None:o.paste(t.convert('RGB').resize((L,hA),Image.LANCZOS),(0,hF))
    return o
nF=F.copy();a=np.unique(F[vis]);b=np.unique(F[~vis]);ma=np.full(len(P),-1);mb=ma.copy();ma[a]=np.arange(len(a));mb[b]=len(a)+np.arange(len(b));nF[vis]=ma[F[vis]];nF[~vis]=mb[F[~vis]]
UF=np.stack([(X[a]-x0)/(x1-x0),1-np.clip((Y[a]-y0)/(y1-y0),0,1)*hF/L],1);UA=np.stack([U[b,0],U[b,1]*hA/L],1)
def rm(t):# metallo e ruvidità: sulla parte con la foto vale la media dei punti visti, senza macchie
    if t is None:return None
    a=np.asarray(t.convert('RGB'));h,w=a.shape[:2];uv=U[np.unique(F[vis])];c=a[np.clip(((1-uv[:,1])*h).astype(int),0,h-1),np.clip((uv[:,0]*w).astype(int),0,w-1)];me=np.median(c,0);return comp(t,tuple(int(v) for v in(255,max(70,me[1]),me[2])),0)
from trimesh.visual.material import PBRMaterial as Mt
mat=Mt(baseColorTexture=comp(m.baseColorTexture,(0,0,0),1),normalTexture=comp(m.normalTexture,(128,128,255),0),occlusionTexture=comp(m.occlusionTexture,(255,255,255),0) if m.occlusionTexture else None,metallicRoughnessTexture=rm(m.metallicRoughnessTexture),metallicFactor=1.,roughnessFactor=1.)
o=trimesh.Trimesh(np.concatenate([P[a],P[b]]),nF,vertex_normals=np.concatenate([N[a],N[b]]),process=False,visual=trimesh.visual.TextureVisuals(uv=np.concatenate([UF,UA]),material=mat));o.export(out)
