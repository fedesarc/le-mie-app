# ricolora la mesa: strati caldi secondo la quota, tenendo il disegno della roccia; -> mesa.webp
import numpy as np,trimesh,cv2
from PIL import Image
g=next(iter(trimesh.load('mesa.glb',process=False).geometry.values()));P=np.asarray(g.vertices);U=np.asarray(g.visual.uv);F=np.asarray(g.faces);S=2048
lo,hi=P.min(0),P.max(0);Y=(P[:,1]-lo[1])/(hi[1]-lo[1]);N=np.asarray(g.vertex_normals)
H=np.zeros((S,S),'f4');K=np.zeros((S,S),'f4');M=np.zeros((S,S),'u1');WX=np.zeros((S,S),'f4');WZ=np.zeros((S,S),'f4')
uv=np.stack([U[:,0]*(S-1),(1-U[:,1])*(S-1)],1);an=np.arctan2(P[:,2],P[:,0])
for f in F:
    a=uv[f];x0,y0=np.floor(a.min(0)).astype(int)-2;x1,y1=np.ceil(a.max(0)).astype(int)+2;x0=max(x0,0);y0=max(y0,0);x1=min(x1,S-1);y1=min(y1,S-1)
    d=(a[1,1]-a[2,1])*(a[0,0]-a[2,0])+(a[2,0]-a[1,0])*(a[0,1]-a[2,1])
    if abs(d)<1e-9:continue
    X,V=np.meshgrid(np.arange(x0,x1+1),np.arange(y0,y1+1));l0=((a[1,1]-a[2,1])*(X-a[2,0])+(a[2,0]-a[1,0])*(V-a[2,1]))/d;l1=((a[2,1]-a[0,1])*(X-a[2,0])+(a[0,0]-a[2,0])*(V-a[2,1]))/d;l2=1-l0-l1
    e=2.0/max(3,(x1-x0+y1-y0)/2);m=(l0>-e)&(l1>-e)&(l2>-e);
    H[V[m],X[m]]=(l0*Y[f[0]]+l1*Y[f[1]]+l2*Y[f[2]])[m];K[V[m],X[m]]=(l0*N[f[0],1]+l1*N[f[1],1]+l2*N[f[2],1])[m];M[V[m],X[m]]=1;WX[V[m],X[m]]=(l0*P[f[0],0]+l1*P[f[1],0]+l2*P[f[2],0])[m];WZ[V[m],X[m]]=(l0*P[f[0],2]+l1*P[f[1],2]+l2*P[f[2],2])[m]
mt=g.visual.material;c=np.asarray(mt.baseColorTexture.convert('RGB'),'f4');ao=np.asarray(mt.occlusionTexture.convert('RGB'),'f4')[...,0]/255
L=c.mean(2);med=cv2.blur(L,(161,161));det=np.clip(L/np.maximum(med,20),.45,1.7)
T=np.random.default_rng(4).random((512,512),'f4');T=cv2.GaussianBlur(T,(0,0),1.2);T=(T-T.mean())/T.std()*.5
def R(u,v):
    return cv2.remap(T,((u%1)*511).astype('f4'),((v%1)*511).astype('f4'),cv2.INTER_LINEAR)
no=R(WX*.09+.3,WZ*.09+H*.02+.1)*.9+R(WX*.4,WZ*.4+.5)*.3
col=R(WX*1.1+WZ*.35,WZ*1.1+H*.05-WX*.35+.2)*.6+R(WX*2.6+WZ,WZ*2.6-WX+H*.12)*.5
h=lambda s:np.array([int(s[i:i+2],16) for i in(1,3,5)],'f4')
pal=np.stack([h(x) for x in['#b5552f','#d07a44','#a84a2a','#dc9058','#bb5f34','#cf7c48','#e6a870','#b2512e','#d58850','#a94c2c']])
s=H*40+no*.8+7;i=np.floor(s).astype(int)%10;fr=(s%1)[...,None]**5;b=pal[i]*(1-fr)+pal[(i+1)%10]*fr;b=b*.55+pal.mean(0)*.45;b=b*(1+.13*col[...,None]*np.clip(1-K/.5,0,1)[...,None])
t=np.clip((K-.35)/.35,0,1)[...,None];b=b*(1-t*.75)+h('#d79a62')*(t*.75)
o=b*(det[...,None]**.9)*(.5+.5*ao[...,None])*.80+(c-L[...,None])*.12
Image.fromarray(np.clip(o,0,255).astype('u1')).save('/home/claude/pw2/img/ogg/mesa.webp',quality=86,method=6)
mt.baseColorTexture=Image.fromarray(np.clip(o,0,255).astype('u1'));trimesh.Scene(g).export('mesac.glb')
