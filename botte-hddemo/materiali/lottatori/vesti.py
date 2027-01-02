# vesti.py id... : pelle, maniche, calzoni e mani rifatti sul corpo da scansioni (corpi.py); del modello restano testa, scarpe e accessori
import numpy as np,sys,ctypes,json,os,cv2,time,scipy.sparse as sp,scipy.sparse.linalg as spl,traceback
from PIL import Image
from scipy.spatial import cKDTree
from scipy.ndimage import gaussian_filter
import ripara as rp
from giunture import ORLO as ORLO_
ORLO={k:v for k,v in ORLO_.items() if k!='nives'};VITA=dict(fulvia=186,ada=188,lola=190,teresa=182,gelida=188,bacchetta=186,wanda=182,galassia=180,ciro=180)
nz=rp.nz;sm=rp.sm;C=ctypes.CDLL('./veste.so');fp=ctypes.POINTER(ctypes.c_float);ip=ctypes.POINTER(ctypes.c_int);f4=lambda a:np.ascontiguousarray(a,np.float32);i4=lambda a:np.ascontiguousarray(a,np.int32);pf=lambda a:a.ctypes.data_as(fp);pi=lambda a:a.ctypes.data_as(ip)
MANI_SUE=set('gino lavastov piumino mascella mannaggia brace zorp tentacoli costola'.split());GONNE=set('fulvia ada lola teresa gelida bacchetta wanda nives olaf ciro galassia'.split());DI=('thumb','index','middle','ring','pinky');BR=[4,5,6,7,8,9,50,51]+list(range(20,50))
def lancia(O,D,co,T,TN,ct,lo,hi,cmin):
    O,D,T,TN=f4(O),f4(D),f4(T.reshape(-1,9)),f4(TN);co,ct=i4(co),i4(ct);hi=f4(np.broadcast_to(hi,len(O)).copy());td=np.zeros(len(O),np.float32);ti=np.zeros(len(O),np.int32);C.lancia(len(O),pf(O),pf(D),pi(co),len(T),pf(T),pf(TN),pi(ct),ctypes.c_float(lo),pf(hi),ctypes.c_float(cmin),pf(td),pi(ti));return td,ti
def tavola(uv,W,H,mar=0.):
    uv=f4(uv.reshape(-1,6));id=np.zeros(W*H,np.int32);b=np.zeros((W*H,3),np.float32);C.tavola(len(uv),pf(uv),W,H,pi(id),pf(b),ctypes.c_float(mar));return id.reshape(H,W),b.reshape(H,W,3)
def norme(P,F):
    f=np.cross(P[F[:,1]]-P[F[:,0]],P[F[:,2]]-P[F[:,0]]);n=np.zeros_like(P)
    for k in range(3):np.add.at(n,F[:,k],f)
    return nz(n)
def rete(F,n):A=sp.coo_matrix((np.ones(len(F)*3),(F.ravel(),np.roll(F,-1,1).ravel())),(n,n)).tocsr();A=((A+A.T)>0)*1.;return A,sp.diags(1/np.maximum(np.asarray(A.sum(1)).ravel(),1))@A
def pesi_gioco(WM,jn,J):
    """dalle ossa della scansione a quelle del gioco (come Bruno)"""
    w=np.zeros((len(WM),56))
    def m_(k,**o):
        for q,v in o.items():w[:,int(q[1:])]+=WM[:,jn.index(k)]*v
    for k in jn:
        if k in('body_world','root'):m_(k,_0=1)
        elif k=='c_spine0':m_(k,_0=.5,_16=.5)
        elif k=='c_spine1':m_(k,_16=1)
        elif k in('c_spine2','c_spine3'):m_(k,_1=1)
        elif k.startswith('c_neck'):m_(k,_2=.5,_3=.5)
        elif k.startswith(('c_','l_eye','r_eye')):m_(k,_3=1)
    for h,(i,g) in enumerate(((4,10),(7,13))):
        a='lr'[h]+'_';m_(a+'clavicle',**{'_1':.8,f'_{i}':.2})
        for k in jn:
            if not k.startswith(a):continue
            b0=k[2:]
            if b0.startswith('uparm'):m_(k,**{f'_{i}':1})
            elif b0=='lowarm':m_(k,**{f'_{i+1}':1})
            elif b0.startswith('lowarm_twist'):q=int(b0[12]);m_(k,**{f'_{50+h}':.24*q,f'_{i+1}':1-.24*q})
            elif b0=='wrist_twist':m_(k,**{f'_{i+2}':.6,f'_{50+h}':.4})
            elif b0 in('wrist','pinky0','thumb0'):m_(k,**{f'_{i+2}':1})
            elif b0.startswith('upleg'):m_(k,**{f'_{g}':1})
            elif b0.startswith('lowleg'):m_(k,**{f'_{g+1}':1})
            elif b0.startswith(('foot','talo','sub','trans','ball')):m_(k,**{f'_{g+2}':1})
            else:
                for b_,D in enumerate(DI):
                    if b0.startswith(D):q=b0[len(D):];q=3 if q=='_null' else int(q);m_(k,**{f'_{20+15*h+3*b_+min(q,3)-1}':1})
    w[:,3]+=np.clip(1-w.sum(1),0,1);return w/w.sum(1,keepdims=True)
