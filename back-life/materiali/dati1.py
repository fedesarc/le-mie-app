import numpy as np
from scipy.spatial import cKDTree
def obj(p): return np.array([[float(x) for x in l.split()[1:4]] for l in open(p) if l[:2]=='v '])
Z=np.load('/tmp/lma/botte-hddemo/materiali/umano/dati/ict.npz');N=Z['N'];E=Z['E'];EN=[str(x) for x in Z['EN']]
import os
if not os.path.exists('id100.npy'):
    I=np.stack([obj(f'/tmp/ict/o/identity0{i:02d}.obj')-N for i in range(100)]).astype('f4');np.save('id100.npy',I)
I=np.load('id100.npy');print('ICT box',N[:11248].min(0),N[:11248].max(0),'id rms',np.sqrt((I[:,:9409]**2).sum(2).mean(1))[:12].round(3),np.sqrt((I[:,:9409]**2).sum(2).mean(1))[[30,50,70,99]].round(4),'max',np.abs(I).max((1,2))[:6]);print(EN)
B=np.load('/tmp/mhrw/assets/lod1.npz');R=np.load('/tmp/mhrw/assets/rig.npz');P=B['base_shape'];jn=[str(x) for x in R['joint_names']];ib=R['inverse_bind_pose']
q=ib[:,3:7];t=ib[:,:3];print('ib',ib[1],ib[jn.index('c_head')]);
def qr(q,v):u=q[...,:3];w=q[...,3:4];return v+2*np.cross(u,np.cross(u,v)+w*v)
qi=q*[-1,-1,-1,1];J=qr(qi,-t)/ib[:,7:8];print('box',P.min(0),P.max(0))
for k in('root','l_upleg','l_lowleg','l_foot','c_spine3','l_uparm','l_lowarm','l_wrist','c_neck','c_head','l_eye','r_eye'):print(k,J[jn.index(k)].round(2))
S=B['shape_vectors'];print('sv rms',np.sqrt((S[:45]**2).sum(2).mean(1)).round(2));W=np.zeros((len(P),127));[np.add.at(W,(np.arange(len(P)),B['skin_indices'][:,i]),B['skin_weights'][:,i]) for i in range(8)]
np.savez('mhr0.npz',P=P,J=J,W=W,S=S[:45],F=B['faces'])
