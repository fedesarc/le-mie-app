# foglio di spettrogrammi + numeri per controllare i suoni
import subprocess,sys,numpy as np
from PIL import Image,ImageDraw
from ricette import R
S=22050
def sp(f,W,H):
    x=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',f,'-ac','1','-ar',str(S),'-f','f32le','-'],capture_output=True).stdout,np.float32);N=1024;h=max(1,(len(x)-N)//W);F=np.stack([np.abs(np.fft.rfft(x[i*h:i*h+N]*np.hanning(N))) for i in range(W) if i*h+N<=len(x)],1);b=np.geomspace(2,510,H+1).astype(int);M=np.stack([F[a:max(a+1,c)].mean(0) for a,c in zip(b[:-1],b[1:])])[::-1];d=20*np.log10(M+1e-6);d=np.clip((d+45)/75,0,1);im=Image.fromarray((np.stack([d**.8,d**1.6,.25+.4*d*(1-d)],2)*255).astype(np.uint8)).resize((W,H));e=np.array([np.sqrt(np.mean(q*q)) for q in np.array_split(x,20)]);return im,20*np.log10(np.sqrt(np.mean(x*x))+1e-9),np.abs(x).max(),20*np.log10(e.min()+1e-9)
K=sys.argv[2].split(',');W,H=(330,80);m=Image.new('RGB',(W*2+150*5,(H+14)*len(K)),'#222');d=ImageDraw.Draw(m)
for r,k in enumerate(K):
    y=r*(H+14)
    for c,v in enumerate('ab'):
        i,l,p,e=sp(f'{sys.argv[3] if len(sys.argv)>3 else "flac"}/{k}_{v}.flac',W-4,H);m.paste(i,(c*W,y+13));d.text((c*W+2,y),f'{k}_{v} {l:.0f}dB pk{p:.2f} min{e:.0f}',fill='#fff')
    for j in range(len(R[k][2])):
        i,l,p,e=sp(f'{sys.argv[3] if len(sys.argv)>3 else "flac"}/{k}_e{j}.flac',146,H);X=2*W+j*150;m.paste(i,(X,y+13));d.text((X+2,y),f'e{j} {l:.0f} p{p:.2f} '+R[k][2][j][0][:14],fill='#fff')
m.save(sys.argv[1])
