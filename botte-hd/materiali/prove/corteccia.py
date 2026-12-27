# rende ripetibile la corteccia di Comfy e la scrive per il gioco
import cv2,numpy as np
from PIL import Image
a=cv2.imread('/mnt/user-data/uploads/output/botte/corteccia_00001_.png').astype(np.float32);h,w=a.shape[:2];a=a[:,int(w*.24):int(w*.76)];a=cv2.resize(a[:a.shape[1]*3//2],(1024,1024),interpolation=cv2.INTER_CUBIC)
b=cv2.GaussianBlur(a,(0,0),150);a=np.clip(a-b*.75+b.mean((0,1))*.75,0,255)
n=1024;m=128
def giunta(a):
    # i bordi si fondono con l'immagine spostata di mezzo giro
    s=np.roll(a,n//2,1);w=np.clip(np.minimum(np.arange(n),n-1-np.arange(n))/m,0,1)[None,:,None];return a*w+s*(1-w)
a=giunta(a);a=giunta(a.transpose(1,0,2)).transpose(1,0,2);a=cv2.resize(np.clip(a,0,255).astype(np.uint8),(768,768),interpolation=cv2.INTER_AREA)
Image.fromarray(a[...,::-1]).save('/home/claude/le-mie-app/botte-hd/web/img/tr/corteccia.webp',quality=80,method=6)
c=a.reshape(-1,3).mean(0)[::-1].astype(int);open('/home/claude/t/corteccia.txt','w').write('%02x%02x%02x'%tuple(c));print(c)
