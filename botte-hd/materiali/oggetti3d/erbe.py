import numpy as np,cv2
from PIL import Image
o=np.zeros((1024,1536,4),'u1');inf=[]
for i,(n,k) in enumerate([('erba_00001_',110),('erba_00002_',110),('salvia_00001_',80),('salvia_00002_',80),('palla_00001_',70)]):
    c=np.asarray(Image.open('g5/'+n+'.png').convert('RGB'),'f4');a=np.clip((250-c.min(2))/k,0,1)
    big=cv2.connectedComponentsWithStats((a>.3).astype('u1'));l=1+np.argmax(big[2][1:,4]);m=cv2.dilate((big[1]==l).astype('u1'),np.ones((25,25)));a=a*m
    q=np.where(a[...,None]>.02,(c-(1-a[...,None])*252)/np.maximum(a[...,None],.02),0);q=np.clip(q,0,255)
    # il colore si allarga nel trasparente: niente alone chiaro
    w=(a>.6).astype('f4');b=cv2.GaussianBlur(q*w[...,None],(0,0),9)/np.maximum(cv2.GaussianBlur(w,(0,0),9),1e-3)[...,None];q=q*(a[...,None]>.6)+b*(a[...,None]<=.6)
    y,x=np.where(a>.35);x0,x1,y0,y1=x.min(),x.max()+1,y.min(),y.max()+1;q=np.dstack([q,a*255])[y0:y1,x0:x1];s=500/max(q.shape[:2]);q=cv2.resize(q,None,fx=s,fy=s,interpolation=cv2.INTER_AREA);H,W=q.shape[:2]
    X=(i%3)*512+6;Y=(i//3)*512+6;o[Y:Y+H,X:X+W]=np.clip(q,0,255);inf.append([round(v,4) for v in(X/1536,1-(Y+H)/1024,(X+W)/1536,1-Y/1024,W/H)])
Image.fromarray(o).save('/home/claude/pw2/img/ogg/erbe.webp',quality=86,method=6);print(inf)
