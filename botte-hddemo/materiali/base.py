import json,struct,numpy as np,cv2
from PIL import Image
Z='/home/claude/z/'
nz=lambda a:a/(np.linalg.norm(a,axis=-1,keepdims=True)+1e-9)
def leggi(id):
    b=open(Z+id+'.bin','rb').read();hl=struct.unpack('<I',b[:4])[0];H=json.loads(b[4:4+hl]);o=4+hl;n=H['nv']
    a4=lambda x:(x+3)&~3
    P=np.frombuffer(b,'<i2',n*3,o).reshape(-1,3)/80.;o=a4(o+n*6);N=np.frombuffer(b,'i1',n*4,o).reshape(-1,4)[:,:3]/127.;o+=n*4
    U=np.frombuffer(b,'<u2',n*2,o).reshape(-1,2)/65535.;o+=n*4;S=np.frombuffer(b,'u1',n*4,o).reshape(-1,4);o+=n*4;W=np.frombuffer(b,'u1',n*4,o).reshape(-1,4)/255.;o+=n*4
    I=np.frombuffer(b,'<u2' if n<65536 else '<u4',H['ni'],o).reshape(-1,3).astype(int)
    return H,P,nz(N),U,S,W,I
def atlante(P,N,U,I,TS=2048,extra=None):
    # rasterizza i triangoli nello spazio della texture: per ogni punto posizione, normale, osso
    IT=np.full((TS,TS),-1,np.int32);uv=np.stack([U[:,0]*TS-.5,(1-U[:,1])*TS-.5],1)
    B=np.zeros((TS,TS,3),np.float32)
    for f,t in enumerate(I):
        p=uv[t];x0,y0=np.floor(p.min(0)-1).astype(int);x1,y1=np.ceil(p.max(0)+1).astype(int);x0,y0=max(x0,0),max(y0,0);x1,y1=min(x1,TS-1),min(y1,TS-1)
        d=(p[1,0]-p[0,0])*(p[2,1]-p[0,1])-(p[2,0]-p[0,0])*(p[1,1]-p[0,1])
        if abs(d)<1e-9 or x1<x0 or y1<y0:continue
        X,Y=np.meshgrid(np.arange(x0,x1+1),np.arange(y0,y1+1))
        b1=((X-p[0,0])*(p[2,1]-p[0,1])-(p[2,0]-p[0,0])*(Y-p[0,1]))/d;b2=((p[1,0]-p[0,0])*(Y-p[0,1])-(X-p[0,0])*(p[1,1]-p[0,1]))/d;b0=1-b1-b2
        e=.75/np.sqrt(abs(d));m=(b0>-e)&(b1>-e)&(b2>-e)
        if not m.any():continue
        IT[Y[m],X[m]]=f;B[Y[m],X[m]]=np.stack([b0[m],b1[m],b2[m]],1)
    return IT,B
def vista(X,C,N=None,yaw=0,box=None,W=500,H=900,luce=None):
    a=np.radians(yaw);R=np.array([[np.cos(a),0,np.sin(a)],[0,1,0],[-np.sin(a),0,np.cos(a)]]);p=X@R.T
    x0,x1,y0,y1=box or (p[:,0].min(),p[:,0].max(),p[:,1].min(),p[:,1].max());s=min(W/(x1-x0),H/(y1-y0))*.98
    x=(W/2+(p[:,0]-(x0+x1)/2)*s).astype(int);y=(H/2-(p[:,1]-(y0+y1)/2)*s).astype(int)
    if N is not None:
        n=N@R.T
        if luce is not None:
            l=nz(np.array(luce,float));C=np.clip(((C/255.)**2.2*(.18+1.5*np.clip(n@l,0,1))[:,None]))**(1/2.2)*255 if 0 else (np.clip((C/255.)**2.2*(.18+1.5*np.clip(n@l,0,1))[:,None],0,1))**(1/2.2)*255
    r=max(1,int(np.ceil(s*.12)));im=np.full((H,W,3),128,np.uint8);o=np.argsort(p[:,2]);
    for dx in range(-r//2+1,r//2+1):
        for dy in range(-r//2+1,r//2+1):
            xx,yy=x[o]+dx,y[o]+dy;k=(xx>=0)&(xx<W)&(yy>=0)&(yy<H);im[yy[k],xx[k]]=C[o][k]
    return im
