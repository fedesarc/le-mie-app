# altri.py id... : tiene il modello fotorealistico, apre davvero occhi e bocca e gli da' i 25 muscoli del viso delle scansioni ICT
import sys;IDS=sys.argv[1:];MUTO=1
src=open('testa.py').read();exec(src.split('# identita\': minimi quadrati')[0] if "# identita': minimi" in src else src)
from pezzi import *;import gzip as gz_,os,json,struct,shutil,traceback
from scipy.interpolate import RBFInterpolator
T_='/home/claude/tutti/';OUT_='/home/claude/prova3d/lott/'
MUTI=set('lavastov piumino mascella mannaggia brace tentacoli'.split());CHIUSI=set('kevin rombo ringo greta nevio katia zoe costola pixel lola cavillo teresa cerotti ciro poltroni bacchetta ada direttore colombella zorp gelida'.split())
u_=open('umano.py').read();EN=list(Z['EN']);EE=Z['E'];a=u_.index("Ev=lambda");b=u_.index("MOR=np.stack([ME(");exec(u_[a:b]);EV=np.stack(MOR,1)
sm=lambda x,a,b:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1));po_=Z['pol'];ii0=ii[:468].copy()
BOC=[78,191,80,81,82,13,312,311,310,415,308];BOL=[78,95,88,178,87,14,317,402,318,324,308];OC=[[33,246,161,160,159,158,157,173,133,155,154,153,145,144,163,7],[263,466,388,387,386,385,384,398,362,382,381,380,374,373,390,249]]
FAv=(np.arange(len(Ni))<9409);Nn0=norm(Ni,Tp[FA]);
def leggi_(id):
    b=open(T_+('vecchio_' if id in('nives','olaf') else '')+id+'.bin','rb').read();hl=struct.unpack('<I',b[:4])[0];H=json.loads(b[4:4+hl]);o=4+hl;n=H['nv'];a4=lambda x:(x+3)&~3
    P=np.frombuffer(b,'<i2',n*3,o).reshape(-1,3)/80.;o=a4(o+n*6);N=np.frombuffer(b,'i1',n*4,o).reshape(-1,4)[:,:3]/127.;o+=n*4;U=np.frombuffer(b,'<u2',n*2,o).reshape(-1,2)/65535.;o+=n*4;S=np.frombuffer(b,'u1',n*4,o).reshape(-1,4);o+=n*4;W=np.frombuffer(b,'u1',n*4,o).reshape(-1,4)/255.;o+=n*4
    I=np.frombuffer(b,'<u2' if n<65536 else '<u4',H['ni'],o).reshape(-1,3).astype(int);o=a4(o+H['ni']*(2 if n<65536 else 4));X=np.frombuffer(b,'u1',n*4,o).reshape(-1,4) if H.get('v')==2 else None;w=np.zeros((n,56));np.add.at(w,(np.arange(n)[:,None],S),W);return H,P,nz(N),U,w,I,X
def quattro(w):
    i4=np.argsort(-w,1)[:,:4];x=np.take_along_axis(w,i4,1);x/=x.sum(1,keepdims=True)+1e-9;y=np.round(x*255).astype(int);y[:,0]+=255-y.sum(1);return i4.astype(np.uint8),y.astype(np.uint8)
def diritto(R):
    # i visi guardano avanti: occhiali e visiere ingannano la profondita' e piegavano il cranio fino a 52 gradi, cosi' la mandibola si apriva in dentro
    p=np.degrees(np.arctan2(R[2,1],R[1,1]));q=np.radians(np.clip(p,-3,9)-p);R=np.array([[1,0,0],[0,np.cos(q),-np.sin(q)],[0,np.sin(q),np.cos(q)]])@R;y=np.degrees(np.arctan2(R[0,2],R[0,0]));q=np.radians(np.clip(y,-4,4)-y);return np.array([[np.cos(q),0,np.sin(q)],[0,1,0],[-np.sin(q),0,np.cos(q)]])@R
