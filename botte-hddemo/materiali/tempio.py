# tempio.py : dalla facciata ad alta definizione (Comfy, rifinita a riquadri) alla pietra con profondita' vera: colore, rilievo, profondita'
import numpy as np,cv2,os,sys
from scipy.ndimage import label,gaussian_filter as gf
U='/mnt/user-data/uploads/output/botte/';R='/home/claude/le-mie-app/botte-hddemo/img3/'
a=cv2.imread(U+'tempioh1_00001_.png').astype(np.float32);S=2
if os.path.exists(U+'tempiohd_r3_00001_.png'):
    H=np.zeros((2560,2560,3),np.float32);W=np.zeros((2560,2560,1),np.float32);k=0;r=np.minimum(np.arange(1536),np.arange(1536)[::-1])+1.;w=np.minimum(r/300,1);w=(w[:,None]*w[None])[...,None]+1e-3
    for y in(0,1024):
        for x in(0,1024):
            q=cv2.imread(U+f'tempiohd_r{k}_00001_.png').astype(np.float32);b=cv2.resize(a[y//2:y//2+768,x//2:x//2+768],(1536,1536),interpolation=cv2.INTER_CUBIC);q+=gf(b,(25,25,0))-gf(q,(25,25,0));H[y:y+1536,x:x+1536]+=q*w;W[y:y+1536,x:x+1536]+=w;k+=1
    A=H/W
else:A=cv2.resize(a,(2560,2560),interpolation=cv2.INTER_CUBIC)
# cielo: chiaro, grigio, attaccato al bordo alto
hs=a;sat=hs.max(2)-hs.min(2);sk=(hs.min(2)>150)&(sat<34)&(gf(np.abs(hs.mean(2)-gf(hs.mean(2),2)),2)<4);l,_=label(sk);ids=np.unique(np.r_[l[0],l[:600,0],l[:600,-1]]);sk=np.isin(l,ids[ids>0]);sk=cv2.morphologyEx(sk.astype(np.uint8),cv2.MORPH_CLOSE,np.ones((9,9)));sk=cv2.dilate(sk,np.ones((3,3)));yy,xx=np.mgrid[0:1280,0:1280].astype(np.float32)
SL=[(100,395,433,857),(395,495,345,945),(495,610,234,1050),(610,730,126,1156),(730,865,18,1270),(865,1015,-100,1380),(1015,1190,-200,1480),(1190,1232,-240,1520)]
ok=np.zeros((1280,1800),bool);X0=260;Y,X=np.mgrid[0:1280,0:1800].astype(np.float32);X-=X0
for i,(y0,y1,x0,x1) in enumerate(SL):ok|=(Y>=y0)&(Y<y1)&(X>=x0)&(X<=x1)
sE=np.zeros((1280,1800),bool);sE[:,X0:X0+1280]=sk>0;ok&=~sE
# larghezza oltre la foto: la pietra continua specchiata
def largo(im,s):
    h,w=im.shape[:2];p=X0*s;return np.concatenate([im[:,1:p+1][:,::-1],im,im[:,-p-1:-1][:,::-1]],1)
C=np.clip(largo(A,2),0,255)
# profondita': gradoni, scala in pendenza, balaustre, porta
z=np.full(Y.shape,7.,np.float32);
for i,(y0,y1,x0,x1) in enumerate(SL):z=np.where((Y>=y0)&(Y<y1),7.-i,z);co=(Y>=y0)&(Y<y0+34)&(i>0);z=np.where(co,z-.22,z)
z=np.where(Y<100,7,z);t=np.clip((Y-405)/(1190-405),0,1);xl=556+(512-556)*t;xr=733+(800-733)*t;bl=505+(437-505)*t;br=777+(880-777)*t;sl=6.3-6.9*t;st=(Y>405)&(Y<1232);z=np.where(st&(X>xl)&(X<xr),sl,z);z=np.where(st&(((X>=bl)&(X<=xl))|((X>=xr)&(X<=br))),sl-.45,z)
z=np.where((Y>1062)&(Y<1232)&(((X>437)&(X<516))|((X>797)&(X<880))),-.9,z);z=np.where((X>608)&(X<673)&(Y>312)&(Y<404),8.4,z)
L=gf(C.mean(2),1.2);L1=cv2.resize(L,(1800,1280),interpolation=cv2.INTER_AREA);ril=np.clip((gf(L1,2)-gf(L1,16))/60,-1,1)
# colore: pietra calda, meno macchie bianche e nere, muschio dove l'acqua si ferma
c=C[...,::-1]/255;lu=c.mean(2,keepdims=True);c=c/(lu+1e-3)*np.clip(.5*(lu**.92)+.5*gf(lu,(18,18,0))*.95+(lu-gf(lu,(6,6,0)))*.55,0.02,1);rn=np.random.RandomState(3);n=sum(cv2.resize(rn.rand(q,q*2).astype(np.float32),(3600,2560),interpolation=cv2.INTER_CUBIC)*p for q,p in((9,.45),(27,.3),(90,.25)))
bo=np.zeros((1280,1800),np.float32)
for y0,y1,_,_ in SL[1:]:bo=np.maximum(bo,np.exp(-np.maximum(0,Y-y0)/24)*(Y>=y0)+np.exp(-np.maximum(0,y1-Y)/30)*(Y<y1)*(Y>=y0)*.7)
bo=cv2.resize(bo*(~((X>xl)&(X<xr)&st)),(3600,2560));mu=np.clip((n-.50)*5+bo*1.25-.45,0,1)[...,None]*np.clip(1.15-lu*.5,.4,1)
c=c*np.array([1.04,.99,.86]);v=np.array([.33,.42,.16])*(.45+1.1*lu)+.0;c=c*(1-mu*.5)+v*mu*.5
# ombra sotto ogni cornice e dentro gli spigoli
om=np.zeros((1280,1800),np.float32)
for i,(y0,y1,_,_) in enumerate(SL[1:]):om=np.maximum(om,np.exp(-np.maximum(0,Y-y0-34)/16)*(Y>=y0+34)*(Y<y1))
om*=~((X>bl)&(X<br)&st);c*=1-.45*cv2.resize(om,(3600,2560))[...,None]
M=cv2.resize(gf(ok.astype(np.float32),.6),(3600,2560))
out=np.dstack([np.clip(c[...,::-1]*255,0,255),np.clip(M*255,0,255)]).astype(np.uint8);o=(2880,2048);cv2.imwrite(R+'tempio_c.webp',cv2.resize(out,o,interpolation=cv2.INTER_AREA),[cv2.IMWRITE_WEBP_QUALITY,90])
h=gf(L/255,1.)*2.2+gf(L/255,5)*5+gf(L/255,14)*6;gx=cv2.Sobel(h.astype(np.float32),cv2.CV_32F,1,0,ksize=3)/4;gy=cv2.Sobel(h.astype(np.float32),cv2.CV_32F,0,1,ksize=3)/4;nn=np.dstack([-gx*2.6,gy*2.6,np.ones_like(gx)]);nn/=np.linalg.norm(nn,axis=2,keepdims=True);cv2.imwrite(R+'tempio_n.webp',cv2.resize(((nn[...,::-1]*.5+.5)*255).astype(np.uint8),(1440,1024),interpolation=cv2.INTER_AREA),[cv2.IMWRITE_WEBP_QUALITY,88])
G=(450,320);zz=cv2.resize(z,G,interpolation=cv2.INTER_NEAREST);rr=cv2.resize(ril.astype(np.float32),G,interpolation=cv2.INTER_AREA);mm=cv2.resize(ok.astype(np.uint8),G,interpolation=cv2.INTER_AREA)
cv2.imwrite(R+'tempio_z.png',np.dstack([mm*255,np.clip(rr*127+128,0,255),np.clip((zz+1)*25,0,255)]).astype(np.uint8));print(out.shape,[os.path.getsize(R+f)>>10 for f in('tempio_c.webp','tempio_n.webp','tempio_z.png')])
