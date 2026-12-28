# Montaggio finale degli ambienti: python3 mix.py <cartella base (mp3 mono di fai.py + ambienti-dati.js)> <cartella flac di Comfy> <cartella del gioco>
# Ogni arena: fondo stereo che gira senza stacchi, suonato una volta sola (prima erano due copie sfasate, una per orecchio: si sentiva la stessa cosa a sinistra e poi a destra), poi i rumori singoli.
import sys,os,re,json,subprocess,numpy as np
B,F,G=sys.argv[1:4];S=44100;V=json.loads(re.search(r'AMBIENTI=(\{.*\});',open(B+'/ambienti-dati.js').read()).group(1))
_c={}
def leggi(f,ch=2):
    if (f,ch) in _c:return _c[f,ch]
    y=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',f,'-af','highpass=f=36','-ac',str(ch),'-ar',str(S),'-f','f32le','-'],capture_output=True,check=True).stdout,np.float32).reshape(-1,ch).T.astype(np.float64);_c[f,ch]=y;return y
rms=lambda x:float(np.sqrt(np.mean(x*x))+1e-9)
def largo(x,k=.75,seme=3):
    # da mono a stereo senza ripetizioni: due filtri di sola fase diversi per orecchio, sotto i 200 Hz resta al centro
    n=len(x);X=np.fft.rfft(x);f=np.fft.rfftfreq(n,1/S);r=np.random.RandomState(seme);o=[]
    for s in(1,-1):
        # ritardo di gruppo che ondeggia fra 0 e 14 millesimi
        g=np.interp(f,np.linspace(0,S/2,260),r.rand(260)*.014);ph=-2*np.pi*np.cumsum(g)*(f[1]-f[0]);w=np.clip((f-140)/200,0,1);o.append(np.fft.irfft(X*np.exp(1j*ph*w),n))
    o=np.stack(o);m=np.fft.irfft(X,n);return o*k**.5+m*(1-k)**.5*.6
def base(k):
    x=leggi(f'{B}/{k}.mp3',1)[0];L=V[k][0];i=int(.12*S);return largo(x[i:i+int(L*S)])
def ev0(k,i,k_=.55):
    x=leggi(f'{B}/{k}.mp3',1)[0];a,d=V[k][1][i];x=x[int(a*S):int((a+d)*S)];x=np.concatenate([x,np.zeros(int(.05*S))]);return pulisci(largo(x,k_))