def fit(V):
    K0=np.linalg.norm(V[:,:2]-V[:,:2].mean(0),axis=1).mean()/np.linalg.norm(Ni[ii0][:,:2]-Ni[ii0][:,:2].mean(0),axis=1).mean()
    w3=np.stack([np.ones(468),np.ones(468),np.full(468,.25)],1);w3[sum(OC,[]),:2]=2.5;w3[[61,291,13,14,0,17],:2]=2;al=np.zeros(30);iq=ii0
    for _ in range(25):
        S=Ni[iq]+np.einsum('i,ivc->vc',al,Ii[:,iq]);ww=w3.mean(1);am,bm=(S*ww[:,None]).sum(0)/ww.sum(),(V*ww[:,None]).sum(0)/ww.sum();U_,S_,Vt=np.linalg.svd(((V-bm)*ww[:,None]).T@(S-am));R=U_@np.diag([1,1,np.sign(np.linalg.det(U_@Vt))])@Vt;R=diritto(R);k=S_.sum()/((S-am)**2*ww[:,None]).sum();k=np.clip(k,.92*K0,1.12*K0);A=np.einsum('ab,ivb->iva',R*k,Ii[:,iq]);A_=(A*np.sqrt(w3)).reshape(30,-1).T;y=((V-bm-(Ni[iq]-am)@R.T*k)*np.sqrt(w3)).ravel();al=np.linalg.solve(A_.T@A_+np.eye(30)*4*(k/1.95)**2,A_.T@y)
    P=(Ni+np.einsum('i,ivc->vc',al,Ii)-am)@R.T*k+bm;r=(V-P[iq])*[1,1,.6];u,kq=np.unique(iq,return_index=True);P0_=P.copy();P=P+RBFInterpolator(P[u],r[kq],kernel='gaussian',epsilon=1/(4.5*k/1.95),smoothing=1.,degree=-1)(P);P[11144:21451]=P0_[11144:21451]+np.median(r[[0,13,14,17]],0);return P,R*k,np.abs(P[iq]-V)[:,:2].mean()
def dividi(A,F):
    e=np.sort(np.stack([F,np.roll(F,-1,1)],2).reshape(-1,2),1);u,i=np.unique(e,axis=0,return_inverse=True);i=i.ravel().reshape(-1,3)+len(A);A=np.vstack([A,(A[u[:,0]]+A[u[:,1]])/2]);a,b,c=F.T;x,y,z=i.T;return A,np.vstack([np.c_[a,x,z],np.c_[x,b,y],np.c_[z,y,c],np.c_[x,y,z]])
def comp(A,F):u,i=np.unique(F,return_inverse=True);return A[u],i.ravel().reshape(-1,3)
def polig(X,poly):
    # distanza con segno: positiva fuori
    a=poly;b=np.roll(poly,-1,0);d=b-a;t=np.clip(((X[:,None]-a)*d).sum(2)/(d*d).sum(1),0,1);q=np.linalg.norm(X[:,None]-a-t[:,:,None]*d,axis=2).min(1);from matplotlib.path import Path as PT;return np.where(PT(poly).contains_points(X),-q,q)
