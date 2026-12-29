# leggero.py id... : versione per il gioco. ossa/<id>.npz + fin/<id>.glb -> gioco/<id>.bin (corpo con pesi) e gioco/<id>_{c,n,m}.webp
import sys,json,os,subprocess,struct,numpy as np,cv2,xatlas
from PIL import Image
from scipy.spatial import cKDTree
import dipingi as D,ctypes
Q='/home/claude/lott/';os.makedirs(Q+'gioco',exist_ok=True);L=D.L;p_=D.p_;NF=int(os.environ.get('NF',28000));TS=2048
nz=lambda a:a/(np.linalg.norm(a,axis=1,keepdims=True)+1e-9)
import trimesh
def prove(V,w,J):# qualche posa estrema, con le stesse ossa del gioco
    def rot(ax,g):
        a=np.radians(g);c,s=np.cos(a),np.sin(a);i,j=[(1,2),(2,0),(0,1)][ax];R=np.eye(3);R[i,i]=R[j,j]=c;R[i,j]=-s;R[j,i]=s;return R
    ps=[{10:(0,-85),13:(0,35)},{13:(0,-85),10:(0,35)},{10:(2,28),13:(2,-28)},{4:(2,95),7:(0,-95)},{7:(2,-95),4:(0,-95)},{4:(0,45),7:(0,45),10:(0,-60),13:(0,20)}];gr={4:[4,5,6,50]+list(range(20,35)),7:[7,8,9,51]+list(range(35,50)),10:[10,11,12],13:[13,14,15]}
    for p in ps:
        q=np.zeros_like(V);res=np.ones(len(V))
        for b,(ax,g) in p.items():
            ww=w[:,[k for k in gr[b] if k<w.shape[1]]].sum(1);q+=ww[:,None]*((V-J[b])@rot(ax,g).T+J[b]);res-=ww
        yield q+res[:,None]*V
