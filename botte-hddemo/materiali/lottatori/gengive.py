# gengive.py : gengive e fondo della bocca non spuntano sotto il mento (i 38 col viso mobile). Si lancia una volta sola dopo vesti.py
import gzip,struct,json,numpy as np,glob,os,sys
import scipy.sparse as s,scipy.sparse.csgraph as cs
L=sys.argv[1] if len(sys.argv)>1 else '/home/claude/prova3d/lott/'
for f in sorted(glob.glob(L+'*_u.gz')):
    id=os.path.basename(f)[:-5]
    if id=='bruno':continue
    b=gzip.open(f).read();hl=struct.unpack('<I',b[:4])[0];H=json.loads(b[4:4+hl]);o=4+hl
    if H.get('gengive'):continue
    p=next((p for p in H['pezzi'] if p['n']=='peli'),None)
    if not p:print(id,'-');continue
    g=lambda k:np.frombuffer(b,'<'+p[k][1],p[k][2],o+p[k][0])
    P=g('P').reshape(-1,3).astype(float)/H['sp'];C=g('C').reshape(-1,3).astype(int);I=g('I').reshape(-1,3);n,l=cs.connected_components(s.coo_matrix((np.ones(len(I)*2),(np.r_[I[:,0],I[:,1]],np.r_[I[:,1],I[:,2]])),(len(P),)*2));q=np.bincount(l)
    bo=np.isin(l,np.flatnonzero(np.isin(q,[2977,2120])));de=np.abs(C-[205,192,166]).max(1)<4
    if not bo.any() or not de.any():print(id,'niente');continue
    y0=P[de,1].min()+1.2;zc=np.median(P[bo,2]);xc=P[de,0].mean();w=bo&(P[:,1]<y0);P[w,1]=y0+(P[w,1]-y0)*.18;k=np.clip((y0+3-P[:,1])/4,0,1)*bo;P[:,0]+=(xc-P[:,0])*.16*k;P[:,2]+=np.minimum(0,(P[de,2].max()-1.5)-P[:,2])*bo
    z=bytearray(b);z[o+p['P'][0]:o+p['P'][0]+p['P'][2]*2]=np.clip(np.round(P*H['sp']),-32767,32767).astype('<i2').tobytes()
    H['gengive']=1;h=json.dumps(H,separators=(',',':')).encode();h+=b' '*((-len(h)-4)%4);open(f,'wb').write(gzip.compress(struct.pack('<I',len(h))+h+bytes(z[o:]),6));print(id,int(w.sum()),end='; ')
