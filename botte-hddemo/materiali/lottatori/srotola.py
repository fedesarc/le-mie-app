import numpy as np,sys,cv2
import ripara as rp
from PIL import Image
def campioni(P,N,U,w,I,C,sel,n=2500000,seme=0):
    T=I[sel];a=np.linalg.norm(np.cross(P[T[:,1]]-P[T[:,0]],P[T[:,2]]-P[T[:,0]]),axis=1)+1e-9;r=np.random.RandomState(seme);k=r.choice(len(T),n,p=a/a.sum());b=r.dirichlet((1,1,1),n);f=lambda A:np.einsum('nk,nkc->nc',b,A[T[k]])
    p=f(P);u=f(U);h,l=C.shape[:2];return p,f(N),C[np.clip(((1-u[:,1])*h).astype(int),0,h-1),np.clip((u[:,0]*l).astype(int),0,l-1)],k
if __name__=='__main__':
    for id in sys.argv[1:]:
        H,P,N,U,w,I,X=rp.leggi(id,rp.O);J=np.array(H['J']);C=np.asarray(Image.open(f'{rp.O}{id}_c.webp').convert('RGB'));hy=(J[10][1]+J[13][1])/2;cx=(J[10][0]+J[13][0])/2;cz=(J[10][2]+J[13][2])/2
        arm=w[:,[4,5,6,7,8,9]+list(range(20,52))].sum(1);s=(P[I][:,:,1].max(1)<hy+45)&(arm[I].max(1)<.3);p,n,c,k=campioni(P,N,U,w,I,C,s)
        W,Hh=900,500;a=(np.arctan2(p[:,0]-cx,p[:,2]-cz)+np.pi)/(2*np.pi)*W;y=(hy+45-p[:,1])/(hy+45)*Hh;r=np.hypot(p[:,0]-cx,p[:,2]-cz);o=np.argsort(r);im=np.zeros((Hh,W,3),np.uint8);rr=np.zeros((Hh,W),np.float32);yi=np.clip(y.astype(int),0,Hh-1);ai=a.astype(int)%W;im[yi[o],ai[o]]=c[o];rr[yi[o],ai[o]]=r[o]
        for q in range(0,int(hy+45),20):yy=int((hy+45-q)/(hy+45)*Hh);cv2.putText(im,str(q),(2,yy),0,.5,(255,255,0),1);im[min(yy,Hh-1),:30]=255
        g=np.clip(rr*4,0,255).astype(np.uint8);Image.fromarray(np.hstack([im,np.repeat(g[:,:,None],3,2)])).save(f'/tmp/gon/{id}.png')
