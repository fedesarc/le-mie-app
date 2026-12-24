import numpy as np,subprocess,sherpa_onnx,glob,json
def rd(f,sr=44100):return np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',f,'-f','f32le','-ac','1','-ar',str(sr),'-'],capture_output=True).stdout,np.float32)
def pezzi(a,sr=44100,gap=.35,thr=.02,mn=.07):
    w=int(sr*.012);e=np.sqrt(np.convolve(a*a,np.ones(w)/w,'same'));T=max(thr*e.max(),.0025);on=e>T;r=[];i=0;n=len(a);d=np.flatnonzero(np.diff(np.concatenate([[0],on.view(np.int8),[0]])));S=[[d[k],d[k+1]] for k in range(0,len(d),2)];O=[]
    for s in S:
        if O and s[0]-O[-1][1]<gap*sr:O[-1][1]=s[1]
        else:O.append(s)
    return[(x/sr,y/sr) for x,y in O if y-x>mn*sr]
D='/home/claude/voci/sherpa-onnx-whisper-base/base'
_w={}
def scrivi(a16,lang='it'):
    if lang not in _w:_w[lang]=sherpa_onnx.OfflineRecognizer.from_whisper(encoder=D+'-encoder.int8.onnx',decoder=D+'-decoder.int8.onnx',tokens=D+'-tokens.txt',language=lang,num_threads=2)
    s=_w[lang].create_stream();s.accept_waveform(16000,np.concatenate([np.zeros(4000,'f'),a16,np.zeros(8000,'f')]));_w[lang].decode_stream(s);return s.result.text.strip()
def f0(a,sr=16000):
    r=[]
    for i in range(0,len(a)-1024,512):
        x=a[i:i+1024]*np.hanning(1024)
        if np.sqrt((x*x).mean())<.02:continue
        c=np.correlate(x,x,'full')[1023:];l=slice(sr//600,sr//60);k=np.argmax(c[l])+l.start
        if c[k]>.45*c[0]:r.append(sr/k)
    return float(np.median(r)) if r else 0
