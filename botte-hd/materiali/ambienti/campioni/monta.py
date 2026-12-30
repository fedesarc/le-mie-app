# scene di prova da 40 s con i suoni nuovi, montate come nel gioco: fondo che gira + rumori sparsi. Tutto allo stesso volume.
import glob,os,json,subprocess,random,sys,re,numpy as np
from ricette import R
S=44100;D=40;G='/mnt/user-data/uploads/output/ambienti/'
def leggi(f):
    y=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',f,'-af','highpass=f=38','-ac','2','-ar',str(S),'-f','f32le','-'],capture_output=True,check=True).stdout,np.float32);return y.reshape(-1,2).T.copy()
def lufs(f):return float(re.findall(r'I:\s+(-?[\d.]+) LUFS',subprocess.run(['ffmpeg','-hide_banner','-i',f,'-af','ebur128','-f','null','-'],capture_output=True,text=True).stderr)[-1])
def giro(x,X=3):
    # toglie testa e coda e chiude il cerchio con una dissolvenza a pari potenza
    x=x[:,int(.7*S):-int(1.2*S)];c=int(X*S);u=np.linspace(0,np.pi/2,c);y=x[:,:-c].copy();y[:,:c]=y[:,:c]*np.sin(u)+x[:,-c:]*np.cos(u);return y
def pulisci(x):
    e=np.abs(x).max(0);m=np.where(e>e.max()*.02)[0];x=x[:,max(0,m[0]-400):m[-1]+1];f=min(x.shape[1]//4,int(.4*S));x[:,:200]*=np.linspace(0,1,200);x[:,-f:]*=np.linspace(1,0,f);return x
def scrivi(o,f):subprocess.run(['ffmpeg','-v','error','-y','-f','f32le','-ar',str(S),'-ac','2','-i','-','-c:a','pcm_s16le',f],input=o.T.astype(np.float32).tobytes(),check=True)
def uno(p):return f'flac/{p}.flac'
os.makedirs('nuovi',exist_ok=True);os.makedirs('mp3',exist_ok=True);T={}
for k in (sys.argv[1].split(',') if len(sys.argv)>1 else R):
    ev=[pulisci(leggi(uno(f'{k}_e{i}'))) for i in range(len(R[k][2]))]
    for v in'ab':
        B=giro(leggi(uno(f'{k}_{v}')));B*=.06/np.sqrt(np.mean(B*B));n=S*D;o=np.take(B,np.arange(n)%B.shape[1],axis=1).copy();g=random.Random(k+v);t=3.;c=list(range(len(ev)));g.shuffle(c);j=0
        while t<D-3:
            e=ev[c[j%len(c)]];j+=1;w=e*(.075*(.75+g.random()*.6)/np.sqrt(np.mean(e*e)));P=g.uniform(-.6,.6);w=w*np.array([[min(1,1-P)],[min(1,1+P)]]);q=int(t*S);w=w[:,:n-q];o[:,q:q+w.shape[1]]+=w;t+=e.shape[1]/S*.6+2.5+g.random()*4.5
        f=int(.5*S);o[:,:f]*=np.linspace(0,1,f);o[:,-f:]*=np.linspace(1,0,f);o/=max(1,np.abs(o).max()/.98);scrivi(o,f'nuovi/{k}_{v}.wav')
    for nome,f in(('attuale',f'attuali/{k}.wav'),('a',f'nuovi/{k}_a.wav'),('b',f'nuovi/{k}_b.wav')):
        l=lufs(f);subprocess.run(['ffmpeg','-v','error','-y','-i',f,'-af',f'volume={-23-l}dB,alimiter=limit=0.9:level=0','-ar','44100','-c:a','libmp3lame','-b:a','160k',f'mp3/{k}_{nome}.mp3'],check=True);T[k+'_'+nome]=round(l,1)
print(json.dumps(T))
