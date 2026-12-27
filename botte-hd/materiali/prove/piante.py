# foglio delle piante: immagini di Comfy ritagliate con la loro maschera -> img/ogg/piante.webp + piante.json
import cv2,numpy as np,json,os
from PIL import Image
D='/mnt/user-data/uploads/output/botte/';N=[('idroponica',1),('idroponica',2),('pianta3',1),('pianta3',2),('pianta1',1),('pianta1',2),('pianta2',1),('fioriera',1),('fioriera',2),('abete',3),('abete',4),('felcione',1),('felcione',2),('banano',1),('banano',2),('filodendro',1),('filodendro',2),('viti',1),('erbaverde',1),('ramo',1),('cespo',1)]
N=[(n,v) for n,v in N if os.path.exists(f'{D}m_{n}_{v}_00001_.png')]
C=5;S=512;R=-(-len(N)//C);O=np.zeros((R*S,C*S,4),np.uint8);J={}
for i,(n,v) in enumerate(N):
    a=cv2.imread(f'{D}{n}_0000{v}_.png');m=cv2.imread(f'{D}m_{n}_{v}_00001_.png',0)
    if n=='viti':t=int(len(a)*.10);a=a[t:];m=m[int(len(m)*.10):]
    if m.shape!=a.shape[:2]:m=cv2.resize(m,a.shape[1::-1])
    ys,xs=np.nonzero(m>90);x0,x1,y0,y1=max(0,xs.min()-3),xs.max()+3,max(0,ys.min()-3),ys.max()+2;a=a[y0:y1,x0:x1];m=m[y0:y1,x0:x1]
    # grigio del fondo fra le foglie: via dove la maschera e' incerta e il colore e' neutro e chiaro
    h=cv2.cvtColor(a,cv2.COLOR_BGR2HSV);
    if n in('felcione','banano','filodendro','viti','erbaverde','ramo','cespo','abete','pianta1'):
        neu=(h[...,1]<26)&(h[...,2]>168)
        if n=='pianta1':neu[int(len(neu)*.60):]=False
        if n!='abete':m=np.where(neu,0,m).astype(np.uint8)
    k=(m>200);inv=(~k).astype(np.uint8);d,l=cv2.distanceTransformWithLabels(inv,cv2.DIST_L2,5,labelType=cv2.DIST_LABEL_PIXEL);yy,xx=np.nonzero(k);lut=np.zeros((l.max()+1,2),int);lut[l[yy,xx]]=np.stack([yy,xx],1);q=lut[l];c=a[q[...,0],q[...,1]]
    H,W=m.shape;f=min(504/H,504/W);w,h_=int(W*f),int(H*f);X=(i%C)*S+4;Y=(i//C)*S+4
    O[Y-2:Y+h_+2,X-2:X+w+2,:3]=cv2.copyMakeBorder(cv2.resize(c,(w,h_),interpolation=cv2.INTER_AREA),2,2,2,2,cv2.BORDER_REPLICATE);O[Y:Y+h_,X:X+w,3]=cv2.resize(m,(w,h_),interpolation=cv2.INTER_AREA)
    J.setdefault(n,[]).append([round(X/(C*S),4),round(1-(Y+h_)/(R*S),4),round((X+w)/(C*S),4),round(1-Y/(R*S),4),round(W/H,3)])
cv2.imwrite('/tmp/p.png',O);Image.open('/tmp/p.png').save('/home/claude/le-mie-app/botte-hd/web/img/ogg/piante.webp',quality=84,method=6);json.dump(J,open('/home/claude/t/piante.json','w'));print(len(N),O.shape,os.path.getsize('/home/claude/le-mie-app/botte-hd/web/img/ogg/piante.webp'))
b=Image.new('RGB',(O.shape[1],O.shape[0]),'#4a90c0');p=Image.open('/tmp/p.png');b.paste(p,(0,0),p);b.resize((O.shape[1]//2,O.shape[0]//2)).save('/home/claude/t/k7.jpg')
