from PIL import Image,ImageFilter
import numpy as np,cv2
W,H=384,480;o=np.zeros((H*3,W*8,3),np.uint8)
for i in range(24):
    a=np.array(Image.open(f'g/{i//2}_{i%2}.png').convert('RGBA'));al=a[...,3]>250
    # si allargano i bordi: niente alone scuro
    inv=(~al).astype(np.uint8);d,l=cv2.distanceTransformWithLabels(inv,cv2.DIST_L2,5,labelType=cv2.DIST_LABEL_PIXEL)
    ys,xs=np.nonzero(al);lut=np.zeros((l.max()+1,2),int);lut[l[ys,xs]]=np.stack([ys,xs],1);q=lut[l];c=a[q[...,0],q[...,1],:3]
    c=cv2.resize(c,(W,H),interpolation=cv2.INTER_AREA);y,x=divmod(i,8);o[y*H:(y+1)*H,x*W:(x+1)*W]=c
Image.fromarray(o).save('folla.webp',quality=84,method=6)
