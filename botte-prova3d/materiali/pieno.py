# riporta il modello pieno nelle misure del gioco e gli passa i pesi delle ossa
import trimesh;from base import *;from scipy.spatial import cKDTree
def carica(id):
    H,P,N,U,S,W,I=leggi(id);g=next(iter(trimesh.load(f'/mnt/user-data/uploads/Botte! COMFY/lottatori-3d/{id}.glb',process=False).geometry.values()))
    V=np.asarray(g.vertices,float);F=np.asarray(g.faces);Uv=np.asarray(g.visual.uv,float);Nv=np.asarray(g.vertex_normals,float)
    f=(P[:,1].max()-P[:,1].min())/np.ptp(V[:,1]);t=np.array([0,-V[:,1].min()*f,0]);
    # scala e spostamento esatti, per vicinanza
    X=V*f;off=np.median(P,0)-np.median(X,0);off[1]=P[:,1].min()-X[:,1].min();off[0]=off[2]=0
    for _ in range(12):
        tr=cKDTree(X+off);d,j=tr.query(P[::7]);q=X[j];p=P[::7];ok=d<np.quantile(d,.8);qm,pm=q[ok].mean(0),p[ok].mean(0);k=((q[ok]-qm)*(p[ok]-pm)).sum()/((q[ok]-qm)**2).sum();X=X*k;off=pm-qm*k
    X=X+off;d=cKDTree(X).query(P[::7])[0];print(id,'scarto',np.quantile(d,[.5,.95]),'facce',len(F))
    w=np.zeros((len(P),52),np.float32)
    for k in range(4):np.add.at(w,(np.arange(len(P)),S[:,k]),W[:,k])
    return g,X,F,Uv,Nv,H,P,N,w,I
if __name__=='__main__':
    ims=[]
    for id,tagli in(('bruno',(215,225,235)),('nives',(75,110,140)),('olaf',(60,120,200))):
        g,X,F,Uv,Nv,H,P,N,w,I=carica(id);r=[]
        _,ix,inv=np.unique(np.round(X,3),axis=0,return_index=True,return_inverse=True);Fw=inv.ravel()[F];m=trimesh.Trimesh(X[ix],Fw,process=False);cc=trimesh.graph.connected_components(m.face_adjacency,min_len=1);print('  pezzi',sorted([len(c) for c in cc])[::-1][:8],'chiuso',m.is_watertight)
        for y in tagli:
            im=np.full((420,420,3),255,np.uint8)
            for mm,col in((m,(0,0,0)),(trimesh.Trimesh(P,I,process=False),(230,40,40))):
                s=trimesh.intersections.mesh_plane(mm,[0,1,0],[0,y,0])
                for a,b in s:cv2.line(im,(int(210+a[0]*2.8),int(210+a[2]*2.8)),(int(210+b[0]*2.8),int(210+b[2]*2.8)),col,2 if col[0]==0 else 1)
            cv2.putText(im,f'{id} {y}',(5,20),0,.6,(0,0,255),1);r.append(im)
        ims.append(np.hstack(r))
    Image.fromarray(np.vstack(ims)).save('sez.png')