def pulisci(B,F,la,xb,hw,lx,ly,up,lo,k0,fsu,fgi):
    """la bocca vera: via le membrane e le pieghe interne che tengono uniti i due labbri, via i denti dipinti; poi i labbri prendono spessore verso l'interno"""
    from matplotlib.path import Path as PT
    f=lambda q:q[:,1]-np.interp(q[:,0],lx,ly);P=B[:,:3];c=P[F].mean(1);fc=f(c);z0=(np.abs(c[:,0]-xb)<hw*1.0)&(fc<fsu*.9)&(fc>-fgi*.9);fr=(np.abs(P[:,0]-xb)<hw*1.6)&(np.abs(f(P))<10*k0)&(B[:,5]>.2)
    if fr.sum()<30:return B,F
    t=cKDTree(P[fr][:,:2]);d,j=t.query(c[:,:2],k=12);zs=np.quantile(P[fr][:,2][j],.8,axis=1);n=np.cross(P[F[:,1]]-P[F[:,0]],P[F[:,2]]-P[F[:,0]]);nv=B[:,3:6][F].mean(1);n=np.where(((n*nv).sum(1)<0)[:,None],-n,n);n=n/(np.linalg.norm(n,axis=1,keepdims=True)+1e-9)
    l=B[:,la][F];via=z0&((c[:,2]<zs-1.5*k0)|(n[:,2]<-.02))&(c[:,2]>zs-14*k0);via|=(np.abs(c[:,0]-xb)<hw*.97)&(l.max(1)>0)&(l.min(1)<0)&(np.abs(fc)<8*k0)
    po=np.vstack([up[np.argsort(up[:,0])],lo[np.argsort(-lo[:,0])]]);alt=(up[np.argsort(up[:,0]),1]-lo[np.argsort(lo[:,0]),1]).max()
    if alt>1.0*k0:via|=PT(po).contains_points(c[:,:2],radius=.15*k0)|PT(po).contains_points(c[:,:2],radius=-.15*k0)&(c[:,2]>zs-14*k0)
    F=F[~via];B,F=comp(B,F);P=B[:,:3]
    # isolette rimaste nella bocca
    import scipy.sparse as sp_;from scipy.sparse.csgraph import connected_components as cc;_,g=np.unique(np.round(P,2),axis=0,return_inverse=True);g=g.ravel();E=np.vstack([F[:,[0,1]],F[:,[1,2]]]);q,lb=cc(sp_.coo_matrix((np.ones(len(E)),(g[E[:,0]],g[E[:,1]])),(g.max()+1,)*2),directed=False);lt=lb[g[F[:,0]]];cn=np.bincount(lt,minlength=q);c=P[F].mean(1);is_=(cn[lt]<60)&(np.abs(c[:,0]-xb)<hw*1.05)&(f(c)<fsu)&(f(c)>-fgi);F=F[~is_]
    # spessore: dal bordo tagliato verso dentro
    for passo,(dy,dz) in enumerate(((.35,-1.1),(1.1,-2.2))):
        G=g if passo==0 else None
        if passo==0:
            e=np.vstack([F[:,[0,1]],F[:,[1,2]],F[:,[2,0]]]);k=np.sort(g[e],1);_,i,cn=np.unique(k,axis=0,return_inverse=True,return_counts=True);b=e[cn[i.ravel()]==1];fb=np.stack([f(P[b[:,0]]),f(P[b[:,1]])],1);ok=(np.abs(P[b][:,:,0]-xb).max(1)<hw*1.02)&(fb.max(1)<fsu*.75)&(fb.min(1)>-fgi*.75)&(B[b][:,:,la]!=0).all(1);b=b[ok]
        if not len(b):break
        u,iv=np.unique(b,return_inverse=True);iv=iv.reshape(-1,2);N_=B[u].copy();N_[:,1]+=np.sign(N_[:,la])*dy*k0;N_[:,2]+=dz*k0;o=len(B);B=np.vstack([B,N_]);F=np.vstack([F,np.c_[b[:,0],b[:,1],iv[:,1]+o],np.c_[b[:,0],iv[:,1]+o,iv[:,0]+o]]);b=iv+o
    return B,F
def maschera(id,U,I,H,P,cor):
    from PIL import Image;d=T_ if id not in('nives','olaf') else T_
    c=np.asarray(Image.open(d+id+'_c.webp').convert('RGB').resize((1024,1024),1)).astype(np.float32);m=np.asarray(Image.open(d+id+'_m.webp').convert('RGB').resize((1024,1024),1)).astype(np.float32);lab=cv2.cvtColor(c/255,cv2.COLOR_RGB2LAB);V=np.array(H['viso'],float)[:,:2]
    pel=np.zeros((1024,1024),np.float32)
    if id not in MUTI:
        _z=np.flatnonzero((P[:,2]>np.quantile(P[np.hypot(*(P[:,:2]-V[1]).T)<6][:,2],.3)-6));t=cKDTree(P[_z][:,:2]);j=_z[t.query(V[[205,425,50,280,1,4,151,199]],k=5)[1].ravel()];px=(U[j]*1023).astype(int);s=lab[1023-px[:,1],px[:,0]];s=np.median(s,0);d2=np.hypot(lab[...,1]-s[1],lab[...,2]-s[2]);pel=(np.clip((13-d2)/5,0,1)*np.clip((42-np.abs(lab[...,0]-s[0]))/12,0,1))
    met=np.clip((m[...,2]-90)/60,0,1);cuo=np.clip((125-m[...,1])/30,0,1)*(1-met);pel=pel*(1-met);sto=(1-pel)*(1-met)*(1-cuo);k=cv2.GaussianBlur(np.stack([pel,0*pel,sto],2),(0,0),2.5);Image.fromarray(np.clip(k*255,0,255).astype(np.uint8)).resize((512,512),1).save(OUT_+id+'_k2.webp',quality=88)
