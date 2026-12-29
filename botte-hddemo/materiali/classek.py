import sys;from base import *;import importlib.util,types
s=open('pulisci.py').read().split("for i in sys.argv[1:]:fai(i)")[0];exec(s)
for id in sys.argv[1:]:
    d=np.load(id+'.npz');X=d['X'];k,_=voto(X,classi(id,X,d['c'],d['m'],d['J'],d['ow'],d['viso']),6,.9)
    c2=np.asarray(Image.open(f'/home/claude/prova3d/lott/{id}_c2.webp').convert('RGB'))[d['M']]
    m2=np.asarray(Image.open(f'/home/claude/prova3d/lott/{id}_m2.webp').convert('RGB').resize((2048,2048),1))[d['M']]
    k2=np.asarray(Image.open(f'/home/claude/prova3d/lott/{id}_k2.webp').convert('RGB').resize((2048,2048),1))[d['M']]
    np.savez(id+'_k.npz',X=X,N=d['N'],k=k.astype('u1'),c=d['c'],c2=c2,m2=m2,k2=k2,m=d['m']);print(id,flush=True)
