# volto di pietra: ritaglio, buchi veri per occhi e bocca (dietro ci sta la lava), misure in proporzione
import cv2,numpy as np,json,os
from PIL import Image
D='/mnt/user-data/uploads/output/botte/';i=cv2.imread(D+'voltopietra_00001_.png');m=cv2.imread(D+'m_voltopietra_1_00001_.png',0);m=cv2.resize(m,(1024,1024));m=((m>128)*255).astype(np.uint8)
# riempie il ritaglio (occhi e bocca li buco io) e tiene la sagoma
c,_=cv2.findContours(m,cv2.RETR_EXTERNAL,cv2.CHAIN_APPROX_NONE);m[:]=0;cv2.drawContours(m,[max(c,key=cv2.contourArea)],-1,255,-1);m=cv2.erode(m,np.ones((3,3)));m=cv2.GaussianBlur(m,(0,0),1)
L=cv2.cvtColor(i,cv2.COLOR_BGR2GRAY);b=np.zeros_like(L)
for x0,y0,x1,y1 in((300,290,425,420),(620,300,735,425),(330,640,705,785)):
    q=(cv2.GaussianBlur(L,(0,0),1.5)[y0:y1,x0:x1]<30).astype(np.uint8);n,lb,st,_=cv2.connectedComponentsWithStats(q);k=1+np.argmax(st[1:,4]);z=(lb==k).astype(np.uint8)*255;z=cv2.morphologyEx(z,cv2.MORPH_CLOSE,np.ones((9,9)));z=np.pad(z,40);z=cv2.morphologyEx(z,cv2.MORPH_CLOSE,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(45,45)));z=((cv2.GaussianBlur(z,(0,0),7)>127)*255).astype(np.uint8)[40:-40,40:-40];b[y0:y1,x0:x1]|=z;ys,xs=np.nonzero(z);print('buco',xs.min()+x0,ys.min()+y0,xs.max()+x0,ys.max()+y0)
b=cv2.GaussianBlur(cv2.erode(b,np.ones((3,3))),(0,0),1.2);m=np.minimum(m,255-b)
ys,xs=np.nonzero(m>100);x0,x1,y0,y1=xs.min(),xs.max()+1,ys.min(),ys.max()+1;print('ritaglio',x0,y0,x1,y1)
# pietra piu' scura e vulcanica
f=i.astype(np.float32);g=f.mean(2,keepdims=True);f=np.clip((g+(f-g)*.7)*.80,0,255).astype(np.uint8)
o=np.dstack([f,m])[y0:y1,x0:x1];Image.fromarray(cv2.cvtColor(o,cv2.COLOR_BGRA2RGBA)).save('qpronti/q_voltopietra.webp',quality=88,method=6,exact=True)
J=json.load(open('quadri.json'));J['voltopietra']=round((x1-x0)/(y1-y0),3);json.dump(J,open('quadri.json','w'));print(J['voltopietra'],os.path.getsize('qpronti/q_voltopietra.webp')//1024)