def fai(id):
    global NF
    NF=int(os.environ.get('NF',{'piumino':44000,'mannaggia':36000,'mascella':32000}.get(id,28000)))
    O=np.load(Q+f'ossa/{id}.npz');P,F,W,J=O['P'].astype(float),O['F'],O['W'],O['J'];f=float(O['f']);fl=float(O['fl'])
    gg=next(iter(trimesh.load(Q+f'fin/{id}.glb',process=False).geometry.values()));m=gg.visual.material
    if os.path.exists(Q+f'ossa/{id}_dita.npz'):W=np.load(Q+f'ossa/{id}_dita.npz')['W']
    nb=W.shape[1]
    # saldo i punti doppi
    _,ix,inv=np.unique(np.round(P,3),axis=0,return_index=True,return_inverse=True);inv=inv.ravel();Pu=P[ix];Wu=W[ix];Fu=inv[F];Fu=Fu[(Fu[:,0]!=Fu[:,1])&(Fu[:,1]!=Fu[:,2])&(Fu[:,0]!=Fu[:,2])];fn=np.cross(Pu[Fu[:,1]]-Pu[Fu[:,0]],Pu[Fu[:,2]]-Pu[Fu[:,0]]);Nu=np.zeros_like(Pu)
    for i in range(3):np.add.at(Nu,Fu[:,i],fn)
    Nu=nz(Nu);dil=Pu.copy();hd=Wu[:,3];c=J[3];dil+=(Pu-c)*(hd*.9)[:,None]
    for k in(6,9):
        w=Wu[:,k]+(Wu[:,(20 if k==6 else 35):(35 if k==6 else 50)].sum(1) if nb>20 else 0);dil+=(Pu-J[k])*(w*.8)[:,None]
    open(f'/tmp/r_{id}.in','wb').write(struct.pack('<II',len(Pu),len(Fu))+dil.astype('<f4').tobytes()+Nu.astype('<f4').tobytes()+Fu.astype('<u4').tobytes())
    print(id,subprocess.run(['node',Q+'riduci.mjs',f'/tmp/r_{id}.in',f'/tmp/r_{id}.out',str(NF)],capture_output=True,text=True).stdout.strip(),end=' ')
    r=np.fromfile(f'/tmp/r_{id}.out','<u4').reshape(-1,3);us,ri=np.unique(r,return_inverse=True);r=ri.reshape(-1,3);V=Pu[us];N=Nu[us];w=Wu[us]
    # triangoli che si stirerebbero nelle mosse (scarpa con scarpa, polso con fianco): via
    sv=O['sto'][ix][us];rip=np.linalg.norm(V[r]-V[np.roll(r,1,1)],axis=2);via=np.zeros(len(r),bool);cl=sv[r].any(1)
    for q in prove(V,w,J):le=np.linalg.norm(q[r]-q[np.roll(r,1,1)],axis=2);via|=((le>5)&(le>3.2*rip+1.5)).any(1)&~cl
    print('stirati',int(via.sum()),end=' ');r=r[~via]
    # briciole rimaste sole dopo i tagli
    import scipy.sparse as sp;from scipy.sparse.csgraph import connected_components as cc
    e=np.vstack([r[:,[0,1]],r[:,[1,2]]]);nc,lc=cc(sp.coo_matrix((np.ones(len(e)),(e[:,0],e[:,1])),(len(V),len(V))),False);nft=np.bincount(lc[r[:,0]],minlength=nc);r=r[nft[lc[r[:,0]]]>=6];us2,ri=np.unique(r,return_inverse=True);r=ri.reshape(-1,3);V,N,w=V[us2],N[us2],w[us2]
    # nuove coordinate di colore, pezzi grandi e margini larghi; testa piu' fitta
    a=xatlas.Atlas();d2=V+(V-c)*(w[:,3]*1.0)[:,None];a.add_mesh(d2.astype(np.float32),r.astype(np.uint32),N.astype(np.float32));co=xatlas.ChartOptions();co.max_iterations=2;co.max_cost=float(os.environ.get('MC',4.));po=xatlas.PackOptions();po.resolution=TS;po.padding=6;po.bilinear=True;a.generate(co,po);vm,I,U=a[0];U=U*np.array([1,1]);print('pezzi',a.chart_count,'uso',round(a.utilization,2),end=' ')
    V=V[vm];N=N[vm];w=w[vm];I=I.astype(np.int32)
    # --- riporto colore, rilievo e lucentezza dal modello pieno
    g=dict(P=np.asarray(gg.vertices,np.float32),F=np.ascontiguousarray(gg.faces,np.int32),N=np.asarray(gg.vertex_normals,np.float32),U=np.asarray(gg.visual.uv,np.float32),m=m);k,Ph,Nh=D.atl(g,1);Ph=(Ph-np.array([0,fl,0],np.float32))*f
    T=np.asarray(m.baseColorTexture.convert('RGB')).reshape(-1,3)[k];mr=np.asarray(m.metallicRoughnessTexture.convert('RGB').resize((4096,4096))).reshape(-1,3)[k] if m.metallicRoughnessTexture is not None else np.tile([255,190,0],(len(k),1)).astype(np.uint8)
    s=np.random.RandomState(1).permutation(len(k))[:4200000];Ph,Nh,T,mr,nd,ao=Ph[s],Nh[s],T[s].astype(np.float32),mr[s].astype(np.float32),g['nd'][s],g['ao'][s];tr=cKDTree(Ph)
    IT=np.full((TS,TS),-1,np.int32);B=np.zeros((TS,TS,2),np.float32);Ut=np.ascontiguousarray(np.stack([U[:,0]*TS,(1-U[:,1])*TS],1),np.float32);L.atlante(len(I),p_(I),p_(Ut),TS,ctypes.c_float(4.),p_(IT),p_(B));q=np.flatnonzero(IT.ravel()>=0);fi=IT.ravel()[q];b=np.clip(B.reshape(-1,2)[q],-1,2);bw=np.stack([1-b.sum(1),b[:,0],b[:,1]],1);X=sum(V[I[fi][:,i]]*bw[:,i:i+1] for i in range(3));Nn=nz(sum(N[I[fi][:,i]]*bw[:,i:i+1] for i in range(3)))
    di,j=tr.query(X.astype(np.float32),k=6,workers=-1);dot=(Nh[j]*Nn[:,None]).sum(2);we=np.exp(-(di/np.maximum(di[:,:1]+.09,.12))**2)*np.clip(dot,.02,1)**2;we/=we.sum(1,keepdims=True);mix=lambda A:(A[j]*we.reshape(we.shape+(1,)*(A.ndim-1))).sum(1)
    C=mix(T);nn=nz(mix(nd));or_=mix(mr);oc=mix(ao)
    e1,e2=V[I[:,1]]-V[I[:,0]],V[I[:,2]]-V[I[:,0]];a_,b_=U[I[:,1]]-U[I[:,0]],U[I[:,2]]-U[I[:,0]];nf=np.cross(e1,e2);de=(nf**2).sum(1,keepdims=True)+1e-12;h1,h2=np.cross(e2,nf)/de,np.cross(nf,e1)/de;gu=h1*a_[:,:1]+h2*b_[:,:1];gv=h1*a_[:,1:]+h2*b_[:,1:]
    Ta,Bi=gu[fi],gv[fi];Ta=Ta-Nn*(Ta*Nn).sum(1,keepdims=True);Bi=Bi-Nn*(Bi*Nn).sum(1,keepdims=True);sc=1/np.sqrt(np.maximum((Ta**2).sum(1),(Bi**2).sum(1))+1e-20)[:,None];Ta*=sc;Bi*=sc
    aa,bb,ab=(Ta*Ta).sum(1),(Bi*Bi).sum(1),(Ta*Bi).sum(1);xx,yy=(nn*Ta).sum(1),(nn*Bi).sum(1);dd=np.maximum(aa*bb-ab*ab,1e-3);tn=np.stack([(xx*bb-yy*ab)/dd,(yy*aa-xx*ab)/dd,np.maximum((nn*Nn).sum(1),.15)],1);tn=nz(tn)
    def scrivi(A,nome,t,ql,base):
        o=np.zeros((TS*TS,3),np.float32);o[:]=base;o[q]=A;o=o.reshape(TS,TS,3);M=(IT>=0)
        # oltre i margini: colore del vicino, cosi' le versioni rimpicciolite non prendono il fondo
        _,lab=cv2.distanceTransformWithLabels((~M).astype(np.uint8),cv2.DIST_L2,5,labelType=cv2.DIST_LABEL_PIXEL);y,x=np.nonzero(M);lu=np.zeros((lab.max()+1,2),int);lu[lab[M]]=np.c_[y,x];o=o[lu[lab][...,0],lu[lab][...,1]]
        im=Image.fromarray(np.clip(o,0,255).astype(np.uint8));im=im if t==TS else im.resize((t,t),Image.LANCZOS);im.save(Q+f'gioco/{id}_{nome}.webp',quality=ql,method=6)
    scrivi(C,'c',TS,86,(128,128,128));scrivi(tn*127.5+127.5,'n',1024,84,(128,128,255));scrivi(np.stack([oc*255,or_[:,1],or_[:,2]],1),'m',512,80,(255,190,0))
    # --- file: quattro ossa a punto
    w=w.copy();i4=np.argsort(-w,1)[:,:4];w4=np.take_along_axis(w,i4,1);w4[w4<.02]=0;w4/=w4.sum(1,keepdims=True);w8=np.round(w4*255).astype(int);w8[:,0]+=255-w8.sum(1)
    J_=O['J'] if not os.path.exists(Q+f'ossa/{id}_dita.npz') else O['J'];di=json.loads(str(np.load(Q+f'ossa/{id}_dita.npz')['D'])) if nb>20 else None
    H=json.dumps(dict(id=id,nv=len(V),ni=I.size,J=J_.round(2).tolist(),man=O['man'].round(2).tolist(),dita=di,viso=O['viso'].round(2).tolist(),ra=O['ra'].round(2).tolist())).encode();H+=b' '*((4-len(H)%4)%4)
    pad=lambda x:x+b'\0'*((4-len(x)%4)%4);open(Q+f'gioco/{id}.bin','wb').write(struct.pack('<I',len(H))+H+pad(np.round(V*80).astype('<i2').tobytes())+pad(np.round(np.c_[N,np.zeros(len(N))]*127).astype(np.int8).tobytes())+pad(np.round(np.clip(U,0,1)*65535).astype('<u2').tobytes())+i4.astype(np.uint8).tobytes()+w8.astype(np.uint8).tobytes()+(I.astype('<u2') if len(V)<65536 else I.astype('<u4')).tobytes())
    print('punti',len(V),'KB',[os.path.getsize(Q+f'gioco/{id}{e}')//1024 for e in('.bin','_c.webp','_n.webp','_m.webp')],flush=1)
if __name__=='__main__':
    for id in sys.argv[1:]:fai(id)
