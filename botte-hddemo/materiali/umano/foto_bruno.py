# foto_bruno.py : pelle e vestiti di Bruno dalle foto di Comfy (dopo umano.py, viste in /tmp/vcorpo e /tmp/viste)
import json,sys;from riporta2 import *
F='/mnt/user-data/uploads/output/botte/';cam=json.load(open('/tmp/vcorpo/cam.json'));V=lambda p:(lambda a:(f'/tmp/vcorpo/bruno_v{a}.png',f'/tmp/vcorpo/{p}_m{a}.png'))
foto={a:F+f'giov{a}_00001_.png' for a in(0,45,-45,90,-90,135,-135,180)}
def apri(f,S=2048):return np.asarray(Image.open(L+f).convert('RGB').resize((S,S),1)).astype(np.float32)/255
def scrivi(o,f,S=2048):Image.fromarray((np.clip(o,0,1)*255).astype('u1')).resize((S,S),1).save(L+f,quality=90,method=6)
for pz,t,forza,lev in(('pelle','u',.8,.5),('vesti','v',.42,.5)):
    import os,shutil
    b=L+f'base_{t}c.webp'
    shutil.copy(L+f'bruno_{t}c.webp',b) if '--nuovo' in sys.argv or not os.path.exists(b) else None
    P,N,U,I=pezzo('bruno',pz);g=stendi(P,N,U,I,2048);c=apri(f'base_{t}c.webp');o,k,R=riporta(c,g,V(pz),foto,cam,forza,lev,ero=5,muscoli=.45 if t=='u' else .25,bassa=14 if t=='u' else 9);scrivi(o,f'bruno_{t}c.webp')
    if t=='u':
        h=rilievo(o,g[2],2.5,1.1)*k;bu=apri('bruno_ub.webp')[...,0]-.5;bu=bu*.35+h*.55;scrivi(np.repeat((np.clip(bu,-.5,.5)+.5)[...,None],3,2),'bruno_ub.webp')
    Image.fromarray((np.hstack([c,o])*255).astype('u1')).resize((1600,800)).save(f'/tmp/foto_{pz}.jpg')
# viso: foto hdl*_62 con le viste di allora (/tmp/viste0), sulla tela nuova
import shutil,os
b=L+'base_tc.webp';shutil.copy(L+'bruno_tc.webp',b) if '--nuovo' in sys.argv or not os.path.exists(b) else None
cam=json.load(open('/tmp/viste0/cam.json'));P,N,U,I=pezzo('bruno','testa');g=stendi(P,N,U,I,2048);c=apri('base_tc.webp');y,z=g[0][...,1],g[0][...,2];mk=np.clip((y-np.where(z<9,262-np.clip(z+2,0,11),254))/5,0,1)
o,k,R=riporta(c,g,lambda a:(f'/tmp/viste0/bruno_v{a}.png',f'/tmp/viste0/bruno_m{a}.png'),{0:F+'hdl0_62_00001_.png',-50:F+'hdl-50_62_00001_.png',50:F+'hdl50_62_00001_.png'},cam,.9,.7,mk=mk,bassa=18,ero=7);
# attacco del collo: la tinta e' quella della pelle che gli sta accanto
from scipy.spatial import cKDTree
Pp,Np,Up,Ip=pezzo('bruno','pelle');gp=stendi(Pp,Np,Up,Ip,1024);cp=apri('bruno_uc.webp',1024);m=gp[2]&(gp[0][...,1]>240);X=g[0];pi_=X[...,1]-(257.-.42*(X[...,2]+4))-1.15*np.maximum(0,np.abs(X[...,0]-1.2)-12.5);q=g[2]&(pi_<13);d,j=cKDTree(gp[0][m]).query(X[q],k=12);w=1/(d+.8);w/=w.sum(1,keepdims=True);cc=(cp[m][j]*w[...,None]).sum(1);h=1-np.clip((pi_[q]-4.2)/8,0,1);h=(h*h*(3-2*h))[:,None];o[q]=o[q]*(1-h)+cc*h
i=dt(~g[2],return_indices=True);z=o[i[1][0],i[1][1]];o=np.where((i[0]<5)[...,None],z,o);scrivi(o,'bruno_tc.webp')
