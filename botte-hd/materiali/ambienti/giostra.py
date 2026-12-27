# Valzer della giostra (musica del Luna Park): cerca il punto in cui il brano si richiude a tempo e lo scrive senza stacco
# python3 giostra.py l_organo1.flac web/ambienti/giostra.mp3
import sys,subprocess,numpy as np
S=44100;x=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',sys.argv[1],'-ac','2','-ar',str(S),'-f','f32le','-'],capture_output=True).stdout,np.float32).reshape(-1,2).T.astype(float)
m=x.mean(0);H=512;W=2048;n=(len(m)-W)//H;w=np.hanning(W);Z=np.abs(np.fft.rfft(np.stack([m[i*H:i*H+W]*w for i in range(n)]),axis=1));f=np.fft.rfftfreq(W,1/S)
b=np.clip(np.round(12*np.log2(np.maximum(f,30)/55)),0,60).astype(int);C=np.stack([np.log1p(30*Z[:,b==k].sum(1)) for k in range(61)],1);C-=C.mean(0);D=np.maximum(0,np.diff(C,axis=0,prepend=C[:1]));F=np.concatenate([C,D*1.5],1)
k=int(3*S/H);best=None
# durata della battuta: il giro deve valere un numero intero di frasi di 4 battute, cosi' il tempo di valzer non zoppica
o=np.maximum(0,np.diff(np.log1p(30*Z),axis=0)).sum(1);o-=o.mean();r=np.correlate(o,o,'full')[len(o)-1:];B0=float(sys.argv[3]) if len(sys.argv)>3 else 1.045
N=20;i=N*B0*S/H;j=np.arange(int(i-14),int(i+15));B0=(j[np.argmax(r[j])])*H/S/N;print('battuta',round(B0,4));buoni=set(int(round(q*4*B0*S/H))+d for q in range(6,11) for d in(-1,0,1))
for a in range(int(.5*S/H),int(6*S/H),2):
    A=F[a:a+k];na=np.linalg.norm(A)
    for L in range(int(30*S/H),n-a-k):
        if L not in buoni:continue
        B=F[a+L:a+L+k];c=(A*B).sum()/na/np.linalg.norm(B)
        if best is None or c>best[0]:best=(c,a,L)
c,a,L=best;a0=a*H;L0=L*H
# rifinitura al campione
q=x.mean(0)[a0:a0+S];l=range(-H,H);L0+=max(l,key=lambda d:float(np.dot(q,m[a0+L0+d:a0+L0+d+S])));X=int(.09*S)
y=x[:,a0:a0+L0].copy();u=np.linspace(0,np.pi/2,X);y[:,:X]=y[:,:X]*np.sin(u)+x[:,a0+L0:a0+L0+X]*np.cos(u);y*=.14/np.sqrt((y**2).mean());y=np.tanh(y*1.1)/1.1
g=int(.12*S);o=np.concatenate([np.zeros((2,g)),y,y[:,:int(.4*S)]],1).astype(np.float32)
subprocess.run(['ffmpeg','-loglevel','error','-y','-f','f32le','-ar',str(S),'-ac','2','-i','-','-c:a','libmp3lame','-b:a','112k',sys.argv[2]],input=o.T.tobytes(),check=True);print('somiglianza',round(c,3),'inizio',round(a0/S,2),'durata',round(L0/S,4))
