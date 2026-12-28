# taglia3d.py nome quota : toglie cio' che sta sopra la quota (frazione dell'altezza)
import sys;sys.path.insert(0,'/home/claude/t')
from raddrizza import *
n,q=sys.argv[1],float(sys.argv[2]);m=leggi(n);P=m['P'].copy();y0=P[:,1].min();h=np.ptp(P[:,1]);g=P[:,1]>y0+h*q;P[g]=P[np.argmin(np.abs(P[:,1]-y0-h*.3))];lo,hi=P.min(0),P.max(0);b=m['b'];b[12:24]=lo.astype('<f4').tobytes();b[24:36]=hi.astype('<f4').tobytes();x=np.round((P-lo)/(hi-lo)*65535).astype('<u2').tobytes();b[m['op']:m['op']+len(x)]=x;open(D+n+'.pz.bin','wb').write(m['F'][:16]+bytes(b)+m['F'][16+m['H'][1]:]);print(g.sum(),h,hi-lo)
