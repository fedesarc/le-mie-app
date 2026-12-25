# dai tagli ai file del gioco: versi/<id>.mp3, parole/it|en/<id>.mp3, suoni.mp3 e js/tagli.js
import json,os,sys,glob,subprocess,numpy as np
from scipy.signal import butter,sosfilt
from taglia import rd,pezzi
from vecchi import vecchio,somiglia
SR=44100;OUT=sys.argv[1];V=json.load(open('voci.json'));E=json.load(open('inglese.json'))
HP=butter(2,75,'hp',fs=SR,output='sos')
# corporature: abbassa o alza la gola senza cambiare la durata (semitoni)
TONO={'olaf':-2.2,'piumino':-3,'mannaggia':-2,'costola':-1.2,'zorp':1.5,'direttore':-1,'ercole':-1,'gino':-.8,'m2':-.6}
def tono(a,st):
    r=2**(st/12);t=subprocess.run(['ffmpeg','-v','error','-f','f32le','-ar',str(SR),'-ac','1','-i','-','-af',f'asetrate={int(SR*r)},aresample={SR},atempo={1/r:.5f}','-f','f32le','-'],input=a.astype('f').tobytes(),capture_output=True).stdout;return np.frombuffer(t,np.float32)
def carattere(k,a):
    t=np.arange(len(a))/SR
    if k in TONO:a=tono(a,TONO[k]);t=np.arange(len(a))/SR
    if k=='lavastov':
        q=np.zeros(len(a)+400);q[:len(a)]=a
        for d in(97,211,331):q[d:d+len(a)]+=.5*a
        a=q[:len(a)]*(.72+.28*np.sign(np.sin(2*np.pi*58*t)))
    if k=='zorp':a=a*(.75+.25*np.sin(2*np.pi*17*t))
    if k=='costola':
        q=a.copy()
        for d,g in((1300,.35),(2150,.25),(3300,.18)):q[d:]+=g*a[:-d]
        a=q
    if k=='tentacoli':a=a*(.86+.14*np.sin(2*np.pi*9*t))
    return a
