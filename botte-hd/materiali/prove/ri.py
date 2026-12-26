import sys;sys.path.insert(0,'/home/claude/t')
from ar import ar
# ri.py arena:righe[:max] …
for q in sys.argv[1:]:
    a,r=q.split(':');L=ar(a)[1].split('\n')
    for z in r.split(','):
        x,y=(z.split('-')+[z])[:2] if '-' in z else (z,z)
        for i in range(int(x),int(y)+1):print('##',a,i,'\n'+L[i])
