# Suoni d'ambiente delle arene: un mp3 per arena (fondo che gira in tondo + rumori singoli) e js/ambienti.js con le posizioni.
# uso: python3 fai.py <cartella Foley Library Claude> <cartella del gioco>
import sys,os,csv,json,subprocess,numpy as np
L,G=sys.argv[1],sys.argv[2];R=44100;IDX={f:os.path.join(d,f) for d,_,fs in os.walk(L) for f in fs}
usati=set()
def leggi(n,t=None):
    if n.startswith('*'):return SIN[n]()
    k=[f for f in IDX if f.startswith(n) or ('_'+n) in f];assert k,n;f=sorted(k)[0];usati.add(f)
    return np.frombuffer(subprocess.run(['ffmpeg','-loglevel','error','-i',IDX[f],*(['-t',str(t)] if t else []),'-ac','1','-ar',str(R),'-f','f32le','-'],capture_output=True).stdout,np.float32).copy()
def gabbiano():
    r=np.random.RandomState(4);o=np.zeros(int(R*2.6))
    for i,(t0,d) in enumerate([(0,.42),(.5,.36),(.95,.33),(1.36,.3),(1.75,.42)]):
        n=int(R*d);t=np.arange(n)/n;f=1150+520*np.sin(np.pi*t**.6)-260*t+r.rand()*60;p=np.cumsum(f)/R*2*np.pi
        s=sum(np.sin(p*k+.4*np.sin(p*.5))*a for k,a in((1,.5),(2,.8),(3,.45),(4,.25),(5,.12)));s*=np.sin(np.pi*t)**.5*(1+.3*np.sin(t*d*2*np.pi*38));a=int(R*t0);o[a:a+n]+=s
    return o.astype(np.float32)
