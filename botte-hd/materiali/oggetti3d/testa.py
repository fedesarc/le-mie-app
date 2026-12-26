# avvoltoio in volo: testa e collo rosso spento (TRELLIS li fa quasi bianchi), becco avorio; dopo conv.py
import numpy as np,trimesh,cv2
from PIL import Image
W='/home/claude/le-mie-app/botte-hd/web/img/ogg/volo.webp';S=1024
g=next(iter(trimesh.load('volo.glb',process=False).geometry.values()));P=np.asarray(g.vertices);U=np.asarray(g.visual.uv);F=np.asarray(g.faces);z=P[:,2];print('z',z.min(),z.max(),'y',P[:,1].min(),P[:,1].max())
c=np.asarray(Image.open(W).convert('RGB'),'f4');uv=np.stack([U[:,0]*(S-1),(1-U[:,1])*(S-1)],1);Z=np.full((S,S),-9,'f4')
for f in F:
    if np.abs(P[f][:,0]).max()<.09:cv2.fillConvexPoly(Z,np.round(uv[f]).astype(np.int32),float(z[f].mean()));cv2.polylines(Z,[np.round(uv[f]).astype(np.int32)],True,float(z[f].mean()),2)
L=c.mean(2);sat=(c.max(2)-c.min(2))/np.maximum(c.max(2),1);zm=z.max();print('chiari per z',[(round(zm-d,3),int(((Z>zm-d)&(Z<=zm-d+.02)&(L>105)).sum())) for d in np.arange(.02,.3,.02)])
m=((Z>zm-.20)&(Z<zm-.045)&(L>85)&(sat<.45)).astype('f4');m=cv2.GaussianBlur(m,(0,0),1.5)[...,None]
t=np.array([150,62,52],'f4')*(L[...,None]/150)**.8;Image.fromarray(np.clip(c*(1-m*.85)+t*m*.85,0,255).astype('u1')).save(W,quality=88,method=6)