def dividi(V,F,FU,UV,m):
    """taglia in quattro i triangoli segnati (e chiude i vicini)"""
    e=np.sort(np.stack([F,np.roll(F,-1,1)],2).reshape(-1,2),1);u,i=np.unique(e,axis=0,return_inverse=True);i=i.reshape(-1,3);tg=np.zeros(len(u),bool);tg[i[m].ravel()]=1;id=np.full(len(u),-1);id[tg]=np.arange(tg.sum())+len(V[0]);V=[np.vstack([a,(a[u[tg,0]]+a[u[tg,1]])/2]) for a in V]
    eu=np.sort(np.stack([FU,np.roll(FU,-1,1)],2).reshape(-1,2),1);uu,iu=np.unique(eu,axis=0,return_inverse=True);iu=iu.reshape(-1,3)+len(UV);UV=np.vstack([UV,(UV[uu[:,0]]+UV[uu[:,1]])/2]);k=id[i];o=[];ou=[]
    c=(k>=0).sum(1);z=c==0;o.append(F[z]);ou.append(FU[z]);z=c==3
    for A,B,q,ql in((F,k,o,0),(FU,iu,ou,0)):a,b,d=A[z].T;x,y,w=B[z].T;q.append(np.vstack([np.c_[a,x,w],np.c_[x,b,y],np.c_[w,y,d],np.c_[x,y,w]]))
    for r in range(3):
        z=(c==1)&(k[:,r]>=0)
        for A,B,q in((F,k,o),(FU,iu,ou)):a,b,d=A[z][:,r],A[z][:,(r+1)%3],A[z][:,(r+2)%3];x=B[z][:,r];q.append(np.vstack([np.c_[a,x,d],np.c_[x,b,d]]))
        z=(c==2)&(k[:,r]<0)   # lato r intero
        for A,B,q in((F,k,o),(FU,iu,ou)):a,b,d=A[z][:,r],A[z][:,(r+1)%3],A[z][:,(r+2)%3];y,w=B[z][:,(r+1)%3],B[z][:,(r+2)%3];q.append(np.vstack([np.c_[a,b,y],np.c_[a,y,w],np.c_[w,y,d]]))
    return V,np.vstack(o),np.vstack(ou),UV
