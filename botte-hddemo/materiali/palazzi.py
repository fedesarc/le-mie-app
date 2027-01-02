# palazzi.py : le facciate della Piazza (Comfy, rifinite a riquadri), coppi e campanile -> colore e rilievo per js/tre-palazzi.js
import numpy as np,cv2,os
from scipy.ndimage import gaussian_filter as gf
U='/mnt/user-data/uploads/output/botte/';R='/home/claude/le-mie-app/botte-hddemo/img3/'
def rilievo(L,f=2.2):
    h=gf(L,1.)*2.2+gf(L,3)*3+gf(L,9)*3;gx=cv2.Sobel(h.astype(np.float32),cv2.CV_32F,1,0,ksize=3)/4;gy=cv2.Sobel(h.astype(np.float32),cv2.CV_32F,0,1,ksize=3)/4;n=np.dstack([-gx*f,gy*f,np.ones_like(gx)]);return n/np.linalg.norm(n,axis=2,keepdims=True)
def salva(n,A,o,sat=1.18,gam=.92,f=2.2):
    a=np.clip(A/255,0,1)**gam;g=a.mean(2,keepdims=True);a=np.clip(g+(a-g)*sat,0,1)
    cv2.imwrite(R+n+'_c.webp',cv2.resize((a*255).astype(np.uint8),o,interpolation=cv2.INTER_AREA),[cv2.IMWRITE_WEBP_QUALITY,88]);N=rilievo(A.mean(2)/255,f);cv2.imwrite(R+n+'_n.webp',cv2.resize(((N[...,::-1]*.5+.5)*255).astype(np.uint8),(o[0]//2,o[1]//2),interpolation=cv2.INTER_AREA),[cv2.IMWRITE_WEBP_QUALITY,86]);print(n,[os.path.getsize(R+n+e)>>10 for e in('_c.webp','_n.webp')])
for i in(1,2,3,4):
    a=cv2.imread(U+f'pal{i}_s2_00001_.png').astype(np.float32);H=np.zeros((2560,2560,3),np.float32);W=np.zeros((2560,2560,1),np.float32);k=0;r=np.minimum(np.arange(1536),np.arange(1536)[::-1])+1.;w=np.minimum(r/300,1);w=(w[:,None]*w[None])[...,None]+1e-3
    for y in(0,1024):
        for x in(0,1024):
            q=cv2.imread(U+f'palhd{i}_r{k}_00001_.png').astype(np.float32);q=cv2.resize(q,(1536,1536)) if q.shape[0]!=1536 else q;b=cv2.resize(a[y//2:y//2+768,x//2:x//2+768],(1536,1536),interpolation=cv2.INTER_CUBIC);q+=gf(b,(25,25,0))-gf(q,(25,25,0));H[y:y+1536,x:x+1536]+=q*w;W[y:y+1536,x:x+1536]+=w;k+=1
    salva(f'pal{i}',H/W,(2048,2048),{1:1.45,2:1.15,3:1.35,4:1.75}[i],{4:1.12}.get(i,.95))
t=cv2.imread(U+'tegole_00001_.png').astype(np.float32);salva('tegole',t,(1024,1024),1.05,.95,1.4)