def bip():t=np.arange(int(R*.16))/R;return (np.sin(2*np.pi*1980*t)*np.minimum(1,t*400)*np.minimum(1,(.16-t)*120)).astype(np.float32)
SIN={'*gabbiano':gabbiano,'*bip':bip}
rms=lambda x:float(np.sqrt(np.mean(x*x))+1e-9)
def ev(n,g,d=5):
    x=leggi(n)
    # si parte dal punto piu' vivo della registrazione
    if len(x)>R*d*1.3:
        w=int(R*.25);e=np.array([rms(x[i:i+w]) for i in range(0,len(x)-w,w)]);k=int(d/.25);s=np.convolve(e,np.ones(k),'valid');a=int(np.argmax(s))*w;x=x[a:a+int(R*d)]
    m=np.abs(x)>np.abs(x).max()*.02;i=np.argmax(m);x=x[max(0,i-300):len(x)-np.argmax(m[::-1])]
    f=min(len(x)//4,int(R*.35));x=x/max(np.sort(np.abs(x))[-40],1e-6)*.7*g;x[:200]*=np.linspace(0,1,200);x[-f:]*=np.linspace(1,0,f);return x
def letto(l,D=14,X=2):
    o=np.zeros(int(R*(D+.5)))
    for n,g in l:
        x=leggi(n);N=int(R*(D+X))
        while len(x)<N+R:
            c=int(R*.4);y=np.concatenate([x[:-c],x[-c:]*np.linspace(1,0,c)+x[:c]*np.linspace(0,1,c),x[c:]]);x=y
        a=(len(x)-N)//2;x=x[a:a+N];b=x[:int(R*D)].copy();c=int(R*X);u=np.linspace(0,np.pi/2,c);b[:c]=x[:c]*np.sin(u)+x[int(R*D):][:c]*np.cos(u)
        b=b/rms(b)*.06*g;o+=np.concatenate([b,b[:int(R*.5)]])
    return np.tanh(o)
A={
'salotto':([('Grande sala',.6)],[('Applauso 05',.55),('Applauso 08',.5),('Risata 04',.4),('Risata 09',.4),('Tosse breve 01',.22)]),
'aula':([('Grande sala',.7),('Bar ristorante',.3)],[('Tosse breve 01',.4),('Tosse breve 02',.35),('Carta manipolazione 05',.4,2.5),('Applauso 08',.35),('Starnuto 06',.4),('Campanella 05',.3)]),
'tappeto':([('Citta di notte',.7),('Bar ristorante',.55)],[('Scatto fotografico 01',.4),('Scatto fotografico 02',.4),('Applauso 12',.5),('Fischio 02',.3)]),
'lido':([('Spiaggia mare',1.1),('Vento sul mare',.3)],[('*gabbiano',.28),('Risata 08',.22),('Schizzo','x')]),
'piazza':([('Piazza di paese',1),('Ruscello 01',.32)],[('Campane di chiesa 01',.35),('Cane 02',.22),('Uccelli 01',.25),('Uccelli 03',.25),('Monete 01',.22)]),
'tetti':([('Terrazza alta',1)],[('Gatto 02',.4),('Gatto 06',.35),('Sirena 01',.16),('Cane 02',.2)]),
'metro':([('Parcheggio',1)],[('Metropolitana interno',.8,9),('Bip','x'),('Tosse breve 02',.3),('Fischio 01',.2)]),
'ring':([('Bar ristorante',1.1),('Grande sala',.4)],[('Applauso 05',.6),('Applauso 12',.6),('Fischio 01',.35),('Fischio 02',.35),('Risata 04',.25)]),
'cucina':([('Cucina di ristorante',1),('Camino',.4)],[('Stoviglie e utensili 01',.4),('Stoviglie e utensili 05',.4),('Stoviglie e utensili 09',.4),('Pentole',.4,2.5),('Campanella 04',.3)]),
'castello':([('Cantina umida',.9),('Ululato nel camino',.5),('Camino',.35)],[('Lupi',.3,6),('Gufo',.3),('Catena 03',.4),('Corvo e cornacchia 02',.2)]),
'luna':([('Sala server',.7)],[('Interferenza elettromagnetica 02',.22,3),('Interferenza elettromagnetica 11',.22,3),('*bip',.12)]),
'neve':([('Vento in alta montagna',.9)],[('Corvo imperiale',.3,4),('Motoslitta',.22,7),('Lupi',.16,6),('Campanella 04',.16)]),
'giungla':([('Bosco di giorno',.8),('Pineta con cicale',.45),('Ruscello 01',.45)],[('Raganelle',.3,4),('Uccelli 02',.35),('Uccelli 04',.35),('Leone',.25),('Uccelli 01',.3)]),
'galeone':([('Vento sul mare',.7),('Porticciolo',.9)],[('*gabbiano',.24),('Campanella 05',.25),('Esplosione e cannone 02',.3)]),
'disco':([('Bar ristorante',1.1)],[('Fischio 02',.35),('Applauso 12',.4),('Risata 04',.3)]),
'lunapark':([('Bar ristorante',.9),('Citta di notte',.3)],[('Risata 04',.4),('Risata 08',.4),('Campanella 04',.35),('Campanella 05',.35),('Fuochi d artificio',.3)]),
'cantiere':([('Cantiere edile',1)],[('Attrezzi a mano 01',.4),('Attrezzi a mano 10',.4),('Sega a mano',.3,3),('Fischio 01',.25)]),
'fondale':([('Sott acqua',1.1)],[('Bolle 04',.4),('Bolle 05',.35,4)]),
'cimitero':([('Campagna di notte',.6),('Vento moderato',.7)],[('Gufo',.4),('Lupi',.3,6),('Corvo e cornacchia 02',.35),('Corvo e cornacchia 03',.35),('Campane di chiesa 02',.25)]),
'ufficio':([('Ufficio open',1)],[('Telefono 02',.3,3),('Telefono 03',.3),('Starnuto 12',.35),('Carta manipolazione 01',.35),('Carta manipolazione 05',.35,2.5),('Campanella 05',.2)]),
'vulcano':([('Pozza di fango',.9),('Fuoco loop',.8)],[('Geyser',.4,5),('Esplosione e cannone 02',.45)]),
'western':([('Vento del deserto',1)],[('Coyote',.28,5),('Corvo e cornacchia 03',.3),('Carro trainato',.3,6),('Campane di chiesa 03',.2),('Aquila',.28,4)]),
'stadio':([('Bar ristorante',1.2),('Grande sala',.5)],[('Applauso 05',.6),('Applauso 12',.6),('Fischio 01',.5),('Fischio 02',.45)]),
'super':([('Corridoio vuoto',.7),('Bar ristorante',.45)],[('*bip',.28),('Monete 01',.35),('Monete 10',.35),('Starnuto 06',.25)])}
J={};os.makedirs(G+'/ambienti',exist_ok=True)
for k,(b,e) in A.items():
    B=letto(b);p=[np.zeros(int(R*.12)),B,np.zeros(int(R*.25))];t=.12+len(B)/R+.25;P=[]
    for q in e:
        if q[1]=='x':continue
        x=ev(q[0],q[1],q[2] if len(q)>2 else 5);P.append([round(t,3),round(len(x)/R,3)]);p+=[x,np.zeros(int(R*.2))];t+=len(x)/R+int(R*.2)/R
    y=np.concatenate(p).astype(np.float32);y=np.clip(y,-.98,.98);f=G+f'/ambienti/{k}.mp3'
    subprocess.run(['ffmpeg','-loglevel','error','-y','-f','f32le','-ar',str(R),'-ac','1','-i','-','-c:a','libmp3lame','-b:a','72k',f],input=y.tobytes(),check=True);J[k]=[14,P];print(k,round(t,1),os.path.getsize(f)//1024,'KB')
open(G+'/js/ambienti-dati.js','w').write('// Posizioni dei suoni nei file ambienti/*.mp3 (lo scrive materiali/ambienti/fai.py): [durata del fondo, [[inizio, durata], ...]]\nconst AMBIENTI='+json.dumps(J,separators=(',',':'))+';\n')
cat=[r for r in csv.reader(open(IDX['CATALOGO.csv'],encoding='utf-8-sig'),delimiter=';')]
with open(os.path.dirname(os.path.abspath(__file__))+'/FONTI.csv','w',newline='') as o:
    w=csv.writer(o,delimiter=';');w.writerow(['file','descrizione','tipo','fonte','autore','licenza','url'])
    for r in cat[1:]:
        n=r[0].split('/')[-1]
        if n in usati:w.writerow([n,r[5],r[4],*r[-4:]])
