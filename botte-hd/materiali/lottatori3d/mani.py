# mani.py id... : punti delle dita (21 per mano) sul modello visto da davanti -> giunti/<id>_mani.json
import sys,json,numpy as np,cv2
from giunti import rete,apri,orto,Q
R=rete('hand_landmark/hand_landmark_full.tflite');N=sys.argv[1:];fo=[]
for id in N:
    P,F,U,T=apri(id);O=np.load(Q+f'ossa/{id}.npz');f,fl=float(O['f']),float(O['fl']);P=((P-[0,fl,0])*f).astype(np.float32);J=O['J'];r={}
    for s in(4,7):
        E_,W=J[s+1],J[s+2];best=None
        for giro in(-20,0,20):
            # si gira tutto finche' il braccio punta in alto
            d=(W-E_)[:2];d/=np.linalg.norm(d);a=np.arctan2(d[0],d[1])+np.radians(giro);c_,s_=np.cos(a),np.sin(a);M=np.array([[c_,-s_],[s_,c_]]);Pr=P.copy();Pr[:,:2]=(P[:,:2]-W[:2])@M.T;L=46.;cx,cy=0.,17.
            for it in range(3):
                x=orto(Pr,F,U,T,cx,cy,L,448)[0];o=R(cv2.resize(x,(224,224),interpolation=cv2.INTER_AREA)/255.);k3=[v for v in o.values() if v.size==63];sc=[float(v.ravel()[0]) for v in o.values() if v.size==1];q=k3[0].reshape(21,3) if np.ptp(k3[0])>np.ptp(k3[1]) else k3[1].reshape(21,3);p=np.stack([cx+(q[:,0]-112)*L/224,cy-(q[:,1]-112)*L/224,-q[:,2]*L/224],1);lo,hi=p[:,:2].min(0),p[:,:2].max(0);x0=(cx,cy,L);cx,cy=map(float,(lo+hi)/2);L=float(np.clip(max(hi-lo)*1.7,30,70))
            pr=max(sc) if len(sc)<2 else sc[0]
            if best is None or pr>best[0]:
                w=p.copy();w[:,:2]=p[:,:2]@M+W[:2];w[:,2]+=W[2];im=x.copy();K=448/x0[2];px=lambda t:(int((t[0]-x0[0])*K+224),int(224-(t[1]-x0[1])*K))
                for b in range(5):
                    ch=[0]+[1+b*4+i for i in range(4)]
                    for u,v in zip(ch,ch[1:]):cv2.line(im,px(p[u]),px(p[v]),[(255,0,0),(255,200,0),(0,255,0),(0,200,255),(255,0,255)][b],3)
                est=[np.linalg.norm(p[8+4*i]-p[0])/np.linalg.norm(p[5+4*i]-p[0]) for i in range(4)];best=(pr,w,im,sc,est)
        r[s]=dict(p=best[1].tolist(),c=best[3],est=best[4]);cv2.putText(best[2],f'{id} {s} {best[0]:.2f} {np.mean(best[4]):.2f}',(5,30),0,.9,(255,255,0),2);fo.append(cv2.resize(best[2],(240,240),interpolation=cv2.INTER_AREA))
    json.dump(r,open(Q+f'giunti/{id}_mani.json','w'),default=float)
c=15;H=-(-len(fo)//c);m=np.zeros((H*240,c*240,3),np.uint8)
for i,f in enumerate(fo):m[i//c*240:i//c*240+240,i%c*240:i%c*240+240]=f
cv2.imwrite('/tmp/mani.jpg',m[...,::-1],[1,88])
