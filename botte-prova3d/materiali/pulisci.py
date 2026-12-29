# pulisci.py id... : toglie luce e ombre stampate nel colore e divide i materiali
import sys;from base import *
from scipy.ndimage import gaussian_filter
PEL,STO,CUO,MET,CAP,ORO=range(6);NOMI=['pelle','stoffa','cuoio','metallo','capelli','oro']
def lab(c):return cv2.cvtColor((c[None]/255.).astype(np.float32),cv2.COLOR_RGB2LAB)[0]
def voto(X,k,n,r):# maggioranza nei dintorni: via le macchioline
    q=np.stack([sfuma(X,(k==i).astype(np.float32),r) for i in range(n)],1);return q.argmax(1),q
def sfuma(X,V,r,w=None):
    # media gaussiana nello spazio (non nella texture): passa sopra le giunte
    V=V if V.ndim>1 else V[:,None];w=np.ones(len(X),np.float32) if w is None else w.astype(np.float32);h=r/1.6;q=((X-X.min(0))/h+3);i=np.floor(q).astype(int);f=(q-i).astype(np.float32);S=i.max(0)+5;o=[]
    ang=[(a,b,c) for a in(0,1) for b in(0,1) for c in(0,1)];ix=[np.ravel_multi_index((i+np.array(a)).T,S) for a in ang];ww=[np.prod([f[:,j] if a[j] else 1-f[:,j] for j in range(3)],0) for a in ang]
    def g(v):
        G=np.zeros(np.prod(S),np.float32)
        for a,b in zip(ix,ww):G+=np.bincount(a,b*v,len(G)).astype(np.float32)
        G=gaussian_filter(G.reshape(S),1.6,mode='constant').ravel();return sum(G[a]*b for a,b in zip(ix,ww))
    d=g(w)+1e-6
    for k in range(V.shape[1]):o.append(g(w*V[:,k])/d)
    o=np.stack(o,1);return o[:,0] if o.shape[1]==1 else o
def classi(id,X,c,m,J,ow,V):
    L,a,b=lab(c).T;r=m[:,1].astype(int);y=X[:,1];x=np.abs(X[:,0]);z=X[:,2];ma=ow[:,6]+ow[:,9]+ow[:,20:50].sum(1);C=np.hypot(a,b);k=np.full(len(X),PEL);avb=ma+ow[:,5]+ow[:,8]+ow[:,50]+ow[:,51]
    # ovale del viso, un po' ristretto
    OV=[10,338,297,332,284,251,389,356,454,323,361,288,397,365,379,378,400,377,152,148,176,149,150,136,172,58,132,93,234,127,162,21,54,103,67,109];po=V[OV].astype(np.float32);ce=po.mean(0);po=ce+(po-ce)*.95
    ang=np.arctan2(X[:,1]-ce[1],X[:,0]-ce[0]);pa=np.arctan2(po[:,1]-ce[1],po[:,0]-ce[0]);pr=np.hypot(*(po-ce).T);i=np.argsort(pa);dentro=np.hypot(X[:,0]-ce[0],X[:,1]-ce[1])<np.interp(ang,pa[i],pr[i],period=2*np.pi)
    zf=z[(np.abs(X[:,0]-V[1][0])<4)&(np.abs(y-V[1][1])<4)].max();lar=abs(V[454][0]-V[234][0])/2;viso=dentro&(z>zf-lar*1.25)&(ow[:,3]>.3);sop=max(V[105][1],V[334][1]);naso=V[2][1];hw=abs(V[61][0]-V[291][0])/2;xm=V[1][0]
    if id=='bruno':
        k[(r>195)]=STO;q=y<62;k[q]=np.where(r[q]>190,STO,CUO);k[(y>150)&(y<176)&(r<200)&(x<42)]=CUO;k[(y>132)&(y<172)&(X[:,0]<-14)&(X[:,0]>-48)&(r<195)&(a>10)&(L<40)]=CUO
        k[(k==PEL)&(y<195)&(x<30)&(avb<.3)]=STO;k[(a<-2)&(y>170)&(y<262)]=STO
        k[(avb>.5)&(a>16)&(b<a*.92)&(L<60)&(y<200)]=CUO
        coll=(x<15)&(z>-2)&(y<V[152][1]+4);h=(y>250)&(L<36)&(r<200)&~coll;k[h]=CAP;k[(y>298)&(r<210)]=CAP
        k[viso&(k==CAP)&(y<sop+3)]=PEL;ba=viso&(np.abs(X[:,0]-xm)<hw*2.2)&(y<naso+1.5)&(y>V[17][1]-1)&(L<30);k[ba]=CAP;k[(y>262)&(a>45)]=STO
    if id=='nives':
        k[:]=STO;t2=(y>250)&(r<233)&~((b>45)&(y<262));k[t2]=np.where(L[t2]<27,CAP,PEL);k[(y>262)&(L<24)]=CAP;k[(y>268)&(z<-6)]=CAP;k[(y>300)]=CAP
        k[viso&(y<sop+5)]=PEL;k[(y>228)&(y<V[152][1]+3)&(z>0)&(x<14)&(a>4)&(b<52)&(b>4)&(C<50)]=PEL
        k[(ma>.4)&(b<45)&(a>6)&(C<46)]=PEL;k[(y<46)&(a>25)]=CUO;k[(y<10)&(C<20)]=CUO;k[(y>160)&(y<172)&(x<17)&(L<25)&(C<18)]=CUO
    if id=='olaf':
        k[:]=STO;k[(r<185)&(C<16)&(y>66)]=MET;k[(y<66)&(r<205)]=CUO;fr=(z>8)&(x<34);k[(y>105)&(y<178)&fr&(r>105)&(a>7)&(L<36)]=CUO;k[(r<200)&(C>17)&(b>a*1.15)&(L>28)&(y>90)]=ORO
        cap_=(z<-6)&(a>9)&(L<24);k[(avb>.45)&(y<232)]=np.where((L[(avb>.45)&(y<232)]>38)&(a[(avb>.45)&(y<232)]>6),PEL,CUO)
        f=(y>250)&(ow[:,3]>.4);k[f&(a>13)]=CAP;k[(y>205)&(x<34)&(a>14)&(b>a*.62)&(L>12)&(r<222)]=CAP;k[(x>40)&(y>150)&(y<231)&(a>6)&(L>17)&(r<215)&(b>a*.35)&~cap_&(ow[:,4]+ow[:,7]+avb>.5)]=PEL;k[(y>150)&(y<190)&(x>66)&(avb>.4)&(L<30)]=CUO;k[viso&(y>naso-1)&(np.abs(X[:,0]-xm)<lar*.8)&(y<sop+4)&(C>5)]=PEL;k[(y>285)&(x>17)&(C>7)]=ORO
    return k
