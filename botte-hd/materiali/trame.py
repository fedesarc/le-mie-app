# texture delle arene: rende ripetibili le immagini originali, le misura e le salva leggere
import sys,json,numpy as np,cv2
OUT=sys.argv[1]
def bordo(a):
    a=a.astype(np.float32);i=(np.abs(a[:,1:]-a[:,:-1]).mean(),np.abs(a[1:]-a[:-1]).mean());return [np.abs(a[:,0]-a[:,-1]).mean()/i[0],np.abs(a[0]-a[-1]).mean()/i[1]]
def piano(a,s):  # toglie le macchie larghe di luce che si noterebbero ripetendo
    f=a.astype(np.float32);p=int(s*3);q=cv2.copyMakeBorder(f,p,p,p,p,cv2.BORDER_WRAP);b=cv2.GaussianBlur(cv2.resize(q,None,fx=.25,fy=.25,interpolation=cv2.INTER_AREA),(0,0),s/4);b=cv2.resize(b,(q.shape[1],q.shape[0]))[p:-p,p:-p];return np.clip(f-.8*(b-f.mean((0,1))),0,255)
def cuci(a,w):
    n=a.shape[0];r=np.roll(a,(n//2,n//2),(0,1)).astype(np.float32);x=np.abs(np.arange(n)-n/2+.5)/(n/2);m=np.clip((1-x)/w,0,1);m=m*m*(3-2*m);M=np.minimum.outer(m,m)[...,None];return a*M+r*(1-M)
N={};R=[]
for k,o,c,s in [('legno','legno',0,170),('assi','assi',0,0),('piastrelle','piastrelle',0,170),('roccia','roccia',.12,90),('velluto','velluto',0,0),('mattoni','mattoni',0,0),('marmo','marmo',.25,120),('terra','terra',.2,90),('lastre','lastre',0,120),('erba','erba',.12,60),('tappeto','tappeto',0,80),('sabbia','sabbia',.25,90),('pietra','pietra',0,120),('moquette','moquette',0,60),('parquet','parquet',0,170),('neve','neve',.25,90),('metallo','metallo',0,170),('asfalto','asfalto',.2,60),('foglie','foglie',.1,80),('lava','lava',.08,0)]:
    a=cv2.imread(f'immagini/{o}.png');n0=bordo(a);a=a.astype(np.float32)
    if c:a=cuci(a,c)
    if k=='velluto':
        n=a.shape[0];m=np.clip((1-np.abs(np.arange(n)-n/2+.5)/(n/2))/.5,0,1)[:,None,None];a=a*m+np.roll(a,n//2,0)*(1-m)
    if s:a=piano(a,s*a.shape[0]/1024)
    a=cv2.resize(a,(768,768),interpolation=cv2.INTER_AREA);a=np.clip(a,0,255).astype(np.uint8)
    l=((a[...,::-1]/255.)**2.2).mean((0,1))**(1/2.2);N[k]='#%02x%02x%02x'%tuple(int(round(v*255)) for v in l);cv2.imwrite(f'{OUT}/{k}.webp',a,[cv2.IMWRITE_WEBP_QUALITY,82]);R.append(cv2.resize(np.tile(a,(2,2,1)),(300,300),interpolation=cv2.INTER_AREA));print(k,[round(float(v),1) for v in n0],[round(float(v),1) for v in bordo(a)],N[k])
json.dump(N,open(OUT+'/../../medie.json','w'))
while len(R)%5:R.append(R[0]*0)
cv2.imwrite('/home/claude/t/giro/tr.jpg',np.vstack([np.hstack(R[i:i+5]) for i in range(0,len(R),5)]))
