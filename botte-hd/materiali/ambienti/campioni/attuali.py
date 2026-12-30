import re,json,subprocess,random,numpy as np
W='/home/claude/le-mie-app/botte-hd/web/';S=44100;D=40
A=json.loads(re.search(r'AMBIENTI=(\{.*\});',open(W+'js/ambienti-dati.js').read()).group(1));V={'metro':0,'piazza':0,'cimitero':0}
def leggi(f):return np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',f,'-ac','1','-ar',str(S),'-f','f32le','-'],capture_output=True,check=True).stdout,np.float32)
def pan(x,p):a=(p+1)*np.pi/4;return np.stack([x*np.cos(a),x*np.sin(a)])
for k,(L,E) in A.items():
    x=leggi(W+f'ambienti/{k}.mp3');n=S*D;o=np.zeros((2,n));i0=int(.12*S);B=x[i0:i0+int(L*S)]
    for p,f,r in((-.7,0,1),(.7,.47,.985)):o+=pan(np.interp((np.arange(n)*r+f*len(B))%len(B),np.arange(len(B)),B)*.72,p)
    g=random.Random(k);t=2.5;u=-1;vis=1
    while t<D-3:
        c=[i for i in range(len(E)) if i!=V.get(k) and (len(E)-(k in V)<2 or i!=u)]
        if vis and k in V and t>12:i=V[k];vis=0
        else:i=u=g.choice(c)
        a,d=E[i];s=x[int(a*S):int((a+d)*S)].copy();F=min(5,max(.6,.085/(np.sqrt(np.mean(s*s))+1e-4)));v=min(2.6,(.3+g.random()*.32)*F*1.5);m=min(len(s)//2,int(.12*S));s[-m:]*=np.linspace(1,0,m);q=int(t*S);s=s[:n-q]*v;o[:,q:q+len(s)]+=pan(s,g.uniform(-.85,.85));t+=3.5+g.random()*7.5
    f=int(S*.5);o[:,:f]*=np.linspace(0,1,f);o[:,-f:]*=np.linspace(1,0,f);o/=max(1,np.abs(o).max()/.98)
    subprocess.run(['ffmpeg','-v','error','-y','-f','f32le','-ar',str(S),'-ac','2','-i','-','-c:a','pcm_s16le',f'attuali/{k}.wav'],input=o.T.astype(np.float32).tobytes(),check=True)
print(len(A))
