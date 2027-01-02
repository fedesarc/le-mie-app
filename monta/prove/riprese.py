# Riprese finte con verita' nota: camere rumorose e con riverbero, registratore multitraccia, timecode, ciak, deriva.
import ctypes as C, numpy as np, json, os, struct, subprocess, sys
from scipy.signal import fftconvolve, resample_poly
FS=48000; OUT=sys.argv[1]; rng=np.random.default_rng(7)
E='/tmp/p/esp/espeakng_loader/'; L=C.CDLL(E+'libespeak-ng.so'); buf=[]
CB=C.CFUNCTYPE(C.c_int,C.POINTER(C.c_short),C.c_int,C.c_void_p)
@CB
def cb(w,n,e):
    if w and n: buf.append(np.ctypeslib.as_array(w,(n,)).copy())
    return 0
SR=L.espeak_Initialize(2,0,E.encode(),0); L.espeak_SetSynthCallback(cb)
def di(t,voce='it',vel=165,ton=50):
    buf.clear(); assert L.espeak_SetVoiceByName(voce.encode())==0; L.espeak_SetParameter(1,vel,0); L.espeak_SetParameter(3,ton,0)
    b=t.encode(); L.espeak_Synth(b,len(b)+1,0,1,0,1,None,None); L.espeak_Synchronize()
    x=np.concatenate(buf).astype(float)/32768; x=resample_poly(x,FS,SR); return x/np.abs(x).max()*.5
