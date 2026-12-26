import subprocess,re,json,numpy as np
SR=44100;V=.93;T=2**(2/12)
rd=lambda f,a=[]:np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',f,*a,'-ar',str(SR),'-ac','1','-f','f32le','-'],capture_output=True).stdout,np.float32)
s=open('js/tagli.js').read();m=re.search(r'CRONISTA=(\{"it":\{.*?\}),"en"',s);P=json.loads(m[1]+'}')['it']
x=rd('/tmp/cron0.mp3');off=max(0,np.argmax(np.abs(x[:SR//2])>.012)/SR-.122)
out=[np.zeros(int(.12*SR),np.float32)];t=.12;N={}
for k,(a,d) in P.items():
    c=x[int((a+off-.01)*SR):int((a+off+d+.06)*SR)];c.tofile('/tmp/c.f32')
    y=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-f','f32le','-ar',str(SR),'-ac','1','-i','/tmp/c.f32','-af',f'rubberband=tempo={V}:pitch={T}:formant=preserved:pitchq=quality:transients=crisp','-f','f32le','-'],capture_output=True).stdout,np.float32).copy()
    e=np.abs(y)>.012;i,j=np.argmax(e),len(y)-np.argmax(e[::-1]);y=y[i:min(len(y),j+int(.02*SR))];n=int(.004*SR);y[:n]*=np.linspace(.3,1,n);y[-n*4:]*=np.linspace(1,0,n*4)
    # stesso volume di prima
    y*=np.sqrt((c**2).mean()/(y**2).mean()*len(c)/len(y)/V) if 0 else 1
    D=len(y)/SR;N[k]=[round(t,3),round(D,3)];g=np.zeros(int(.16*SR),np.float32);out+=[y,g];t+=D+len(g)/SR;print(k,d,round(D,3),round(float(np.abs(y).max()),2))
z=np.clip(np.concatenate(out),-.98,.98).astype(np.float32);z.tofile('/tmp/z.f32')
subprocess.run(['ffmpeg','-y','-v','error','-f','f32le','-ar',str(SR),'-ac','1','-i','/tmp/z.f32','-b:a','96k','parole/it/cronista.mp3'],check=True)
s=s.replace(m[1],'{"it":'+json.dumps(N,separators=(',',':')));open('js/tagli.js','w').write(s)
w=rd('parole/it/cronista.mp3');o=np.argmax(np.abs(w)>.012)/SR;print('primo suono',o,'atteso .12 circa')
def f0(y):
    r=[]
    for i in range(0,len(y)-2048,1024):
        b=y[i:i+2048];b=b-b.mean()
        if np.sqrt((b**2).mean())<.05:continue
        a=np.correlate(b,b,'full')[2047:];l,h=SR//350,SR//70;k=l+np.argmax(a[l:h]);
        if a[k]>.5*a[0]:r.append(SR/k)
    return np.median(r)
print('tono',f0(x),f0(w))
