# vista frontale ortografica (z verso chi guarda): colore e profondita, per trovare insegne e vetri
import sys,numpy as np,trimesh
from PIL import Image
for n in sys.argv[1:]:
    g=next(iter(trimesh.load(n+'.glb',process=False).geometry.values()));T=np.asarray(g.visual.material.baseColorTexture.convert('RGB'));P=np.asarray(g.vertices);U=np.asarray(g.visual.uv);F=np.asarray(g.faces)
    lo,hi=P.min(0),P.max(0);h=hi[1]-lo[1];S=900;Q=(P-[(lo[0]+hi[0])/2,lo[1],(lo[2]+hi[2])/2])/h;W=int((hi[0]-lo[0])/h*S)+20
    im=np.zeros((S,W,3),'u1');D=np.full((S,W),-9.)
    for f in F:
        a=Q[f];x=a[:,0]*S+W/2;y=S-1-a[:,1]*S;x0,x1=max(0,int(x.min())),min(W-1,int(x.max())+1);y0,y1=max(0,int(y.min())),min(S-1,int(y.max())+1)
        d=(y[1]-y[2])*(x[0]-x[2])+(x[2]-x[1])*(y[0]-y[2])
        if abs(d)<1e-6 or x1<x0 or y1<y0:continue
        X,Y=np.meshgrid(np.arange(x0,x1+1),np.arange(y0,y1+1));l0=((y[1]-y[2])*(X-x[2])+(x[2]-x[1])*(Y-y[2]))/d;l1=((y[2]-y[0])*(X-x[2])+(x[0]-x[2])*(Y-y[2]))/d;l2=1-l0-l1
        z=l0*a[0,2]+l1*a[1,2]+l2*a[2,2];m=(l0>=-.01)&(l1>=-.01)&(l2>=-.01)&(z>D[Y,X])
        if not m.any():continue
        u=l0[:,:,None]*U[f[0]]+l1[:,:,None]*U[f[1]]+l2[:,:,None]*U[f[2]];t=T[((1-u[...,1])*(T.shape[0]-1)).clip(0,T.shape[0]-1).astype(int),(u[...,0]*(T.shape[1]-1)).clip(0,T.shape[1]-1).astype(int)]
        im[Y[m],X[m]]=t[m];D[Y[m],X[m]]=z[m]
    np.save('f_'+n+'.npy',D);Image.fromarray(im).save('f_'+n+'.png');print(n,W)
