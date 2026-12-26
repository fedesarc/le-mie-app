# da GLB di TRELLIS a formato leggero del gioco: python3 conv.py nome [lato] -> img/ogg/nome.bin, nome.webp (colore con ombre negli incavi), nome_n.webp (rilievo)
import sys,struct,numpy as np,trimesh
from PIL import Image
n=sys.argv[1];L=int(sys.argv[2]) if len(sys.argv)>2 else 1024;O='/home/claude/le-mie-app/botte-hd/web/img/ogg/'
g=next(iter(trimesh.load(n+'.glb',process=False).geometry.values()));m=g.visual.material
P=np.asarray(g.vertices,'f4');N=np.asarray(g.vertex_normals,'f4');U=np.asarray(g.visual.uv,'f4').copy();U[:,1]=1-U[:,1];F=np.asarray(g.faces,'u4')
lo,hi=P.min(0),P.max(0);q=np.round((P-lo)/(hi-lo)*65535).astype('u2');nn=np.round(N*127).astype('i1');uu=np.round(np.clip(U,0,1)*65535).astype('u2')
big=len(P)>65535;b=struct.pack('<III6f',len(P),F.size,int(big),*lo,*hi)
def pad(x):return x+b'\0'*(-len(x)%4)
open(O+n+'.bin','wb').write(b+pad(q.tobytes())+pad(nn.tobytes())+pad(uu.tobytes())+pad(F.astype('u4' if big else 'u2').tobytes()))
R=lambda t,l:np.asarray(t.convert('RGB').resize((l,l),Image.LANCZOS),'f4')
c=R(m.baseColorTexture,L);ao=R(m.occlusionTexture,L)[...,:1]/255 if m.occlusionTexture else 1;c=c*(.45+.55*ao)*(float(sys.argv[3]) if len(sys.argv)>3 else 1)
if 'vivo' in sys.argv: # colori più pieni
    l=(c*[.3,.59,.11]).sum(-1,keepdims=True);c=l+(c-l)*1.7
if 'rosa' in sys.argv: # macchie rosa di TRELLIS: tornano legno scuro
    r_,g_,b_=c[...,0],c[...,1],c[...,2];k=np.clip((b_-g_*.80)/12,0,1)*np.clip((r_-g_*1.12)/16,0,1)*(r_>58);l=(r_*.3+g_*.6+b_*.1)*.62;c=c*(1-k[...,None])+np.stack([l*1.12,l*.80,l*.54],-1)*k[...,None]
Image.fromarray(np.clip(c,0,255).astype('u1')).save(O+n+'.webp',quality=84,method=6);Image.fromarray(R(m.normalTexture,L).astype('u1')).save(O+n+'_n.webp',quality=82,method=6)
mr=R(m.metallicRoughnessTexture,64).reshape(-1,3).mean(0)/255;print(n,'vertici',len(P),'triangoli',len(F),'misure',(hi-lo).round(3),'ruvido %.2f metallo %.2f'%(mr[1],mr[2]))
import re;J='/home/claude/le-mie-app/botte-hd/web/js/tre-ogg.js';t=open(J).read();d=hi-lo;t=re.sub(r"(d:\{)(.*?)(/\*D\*/\})",lambda k:k[1]+re.sub(n+r':\[[^]]*\],','',k[2])+'%s:[%.3f,%.3f],'%(n,d[0]/d[1],d[2]/d[1])+k[3],t,count=1,flags=re.S);open(J,'w').write(t)
