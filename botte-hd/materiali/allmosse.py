import sys,json,os,difflib
sys.argv=['x']
from allinea import *
K=json.load(open('mosse.json'));R={}
if os.path.exists('tagli_mosse.json'):R=json.load(open('tagli_mosse.json'))
for i,(l,G) in K.items():
    if not os.path.exists(f'voci/{i}.mp3') or i in R:continue
    a=rd(f'voci/{i}.mp3');a16=rd(f'voci/{i}.mp3',16000);P=pezzi(a,gap=.3)
    if len(P)<len(G):P=pezzi(a,gap=.15)
    T=[scrivi(a16[int(max(0,x-.05)*16000):int((y+.08)*16000)],l) for x,y in P];n,m=len(P),len(G);INF=1e9
    C=[[INF]*(m+1) for _ in range(n+1)];B={};C[0][0]=0
    for x in range(n+1):
        for j in range(m+1):
            c=C[x][j]
            if c>=INF:continue
            if x<n and c+.6<C[x+1][j]:C[x+1][j]=c+.6;B[x+1,j]=(x,j,0)
            if j<m and c+1.2<C[x][j+1]:C[x][j+1]=c+1.2;B[x,j+1]=(x,j,0)
            if j<m:
                for y in range(x+1,min(n,x+4)+1):
                    q=c+1-sim(' '.join(T[x:y]),G[j][2])+.25*sum(P[k+1][0]-P[k][1] for k in range(x,y-1))
                    if q<C[y][j+1]:C[y][j+1]=q;B[y,j+1]=(x,j,1)
    x,j=n,m;O=[None]*m
    while x or j:
        x0,j0,u=B[x,j]
        if u:O[j0]=[P[x0][0],P[x-1][1],round(sim(' '.join(T[x0:x]),G[j0][2]),2),' '.join(T[x0:x])]
        x,j=x0,j0
    R[i]=[l,[[*g,o] for g,o in zip(G,O)]];print(i,n,m,[(g[2],o and (round(o[1]-o[0],2),o[3])) for g,o in zip(G,O) if not o or o[2]<.6],flush=True)
json.dump(R,open('tagli_mosse.json','w'),ensure_ascii=False)