def riv(s,seme,cod=1.): r=np.random.default_rng(seme); n=int(s*FS); h=r.standard_normal(n)*np.exp(-6.9*np.arange(n)/n); h[:int(.004*FS)]=0; h*=np.sqrt(cod/np.sum(h*h)); h[0]=1; return h
def rum(n,amp): x=rng.standard_normal(n); x=np.cumsum(x-x.mean()); x-=np.convolve(np.pad(x,(400,400)),np.ones(801)/801,'valid')[:n]; return x/x.std()*amp*.7+rng.standard_normal(n)*amp*.5
def colpo(): n=int(.02*FS); return rng.standard_normal(n)*np.exp(-np.arange(n)/(n/8))*.9
def ltc(tc,n,fps=25):
    # codifica bifase del timecode
    out=np.empty(0); lev=1; f=int(round(tc*fps)); spb=FS/(fps*80); seg=[]; pos=0.
    for k in range(int(n/FS*fps)+2):
        q=f+k; ff=q%fps; s=q//fps%60; m=q//fps//60%60; h=q//fps//3600%24; b=[0]*80
        def put(p,v,l):
            for i in range(l): b[p+i]=v>>i&1
        put(0,ff%10,4);put(8,ff//10,2);put(16,s%10,4);put(24,s//10,3);put(32,m%10,4);put(40,m//10,3);put(48,h%10,4);put(56,h//10,2)
        b[64:80]=[0,0,1,1,1,1,1,1,1,1,1,1,1,1,0,1]
        for x in b:
            lev=-lev; a=round(pos); mid=round(pos+spb/2); pos+=spb; z=round(pos)
            if x: seg.append(np.full(mid-a,lev)); lev=-lev; seg.append(np.full(z-mid,lev))
            else: seg.append(np.full(z-a,lev))
    x=np.concatenate(seg)[:n]*.3; return np.convolve(x,np.ones(5)/5,'same')
def bwf(p,X,tc=None,scena=None,take=None,tracce=None,bit=24):
    X=np.atleast_2d(X); n,c=X.shape[1],X.shape[0]; d=(np.clip(X.T.reshape(-1),-1,1)*8388607).astype('<i4').tobytes(); d=np.frombuffer(d,np.uint8).reshape(-1,4)[:,:3].tobytes(); ck=b''
    if tc is not None:
        r=int(round(tc*FS)); b=b'zSCENE=%s\r\n'%(scena or '').encode() if scena else b''; ck+=b'bext'+struct.pack('<I',602)+b.ljust(256,b'\0')+b'MixPre-6'.ljust(32,b'\0')+b'\0'*32+b'2027-01-02'+b'10:00:00'+struct.pack('<II',r&0xffffffff,r>>32)+b'\0'*256
    if scena or tracce:
        t=''.join(f'<TRACK><CHANNEL_INDEX>{i+1}</CHANNEL_INDEX><NAME>{q}</NAME></TRACK>' for i,q in enumerate(tracce or []))
        x=f'<?xml version="1.0"?><BWFXML><SCENE>{scena or ""}</SCENE><TAKE>{take or ""}</TAKE><TRACK_LIST>{t}</TRACK_LIST></BWFXML>'.encode(); x+=b' '*(len(x)%2); ck+=b'iXML'+struct.pack('<I',len(x))+x
    f=b'fmt '+struct.pack('<IHHIIHH',16,1,c,FS,FS*c*3,c*3,24); d+=b'\0'*(len(d)%2)
    os.makedirs(os.path.dirname(p),exist_ok=True); open(p,'wb').write(b'RIFF'+struct.pack('<I',4+len(ck)+len(f)+8+len(d))+b'WAVE'+f+ck+b'data'+struct.pack('<I',len(d))+d)
def video(p,X,dur,sfondo,testo,tc=None,fps=25):
    os.makedirs(os.path.dirname(p),exist_ok=True); a=[]
    if X is not None: X=np.atleast_2d(X); X.T.astype('<f4').tofile('/tmp/a.raw'); a=['-f','f32le','-ar',str(FS),'-ac',str(X.shape[0]),'-i','/tmp/a.raw','-c:a','pcm_s16le' if p.endswith('.mov') else 'aac','-b:a','192k']
    subprocess.run(['ffmpeg','-y','-v','error','-f','lavfi','-i',f"{sfondo}=s=1280x720:r={fps}:d={dur:.3f}",*a,'-map','0:v',*(['-map','1:a'] if a else []),'-vf',f"drawtext=text='{testo}':fontsize=64:x=60:y=60:fontcolor=white:box=1:boxcolor=black,drawtext=text='%{{pts\\:hms}}':fontsize=48:x=60:y=620:fontcolor=white:box=1:boxcolor=black",'-c:v','libx264','-preset','ultrafast','-crf','26','-pix_fmt','yuv420p',*(['-timecode',tc] if tc else []),p],check=True)
S1=[('A','Buonasera, mi scusi, è libero questo tavolo?'),('B','Dipende. Lei chi sta cercando a quest\'ora?'),('A','Cerco una persona che non vedo da vent\'anni.'),('B','Vent\'anni sono tanti, la gente cambia faccia.'),('A','La faccia forse, ma la voce resta sempre uguale.'),('B','Allora si sieda, e mi racconti tutta la storia.'),('A','Era l\'estate del novantotto, avevamo una barca rossa.'),('B','La barca rossa è affondata, lo sanno tutti in paese.')]
S2=[('B','Hai portato i documenti che ti avevo chiesto?'),('A','Sono nella borsa, ma prima voglio vedere i soldi.'),('B','Non ti fidi più di me, dopo tutto questo tempo?'),('A','Mi fido soltanto di quello che posso contare.'),('B','Va bene, domani mattina alla stazione.')]
S3=[('A','Signor giudice, io quella notte ero a casa mia.'),('B','Eppure tre testimoni la descrivono davanti alla banca.'),('A','I testimoni sbagliano, la macchina era dal meccanico.'),('B','Ci mostri la ricevuta, allora.')]
import glob
def voci(nome,n): # battute vere, tagliate sulle pause
    b=subprocess.run(['ffmpeg','-v','error','-i',f'/home/claude/fedesarc/le-mie-app/botte-hd/web/parole/it/{nome}.mp3','-ac','1','-ar',str(FS),'-f','f32le','-'],capture_output=True).stdout; x=np.frombuffer(b,'<f4').astype(float); h=480; e=np.array([np.abs(x[i:i+h]).max() for i in range(0,len(x)-h,h)])>.02; seg=[]; i=0
    while i<len(e):
        if e[i]:
            j=i; z=0
            while j<len(e) and z<12: z=0 if e[j] else z+1; j+=1
            seg.append((i*h,(j-z)*h)); i=j
        else: i+=1
    out=[];cur=None
    for a,b in seg:
        if cur is None: cur=[a,b]
        else: cur[1]=b
        if cur[1]-cur[0]>1.9*FS: out.append(x[max(0,cur[0]-900):cur[1]+900]/np.abs(x).max()*.5); cur=None
    return out[:n]
if len(sys.argv)>2:
    a,b,c=[voci(n,9) for n in ('ada','gino','nevio')]; z=lambda p,q:[r for i in range(min(len(p),len(q))) for r in (('A',p[i]),('B',q[i]))]
    S1=z(a[:4],b[:4]); S2=z(a[4:7],c[:3])[:5]; S3=z(b[4:6],c[4:6]); print([len(x) for x in (a,b,c,S1,S2,S3)])
VO={'A':('it',45),'B':('it+f3',60)}
def scena(righe,slate,durpre=1.5):
    ev=[]; t=rng.uniform(.8,2)
    if slate: x=di(slate,'it+m3',150,40); ev.append(('S',t,x)); t+=len(x)/FS+.5; ck=t; ev.append(('C',t,colpo())); t+=1.2; x=di('Azione!','it+m3',150,40); ev.append(('S',t,x)); t+=len(x)/FS+durpre
    else: ck=None; t+=2
    for c,f in righe: v,p=VO[c]; x=di(f,v,int(rng.integers(150,185)),p+int(rng.integers(-6,6))) if isinstance(f,str) else (lambda r:np.interp(np.arange(int(len(f)/r))*r,np.arange(len(f)),f))(rng.uniform(.96,1.04)); ev.append((c,t,x)); t+=len(x)/FS+rng.uniform(.5,1.3)
    if slate: t+=.8; x=di('Stop!','it+m3',150,40); ev.append(('S',t,x)); t+=len(x)/FS
    return ev,t+rng.uniform(1,3),ck
def traccia(ev,n,sh,pesi):
    y=np.zeros(n)
    for c,t,x in ev:
        i=int((t+sh)*FS); a=max(0,-i); b=min(len(x),n-i)
        if b>a: y[i+a:i+b]+=x[a:b]*pesi.get(c,.1)
    return y
V={}; num=0
def gira(sc,inq,tk,righe,fondo,rec,camdir,slate=True,ppm=0,tc0=None,meta=False,ltcon=False,muto=False,mono=False,est='.mov',errtc=0.,snr=.02,parte=None):
    global num; num+=1
    ev,d,ck=scena(righe if parte is None else righe[parte[0]:parte[1]],f'Scena {sc}, inquadratura {inq}, take {tk}' if slate else None)
    pre=rng.uniform(1,9); post=rng.uniform(1,5); nr=int((pre+d+post)*FS); nv=int(d*FS)
    lA=traccia(ev,nr,pre,{'A':1,'B':.12,'S':.05,'C':.15})+rum(nr,.002); lB=traccia(ev,nr,pre+.004,{'B':1,'A':.12,'S':.05,'C':.15})+rum(nr,.003); bo=fftconvolve(traccia(ev,nr,pre+.003,{'A':.6,'B':.6,'S':.7,'C':.9}),riv(.25,1,.1))[:nr]+rum(nr,.006)
    R=np.stack([bo,lA,lB])
    if ppm: t=np.arange(int(nr*(1+ppm*1e-6)))/(1+ppm*1e-6); R=np.stack([np.interp(t,np.arange(nr),r) for r in R])
    cam=fftconvolve(traccia(ev,nv,.009,{'A':.25,'B':.2,'S':.3,'C':.6}),riv(.6,num))[:nv]*1.2+rum(nv,snr); cam=np.tanh(cam*3)/3
    base=tc0; nome=f'{camdir}/{"C%04d"%num if "CAM" in camdir else "x"}{est}'; X=None if muto else np.stack([cam,cam*.8])
    tcv=None
    if tc0 is not None: tcv=round((tc0+pre+errtc)*25)/25; 
    if ltcon: X=np.stack([cam,ltc(tcv,nv)])
    f=int(round((tcv or 0)*25)); tct='%02d:%02d:%02d:%02d'%(f//90000,f//1500%60,f//25%60,f%25) if tc0 is not None and not ltcon else None
    video(f'{OUT}/{nome}',X,d,fondo,f'SC {sc} INQ {inq} TK {tk}',tct)
    if mono:
        for i,r in enumerate(R): bwf(f'{OUT}/{rec}_{i+1}.WAV',r,tc0)
        rn=rec+'_1.WAV'
    else: bwf(f'{OUT}/{rec}.WAV',R,tc0,f'{sc}/{inq}' if meta else None,tk if meta else None,['Boom','Lav A','Lav B'] if meta else None); rn=rec+'.WAV'
    V[nome.split('/')[-1]]={'audio':rn.split('/')[-1],'pos':pre if not ppm else pre,'ppm':ppm,'scena':str(sc),'inq':str(inq),'take':tk,'dur':d,'errtc':errtc,'ciak':ck,'muto':muto}
    print(nome,round(d,1))
# scena 1: solo ciak, nessun timecode, registratore con nomi qualunque
k=0
for inq,tk,f in [(1,1,'testsrc2'),(1,2,'testsrc2'),(2,1,'smptehdbars'),(2,2,'smptehdbars'),(3,1,'yuvtestsrc')]: k+=1; gira(1,inq,tk,S1,f,f'AUDIO/REC_{k:04d}','CAM_A',ppm=30 if k==3 else 0,est='.mp4' if inq==2 else '.mov')
# scena 2: timecode + dati del registratore, camera sfasata di 0,13 s, una clip muta
t=36000.
for inq,tk,f,m in [(1,1,'smptebars',False),(2,1,'rgbtestsrc',False),(2,2,'rgbtestsrc',True)]: k+=1; gira(2,inq,tk,S2,f,f'AUDIO/20270102_{k}','CAM_B',slate=False,tc0=t,meta=True,errtc=.12,muto=m); t+=300
# scena 3: niente ciak ne' dati, timecode LTC sull'audio, un file per microfono
for inq,f,l in [(1,'pal75bars',True),(2,'gradients',True)]: k+=1; gira(3,inq,1,S3,f,f'AUDIO/T{k:02d}','CAM_C',slate=False,tc0=t,ltcon=l,mono=True); t+=200
# intrusi
k0=0;bwf(f'{OUT}/AUDIO/AMBIENTE.WAV',rum(FS*40,.02)); ev,d,_=scena(S3[::-1],None); video(f'{OUT}/CAM_A/C0099.mp4',traccia(ev,int(d*FS),0,{'A':.3,'B':.3})+rum(int(d*FS),.02),d,'testsrc','SENZA AUDIO')
open(f'{OUT}/CAM_A/A001_C001.braw','w').write('x'); json.dump(V,open(OUT+'-vero.json','w'),indent=1)
