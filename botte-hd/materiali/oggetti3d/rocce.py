# ricolora le rocce western (masso, lastre): arenaria ocra e ruggine a strati secondo la quota, senza le venature rosa di TRELLIS; polvere sulle facce in alto e alla base
# python3 rocce.py nome strati [cartella img/ogg]   (nome.glb accanto allo script; dopo conv.py)
import sys,numpy as np,trimesh,cv2
from PIL import Image
n=sys.argv[1];ST=float(sys.argv[2]);O=sys.argv[3] if len(sys.argv)>3 else '/home/claude/le-mie-app/botte-hd/web/img/ogg/';S=1024
g=next(iter(trimesh.load(n+'.glb',process=False).geometry.values()));P=np.asarray(g.vertices);U=np.asarray(g.visual.uv);F=np.asarray(g.faces);N=np.asarray(g.vertex_normals)
lo,hi=P.min(0),P.max(0);Y=(P[:,1]-lo[1])/(hi[1]-lo[1]);uv=np.stack([U[:,0]*(S-1),(1-U[:,1])*(S-1)],1)
A=np.stack([Y,N[:,1],P[:,0],P[:,2]],1);B=np.zeros((S,S,4),'f4');M=np.zeros((S,S),'u1')
for f in F:
    a=uv[f];x0,y0=np.maximum(np.floor(a.min(0)).astype(int)-2,0);x1,y1=np.minimum(np.ceil(a.max(0)).astype(int)+2,S-1)
    d=(a[1,1]-a[2,1])*(a[0,0]-a[2,0])+(a[2,0]-a[1,0])*(a[0,1]-a[2,1])
    if abs(d)<1e-9:continue
    X,V=np.meshgrid(np.arange(x0,x1+1),np.arange(y0,y1+1));l0=((a[1,1]-a[2,1])*(X-a[2,0])+(a[2,0]-a[1,0])*(V-a[2,1]))/d;l1=((a[2,1]-a[0,1])*(X-a[2,0])+(a[0,0]-a[2,0])*(V-a[2,1]))/d;l2=1-l0-l1
    e=2/max(3,(x1-x0+y1-y0)/2);m=(l0>-e)&(l1>-e)&(l2>-e);B[V[m],X[m]]=(l0[...,None]*A[f[0]]+l1[...,None]*A[f[1]]+l2[...,None]*A[f[2]])[m];M[V[m],X[m]]=1
H,K,WX,WZ=[B[...,i] for i in range(4)]
mt=g.visual.material;q=lambda t:np.asarray(t.convert('RGB').resize((S,S),Image.LANCZOS),'f4');c=q(mt.baseColorTexture);ao=q(mt.occlusionTexture)[...,:1]/255
L=c.mean(2)*M;w=cv2.blur(M.astype('f4'),(91,91))+1e-3;med=cv2.blur(L,(91,91))/w;det=np.clip(L/np.maximum(med,20),.55,1.35);det=np.where(det>1,1+(det-1)*.35,det)[...,None]**.75
T=np.random.default_rng(7).random((512,512),'f4');T=cv2.GaussianBlur(np.tile(T,(3,3)),(0,0),1.6)[512:1024,512:1024];T=(T-T.mean())/T.std()*.5
R=lambda u,v:cv2.remap(T,((u%1)*511).astype('f4'),((v%1)*511).astype('f4'),cv2.INTER_LINEAR)
no=R(WX*.12+.3,WZ*.12+H*.05+.1)*.9+R(WX*.5,WZ*.5+H*.2+.5)*.35;gr=R(WX*2.1+H*.7,WZ*2.1-H*.6)*.6+R(WX*5+H*2,WZ*5+H*3)*.5
h=lambda s:np.array([int(s[i:i+2],16) for i in(1,3,5)],'f4')
pal=np.stack([h(x) for x in['#b0662f','#c98a48','#9c5a2c','#d29a58','#b87238','#c48446','#dcab6a','#a8632f']]);k=len(pal)
s=H*ST+no*.9+5;i=np.floor(s).astype(int)%k;fr=(s%1)[...,None]**4;b=pal[i]*(1-fr)+pal[(i+1)%k]*fr;b=b*.6+pal.mean(0)*.4
b=b*(1+.11*gr[...,None]);t=np.clip((K-.45)/.4,0,1)[...,None]*.6;t=np.maximum(t,np.clip(1-H/.14,0,1)[...,None]*.55);b=b*(1-t)+h('#d2a060')*t
o=np.clip(b*det*(.42+.58*ao)*.88,0,255);o=np.where(M[...,None]>0,o,pal.mean(0)*.8)
Image.fromarray(o.astype('u1')).save(O+n+'.webp',quality=86,method=6);r,gg,bb=o[M>0].mean(0);print(n,'medio',round(r),round(gg),round(bb),'pixel con blu>verde',float((o[M>0][:,2]>o[M>0][:,1]).mean()))