def sh(N):x,y,z=N.T;return np.stack([x,y,z,x*y,y*z,x*z,3*z*z-1,x*x-y*y],1)
#            grande, medio, fine  = quanto resta delle variazioni di chiaro alle tre misure
RESTA={PEL:(.45,.30,.75),STO:(.45,.22,.80),CUO:(.45,.45,.9),MET:(.12,.25,.6),CAP:(.45,.55,1.),ORO:(.4,.4,.8)}
CHIARO={'bruno':{PEL:.10,STO:.10,CUO:.05,CAP:.0},'nives':{PEL:.10,STO:0,CUO:.05,CAP:0},'olaf':{PEL:.10,STO:.15,CUO:.12,CAP:.05}}
def fai(id):
    d=np.load(id+'.npz');X,N,Nd,ow,c,m,J,V,M=[d[k] for k in('X','N','Nd','ow','c','m','J','viso','M')]
    k,_=voto(X,classi(id,X,c,m,J,ow,V),6,.9);lin=(c/255.).astype(np.float32)**2.2+.0015;Y=lin@np.array([.2126,.7152,.0722],np.float32);l=np.log(Y);cr=np.log(lin)-l[:,None];ao=m[:,0]/255.
    # viso: occhi, sopracciglia e labbra sono pittura, non ombra
    me=lambda *i:V[list(i)].mean(0);zf=X[(np.abs(X[:,0]-V[1][0])<4)&(np.abs(X[:,1]-V[1][1])<4),2].max();fr=np.clip((X[:,2]-(zf-15))/6,0,1)*(ow[:,3]>.5)
    lar=abs(V[454][0]-V[234][0])/2;ga=lambda p,rx,ry:np.exp(-(((X[:,0]-p[0])/rx)**2+((X[:,1]-p[1])/ry)**2)**2)*fr
    occ=np.zeros(len(X),np.float32);tieni=np.zeros(len(X),np.float32)
    for q in((33,133,159,145),(263,362,386,374)):
        p=V[list(q)];ce=p.mean(0);w=abs(p[0][0]-p[1][0])/2;h=max(abs(p[2][1]-p[3][1])/2,.8);occ=np.maximum(occ,ga(ce,w*1.0,h*1.05));tieni=np.maximum(tieni,ga(ce+[0,h*1.6],w*1.7,h*4))
    bo=(V[61]+V[291])/2;tieni=np.maximum(tieni,ga(bo,abs(V[61][0]-V[291][0])*.62,max(abs(V[0][1]-V[17][1])*.75,2)))
    out=np.zeros_like(cr);R=np.zeros((len(X),3),np.float32)
    for q in range(6):
        s=k==q
        if s.sum()<200:continue
        x,le,A=X[s],l[s],np.c_[sh(Nd[s]),ao[s]];
        # pezzi di tinta diversa dentro la stessa classe (canotta, pantaloni, fascia...) si trattano ognuno per conto suo
        cc=lab(c[s]);f=np.c_[cc[:,1:]/(cc[:,:1]+15)*60,cc[:,:1]*.22].astype(np.float32);nk={STO:4 if id!='nives' else 3,CUO:2,PEL:1,MET:1,CAP:1,ORO:2}[q];_,g,_=cv2.kmeans(f[::max(1,len(f)//60000)],nk,None,(3,60,.1),4,cv2.KMEANS_PP_CENTERS) if nk>1 else (0,0,0)
        if nk>1:ce=_ ;g=((f[:,None]-ce[None])**2).sum(2).argmin(1);g,_=voto(x,g,nk,1.)
        else:g=np.zeros(len(x),int)
        for u in range(nk):
            z=g==u
            if z.sum()<50:continue
            zi=np.flatnonzero(s)[z];xx,lu,AA=x[z],le[z],A[z];md=np.median(lu);w=np.exp(-((lu-md)/.7)**2)
            am=AA.mean(0);AW=(AA-am)*w[:,None];be=np.linalg.solve(AW.T@(AA-am)+np.eye(9)*len(lu)*.004,AW.T@(lu-md));luce=(AA-am)@be;lu=lu-luce*.9;md=np.median(lu)
            t=tieni[zi];b1=sfuma(xx,lu,9.);b2=sfuma(xx,lu,1.1);G,Me,Fi=RESTA[q];viso=(fr[zi]>.3)&(q==PEL);Me=np.where(viso,.5,Me);Me=Me+(1-Me)*t*.9;Fi=Fi+(1-Fi)*t
            me_=b2-b1;hi=lu-b2;hi=np.where(hi>0,np.minimum(hi,(.16 if q==STO else .30)+.05*hi)*(.75 if q in(PEL,CUO,CAP) else 1),hi);me_=np.where((me_>0)&(t<.5),me_*.8,me_)
            nl=md+(b1-md)*G+me_*Me+hi*Fi+CHIARO[id].get(q,0)
            # la tinta: nei riflessi sbiadisce e nelle ombre si scalda, si riporta verso quella dei dintorni
            ch=cr[zi];wz=np.exp(-((l[zi]-np.median(l[zi]))/.5)**2);cm=sfuma(xx,ch,5.,wz+1e-3);kk={PEL:.5,STO:.65,CUO:.4,MET:.7,CAP:.35,ORO:.4}[q]*(1-t);ch=ch+(cm-ch)*kk[:,None]
            out[zi]=np.exp(ch+nl[:,None]);det=np.clip(hi*1.2,-.12,.12);r0=m[zi,1]/255.
            ro={PEL:.50+(r0-np.median(r0))*.3-det*.5,STO:.86+(r0-np.median(r0))*.2,CUO:.44+(r0-np.median(r0))*.7-det*.9,MET:.30-det*.9-np.clip(me_,-.5,.3)*.25,CAP:.74-det*.6,ORO:.36-det*.7}[q];R[zi,1]=np.clip(ro,.16,.97);R[zi,2]={MET:1,ORO:1 if id!='olaf' else .9}.get(q,0)
    if id=='olaf':# corna d'osso, non d'oro
        co=(X[:,1]>285)&(np.abs(X[:,0])>17);R[co,2]=0;R[co,1]=.5
        me_=(k==MET);out[me_]=out[me_]*.2+.8*(out[me_]@np.array([.2126,.7152,.0722]))[:,None]*np.array([1.03,1,.95]);Yy=out[me_]@np.array([.2126,.7152,.0722]);out[me_]*=(np.clip(Yy/np.median(Yy),.45,1.5)*.30/Yy)[:,None];o=(k==ORO)&~co;out[o]*=1.9
    R[:,1]=R[:,1]*(1-occ)+.07*occ;R[:,0]=ao
    K=np.stack([sfuma(X,(k==q).astype(np.float32),.9) for q in(PEL,CAP,STO)],1);K[:,0]*=1-occ
    print(id,{NOMI[q]:round(float((k==q).mean()),2) for q in range(6)})
    C2=np.clip(out,0,1)**(1/2.2)*255
    def scrivi(A,n,t,ql,base):
        T=np.zeros(M.shape+(3,),np.float32);T[M]=A;_,la=cv2.distanceTransformWithLabels((~M).astype(np.uint8),2,5,labelType=cv2.DIST_LABEL_PIXEL);yy,xx=np.nonzero(M);lu=np.zeros((la.max()+1,2),int);lu[la[M]]=np.c_[yy,xx];T=T[lu[la][...,0],lu[la][...,1]]
        i=Image.fromarray(np.clip(T,0,255).astype(np.uint8));i=i if t==M.shape[0] else i.resize((t,t),1);i.save(f'/home/claude/prova3d/lott/{id}_{n}.webp',quality=ql,method=6)
    scrivi(C2,'c2',2048,88,0);scrivi(R*255,'m2',1024,88,0);scrivi(K*255,'k2',1024,88,0)
    pal=np.array([[230,160,130],[90,140,220],[120,70,40],[200,200,210],[40,40,40],[240,200,60]],np.uint8)
    t=X[:,1].max();box=(-32,32,t-80,t+3);l1=(-.8,.5,.5);l2=(.8,.5,.5);A=[vista(X,c),vista(X,C2),vista(X,C2,yaw=180),vista(X,pal[k]),vista(X,C2,Nd,luce=l1),vista(X,C2,Nd,luce=l2),vista(X,c,box=box),vista(X,C2,box=box),vista(X,pal[k],box=box)];Image.fromarray(np.hstack(A)).resize((2250,450)).save(id+'_p.png')
for i in sys.argv[1:]:fai(i)
