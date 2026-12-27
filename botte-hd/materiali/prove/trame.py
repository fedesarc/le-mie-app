# rende ripetibili le superfici di Comfy (muro, controsoffitto, pavimento, noce): python3 trame.py nome:scurisci ...
import cv2,numpy as np,json,os,sys
from PIL import Image
P='/home/claude/t/trame.json';J=json.load(open(P)) if os.path.exists(P) else {};n=1024;m=150
def giunta(a):
    s=np.roll(a,n//2,1);w=np.clip(np.minimum(np.arange(n),n-1-np.arange(n))/m,0,1);w=(w*w*(3-2*w))[None,:,None];return a*w+s*(1-w)
for k in sys.argv[1:]:
    a=cv2.imread(f'/mnt/user-data/uploads/output/botte/{k}_00001_.png').astype(np.float32);a=cv2.resize(a[40:-40,40:-40],(n,n));b=cv2.GaussianBlur(a,(0,0),120);a=a-b*.85+b.mean((0,1))*.85
    a=giunta(a);a=giunta(a.transpose(1,0,2)).transpose(1,0,2);a=np.clip(a,0,255).astype(np.uint8);c=a.reshape(-1,3).mean(0)[::-1].astype(int);J[k]='%02x%02x%02x'%tuple(c)
    w=f'/home/claude/le-mie-app/botte-hd/web/img/tr/{k}.webp';Image.fromarray(cv2.resize(a,(768,768),interpolation=cv2.INTER_AREA)[...,::-1]).save(w,quality=78,method=6);print(k,J[k],os.path.getsize(w)//1024,'KB')
json.dump(J,open(P,'w'))
