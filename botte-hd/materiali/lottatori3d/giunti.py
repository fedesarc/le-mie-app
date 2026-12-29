# giunti.py id... : trova le giunture (mani, gomiti, spalle...) e i punti del viso su ogni modello finito, guardandolo da davanti -> giunti/<id>.json e foglio di controllo
import sys,json,ctypes,os,numpy as np,cv2,trimesh
from ai_edge_litert.interpreter import Interpreter
Q='/home/claude/lott/';MP=Q+'mpw/mediapipe/modules/';L=ctypes.CDLL(Q+'ras.so');p_=lambda a:a.ctypes.data_as(ctypes.c_void_p);os.makedirs(Q+'giunti',exist_ok=True)
def rete(f):
    i=Interpreter(MP+f);i.allocate_tensors();a=i.get_input_details()[0]
    def g(x):i.set_tensor(a['index'],x.astype(np.float32)[None]);i.invoke();return {d['name']:i.get_tensor(d['index']).copy() for d in i.get_output_details()}
    return g
POSA=rete('pose_landmark/pose_landmark_full.tflite');VISO=rete('face_landmark/face_landmark.tflite')
def apri(id):
    g=next(iter(trimesh.load(Q+f'fin/{id}.glb',process=False).geometry.values()));return np.asarray(g.vertices,np.float32),np.ascontiguousarray(g.faces,np.int32),np.asarray(g.visual.uv,np.float32),np.asarray(g.visual.material.baseColorTexture.convert('RGB'))
def orto(P,F,U,T,cx,cy,alt,n):# vista piatta da davanti: alt unita' in n pixel
    k=n/alt;X=np.ascontiguousarray((P[:,0]-cx)*k+n/2,np.float32);Y=np.ascontiguousarray(n/2-(P[:,1]-cy)*k,np.float32);z=np.ascontiguousarray(10-P[:,2],np.float32);I=np.full((n,n),-1,np.int32);D=np.full((n,n),1e9,np.float32);B=np.zeros((n,n,2),np.float32);L.vista(len(F),p_(F),p_(X),p_(Y),p_(z),n,n,p_(I),p_(D),p_(B));M=I>=0;f=F[I[M]];b=B[M];w=np.stack([1-b.sum(1),b[:,0],b[:,1]],1);uv=sum(U[f[:,i]]*w[:,i:i+1] for i in range(3));S=T.shape[0];o=np.full((n,n,3),150,np.uint8);o[M]=T[np.clip(((1-uv[:,1])*S).astype(int),0,S-1),np.clip((uv[:,0]*S).astype(int),0,S-1)];return o,10-D
if __name__=='__main__':
    N=sys.argv[1:];fo=[]
    for id in N:
        P,F,U,T=apri(id);a,b=P.min(0),P.max(0);h=b[1]-a[1];alt=h*1.25;cx,cy=0.,(a[1]+b[1])/2
        im,_=orto(P,F,U,T,cx,cy,alt,1024);r=None
        for it in range(3):# il ritaglio giusto e' centrato sul bacino
            x=cv2.resize(orto(P,F,U,T,cx,cy,alt,768)[0],(256,256),interpolation=cv2.INTER_AREA)/255.;o=POSA(x);q=[v for v in o.values() if v.size==195][0].reshape(39,5);k=alt/256;r=np.stack([cx+(q[:,0]-128)*k,cy-(q[:,1]-128)*k,1/(1+np.exp(-q[:,3]))],1);c=(r[23]+r[24])/2;cx=float(c[0]);cy=float(c[1]) if it<2 else cy;alt=h*1.22
        g=dict(posa=r[:33].tolist(),min=a.tolist(),max=b.tolist())
        # viso
        fc=r[:11,:2].mean(0);l=h*.17;fx,fy=float(fc[0]),float(fc[1]);v=None
        for it in range(3):
            x=cv2.resize(orto(P,F,U,T,fx,fy,l,576)[0],(192,192),interpolation=cv2.INTER_AREA)/255.;o=VISO(x);v={k:u for k,u in o.items()};m=[u for u in v.values() if u.size==1404][0].reshape(468,3);k=l/192;m=np.stack([fx+(m[:,0]-96)*k,fy-(m[:,1]-96)*k],1);lo,hi=m.min(0),m.max(0);fx,fy=[float(t) for t in (lo+hi)/2];l=float(max(hi-lo)*1.5)
        g['viso']=m.tolist();g['fl']={k:u.ravel().tolist() for k,u in v.items() if u.size<4};
        extra={}
        for kk,u in v.items():
            if 4<u.size<1404:extra[kk]=u.ravel().tolist()
        g['altri']=extra;json.dump(g,open(Q+f'giunti/{id}.json','w'))
        n=1024;K=n/(h*1.25);px=lambda t:(int((t[0]-0)*K+n/2),int(n/2-(t[1]-(a[1]+b[1])/2)*K))
        for i,j in((11,13),(13,15),(12,14),(14,16),(11,12),(23,24),(11,23),(12,24),(23,25),(25,27),(24,26),(26,28),(15,19),(16,20)):cv2.line(im,px(r[i]),px(r[j]),(255,0,0),3)
        for i in range(33):cv2.circle(im,px(r[i]),5,(0,255,0),-1)
        for t in m[::4]:cv2.circle(im,px(t),1,(255,255,0),-1)
        cv2.putText(im,id,(20,50),0,1.5,(255,255,255),3);fo.append(cv2.resize(im,(410,410),interpolation=cv2.INTER_AREA));print(id,'conf',np.round(r[[11,13,15,23,25,27],2].min(),2),g['fl'])
    c=9;H=-(-len(fo)//c);m=np.zeros((H*410,c*410,3),np.uint8)
    for i,f in enumerate(fo):m[i//c*410:i//c*410+410,i%c*410:i%c*410+410]=f
    cv2.imwrite('/tmp/giunti.jpg',m[...,::-1],[1,85])
