# giunture.py : chi porta gonna o veste aveva anche, ginocchia e caviglie messe a caso (tutte sulla stessa linea). Si rimisurano sul modello: vita, polpacci e caviglie veri
import ripara as rp,numpy as np,sys,json,struct,shutil,os
ORLO=dict(fulvia=80,ada=98,lola=122,teresa=78,gelida=75,bacchetta=98,wanda=92,galassia=30,ciro=90,nives=60)
def centro(P,w,y,cx,R=60,lato=0,h=2.5):
    arm=w[:,[4,5,6,7,8,9]+list(range(20,52))].sum(1);s=(np.abs(P[:,1]-y)<h)&(arm<.3)&(np.abs(P[:,0]-cx)<R)
    if lato:s&=np.sign(P[:,0]-cx)==lato
    if s.sum()<6:return None
    p=P[s];return (np.quantile(p,.02,axis=0)+np.quantile(p,.98,axis=0))/2
if __name__=='__main__':
    for id in sys.argv[1:]:
        H,P,N,U,w,I,X=rp.leggi(id,rp.O);J=np.array(H['J']);hy=(J[10][1]+J[13][1])/2;cx=J[2][0];v=centro(P,w,hy+32,cx,45);c=v if v is not None else J[2];o=ORLO[id];yc=J[12][1];R=[]
        for k,s in((10,1),(13,-1)):
            if J[10][0]<J[13][0]:s=-s
            a=centro(P,w,yc+5,cx,90,s);b=centro(P,w,min(o-8,yc+32),cx,90,s);R.append((a,b))
        print(id,'vita',c.round(1),'spalle z',J[[4,7],2].round(),'caviglie',[None if a is None else a.round() for a,_ in R],'polpaccio',[None if b is None else b.round() for _,b in R],'vecchie',J[[10,11,12]].round().tolist())
        if '--scrivi' in os.environ.get('GI',''):
            dx=abs(J[10][0]-J[13][0])/2;hz=c[2]*.75+.25*(J[4][2]+J[7][2])/2-1
            for (k,s),(a,b) in zip(((10,1 if J[10][0]>J[13][0] else -1),(13,-1 if J[10][0]>J[13][0] else 1)),R):
                J[k]=[c[0]+s*dx,J[k][1],hz];a=a if a is not None else np.array([J[k][0],yc,hz]);J[k+2]=[a[0],yc,a[2]-1];t=(J[k][1]-J[k+1][1])/(J[k][1]-yc);q=J[k]*(1-t)+J[k+2]*t
                if b is not None:y_=b[1];t2=(J[k+1][1]-y_)/(J[k+1][1]-yc);q[0]=.5*q[0]+.5*((b[0]-J[k+2][0]*t2)/(1-t2) if t2<.9 else q[0])
                q[2]+=3;J[k+1]=q
            J[0]=[c[0],J[0][1],hz];J[1]=[c[0],J[1][1],(J[4][2]+J[7][2])/2];H['J']=J.round(4).tolist();L=rp.L;rp.L=rp.O;rp.scrivi(id,H,P,N,U,w,I,X);rp.L=L;print('   nuove',J[[0,10,11,12,13,14,15]].round().tolist())