def fl(n):return leggi(f'{F}/{n}.flac')
def pulisci(x,t=None):
    e=np.abs(x).max(0);m=np.where(e>e.max()*.02)[0];x=x[:,max(0,m[0]-300):m[-1]+1]
    if t:x=x[:,:int(t*S)]
    f=min(x.shape[1]//4,int(.45*S));x=x.copy();x[:,:200]*=np.linspace(0,1,200);x[:,-f:]*=np.linspace(1,0,f)**1.5;return x
def giro(x,L,X=2.5):
    c=int(X*S);n=int(L*S);x=x[:,int(.7*S):]
    while x.shape[1]<n+c:# fondo corto: si richiude su se stesso
        q=int(1.2*S);u=np.linspace(0,np.pi/2,q);x=np.concatenate([x[:,:-q],x[:,-q:]*np.cos(u)+x[:,:q]*np.sin(u),x[:,q:]],1)
    a=max(0,(x.shape[1]-n-c)//2);x=x[:,a:a+n+c];y=x[:,:n].copy();u=np.linspace(0,np.pi/2,c);y[:,:c]=y[:,:c]*np.sin(u)+x[:,n:]*np.cos(u);return y
def tondo(x,L):n=int(L*S);return np.take(x,np.arange(n)%x.shape[1],axis=1)
def sala(x,t=.35,g=.22,seme=9):
    r=np.random.RandomState(seme);n=int(t*S);h=r.randn(2,n)*np.exp(-np.arange(n)/n*6.5);h[:,:int(.012*S)]=0;h/=np.sqrt((h*h).sum(1,keepdims=True));N=x.shape[1]+n;y=np.stack([np.fft.irfft(np.fft.rfft(x[c],N)*np.fft.rfft(h[c],N),N) for c in(0,1)]);o=np.concatenate([x,np.zeros((2,n))],1);return o+y*g
def treno():
    # arrivo, porte, partenza: gli stessi tempi del treno che si vede (js/tre-luoghi5.js)
    o=np.zeros((2,int(27*S)))
    def m(x,t,g,d=None,s=0):
        x=x[:,int(s*S):];x=x[:,:int(d*S)] if d else x;x=x.copy();f=min(int(.5*S),x.shape[1]//3);x[:,-f:]*=np.linspace(1,0,f);x[:,:900]*=np.linspace(0,1,900);x=x/np.sort(np.abs(x).ravel())[-400]*g;i=int(t*S);n=min(x.shape[1],o.shape[1]-i);o[:,i:i+n]+=x[:,:n]
    m(fl('x_frena1'),0,.60,8.6,.7);m(fl('x_porte1'),7.4,.42);m(fl('metro_e1'),15.2,.30,2.2);m(fl('x_porte2'),16.2,.40);m(fl('x_parte2'),18.3,.55,8.4,.3);return sala(o,.6,.16)
def nofischi(x,k=2.2):
    # toglie i fischi: righe strette fra 1200 e 5000 Hz molto sopra il rumore vicino vengono riportate al livello del brusio
    from scipy.signal import stft,istft
    from scipy.ndimage import median_filter,maximum_filter1d
    o=[]
    for c in x:
        f,t,X=stft(c,S,nperseg=4096,noverlap=3072);b=np.where((f>1150)&(f<6500))[0];A=np.abs(X[b]);m=median_filter(A,size=(61,1),mode='nearest')+1e-9;g=np.minimum(1,k*m/np.maximum(maximum_filter1d(A,3,axis=0),1e-9));g=np.where(maximum_filter1d(A/m,3,axis=0)>k*1.6,g,1);X[b]*=g;o.append(istft(X,S,nperseg=4096,noverlap=3072)[1][:x.shape[1]])
    return np.stack(o)
def onda(x,su=1.8,giu=2.8,r=.9,g=.3):
    # un'ovazione che monta e si spegne: mai un attacco secco, e sta nello stesso spazio del fondo
    x=x.copy();n=x.shape[1];a=min(int(su*S),n//2);b=min(int(giu*S),n//2);u=np.linspace(0,1,a);v=np.linspace(1,0,b);x[:,:a]*=(u*u*(3-2*u))**1.4;x[:,-b:]*=(v*v*(3-2*v))**1.2;return sala(x,r,g)
K={}
# id: (secondi, [(traccia, peso)...], [(suono, volume, frequenza)...], ritmo)
def cur(k,no=(),g={}):return [(ev0(k,i),g.get(i,1),1) for i in range(len(V[k][1])) if i not in no]
x=lambda n,g=1,p=1,t=None:(pulisci(fl(n),t),g,p)
K['salotto']=(26,[(base('salotto'),1),(fl('salotto_a'),.8)],[(onda(fl('x_applauso0'),.7,1.6,.45,.24),.8,1.2),(onda(fl('x_applauso2'),.7,1.6,.45,.24),.8,1.2)]+cur('salotto',(0,1),{4:.38})+[x('salotto_e0',.9)],1)
K['aula']=(20,[(base('aula'),1),(fl('aula_b'),.16)],cur('aula',(3,5),{0:.8,1:.8})+[(onda(fl('x_applauso1'),.6,1.5,.5,.2),.7,.7),x('x_campanella0',.55,.6),x('x_campanella2',.55,.6)],1)
def scatti(t,seme):
    # fotografi con una cadenza: pochi scatti staccati, uno ogni secondo circa, da punti diversi, invece di una raffica continua
    r=np.random.RandomState(seme);o=np.zeros((2,int((t[-1]+1.6)*S)));c=[ev0('tappeto',0),ev0('tappeto',1)]
    for k,q in enumerate(t):
        y=c[r.randint(2)];p=r.uniform(-.7,.7);v=r.uniform(.55,1);a=int((q+r.uniform(-.07,.07)+.1)*S);y=y/np.abs(y).max()*v;o[0,a:a+y.shape[1]]+=y[0]*(1-max(0,p));o[1,a:a+y.shape[1]]+=y[1]*(1+min(0,p))
    return sala(o,.5,.14)
# solo onde e brusio lontano nel fondo (niente risate né gabbiani: girando si sentivano sempre uguali); gabbiani diversi, radi, come suoni singoli
K['lido']=(42,[(fl('s_mare0'),1),(fl('s_mare1'),.7),(fl('s_gente'),.32)],[x('s_gab0',.6,.6),x('s_gab1',.6,.7),x('s_gab2',.5,.4),x('s_gab3',.6,.6),x('s_tuffo',.7,.8),x('s_racch',.55,.6),x('s_onda',.9,1.4),x('s_vela',.6,.7)],1.5)
K['tappeto']=(26,[(fl('tappeto_b'),1),(fl('tappeto_a'),.6)],[(scatti([0,1.1,2.2],1),.6,.9),(scatti([0,1.2,2.3,3.5],2),.6,.9),(scatti([0,.35,1.6],4),.6,.8),(ev0('tappeto',2),.85,1.1),(ev0('tappeto',3),.28,.35),x('tappeto_e1',.7,1),x('tappeto_e2',.7,.7),x('tappeto_e3',.7,1)],1.15)
K['piazza']=(28,[(base('piazza'),1),(fl('x_brusio_piazza0'),.95),(fl('piazza_b'),.32)],[(ev0('piazza',0),.55,1)]+[(ev0('piazza',i),g,1) for i,g in((1,.8),(2,1),(3,1))]+[x('piazza_e2',.8,.7),x('piazza_e1',.6,.5)],1)
K['metro']=(28,[(base('metro'),.8),(sala(fl('x_brusio_metro0'),.5,.2),1)],[(treno(),1.35,1),(sala(ev0('metro',1)),.7,.8),(sala(pulisci(fl('x_cane1')),.5,.25),.6,.6),(sala(pulisci(fl('x_gatto0')),.5,.25),.55,.6),(sala(pulisci(fl('metro_e3')),.5,.2),.55,1),(sala(pulisci(fl('metro_e2')),.5,.2),.6,1)],1)
K['ring']=(30,[(fl('x_folla0'),1),(fl('ring_a'),.5),(fl('ring_b'),.45)],[(onda(fl(f'x_ovazione{i}'),1.1,2.2,.6,.25),.95,1.3) for i in range(3)]+[x('x_coro0',1.1,1),x('x_coro1',1.1,1),x('x_fischi0',.8,.6),x('ring_e1',1.1,1),x('ring_e3',.8,.8),(sala(ev0('ring',4),.6,.3),.9,.8)],.7)
K['cucina']=(28,[(base('cucina'),.75),(fl('x_forno1'),1.05)],cur('cucina',(4,),{0:.8,1:.8,2:.8,3:.7})+[x('x_legna0',.9,1.3),x('x_legna1',.9,1.3),x('x_pala0',.7,.8),x('x_pala1',.7,.8),x('cucina_e0',.9,1),x('cucina_e2',.8,1.2)],1)
K['castello']=(28,[(base('castello'),1),(fl('castello_a'),.45)],cur('castello',(2,))+[x('x_pipistrelli2',.9,1.5),x('x_pipistrelli3',.9,1.5),x('x_ali1',.8,1.3),x('x_ali0',.7,1)],1)
K['neve']=(28,[(fl('neve_a'),1),(fl('neve_b'),.8),(base('neve'),.22)],[(e,g*.8,.5) for e,g,_ in cur('neve',(3,))]+[x(f'neve_e{i}',.85,1) for i in range(5)]+[x('x_legna0',.45,.8),x('x_legna1',.45,.8)],1)
K['disco']=(28,[(fl('d_folla0'),1),(fl('d_folla2'),.7),(sala(fl('d_folla1'),.4,.2),.5)],[x('d_urla0',1.05,1.2),x('d_urla1',1.05,1.2),x('d_urla2',.95,1.1),x('d_fischio',.55,.6),x('d_coro',1,1),x('d_battimani',.75,.8),x('d_risate',.8,.8),x('d_sirena',.42,.35),x('d_fumo',.5,.5)],1)
K['lunapark']=(30,[(fl('l_folla'),1),(fl('l_sala0'),.8),(fl('l_sala1'),.55)],[x('l_urla0',.95,1.1),x('l_urla1',.95,1.1),x('l_flipper',.8,1.2),x('l_laser',.6,1),x('l_jackpot',.75,1.1),x('l_gettoni',.55,.7),x('l_pugno',.8,1),x('l_autoscontro',.7,.8)],1)
K['cantiere']=(30,[(fl('cantiere_a'),1),(fl('cantiere_b'),1)],[x('c_martello0',.8,1.4),x('c_martello1',.7,1.2),x('c_pneum0',.65,1),x('c_pneum1',.55,.9),x('c_scava0',.7,.9),x('c_assi',.6,.6),x('c_ghiaia',.65,.5)],1)
def morto(n=3,passo=4.6):
    # campana a morte: rintocchi gravi e radi della stessa campana, ognuno si spegne sotto il successivo
    c=fl('m_morto2');c=c[:,:int(13*S)];o=np.zeros((2,int(((n-1)*passo+9)*S)))
    for k in range(n):a=int(k*passo*S);m=min(c.shape[1],o.shape[1]-a);o[:,a:a+m]+=c[:,:m]*(1,.9,.96)[k%3]
    f=int(4*S);o[:,-f:]*=np.linspace(1,0,f)**1.5;return sala(o,.9,.12)
K['cimitero']=(28,[(fl('cimitero_a'),1),(fl('cimitero_b'),1)],cur('cimitero',(4,))+[(morto(),1.15,1.6)],1)
K['fondale']=(28,[(base('fondale'),1),(fl('fondale_a'),.9),(fl('fondale_b'),.9)],cur('fondale')+[x(f'fondale_e{i}',.75,.7) for i in range(4)],1)
K['ufficio']=(28,[(fl('ufficio_a'),1),(fl('ufficio_b'),1)],cur('ufficio'),1)
K['vulcano']=(28,[(base('vulcano'),1),(fl('vulcano_a'),.9),(fl('vulcano_b'),.9)],cur('vulcano'),1)
K['vulcano']=(28,[(base('vulcano'),1),(fl('vulcano_a'),.9),(fl('vulcano_b'),.9)],cur('vulcano'),1)
K['western']=(28,[(base('western'),1),(fl('western_a'),.9),(fl('western_b'),.9)],cur('western'),1)
K['stadio']=(34,[(nofischi(fl('stadio_a')),1),(nofischi(fl('stadio_b')),1),(nofischi(fl('x_folla0')),.45)],[(onda(nofischi(fl(f'x_ovazione{i}')),2.4,3.4,1.2,.4),.42,1) for i in range(3)]+[(onda(nofischi(fl('stadio_e4')),1.6,2.4,1.2,.4),.40,.8),(onda(fl('x_coro0'),1.8,2.6,1.2,.45),.42,.7),(onda(fl('x_coro1'),1.8,2.6,1.2,.45),.42,.7)],.6)
K['super']=(30,[(fl('s_fondo0'),1),(fl('s_fondo2'),.6),(sala(fl('x_brusio_piazza0'),.7,.3),.45),(fl('s_fondo1'),.25)],[(sala(pulisci(fl('s_avviso')),1.1,.3),.6,.5),x('s_bip',.55,1.3),x('s_carrello0',.6,1),x('s_carrello1',.65,.9),x('s_cassa',.6,.9),x('s_porta',.6,.7),x('s_buste',.55,.9),x('s_frigo',.6,.6)],1)
K['tetti']=(V['tetti'][0],[(base('tetti'),1)],cur('tetti',(2,)),1)  # senza la sirena
for k in V:
    if k not in K:K[k]=(V[k][0],[(base(k),1)],cur(k),1)
J={}
solo=sys.argv[4].split(',') if len(sys.argv)>4 else list(V)
if len(sys.argv)>4:J=json.loads(re.search(r'AMBIENTI=(\{.*\});',open(G+'/js/ambienti-dati.js').read()).group(1))
for k in solo:
    _c.clear();L,T,E,rit=K[k];b=sum(giro(t,L) / rms(giro(t,L))*g if t.shape[1]!=int(L*S) else t/rms(t)*g for t,g in T);b=b/rms(b)*rms(leggi(f'{B}/{k}.mp3',1)[0][int(.12*S):int(.12*S)+int(V[k][0]*S)]);b=np.tanh(b*1.0)
    p=[np.zeros((2,int(.12*S))),b,b[:,:int(.5*S)],np.zeros((2,int(.25*S)))];t=sum(q.shape[1] for q in p)/S;P=[]
    for e,g,w in E:
        e=e/max(np.sort(np.abs(e).ravel())[-60],1e-6)*.62;P.append([round(t,3),round(e.shape[1]/S,3),round(g,2),w]);p+=[e,np.zeros((2,int(.2*S)))];t+=e.shape[1]/S+int(.2*S)/S
    y=np.clip(np.concatenate(p,1),-.98,.98).astype(np.float32);f=G+f'/ambienti/{k}.mp3'
    subprocess.run(['ffmpeg','-loglevel','error','-y','-f','f32le','-ar',str(S),'-ac','2','-i','-','-ar','32000','-c:a','libmp3lame','-b:a','96k','-joint_stereo','1',f],input=y.T.tobytes(),check=True);J[k]=[L,P,rit];print(k,round(t,1),os.path.getsize(f)//1024,'KB',flush=True)
open(G+'/js/ambienti-dati.js','w').write('// Posizioni dei suoni nei file ambienti/*.mp3 (lo scrive materiali/ambienti/mix.py): [durata del fondo, [[inizio, durata, volume, frequenza], ...], ritmo dei rumori]\nconst AMBIENTI='+json.dumps(J,separators=(',',':'))+';\n')
