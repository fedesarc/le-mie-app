# dritto.py : raddrizza i modelli nati storti (le facce piane tornano parallele agli assi) e chiude i buchi piccoli dei teli
import trimesh,numpy as np,sys
from scipy.spatial.transform import Rotation as R
sys.path.insert(0,'/home/claude/base')
import ripara as rp
D={'fornellih':([.46,-.32,.24],0),'frigoh':([.5,-.03,.01],0),'scaffaleh':([.85,-.03,.05],-1),'bancofruttah':([.77,-.01,0],-1),'bancofiorih':([-.45,-.03,-.01],1),'torreh':([-.42,.2,.15],0),'rameh':([-.30,-.04,-.05],0)}
for n in sys.argv[1:]:
    e,k=D[n];s=trimesh.load(f'{n}.glb',process=False);M=np.eye(4);M[:3,:3]=R.from_euler('y',k*np.pi/2).as_matrix()@R.from_euler('yxz',e).as_matrix();c=0
    for kk,m in s.geometry.items():m.apply_transform(M)
    if n.startswith('banco'):
        # il telo del tetto ha strappi: sotto ci passa un secondo telo intero, con gli stessi colori
        from scipy.interpolate import griddata
        from scipy.spatial import cKDTree
        for kk,m in s.geometry.items():
            P=np.asarray(m.vertices);F=np.asarray(m.faces);uv=np.asarray(m.visual.uv);lo,hi=P.min(0),P.max(0);ce=P[F].mean(1);N=m.face_normals;al=ce[:,1]>lo[1]+(hi[1]-lo[1])*.80;t=np.flatnonzero(al&(N[:,1]>.35));X=ce[t];u=uv[F[t]].mean(1)
            q=np.round(X[:,[0,2]]*80).astype(int);top={}
            for a,b in zip(map(tuple,q),range(len(t))):
                if a not in top or X[b,1]>X[top[a],1]:top[a]=b
            z=np.array(list(top.values()));X=X[z];u=u[z]
            gx,gz=np.linspace(X[:,0].min(),X[:,0].max(),170),np.linspace(X[:,2].min(),X[:,2].max(),36);G=np.stack(np.meshgrid(gx,gz,indexing='ij'),2);h=griddata(X[:,[0,2]],X[:,1],G.reshape(-1,2),'linear').reshape(G.shape[:2])-.006;k=cKDTree(X[:,[0,2]]*[5,1]);V=[];U=[]
            for a in range(169):
                for b in range(35):
                    y=h[a:a+2,b:b+2]
                    if np.isnan(y).any() or np.ptp(y)>.03:continue
                    p=[np.r_[gx[a+i_],h[a+i_,b+j_],gz[b+j_]] for i_,j_ in((0,0),(0,1),(1,1),(1,0))];w=u[k.query([(gx[a]+gx[a+1])*2.5,(gz[b]+gz[b+1])/2])[1]];V+=[p[0],p[1],p[2],p[0],p[2],p[3]];U+=[w]*6;c+=1
            V=np.array(V);nF=np.arange(len(V)).reshape(-1,3)+len(P);m2=trimesh.Trimesh(np.vstack([P,V]),np.vstack([F,nF]),process=False);m2.visual=trimesh.visual.TextureVisuals(uv=np.vstack([uv,np.array(U)]),material=m.visual.material);s.geometry[kk]=m2
    s.export(f'{n}.glb');print(n,'telo',c)