def vesti(id,prova=0):
    t0=time.time();H,P,N,U,w,I,X=rp.leggi(id,rp.O);J=np.array(H['J'],float);z=np.load(f'corpi/{id}.npz');jn=list(map(str,z['jn']));Jm=z['J'].astype(float);V=z['P'].astype(float);F=z['F'].astype(int);WM=z['W'].astype(float);UV=z['UV'].astype(float);FU=z['FU'].astype(int);jj=lambda k:Jm[jn.index(k)];suo=id in MANI_SUE;gon=id in GONNE;ve=id in ORLO;ol,vi_=ORLO.get(id,0),VITA.get(id,0)
    wt=lambda *k:WM[:,[i for i,x in enumerate(jn) if any(x.startswith(q) for q in k)]].sum(1);testa=wt('c_head','c_jaw','c_te','c_to','r_eye','l_eye');fal=[wt(*[a+k for k in DI]) for a in('l_','r_')];man=[wt(*[a+k for k in DI+('wrist',)]) for a in('l_','r_')];bra=[wt(a+'uparm',a+'lowarm')+m for a,m in zip(('l_','r_'),man)];pie=wt('l_foot','l_ball','l_ta','l_su','l_tr','r_foot','r_ball','r_ta','r_su','r_tr')
    # mani piu' piene, in scala col resto
    for h in(0,1):
        wr=jj('lr'[h]+'_wrist');ax=nz(wr-jj('lr'[h]+'_lowarm'));t=(V-wr)@ax;V=V+(V-wr)*(np.clip(man[h],0,1)*sm(t,-2,5)*.22)[:,None]
    Jn=J.copy()
    for h,i in((0,4),(1,7)):
        for q,k in enumerate(('uparm','lowarm','wrist')):Jn[i+q]=jj('lr'[h]+'_'+k)
        for q,k in enumerate(('upleg','lowleg')):Jn[10+3*h+q]=jj('lr'[h]+'_'+k) if not gon or ve else J[10+3*h+q]
    wb=pesi_gioco(WM,jn,Jn);cx=(Jn[4][0]+Jn[7][0])/2;hy=(Jn[10][1]+Jn[13][1])/2
    # via la testa e i piedi del corpo: restano quelli del modello
    tienI=(testa[F].max(1)<.5)&(pie[F].min(1)<.55)
    if gon and not ve:tienI&=V[F][:,:,1].max(1)>hy-7
    if suo:tienI&=np.maximum(man[0],man[1])[F].min(1)<.6
    F=F[tienI];FU=FU[tienI]
    # ---- del modello: cosa e' testa, mano, braccio
    bro=[w[:,[4,5,6]+list(range(20,35))+[50]].sum(1),w[:,[7,8,9]+list(range(35,50))+[51]].sum(1)];tw=w[I].mean(1);tp=P[I];tc=tp.mean(1);tn=nz(np.cross(tp[:,1]-tp[:,0],tp[:,2]-tp[:,0]));tv=nz(N[I].mean(1));tn=np.where(((tn*tv).sum(1)<0)[:,None],-tn,tn)
    bt=[b[I].mean(1) for b in bro];dt_=np.stack([np.linalg.norm(tc-np.clip(((tc-a)@(b-a))/((b-a)@(b-a)),0,1)[:,None]*(b-a)-a,axis=1) for a,b in((Jn[4],Jn[5]),(Jn[5],Jn[6]),(Jn[7],Jn[8]),(Jn[8],Jn[9]))],1)
    tro=dt_.min(1);isb=[(bt[h]>.5)&(dt_[:,2*h:2*h+2].min(1)<30) for h in(0,1)]
    # classe: 1 busto e gambe, 2 braccio sinistro, 4 destro; la zona di confine vale per tutti e due
    ct=np.where(isb[0],2,np.where(isb[1],4,1)).astype(int)
    for h,i in((0,4),(1,7)):
        sp_=np.linalg.norm(tc-Jn[i],axis=1)<26;su=tc[:,1]>Jn[i][1]-6;ct[sp_&su]|=1|(2<<h)
    hd=(tw[:,3]>.5);ct[hd&(tc[:,1]>J[2][1]+4)]=0
    if ve:
        # la gonna e' un pezzo a parte (gonne.py): non e' ne' busto ne' gamba. Le gambe si dipingono solo dalle gambe
        q_=(tc[:,1]<vi_+2)&(np.maximum(*bt)<.5);ct[q_]=0;ct[q_&(tc[:,1]<ol-dict(wanda=11,lola=12,fulvia=3).get(id,3))]=8
        q_=np.zeros(len(tc),bool) if id!='fulvia' else (ct==8)&(np.minimum(np.linalg.norm((tc-Jn[12])[:,[0,2]],axis=1),np.linalg.norm((tc-Jn[15])[:,[0,2]],axis=1))>30);ct[q_]=0
    sg=np.sign(V[:,0]-cx);cv=np.where(bra[0]>.5,2,np.where(bra[1]>.5,4,1))
    if ve:cv=np.where((cv==1)&(V[:,1]<hy+3),8,cv)
    for it in range(1):
        # le zone dure (ascella, cavallo) hanno normali che si guardano: niente colpi li'
        A,D=rete(F,len(V));n=norme(V,F);ns=n.copy()
        for _ in range(3):ns=nz(.5*ns+.5*(D@ns))
        mano=np.maximum(man[0],man[1]);braM=np.maximum(bra[0],bra[1]);us=np.unique(F);hi=np.where(braM>.5,12.,13.);hi=np.where(mano>.5,2.5,hi);hi=np.where((V[:,1]<52)&(id in('bislacco','colombella')),3.5,hi);lo=-9.
        td,ti=lancia(V[us],ns[us],cv[us],tp,tn,ct,lo,hi[us],.25);ok=np.zeros(len(V),bool);d=np.zeros(len(V));g=ti>=0;ok[us[g]]=1;d[us]=np.where(g,td,0);ok&=mano<.5
        # colpi fuori dal coro: si buttano
        for _ in range(2):
            so=A@(ok*d);nn=np.maximum(A@ok.astype(float),1);ok&=np.abs(d-so/nn)<2.6
        so=A@ok.astype(float);ok&=so>=2
        if gon and not ve:ok&=~((V[:,1]<hy+4)&(braM<.5))
        # dove il modello non si vede, lo spostamento passa liscio da un bordo all'altro
        L_=sp.identity(len(V)).tocsr()-D;Q=(L_.T@L_+.02*L_.T@L_).tocsr();p_=np.where(ok,1.5,0.);p_[mano>.6]=3.;tg=np.where(ok,d,0.);ria=~ok&(mano<.6);p_[ria]=.004;tg[ria]=1.2
        fuo=np.ones(len(V),bool);fuo[us]=0;p_[fuo]=1;tg[fuo]=0;x=spl.spsolve((Q*3+sp.diags(p_)).tocsc(),p_*tg);Vv=V+ns*x[:,None]
    # maglia piu' fitta su busto, braccia e gambe
    (Vv,wb,mk,okv,bm,V0),F,FU,UV=dividi([Vv,wb,np.c_[mano],np.c_[ok*1.],np.c_[bra[0],bra[1]],V],F,FU,UV,(mano[F].max(1)<.3));mk=mk[:,0];okv=okv[:,0]
    # seconda passata sui punti nuovi: le pieghe vere
    A,D=rete(F,len(Vv));n=norme(Vv,F);ns=n.copy()
    for _ in range(2):ns=nz(.5*ns+.5*(D@ns))
    us=np.unique(F);cv=np.where(bm[:,0]>.5,2,np.where(bm[:,1]>.5,4,1));cv=np.where((cv==1)&(Vv[:,1]<hy+3),8,cv) if ve else cv;td,ti=lancia(Vv[us],ns[us],cv[us],tp,tn,ct,-3.,np.full(len(us),3.5),.35);ok=np.zeros(len(Vv),bool);d=np.zeros(len(Vv));ok[us]=ti>=0;d[us]=np.where(ti>=0,td,0);ok&=mk<.5
    if gon and not ve:ok&=~((Vv[:,1]<hy+4)&(bm.max(1)<.5))
    for _ in range(3):so=A@(ok*d);nn=np.maximum(A@ok.astype(float),1);ok&=np.abs(d-so/nn)<1.6
    for _ in range(2):so=A@(ok*d);nn=A@ok.astype(float);d=np.where(ok,d,np.where(nn>0,so/np.maximum(nn,1)*.6,0))
    d=.75*d+.25*(D@d);Vv=Vv+ns*d[:,None];n=norme(Vv,F)
    # ---- cosa resta del modello
    kt=cKDTree(Vv[us]);ds,js=kt.query(tc,k=1);fu=((tc-Vv[us][js])*n[us][js]).sum(1);mo=tw[:,[6,9]+list(range(20,50))].sum(1);vt_=((tc-Jn[6])@nz(Jn[6]-Jn[5])>-3)&(bt[0]>.5)|((tc-Jn[9])@nz(Jn[9]-Jn[8])>-3)&(bt[1]>.5)
    pi_=(tw[:,[12,15]].sum(1)>.5);tes=(tw[:,[2,3]].sum(1)>.55)|(tc[:,1]>J[2][1]+2)&(np.abs(tc[:,0]-J[2][0])<15)&(tw[:,[2,3]].sum(1)>.2);ten=tes|pi_|((fu>2.2)&(ds>2.2)&(ds<60)&(tro>8))
    sti=rp.stira(P,w,I,{k:v[:56] for k,v in rp.ossa(id).items()});memb=sti>3.2;ten&=~(memb&~tes&~pi_)&~(pi_&(sti>2.6)&(np.abs(tc[:,0]-cx)<11))
    ten&=~((tc[:,1]>hy+8)&(np.maximum(*bt)>.04)&~tes&~((fu>9)&(np.maximum(*bt)<.25)));
    if gon and not ve:ten|=(tc[:,1]<hy+6)&(np.maximum(*bt)<.2)&(sti<(99 if id in('gelida','fulvia','lola','wanda') else 3.8 if id=='cerotti' else 6.5))|(tc[:,1]<hy+6)&(np.maximum(*bt)<.5)&~memb
    if not suo:
        # dove stavano le vecchie mani non resta niente attaccato ai fianchi
        for h in(0,1):
            a,b=Jn[5+3*h],Jn[6+3*h];m_=b+nz(b-a)*14;ten&=~((np.minimum(np.linalg.norm(tc-b,axis=1),np.linalg.norm(tc-m_,axis=1))<(36 if id in('galassia','tex') else 19))&(tc[:,1]>hy-45)&~tes&((np.maximum(*bt)>.01)|(ds<9)|(id in('galassia','tex'))))
    if suo:ten|=vt_&(mo>.3)
    else:ten&=~(vt_&(mo>.3))
    if id in('galassia','tex'):ten&=tes|pi_|(tc[:,1]<hy-48)|~((np.maximum(*bt)>.03)|(sti>3.2)&(id=='tex')|(np.abs(tc[:,0]-cx)>abs(Jn[10][0]-cx)+(13 if id=='tex' else 17)))
    if ve:ten&=~((tc[:,1]<vi_-3)&~pi_&(np.maximum(*bt)<.5))
    if ve:ten&=~(pi_&(tc[:,1]>min(ol-12,J[12][1]+(1 if id=='galassia' else 9))))
    if id=='galassia':
        # brandelli dell'orlo cuciti alle scarpe: blu notte, le scarpe sono marroni
        T_=np.asarray(Image.open(f'{rp.O}{id}_c.webp').convert('RGB')).astype(float);u_=U[I].mean(1);p_=T_[np.clip(((1-u_[:,1])*T_.shape[0]).astype(int),0,T_.shape[0]-1),np.clip((u_[:,0]*T_.shape[1]).astype(int),0,T_.shape[1]-1)];la_=np.minimum(np.abs(tc[:,0]-J[12][0]),np.abs(tc[:,0]-J[15][0]));za=(J[12][2]+J[15][2])/2;ten&=~(pi_&((p_[:,2]>p_[:,0]*1.02)|(la_>15)|(tc[:,2]<za-15)|(np.linalg.norm(tp-np.roll(tp,1,1),axis=2).max(1)>22)))
    if id=='nives':ten|=(ct==1)&~memb&(np.maximum(*bt)<.12)
    if id in('bislacco','colombella'):
        ca=np.minimum(np.abs(tc[:,0]-J[12][0]),np.abs(tc[:,0]-J[15][0]));ten&=~((tc[:,1]<48)&((ca>10)&(np.abs(tc[:,0]-cx)<abs(J[12][0]-cx))|(tc[:,2]<min(J[12][2],J[15][2])-11)|(sti>1.9)))
    if id=='cerotti':
        # il camice intero resta, i calzoni sono quelli nuovi: li distingue il bianco
        T_=np.asarray(Image.open(f'{rp.O}{id}_c.webp').convert('RGB')).astype(float);uq=U[I];bi=np.zeros(len(I))
        for k_ in((1,1,1),(4,1,1),(1,4,1),(1,1,4)):
            u_=(uq*(np.array(k_)/sum(k_))[None,:,None]).sum(1);p_=T_[np.clip(((1-u_[:,1])*T_.shape[0]).astype(int),0,T_.shape[0]-1),np.clip((u_[:,0]*T_.shape[1]).astype(int),0,T_.shape[1]-1)];bi+=((p_.max(1)-p_.min(1)<46)&(p_.max(1)>95))|((p_[:,0]>p_[:,1]*1.5)&(p_[:,0]>70))
        gi_=(tc[:,1]<hy+26)&(tc[:,1]>hy-105)&(np.maximum(*bt)<.12)&(ct==1);ten=np.where(gi_,(bi>=2)&(sti<5.5),ten)&~((tc[:,1]<hy-105)&~pi_)&~(pi_&(sti>1.8))&~((tc[:,1]<hy-40)&(sti>2.6))
    if id=='mascella':ten|=(fu>1.)&(tc[:,2]<Jn[0][2]-10)&(tc[:,1]<hy+30)&(np.maximum(*bt)<.3)
    # accessori veri: pezzi grandi attaccati; i brandelli spariscono
    gs,ng=rp.salda(P,I);f=gs[I[ten]];l=rp.componenti(np.ones(ng,bool),np.vstack([f[:,[0,1]],f[:,[1,2]]]),ng);ar=.5*np.linalg.norm(np.cross(P[I[ten]][:,1]-P[I[ten]][:,0],P[I[ten]][:,2]-P[I[ten]][:,0]),axis=1);sa=np.bincount(l[f[:,0]],ar,minlength=l.max()+1);k=np.flatnonzero(ten);lim_=np.where((tc[k][:,1]<hy+4)&(not gon),520,np.where((tc[k][:,1]<hy+4),160,90));ten[k[(sa[l[f[:,0]]]<lim_)&~tes[k]&~pi_[k]&~(suo&vt_[k])]]=0
    # ---- colori: ogni punto della tavola vecchia sa dove sta nello spazio
    TO={k:np.asarray(Image.open(f'{rp.O}{id}_{k}.webp').convert('RGB')) for k in('c','n','m','k2')};due=os.path.exists(f'{rp.O}{id}_c2.webp')
    if due:
        for k in('c','m'):TO[k]=np.asarray(Image.open(f'{rp.O}{id}_{k}2.webp').convert('RGB').resize((2048,2048) if k=='c' else (1024,1024),1))
    fl=lambda u:np.stack([u[...,0],1-u[...,1]],-1);S=2048
    io,bo=tavola(fl(U)[I],S,S);m_=io>=0;yy,xx=np.nonzero(m_);tt=io[m_];bb=bo[m_];sP=np.einsum('nk,nkc->nc',bb,P[I[tt]]);sN=nz(np.einsum('nk,nkc->nc',bb,N[I[tt]]));co=TO['c'][yy,xx].astype(np.float32);r_=lambda k:TO[k][(yy*TO[k].shape[0])//S,(xx*TO[k].shape[1])//S].astype(np.float32);no=r_('n')/127.5-1
    def quadro(P_,U_,F_):
        e1=P_[F_[:,1]]-P_[F_[:,0]];e2=P_[F_[:,2]]-P_[F_[:,0]];a=U_[:,1]-U_[:,0];b=U_[:,2]-U_[:,0];de=a[:,0]*b[:,1]-a[:,1]*b[:,0];de=np.where(np.abs(de)<1e-12,1e-12,de)[:,None];return nz((e1*b[:,1:]-e2*a[:,1:])/de),nz((e2*a[:,:1]-e1*b[:,:1])/de)
    T1,B1=quadro(P,U[I],I);sW=nz(T1[tt]*no[:,:1]+B1[tt]*no[:,1:2]+sN*no[:,2:]);sm_=r_('m');sk=r_('k2');buono=(~memb[tt])&(ct[tt]>0);sc=ct[tt]
    # tavola nuova
    iu,bu=tavola(fl(UV)[FU],S,S,5.);m2=iu>=0;ys,xs=np.nonzero(m2);t2=iu[m2];b2=bu[m2];qP=np.einsum('nk,nkc->nc',b2,Vv[F[t2]]);qN=nz(np.einsum('nk,nkc->nc',b2,n[F[t2]]));qc=cv[F[t2][:,0]];qm=np.einsum('nk,nk->n',b2,mk[F[t2]])
    R={'c':np.zeros((len(qP),3),np.float32),'m':np.zeros((len(qP),3),np.float32),'k2':np.zeros((len(qP),3),np.float32),'w':np.zeros((len(qP),3),np.float32)};fatto=np.zeros(len(qP),bool)
    for c in(1,2,4,8):
        s=np.flatnonzero(buono&((sc&c)>0));q=np.flatnonzero((qc==c)&(qm<.6))
        if not len(s) or not len(q):continue
        # le due facce della stoffa non si confondono: la normale pesa nella ricerca
        d,j=cKDTree(np.c_[sP[s],sN[s]*2.2]).query(np.c_[qP[q],qN[q]*2.2],k=3,workers=-1);g=(d[:,0]<2.6);j=s[j];e=1/(d+.08)**2;e/=e.sum(1,keepdims=True);fatto[q[g]]=1
        for k,a in(('c',co),('m',sm_),('k2',sk),('w',sW)):R[k][q]=np.einsum('nk,nkc->nc',e,a[j])
    # parti mai viste: tinta dai punti visti piu' vicini alla stessa altezza del corpo
    viv=np.flatnonzero(fatto);nov=np.flatnonzero(~fatto&(qm<.6))
    if len(nov):
        for c in(1,2,4,8):
            v=viv[qc[viv]==c];q=nov[qc[nov]==c]
            if len(v)<50 or not len(q):continue
            v=v[np.random.RandomState(1).permutation(len(v))[:120000]];ax=np.array([1,2.2,1.]) if c==1 else np.array([1,.35,1.]) if c==8 else np.array([1,1,1.]);d,j=cKDTree(qP[v]*ax).query(qP[q]*ax,k=24,workers=-1);e=1/(d+1.5)**2;e/=e.sum(1,keepdims=True);j=v[j]
            for k in('c','m','k2'):R[k][q]=np.einsum('nk,nkc->nc',e,R[k][j])
            # grana della stoffa: il dettaglio fine del punto visto piu' vicino
            R['c'][q]+=(R['c'][j[:,0]]-R['c'][j[:,:6]].mean(1))*.6;R['w'][q]=qN[q]
    # ---- mani
    if not suo:
        for h in(0,1):
            q=np.flatnonzero((qm>=.6)&(qc==(2<<h)));s=np.flatnonzero((w[I[tt]][:,:,[6+3*h]+list(range(20+15*h,35+15*h))].sum(2).mean(1)>.6)&(((sP-Jn[6+3*h])@nz(Jn[6+3*h]-Jn[5+3*h]))>3))
            if not len(q):continue
            if len(s)<200:s=np.flatnonzero((sc&(2<<h))>0)
            lab=co[s];lu=lab.sum(1);a,b=np.quantile(lu,[.35,.85]);ce=np.median(lab[(lu>a)&(lu<b)],0);fc=co[np.flatnonzero((w[I[tt]][:,:,3].mean(1)>.9)&(sk[:,0]>200))[::7]]
            if np.median(sk[s],0)[0]>90 and len(fc)>200:lf=fc.sum(1);a,b=np.quantile(lf,[.4,.8]);vf=np.median(fc[(lf>a)&(lf<b)],0);ce=ce*.35+vf*.65*(.6+.4*ce.sum()/vf.sum())
            me=np.median(sm_[s],0);ke=np.median(sk[s],0);H_=h
            # un dito vero ha nocche piu' scure, polpastrelli rosati, unghie chiare
            X_=qP[q];pel=ke[0]>90;cc=np.tile(ce,(len(q),1));dd=np.full(len(q),99.);un=np.zeros(len(q));a_='lr'[h]+'_';wr=jj(a_+'wrist');G=lambda k:wr+(jj(a_+k)-wr)*1.22;nn_=nz(np.cross(G('index1')-wr,G('pinky1')-wr));dors=(G('middle1')-wr)
            pal=np.array([-.6 if h==0 else .6,0,-.6]);nn_=nn_ if nn_@np.array([1. if h==0 else -1.,0,.2])>0 else -nn_;su_=(qN[q]@nn_)
            if pel:
                kn=np.zeros(len(q));ti_=np.zeros(len(q))
                for D_ in DI:
                    for u_,f_ in(('1',3.2),('2',2.0),('3',1.7)):kn=np.maximum(kn,np.exp(-(np.linalg.norm(X_-G(D_+u_),axis=1)/f_)**2)*(su_>.1))
                    p3,pn=G(D_+'3'),G(D_+'_null');ax=nz(pn-p3);ln=np.linalg.norm(pn-p3);t=(X_-p3)@ax/ln;rr=np.linalg.norm((X_-p3)-((X_-p3)@ax)[:,None]*ax,axis=1);vi=rr<4.5;la=np.abs((X_-p3)@nz(np.cross(ax,nn_)));un=np.maximum(un,vi*sm(t,.45,.58)*(1-sm(t,1.0,1.12))*(1-sm(la,1.0,1.35))*sm(su_,.35,.6));ti_=np.maximum(ti_,vi*sm(t,.5,1.)*(su_<.2))
                cc=cc*(1-kn[:,None]*np.array([.07,.14,.14]))*(1+ti_[:,None]*np.array([.06,-.05,-.03]));pa=sm(-su_,.1,.7)[:,None];cc=cc*(1+pa*np.array([.07,.02,.03]));cc=cc*(1-un[:,None])+(ce*np.array([1.06,1.0,1.02])+14)*un[:,None]
            ru=gaussian_filter(np.random.RandomState(7).randn(S,S),3)*9+gaussian_filter(np.random.RandomState(8).randn(S,S),14)*40;cc=cc*(1+ru[ys[q],xs[q]][:,None]*.03)
            R['c'][q]=cc;R['m'][q]=me-un[:,None]*np.array([0,70,0]);R['k2'][q]=ke;R['w'][q]=qN[q]
            # dal polso all'avambraccio senza stacco
            z_=np.flatnonzero((qm>.3)&(qm<.6)&(qc==(2<<h)))
            if len(z_):k_=((qm[z_]-.3)/.3)[:,None];k_=np.where((np.abs(R['c'][z_]-ce).mean(1)>38)[:,None],sm(k_,.86,1.),k_);R['c'][z_]=R['c'][z_]*(1-k_)+ce*k_;R['m'][z_]=R['m'][z_]*(1-k_)+me*k_;R['k2'][z_]=R['k2'][z_]*(1-k_)+ke*k_;R['w'][z_]=nz(R['w'][z_]*(1-k_)+qN[z_]*k_)
    T2,B2=quadro(Vv,UV[FU],F);mn=np.stack([(R['w']*(lambda t:nz(t-qN*(t*qN).sum(1,keepdims=True)))(T2[t2])).sum(1),(R['w']*(lambda t:nz(t-qN*(t*qN).sum(1,keepdims=True)))(B2[t2])).sum(1),np.clip((R['w']*qN).sum(1),.25,1)],1);mn=nz(mn)
    def metti(k,a,col):
        s=TO[k].shape[0];im=np.zeros((S,S,3),np.float32);im[:]=col;im[ys,xs]=a;im=cv2.resize(im,(s,s),interpolation=cv2.INTER_AREA) if s<S else im;return np.vstack([TO[k],np.clip(im,0,255).astype(np.uint8)])
    im={'c':metti('c',R['c'],np.median(R['c'],0)),'n':metti('n',(mn+1)*127.5,[127.5,127.5,255]),'m':metti('m',R['m'],np.median(R['m'],0)),'k2':metti('k2',R['k2'],[0,0,0])}
    # ---- unione: modello che resta (meta' alta della tavola) + corpo nuovo (meta' bassa)
    It=I[ten];ut,iv=np.unique(It,return_inverse=True);It=iv.reshape(-1,3);Pt=P[ut];wt_=w[ut].copy();d_,j_=kt.query(Pt,k=4);e=1/(d_+.3);e/=e.sum(1,keepdims=True);wn=np.einsum('nk,nkb->nb',e,wb[us][j_]);vi=(1-sm(d_[:,0],6,16));nt=w[ut][:,[2,3]].sum(1);vi*=(1-sm(nt,.2,.6))
    if gon and not ve:vi*=sm(Pt[:,1],hy-4,hy+12)
    # accessori del busto: niente pesi delle braccia
    cu=np.zeros(len(ut),bool);ck=(ct[ten]==1)&(mo[ten]<.2)&~(vt_[ten]&suo);cu[It[ck].ravel()]=1;cu&=(w[ut][:,[2,3]].sum(1)<.3);tb=us[bm[us].max(1)<.1];d1,j1=cKDTree(Vv[tb]).query(Pt[cu],k=4);e=1/(d1+.3);e/=e.sum(1,keepdims=True);wc=np.einsum('nk,nkb->nb',e,wb[tb][j1]);br_=w[ut][cu][:,BR].sum(1)
    wn[cu]=wc;f_=np.flatnonzero(cu)[(br_>.02)];wt_[f_]=wc[br_>.02]
    mu=w[ut][:,[6,9,12,15]+list(range(20,50))].sum(1);vi*=(1-sm(mu,.3,.8));wt_=wt_*(1-vi[:,None])+wn*vi[:,None]
    # il collo del corpo nuovo segue i pesi del collo del modello
    kh=cKDTree(P);nk=sm(Vv[:,1],J[2][1]-14,J[2][1]+4)*(bm.max(1)<.3);d_,j_=kh.query(Vv,k=6);wn=w[j_].mean(1);wb=wb*(1-nk[:,None])+wn*nk[:,None]
    # dove il modello resta sopra, il corpo sta appena sotto
    if ten.any():
        d_,j_=cKDTree(tc[ten]).query(Vv);e=Vv-tc[ten][j_];fo=(e*tn[ten][j_]).sum(1);gr_=id=='cerotti';so=(d_<(13 if gr_ else 5))&(fo>(-2.5 if gr_ else -.5))&(mk<.5);x=np.where(so,-(fo+(3. if gr_ else .7)),0.);x=.5*x+.5*(D@x);x=D@(D@x) if gr_ else x;Vv=Vv+n*np.clip(x,-9 if gr_ else -3,0)[:,None]
    uu,iv=np.unique(np.stack([F.ravel(),FU.ravel()],1),axis=0,return_inverse=True);Fb=iv.reshape(-1,3);Pb=Vv[uu[:,0]];Nb=n[uu[:,0]];Ub=UV[uu[:,1]];wB=wb[uu[:,0]];Ua=U[ut]*[1,.5]+[0,.5];Ub=Ub*[1,.5]
    P2=np.vstack([Pt,Pb]);N2=np.vstack([N[ut],Nb]);U2=np.vstack([Ua,Ub]);w2=np.vstack([wt_,wB]);I2=np.vstack([It,Fb+len(Pt)]);X2=None if X is None else np.vstack([X[ut],np.zeros((len(Pb),4),X.dtype)])
    H['J']=Jn.round(4).tolist()
    if not suo:
        H['dita']=[]
        for h in(0,1):
            a='lr'[h]+'_';wr=jj(a+'wrist');pp=[wr]+[wr+(jj(a+D_+q)-wr)*1.22 for D_ in DI for q in('1','2','3','_null')];nn=nz(np.cross(pp[5]-pp[0],pp[17]-pp[0]));de=np.array([.8 if h else -.8,0,.6]);nn=nn if nn@de>0 else -nn;H['dita'].append(dict(ok=True,p=[np.round(q,3).tolist() for q in pp],n=nn.round(4).tolist()))
    for k,a in im.items():Image.fromarray(a).save(f'{rp.L}{id}_{k}.webp',quality=90,method=4)
    if due:
        for k in('c','m'):Image.fromarray(im[k]).save(f'{rp.L}{id}_{k}2.webp',quality=90,method=4)
    # la testa che si muove sta in un altro file: le sue coordinate vanno nella meta' alta
    viso_uv(id);rp.scrivi(id,H,P2,N2,U2,w2,I2,X2);print(id,f'{time.time()-t0:.0f}s visti {ok[us].mean():.2f} dipinti {fatto.mean():.2f} resta {ten.mean():.2f} triangoli {len(I2)} punti {len(P2)}',flush=True)
def viso_uv(id):
    import gzip,struct
    b=gzip.open(rp.O+id+'_u.gz').read();hl=struct.unpack('<I',b[:4])[0];H=json.loads(b[4:4+hl]);z=bytearray(b);o=4+hl
    for p in H['pezzi']:
        if 'U' in p:a,t,n=p['U'];u=np.frombuffer(b,'<'+t,n,o+a).reshape(-1,2).copy();u[:,1]=u[:,1]*.5+.5;z[o+a:o+a+n*4]=u.astype('<f4').tobytes()
    open(rp.L+id+'_u.gz','wb').write(gzip.compress(bytes(z),6))
if __name__=='__main__':
    for id in sys.argv[1:]:
        try:vesti(id)
        except Exception as e:print('KO',id,repr(e)[:200],' | '.join(traceback.format_exc().splitlines()[-5:-1])[:400],flush=True)
