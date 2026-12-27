# passo 3: immagini del gruppo. Per persona: 4 lati del corpo (320x400) e 4 della testa (256x256), con i bordi allargati
from PIL import Image
import numpy as np,cv2,sys,glob,os
S=sys.argv[1];D=os.environ.get('IN','/home/claude/folla/s2/');n=len(glob.glob(D+S+'_*.json'));PW,PH=1280,656;C=min(3,n);R=-(-n//C);o=np.zeros((PH*R,PW*C,3),np.uint8)
def cella(f,w,h):
    a=np.array(Image.open(f).convert('RGBA'));al=a[...,3]>250;inv=(~al).astype(np.uint8);d,l=cv2.distanceTransformWithLabels(inv,cv2.DIST_L2,5,labelType=cv2.DIST_LABEL_PIXEL);ys,xs=np.nonzero(al);lut=np.zeros((l.max()+1,2),int);lut[l[ys,xs]]=np.stack([ys,xs],1);q=lut[l]
    return cv2.resize(a[q[...,0],q[...,1],:3],(w,h),interpolation=cv2.INTER_AREA)
for i in range(n):
    y,x=divmod(i,C);x*=PW;y*=PH
    for l in range(4):
        o[y:y+400,x+l*320:x+l*320+320]=cella(f'{D}{S}_{i}_{l*2}.png',320,400);o[y+400:y+656,x+l*256:x+l*256+256]=cella(f'{D}{S}_{i}_{l*2+1}.png',256,256)
    for l in range(2):o[y+400:y+656,x+1024+l*128:x+1152+l*128]=cella(f'{D}{S}_{i}_{8+l}.png',128,256)
Image.fromarray(o).save('/home/claude/folla/'+S+'.webp',quality=86,method=6);print(S,o.shape)