def scrivi_u(id,pz,info):
    OUT_=os.environ.get('SOLO_VISO') or globals()['OUT_']
    sp=min(100.,32000/max(1,max([np.abs(p[1]).max() for p in pz] or [1])));head={'nm':25,'pezzi':[],'innesto':1,'sp':sp};body=[];ln=[0]
    def agg(a):
        a=np.asarray(a);b=np.ascontiguousarray(a).tobytes();o=ln[0];b+=b'\0'*((4-len(b)%4)%4);body.append(b);ln[0]+=len(b);return[o,a.dtype.str[1:],int(a.size)]
    for nm,P_,N_,F_,w_,m_,q_,ex in pz:
        i4,w8=quattro(w_.copy());d={'n':nm,'P':agg(np.round(P_*sp).astype('<i2')),'N':agg(np.round(np.clip(nz(N_),-1,1)*127).astype('i1')),'I':agg(F_.astype('<u4')),'S':agg(i4),'W':agg(w8)}
        if m_ is not None:d['M']=[agg(np.round(np.clip(m_[:,i]*1200,-32767,32767)).astype('<i2')) for i in range(25)]
        if q_ is not None:d['Q']=[agg(np.round(np.clip(q_[:,i],-1.99,1.99)*63).astype('i1')) for i in range(25)]
        for a_,b_ in ex.items():d[a_]=agg(b_)
        head['pezzi'].append(d)
    hb=json.dumps(head).encode();hb+=b' '*((4-len(hb)%4)%4);open(OUT_+id+'_u.gz','wb').write(gz_.compress(struct.pack('<I',len(hb))+hb+b''.join(body),9))
    print(id,info,'KB',os.path.getsize(OUT_+id+'_u.gz')>>10,flush=True)
