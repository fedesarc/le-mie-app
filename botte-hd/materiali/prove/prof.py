# profilo di un modello: raggio massimo per quota (per mettere l'acqua): python3 prof.py nome
import trimesh,numpy as np,sys
g=next(iter(trimesh.load(f'/home/claude/t/glb/{sys.argv[1]}.glb',process=False).geometry.values()));P=np.asarray(g.vertices);lo,hi=P.min(0),P.max(0);h=hi[1]-lo[1];Q=(P-[(lo[0]+hi[0])/2,lo[1],(lo[2]+hi[2])/2])/h;r=np.hypot(Q[:,0],Q[:,2])
for i in range(50):
    m=(Q[:,1]>=i/50)&(Q[:,1]<(i+1)/50);print(f'{i/50:.2f}',m.sum(),*(np.round(np.percentile(r[m],[2,20,50,80,98]),3) if m.any() else []))
