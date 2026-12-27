# unisce forma, colore e rilievo di ogni oggetto in un solo file img/ogg/<nome>.pz.bin (l'artefatto accetta al massimo 512 file)
import os,struct,glob,sys
W=os.path.join(os.path.dirname(os.path.abspath(__file__)),'../../web/img/ogg/')
for f in sorted(glob.glob(W+'*.bin')):
    if f.endswith('.pz.bin') or os.path.basename(f)[:3] in('qp_','pz_'):continue
    n=f[:-4];P=[open(n+e,'rb').read() for e in('.bin','.webp','_n.webp')]
    P[0]+=b'\0'*(-len(P[0])%4)
    open(n+'.pz.bin','wb').write(struct.pack('<4I',0x5a50,*map(len,P))+b''.join(P))
    for e in('.bin','.webp','_n.webp'):os.remove(n+e)
    print(os.path.basename(n),end=' ')