MAXV=[1.1,2.1,1.5,3.4,2.8,2.8,1.8]
def pezzo(a,x,y,g,v):
    s=a[max(0,int((x-.025)*SR)):int((y+.07)*SR)].astype('d')
    w=int(.02*SR);e=np.sqrt(np.convolve(s*s,np.ones(w)/w,'same'))+1e-9;on=np.flatnonzero(e>.045*e.max())
    s=s[max(0,on[0]-int(.012*SR)):on[-1]+int(.05*SR)];e=e[:len(s)]
    if v and len(s)>MAXV[g]*SR:s=s[:int(MAXV[g]*SR)]
    n=int(.004*SR);m=min(int(.06*SR),len(s)//3);s[:n]*=np.linspace(0,1,n);s[-m:]*=np.linspace(1,0,m)
    w=int(.03*SR);e=np.sqrt(np.convolve(s*s,np.ones(w)/w,'same'));r=np.sqrt((e[e>.25*e.max()]**2).mean())
    s=s*({5:.13,6:.16}.get(g,.18)/r);return np.where(abs(s)>.6,np.sign(s)*(.6+.36*np.tanh((abs(s)-.6)/.36)),s)
def scrivi(p,a,br):
    os.makedirs(os.path.dirname(p),exist_ok=True)
    subprocess.run(['ffmpeg','-v','error','-y','-f','f32le','-ar',str(SR),'-ac','1','-i','-','-c:a','libmp3lame','-b:a',br,p],input=a.astype('f').tobytes(),check=True)
MO=json.load(open('tagli_mosse.json'));CA={}
T={'v':{},'p':{},'e':{}};TS={'v':{},'p':{},'e':{}}  # TS e scorta/: lottatori ancora da creare
for f in sorted(glob.glob('tagli/*.json'),key=lambda s:int(s[6:-5])):
    i=int(f[6:-5]);d=json.load(open(f));z,k=d['k'].split('_');sc=False
    if z!='v' and k[0] in'mf' and k[1:].isdigit():continue  # i creati fanno solo versi
    a=carattere(k,sosfilt(HP,rd(f'voci/{i}.mp3')));t=.12;b=[np.zeros(int(.12*SR))];G=[[] for _ in range(7)]
    NT=json.load(open({'p':'anziana.json','e':'anziana_en.json'}[z])) if k=='teresa' and z in 'pe' else {};an=sosfilt(HP,rd('originali/battute_'+{'p':'italiano','e':'inglese'}[z]+'/teresa_anziana.mp3')) if NT else None;kv='teresa_e' if NT and z=='e' else k
    if kv=='teresa_e':  # le battute senza voce nuova prendono un timbro simile
        ta=lambda b,o:b[int(o[0]*SR):int(o[1]*SR)];co=[(ta(a,o),ta(an,NT[txt])) for _,_,txt,o in d['righe'] if txt in NT];A_,B_=zip(*co);a=somiglia(a,A_,B_)
    for g,_,txt,o in d['righe']:
        n_=NT.get(txt)  # nonna Teresa rifatta con voce molto anziana; le righe mancanti restano le vecchie, invecchiate; in inglese voce scelta dall'utente
        s=(pezzo(an,n_[0],n_[1],g,False) if z=='e' else vecchio('teresa_n',pezzo(an,n_[0],n_[1],g,False))) if n_ else vecchio(kv,pezzo(a,o[0],o[1],g,z=='v'));G[g].append([round(t,3),round(len(s)/SR,3)]);b+=[s,np.zeros(int(.16*SR))];t+=len(s)/SR+int(.16*SR)/SR
    if z in'pe':  # mossa nuova e speciale segreta: gruppo 7
        N=[]
        for i2,(lg,R2) in MO.items():
            if lg!={'p':'it','e':'en'}[z]:continue
            for id2,w,txt,o in R2:
                if id2==k:
                    if i2 not in CA:CA[i2]=sosfilt(HP,rd(f'voci/{i2}.mp3'))
                    x,y=int(max(0,o[0]-.3)*SR),int((o[1]+.4)*SR);a2=carattere(k,CA[i2][x:y]);a2=somiglia(a2,A_,B_) if kv=='teresa_e' else a2;s=vecchio(kv,pezzo(a2,o[0]-x/SR,o[1]-x/SR,3,False));N.append((w,s))
        N.sort(key=lambda q:q[0]);G.append([])
        for w,s in N:G[7].append([round(t,3),round(len(s)/SR,3)]);b+=[s,np.zeros(int(.16*SR))];t+=len(s)/SR+int(.16*SR)/SR
    scrivi((OUT if not sc else 'scorta/')+{'v':'versi','p':'parole/it','e':'parole/en'}[z]+f'/{k}.mp3',np.concatenate(b),'80k');(TS if sc else T)[z][k]=G
# cronista: una voce sola, in italiano o in inglese, per tutto il gioco
CR=['round1','round2','ultimo','rissa','ko','perfetto','tempo','pareggio','super','combo','legnata','rimonta'];CT={}
for l,f in(('it','italiano'),('en','inglese')):
    a=tono(sosfilt(HP,rd(f'originali/cronista/{f}.mp3')),-2.4);P=[p for p in pezzi(a,gap=.22)]
    if l=='it':P=json.load(open('cronista_it.json'))
    assert len(P)==12,(l,P);t=.12;b=[np.zeros(int(.12*SR))];CT[l]={}
    for k,(x,y) in zip(CR,P):s=pezzo(a,x,y,1,False)*1.25;s=np.clip(s,-.97,.97);CT[l][k]=[round(t,3),round(len(s)/SR,3)];b+=[s,np.zeros(int(.16*SR))];t+=len(s)/SR+int(.16*SR)/SR
    scrivi(OUT+f'parole/{l}/cronista.mp3',np.concatenate(b),'80k')
# effetti: (file, inizio cercato, durata massima, livello)
FX={'hit0':[(0,1,.3,.75),(10,0,.25,.75),(11,0,.25,.75)],'hit1':[(1,0,.45,.95),(12,0,.45,.95)],'hit2':[(2,0,.9,1),(13,0,.6,1),(15,0,1.1,1)],'colpofinale':[(14,0,1.6,1)],'block':[(3,0,.3,.7),(16,0,.4,.7)],'swing':[(17,0,.35,.35),(18,0,.55,.32)],'jump':[(19,0,.4,.35)],'land':[(20,0,.45,.55)],'thud':[(4,1.2,.6,.9),(56,0,1.1,.95)],'shoot':[(21,0,1.1,.55)],'esplosione':[(57,0,1.6,.8)],'boom':[(22,0,1.1,1)],'special':[(48,0,1.1,.6)],'super':[(5,0,2.6,.75)],'ko':[(49,0,2.7,1)],'bell':[(50,0,1.6,.75)],'move':[(51,0,.18,.3)],'ok':[(52,0,.6,.45)],'no':[(53,0,.45,.45)],'folla':[(54,0,3.9,.6)],'ooh':[(55,0,2.2,.6)]}
for i,k in enumerate('carta campana digit clang tuono tamburo legno pelle magia corda vetro ceramica cemento neve gomma frusta tacco scatto acqua latta laser graffio osso fuoco pressa'.split()):
    if k!='ceramica':FX['m_'+k]=[(23+i,{'tacco':.5,'carta':.55}.get(k,0),1.3,.75)]
t=.12;b=[np.zeros(int(.12*SR))];S={}
for k,L in FX.items():
    S[k]=[]
    for n,x,mx,lv in L:
        a=rd(f'effetti/{n}.wav')[int(x*SR):].astype('d');w=int(.004*SR);e=np.sqrt(np.convolve(a*a,np.ones(w)/w,'same'));on=np.flatnonzero(e>.05*e.max());s=a[max(0,on[0]-int(.003*SR)):][:int(mx*SR)]
        W=int(.02*SR);e=np.sqrt(np.convolve(s*s,np.ones(W)/W,'same'));u=np.flatnonzero(e>.008*e.max())[-1];s=s[:u+1];m=min(int(.12*SR),len(s)//3);s=s.copy();s[-m:]*=np.linspace(1,0,m)**1.5;s[:40]*=np.linspace(0,1,40)
        r=e.max();s=s*min(lv*.42/r,3*lv/abs(s).max());s=np.where(abs(s)>.7,np.sign(s)*(.7+.27*np.tanh((abs(s)-.7)/.27)),s)
        S[k].append([round(t,3),round(len(s)/SR,3)]);b+=[s,np.zeros(int(.1*SR))];t+=len(s)/SR+int(.1*SR)/SR
scrivi(OUT+'suoni.mp3',np.concatenate(b),'128k')
J=lambda o:json.dumps(o,separators=(',',':'))
open(OUT+'js/tagli.js','w').write('// Dove comincia e quanto dura ogni suono nei file audio (lo scrive materiali/monta.py). Gruppi: leggero, forte (prime tre = speciali), colpito, super, vittoria, KO, presentazione\nconst VERSI='+J(T['v'])+';\nconst PAROLE={it:'+J(T['p'])+',en:'+J(T['e'])+'};\nconst CRONISTA='+J(CT)+';\nconst SUONI='+J(S)+';\n')
json.dump(TS,open('scorta/tagli.json','w'));print({z:len(q) for z,q in T.items()},f'effetti {t:.0f}s');subprocess.run(f'du -sh {OUT}versi {OUT}parole/* {OUT}suoni.mp3 {OUT}js/tagli.js',shell=True)
