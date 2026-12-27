# quadri: edifici e pareti lontani, ritagliati da un'immagine frontale di Comfy: python3 quadri.py nome[:versione[:lato]] ...
import cv2,numpy as np,json,os,sys
from PIL import Image
D='/mnt/user-data/uploads/output/botte/';P='/home/claude/t/quadri.json';J=json.load(open(P)) if os.path.exists(P) else {}
TAGLIO={'fornellif':(.33,1),'bigliettofila':(0,1)}
for a in sys.argv[1:]:
    n,v,l=(a.split(':')+['1','1024'])[:3] if a.count(':')<1 else (a.split(':')+['1024'])[:3]
    i=cv2.imread(f'{D}{n}_0000{v}_.png');m=cv2.imread(f'{D}m_{n}_{v}_00001_.png',0);m=cv2.resize(m,i.shape[1::-1])
    ys,xs=np.nonzero(m>110);x0,x1,y0,y1=xs.min(),xs.max()+1,ys.min(),ys.max()+1;i=i[y0:y1,x0:x1];m=m[y0:y1,x0:x1]
    if n in TAGLIO:a_,b_=TAGLIO[n];m[:int(len(m)*a_)]=0;m[int(len(m)*b_):]=0;ys=np.nonzero(m>110)[0];i=i[ys.min():ys.max()+1];m=m[ys.min():ys.max()+1]
    m=cv2.erode(m,np.ones((3,3)));d,lb=cv2.distanceTransformWithLabels((m<215).astype(np.uint8),cv2.DIST_L2,5,labelType=cv2.DIST_LABEL_PIXEL);yy,xx=np.nonzero(m>=215);lut=np.zeros((lb.max()+1,2),int);lut[lb[yy,xx]]=np.stack([yy,xx],1);q=lut[lb];c=i[q[...,0],q[...,1]]
    H,W=m.shape;f=min(int(l)/max(H,W),1.25);o=cv2.resize(np.dstack([c,m]),(int(W*f),int(H*f)),interpolation=cv2.INTER_CUBIC);cv2.imwrite('/tmp/q.png',o)
    w=f'/home/claude/t/qpronti/q_{n}.webp';Image.open('/tmp/q.png').save(w,quality=86,method=6);J[n]=round(W/H,3);print(n,o.shape,J[n],os.path.getsize(w)//1024,'KB')
json.dump(J,open(P,'w'))
