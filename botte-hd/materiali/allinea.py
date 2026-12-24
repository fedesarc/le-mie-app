# taglia i file delle battute e li abbina riga per riga al copione, con la trascrizione a controllo
import sys,json,re,difflib,unicodedata,os
from taglia import *
V=json.load(open('voci.json'));E=json.load(open('inglese.json'));NU=json.load(open('nuovi.json'))['gruppi']
def nm(s):return re.sub('[^a-z0-9 ]','',unicodedata.normalize('NFD',s.lower().replace("'",' ')).replace('  ',' ')).strip()
def sim(a,b):
    a,b=nm(a).replace(' ',''),nm(b).replace(' ','')
    return difflib.SequenceMatcher(None,a,b).ratio() if a and b else 0
def fai(i):
    if i>=150:k,G=NU[str(i)];l='en' if k[0]=='e' else 'it'
    else:k,l=(E['chiavi'][i-100],'en') if i>=100 else (V['chiavi'][i],'it');G=(E if i>=100 else V)['gruppi'][k]
    R=[(a,b,t) for a,g in enumerate(G) for b,t in enumerate(g)]
    a=rd(f'voci/{i}.mp3');par=k[0]!='v'
    P=pezzi(a,gap=.3)
    if len(P)<len(R):P=pezzi(a,gap=.17)
    if len(P)<len(R):P=pezzi(a,gap=.09,thr=.03)
    T=['']*len(P)
    if par:
        a16=rd(f'voci/{i}.mp3',16000);T=[scrivi(a16[int(max(0,x-.05)*16000):int((y+.08)*16000)],l) for x,y in P]
    n,m=len(P),len(R);INF=1e9;at=[.45,.9,.55,1.7,1.2,1.5,.7]
    def costo(i0,i1,j):
        g,b,t=R[j];d=P[i1-1][1]-P[i0][0];gp=sum(P[q+1][0]-P[q][1] for q in range(i0,i1-1));c=.25*gp
        if par:c+=1-sim(' '.join(T[i0:i1]),t)+.12*abs(np.log(d/(.25+.062*len(t))))
        else:c+=.35*abs(np.log(d/at[g]))+.12*(i1-i0-1)
        return c
    C=[[INF]*(m+1) for _ in range(n+1)];B={};C[0][0]=0
    for x in range(n+1):
        for j in range(m+1):
            c=C[x][j]
            if c>=INF:continue
            if x<n and c+(.55 if par else .5)<C[x+1][j]:C[x+1][j]=c+(.55 if par else .5);B[x+1,j]=(x,j,0)
            if j<m and c+1.1<C[x][j+1]:C[x][j+1]=c+1.1;B[x,j+1]=(x,j,0)
            if j<m:
                for y in range(x+1,min(n,x+6)+1):
                    q=c+costo(x,y,j)
                    if q<C[y][j+1]:C[y][j+1]=q;B[y,j+1]=(x,j,1)
    x,j=n,m;O=[None]*m
    while x or j:
        x0,j0,u=B[x,j]
        if u:O[j0]=[P[x0][0],P[x-1][1],round(sim(' '.join(T[x0:x]),R[j0][2]),2) if par else 1,' '.join(T[x0:x])]
        x,j=x0,j0
    json.dump({'k':k,'righe':[[g,b,t,O[q]] for q,(g,b,t) in enumerate(R)],'pezzi':n},open(f'tagli/{i}.json','w'),ensure_ascii=False)
    print(i,k,'pezzi',n,'righe',m,'mancano',sum(o is None for o in O),'dubbie',[(R[q][2],o[3]) for q,o in enumerate(O) if o and o[2]<.5],flush=True)
os.makedirs('tagli',exist_ok=True)
for i in map(int,sys.argv[1:]):
    if os.path.exists(f'voci/{i}.mp3'):fai(i)