def fai(id):
    H,P,N,U,w,I,X4=leggi_(id);n=len(P);V=np.array(H['viso'],float)[:,:2];J=np.array(H['J']);_f=(w[:,3]>.35)&(N[:,2]>.1);_f=_f if _f.sum()>200 else np.ones(n,bool);_q=np.random.RandomState(1);_t=I[_f[I].all(1)];_t=_t if len(_t)>100 else I;_b=_q.dirichlet((1,1,1),(len(_t),6));_X=np.einsum('nkb,nbc->nkc',_b,P[_t]).reshape(-1,3);_d,_j=cKDTree(_X[:,:2]).query(V,k=16);V=np.c_[V,np.quantile(_X[_j][:,:,2],.85,axis=1)];H['uman']=1;pz=[];info=''
    if X4 is None:X4=np.zeros((n,4),np.uint8);
    A=np.c_[P,N,U,w,X4.astype(float)];corpo=np.ones(len(I),bool)
    if id not in MUTI:
        Pf,Rk,err=fit(V);kf=np.linalg.norm(Rk[0]);k0=kf/1.95;info=f'scala {kf:.2f} scarto {err:.2f}';M_=np.einsum('vmc,dc->vmd',EV,Rk);M_[:,9]*=dict(katia=.62).get(id,1)
        # zona del viso sul modello
        lar=abs(V[454][0]-V[234][0])/2;zf=V[1][2];xm=V[1][0];tes=(w[:,3]>.35)&(P[:,1]>V[152][1]-10*k0)&(P[:,2]>zf-lar*2.2);fv=tes[I].all(1);corpo=~fv;B,F=comp(A,I[fv]);B,F=dividi(B,F)
        Nf=norm(Pf,Tp[FA]);vis_=np.flatnonzero(FAv&(Nf[:,2]>.0))
        # dove sta davvero la superficie: profondita' del modello sui punti del viso
        tq=cKDTree(B[B[:,5]>.1][:,:2]);Bz=B[B[:,5]>.1][:,2]
        def zsup(q):d,j=tq.query(q,k=10);z=Bz[j];return np.quantile(z,.8,axis=1)
        dz=np.median(zsup(Pf[ii0][:,:2])-Pf[ii0][:,2]);Pf[:,2]+=0
        # ---- bocca: taglio lungo la linea delle labbra
        up,lo=V[BOC][:,:2],V[BOL][:,:2];o_=np.argsort(up[:,0]);lx=up[o_,0];ly=((up+lo)/2)[o_,1];f=B[:,1]-np.interp(B[:,0],lx,ly);hw=(lx[-1]-lx[0])/2;xb=(lx[-1]+lx[0])/2
        fronte=B[:,2]>zf-lar*1.0;cond=(np.abs(B[:,0]-xb)<hw*.96)&(np.abs(f)<3.2*k0)&fronte&(B[:,5]>-.2);m=cond[F].all(1)&(f[F].min(1)<0)&(f[F].max(1)>0)
        B=np.c_[B,np.sign(f)*((np.abs(B[:,0]-xb)<hw*1.25)&(np.abs(f)<6*k0)&fronte),f];pr=[(B,F[~m])]
        for s_ in(1,-1):
            a_,f_,_=taglia(B,F[m],s_*B[:,-1])
            if len(f_):a_[:,-2]=s_;pr.append((a_,f_))
        o=0;Fs=[];
        for a_,f_ in pr:Fs.append(f_+o);o+=len(a_)
        B=np.vstack([a_ for a_,_ in pr]);F=np.vstack(Fs);B=B[:,:-1];lato=B.shape[1]-1;fsu=max(1.2*k0,V[0][1]-V[13][1]);fgi=max(1.2*k0,V[14][1]-V[17][1]);B,F=pulisci(B,F,lato,xb,hw,lx,ly,up,lo,k0,fsu,fgi)
        # ---- occhi: si aprono le palpebre e dentro ci sono bulbi veri
        occhi=id not in CHIUSI;B=np.c_[B,np.zeros(len(B))]
        if occhi:
            for e_,(a_,b_) in zip(OC,((21451,23021),(23021,24591))):
                po=V[e_][:,:2];c=po.mean(0)
                if Pf[a_:b_,0].mean()*1 and abs(Pf[a_:b_,0].mean()-c[0])>4*k0:a_,b_=(23021,24591) if a_==21451 else (21451,23021)
                q=polig(B[:,:2],c+(po-c)*[1.0,1.05]);z_=B[:,2]>zsup(c[None])[0]-6*k0;val=np.where(z_&(B[:,5]>-.3),q,9.);B[:,-1]=np.where((q<3*k0)&z_,np.sign(B[:,1]-c[1]),B[:,-1]);vic=(val[F].min(1)<0);a1,f1,_=taglia(np.c_[B,val],F[vic],val);a0=np.c_[B,val];F=np.vstack([F[~vic],f1+len(a0)]);B=np.vstack([a0,a1])[:,:-1]
                # bulbo appena dietro il bordo delle palpebre
                zc=zsup(po).mean();apex=np.quantile(Pf[a_:b_,2],.995);Pf[a_:b_,2]+=zc-apex-.25*k0
        B,F=comp(B,F)
        # ---- muscoli: ogni punto segue la parte di viso che gli sta davanti, labbro e palpebra giusti
        lz=Pf[:,1]-np.interp(Pf[:,0],lx,ly);D=np.zeros((len(B),25,3),np.float32);dd=np.full(len(B),99.)
        sc=np.array([1,1,.45])
        def prendi(sel,cand):
            if not sel.any() or len(cand)<8:return
            d,j=cKDTree(Pf[cand]*sc).query(B[sel][:,:3]*sc,k=5);we=1/(d+.08)**2;we/=we.sum(1,keepdims=True);D[sel]=np.einsum('nk,nkmc->nmc',we,M_[cand][j]);dd[sel]=d[:,0]
        la=B[:,-2];oc=B[:,-1];prendi((la==0)&(oc==0),vis_)
        cb=vis_[(np.abs(Pf[vis_,0]-xb)<hw*1.4)]
        giu=-M_[cb][:,9,1];vz=np.abs(lz[cb])<4.5*k0;tg=np.zeros(len(cb));xq=(Pf[cb,0]-xb)/hw
        for q_ in range(len(cb)):
            if abs(lz[cb[q_]])<7*k0:
                n_=vz&(np.abs(xq-xq[q_])<.14);tg[q_]=(giu[n_].max()+giu[n_].min())/2 if n_.any() else 0
        sot=np.where(np.abs(xq)<.93,np.where(np.abs(lz[cb])<7*k0,giu>tg,lz[cb]<0),lz[cb]<0);
        prendi(la!=0,cb);Da=D.copy();prendi(la>0,cb[sot]);prendi(la<0,cb[~sot]);Dx=D.copy();prendi(la>0,cb[~sot]);prendi(la<0,cb[sot])
        # agli angoli i due labbri si uniscono: il taglio si chiude a mandorla, non a finestra
        t_=(sm(np.abs(B[:,0]-xb)/hw,.45,.97)*(la!=0)*(1-sm(np.abs(B[:,1]-np.interp(B[:,0],lx,ly)),1.2*k0,3.8*k0)))[:,None,None];D=D*(1-t_*.5)+Dx*t_*.5;t_=(sm(np.abs(B[:,0]-xb)/hw,.96,1.12)*(la!=0))[:,None,None];D=D*(1-t_)+Da*t_
        for s_ in(1,-1):
            for e_ in OC:
                c=V[e_][:,:2].mean(0);cv=vis_[(np.abs(Pf[vis_,0]-c[0])<9*k0)&((Pf[vis_,1]-c[1])*s_>0)&(np.abs(Pf[vis_,1]-c[1])<9*k0)];prendi((oc==s_)&(np.abs(B[:,0]-c[0])<9*k0),cv)
        ov=1-sm(dd,2.5*k0,6*k0);ov*=sm(B[:,2],zf-lar*1.7,zf-lar*1.1);ov*=sm(B[:,1],V[152][1]-9*k0,V[152][1]-3*k0)*(1-sm(B[:,1],V[10][1]+1*k0,V[10][1]+7*k0))
        if not occhi:ov2=1-sm(B[:,1],V[2][1]+2*k0,V[2][1]+7*k0);D[:,[0,1,2,3,4,5,6,7,8,22,23]]=0;D*=ov2[:,None,None]
        # nel bordo col resto del corpo niente movimento
        D*=ov[:,None,None];kb={tuple(np.round(q,2)) for q in P[np.unique(I[corpo])]};bor=np.array([tuple(np.round(q,2)) in kb for q in B[:,:3]]);D[bor]=0
        ur=B[:,:3]+D[:,9]*.85;e_=[(0,1),(1,2),(2,0)];l0=np.max([np.linalg.norm(B[F[:,a],:3]-B[F[:,b],:3],axis=1) for a,b in e_],0);l1=np.max([np.linalg.norm(ur[F[:,a]]-ur[F[:,b]],axis=1) for a,b in e_],0);cB=B[F][:,:,:3].mean(1);str_=(l1>3.2*l0+1.2*k0)&(np.abs(cB[:,0]-xb)<hw*1.4)&(cB[:,1]-np.interp(cB[:,0],lx,ly)<fsu*1.3)&(cB[:,1]-np.interp(cB[:,0],lx,ly)>-fgi*1.3);F=F[~str_];info+=f' tesi {str_.sum()}'
        nn=norm(B[:,:3],F);Qn=np.stack([norm(B[:,:3]+D[:,i],F)-nn for i in range(25)],1)
        pz.append(('viso',B[:,:3],B[:,3:6],F,B[:,8:64],D,Qn,dict(U=B[:,6:8].astype('<f4'))))
        # bocca dentro: denti, gengive, lingua
        mb=((po_>=11144)&(po_<21496)) if occhi else ((po_>=11144)&(po_<21496)&((Tp.min(1)<13294)|(Tp.min(1)>=14062)));Fb=Tp[mb];ub,iv=np.unique(Fb,return_inverse=True);zl=np.median(zsup(V[[0,17,13,14]][:,:2])-Pf[ii0[[0,17,13,14]]][:,2]);Pb=Pf.copy();Pb[11248:13294,2]+=zl-2.4*k0;Pb[14062:21451,2]+=zl-2.6*k0;_i=np.r_[11248:13294,14062:21451];_s=np.min([zsup(Pb[_i][:,:2]+np.array(o_)*k0) for o_ in((0,0),(0,1.6),(0,-1.6),(1.5,0),(-1.5,0))],0);_b=_i<13294;Pb[_i[_b],2]=np.minimum(Pb[_i[_b],2],_s[_b]-1.6*k0);_dv=_i[~_b];_q=_s[~_b]-1.7*k0-Pb[_dv,2];_fr=Pb[_dv,2]>np.quantile(Pb[_dv,2],.8);Pb[_dv,2]+=min(0,np.quantile(_q[_fr],.12));NB=norm(Pb,Fb);cb_=np.zeros((len(ub),3));cb_[:]=[44,12,11];cb_[(ub>=13294)&(ub<14062)]=[96,40,36];cb_[(ub>=14062)&(ub<17039)]=[150,66,62];cb_[(ub>=17039)]=[205,192,166];gl=np.where(ub>=17039,.85,np.where(ub>=14062,.6,0.))
        Pq=Pb[ub].copy();Mq=M_[ub].copy();Nq=NB[ub].copy();Iq=iv.ravel().reshape(-1,3)
        # denti: solo la corona, la radice sta nella gengiva
        import scipy.sparse as sp_;from scipy.sparse.csgraph import connected_components as cc
        q_,lb=cc(sp_.coo_matrix((np.ones(len(Iq)*2),(np.r_[Iq[:,0],Iq[:,1]],np.r_[Iq[:,1],Iq[:,2]])),(len(ub),)*2),directed=False);de=ub>=17039;ym_=np.median(Pq[de,1])
        for c_ in np.unique(lb[de]):
            z_=np.flatnonzero(lb==c_);y_=Pq[z_,1];lc=2.0*k0
            if y_.mean()>ym_:b_=y_.min();e_=y_-b_
            else:b_=y_.max();e_=b_-y_
            Pq[z_,2]-=sm(e_,lc*.85,lc*1.5)*3.2*k0
        gd=ub>=14062;Pq[gd,0]-=(np.quantile(Pq[gd,0],.02)+np.quantile(Pq[gd,0],.98))/2-xb;Pq[gd,0]=xb+(Pq[gd,0]-xb)*dict(zorp=.74).get(id,.88);Pq[gd,2]-=sm(np.abs(Pq[gd,0]-xb)/hw,.45,1.)*1.3*k0
        # l'arcata sta subito dietro le labbra, e gira con loro: se restasse indietro la coprirebbe il fondo scuro
        zc_=lambda x:float(np.median(zsup(np.array([[x,np.interp(x,lx,ly)+o_] for o_ in(-2.5*k0,0,2.5*k0)]))));zs_,zd_,zm_=zc_(xb-hw*.7),zc_(xb+hw*.7),zc_(xb);pe=np.clip((zd_-zs_)/(1.4*hw),-.5,.5);zt_=Pq[gd];fr_=np.abs(zt_[:,0]-xb)<hw*.5;gi_=lambda s_:np.quantile(zt_[(s_*(zt_[:,0]-xb)>hw*.45)&(np.abs(zt_[:,0]-xb)<hw*.95),2],.9);pd=(gi_(1)-gi_(-1))/(1.4*hw);Pq[gd,2]+=np.clip(pe-pd,-.6,.6)*(Pq[gd,0]-xb);av=(zm_-2.6*k0)-np.quantile(Pq[gd][np.abs(Pq[gd,0]-xb)<hw*.5,2],.95);print('ARCATA',id,'pendenza labbra',round(pe,2),'denti',round(pd,2),'indietro',round(av,1),flush=True);Pq[gd,2]+=np.clip(av,-1.5*k0,7*k0)
        # il fondo della bocca e' largo quanto la bocca
        bg=ub<13294;wb_=np.abs(Pq[bg,0]-xb).max();Pq[bg,0]=xb+(Pq[bg,0]-xb)*np.clip(1.15*hw/wb_,1,1.4)
        # imbuto scuro dal bordo interno dei labbri al fondo: dalla bocca non si vede mai attraverso
        e=np.vstack([F[:,[0,1]],F[:,[1,2]],F[:,[2,0]]]);_,g_=np.unique(np.round(B[:,:3],2),axis=0,return_inverse=True);g_=g_.ravel();k=np.sort(g_[e],1);_,i_,cn=np.unique(k,axis=0,return_inverse=True,return_counts=True);b=e[cn[i_.ravel()]==1];fz=B[:,1]-np.interp(B[:,0],lx,ly);b=b[(np.abs(B[b][:,:,0]-xb).max(1)<hw*1.06)&(fz[b].max(1)<fsu+2*k0)&(fz[b].min(1)>-fgi-2*k0)&(B[b][:,:,2].min(1)>zf-lar*1.2)]
        if len(b):
            u_r,ir=np.unique(b,return_inverse=True);ir=ir.reshape(-1,2);R0=B[u_r,:3];nr=len(u_r);ce=R0.mean(0);R1=R0.copy();R1[:,0]=xb+(R0[:,0]-xb)*1.0;R1[:,2]-=6*k0;R1[:,1]=ce[1]+(R0[:,1]-ce[1])*1.2+np.sign(R0[:,1]-np.interp(R0[:,0],lx,ly))*.8*k0*(1-sm(np.abs(R0[:,0]-xb)/hw,.5,.9));o=len(Pq);DR=D[u_r];a_,b_=ir.T
            # fondale: un velo scuro dietro la lingua
            na=20;t_=np.arange(na)/na*2*np.pi;R2=np.vstack([[xb,ce[1]-1.5*k0,ce[2]-12*k0],np.c_[xb+np.cos(t_)*hw*1.35,ce[1]-1.5*k0+np.sin(t_)*hw*1.15,np.full(na,ce[2]-10*k0)]]);DM=np.repeat(DR.mean(0,keepdims=True)*.5,na+1,0);o2=o+2*nr
            Pq=np.vstack([Pq,R0-[0,0,.15*k0],R1,R2]);Mq=np.concatenate([Mq,DR,DR*.95,DM]);nn_=2*nr+na+1;Nq=np.vstack([Nq,np.tile([0,0,1.],(nn_,1))]);q_=np.arange(na);Iq=np.vstack([Iq,np.c_[a_,b_,b_+nr]+o,np.c_[a_,b_+nr,a_+nr]+o,np.c_[np.zeros(na,int),1+q_,1+(q_+1)%na]+o2]);cb_=np.vstack([cb_,np.tile([30,9,8],(nn_,1))]);gl=np.r_[gl,np.zeros(nn_)]
        pz.append(('peli',Pq,Nq,Iq,np.eye(56)[np.full(len(Pq),3)],Mq,None,dict(C=cb_.astype('u1'),T=np.round(gl*255).astype('u1'))))
        if occhi:
            Fo=Tp[(po_>=21496)&(po_<24692)];uo,iv=np.unique(Fo,return_inverse=True);El=np.zeros((len(uo),3))
            for a_,b_,x_ in((21451,23021,3.12),(23021,24591,-3.12)):m=(uo>=a_)&(uo<b_);El[m]=nz(Ni[uo[m]]-np.array([x_,3.6,7.98]))
            pz.append(('occhi',Pf[uo],El,iv.ravel().reshape(-1,3),np.eye(56)[np.full(len(uo),3)],None,None,dict(E=El.astype('<f4'))))
    # ---- scrittura
    if os.environ.get('SOLO_VISO'):scrivi_u(id,pz,info);return
    Ac,Fc=comp(A,I[corpo]);H['nv']=len(Ac);H['ni']=int(Fc.size);H['v']=2;H['semplice']=0 if id in('nives','olaf') else 1;s4,w4=quattro(Ac[:,8:64].copy());pad=lambda x:x+b'\0'*((4-len(x)%4)%4);hb=json.dumps(H).encode();hb+=b' '*((4-len(hb)%4)%4)
    open(OUT_+id+'.bin','wb').write(struct.pack('<I',len(hb))+hb+pad(np.round(Ac[:,:3]*80).astype('<i2').tobytes())+np.round(np.c_[Ac[:,3:6],0*Ac[:,:1]]*127).astype('i1').tobytes()+np.round(Ac[:,6:8]*65535).astype('<u2').tobytes()+s4.tobytes()+w4.tobytes()+pad(Fc.astype('<u2' if len(Ac)<65536 else '<u4').tobytes())+Ac[:,64:68].astype('u1').tobytes())
    scrivi_u(id,pz,info)
    if id not in('nives','olaf'):
        maschera(id,U,I,H,P,None)
        for q in 'cnm':shutil.copy(T_+f'{id}_{q}.webp',OUT_)
if __name__=='__main__':
    for id in IDS:
        try:fai(id)
        except Exception as e:print('KO',id,repr(e)[:160],traceback.format_exc().splitlines()[-3][:120],flush=True)
