import re,json,os,sys
J='/home/claude/le-mie-app/botte-hd/web/js/';F={}
def r(n,x,y,k=1):
    assert F[n].count(x)==k,(n,F[n].count(x),x[:80]);F[n]=F[n].replace(x,y)
def tra(n,x,y,t):
    i=F[n].index(x);j=F[n].index(y,i);F[n]=F[n][:i]+t+F[n][j:]
for n in sorted(os.listdir(J)):
    if n.startswith('tre-') or n=='scorta.js':
        s=open(J+n).read();F[n]=s.replace('yield;','') if 'luoghi' in n else s
O={k:v for k,v in F.items()}
SOLO=sys.argv[1].split(',') if len(sys.argv)>1 else None
fatta=lambda k:SOLO is None or k in SOLO
_d=json.load(open('/home/claude/t/nuovi.json'));_d={k:v for k,v in _d.items() if os.path.exists(J+'../img/ogg/'+k+'.pz.bin') and k+':[' not in F['tre-ogg.js']}
if _d:r('tre-ogg.js','d:{','d:{'+''.join(f'{k}:[{a:.3f},{b:.3f}],' for k,(a,b) in _d.items()))
def esegui(f):
    for b in re.split(r'(?m)^(?=# ---------- )',open(f).read()):
        m=re.match(r'# ---------- ([A-Z]+)',b)
        if m and not fatta(m.group(1)):continue
        exec(b,globals())
if SOLO and 'PACCHI' in SOLO or 'OG3.pacco' in F['tre-ogg.js']:esegui('/home/claude/t/arene2.py')
esegui('/home/claude/t/sez.py')
if SOLO and 'LUNA' in SOLO:
    k='tre-luoghi6.js'
    F[k]=F[k].replace("A.ogg('idroponica',","A.verde('idroponica',").replace("A.ogg('pianta3',","A.verde('pianta3',").replace("A.ogg('pianta1',","A.verde('pianta1',")
    r(k,"A.ogg('antenna',1290,H(1290,-640)-6,-640,430,-.5);A.ogg('modulo',520,H(520,-700)-8,-690,170,.35);","A.ogg('antenna',-420,H(-420,-760)-6,-760,430,0);A.ogg('antenna',2380,H(2380,-760)-6,-760,430,3);A.ogg('landerf',1290,H(1290,-690)-10,-690,330,0);A.ogg('modulo',470,H(470,-700)-8,-690,150,0);")
if SOLO and 'CUCINA' in SOLO:
    k='tre-luoghi5.js';F[k]=F[k].replace("A.ogg('scatoloni',1190,-1,-590,130,.2);","A.cosa('scaffalef',618,-606,330);A.cosa('scaffalef',1196,-606,330,{gira:1});").replace("A.ogg('scatoloni',1190,-1,-560,150,.2);A.ogg('scatoloni',-10,-1,-600,110,-.3);","A.cosa('scaffalef',618,-606,330);A.cosa('scaffalef',1196,-606,330,{gira:1});")
if os.path.exists('/home/claude/t/giungla.py'):esegui('/home/claude/t/giungla.py')
if os.path.exists('/home/claude/t/piante.json'):esegui('/home/claude/t/verde.py')
m=re.search(r'OG3\.Q=(\{[^}]*\});',F['tre-ogg.js'])
if m:
    import struct
    QJ=json.load(open('/home/claude/t/quadri.json'));D3=json.load(open('/home/claude/t/fatti3d.json')) if os.path.exists('/home/claude/t/fatti3d.json') else [];AR={}
    for k,v in F.items():
        if 'luoghi' in k or k=='tre-luci.js':
            for b in re.split(r'(?m)^(?= \*?[a-z]+(?:\(A\)\{|:\{l:))',v):
                a=re.match(r' \*?([a-z]+)',b)
                for q in set(re.findall(r"'([a-z0-9]+)'",b)):
                    q=dict(fornelli='fornellif',banco2='bancof',frigo='frigof',formaggi='banchettof',pescheria='banchettop',ombrellone='ombrellonef',sdraio='sdraiof',lettino='lettinof',pattino='pattinof',solari='solarif',baita2='baitaf').get(q,q)
                    if q in QJ and q not in D3:AR.setdefault(q,set()).add(a.group(1) if a else 'misto')
    Q={q:[QJ[q],list(a)[0] if len(a)==1 else 'misto'] for q,a in AR.items()};P={}
    for q,(x,p) in Q.items():P.setdefault(p,[]).append(q)
    D=J+'../img/ogg/'
    for f in os.listdir(D):
        if f.startswith('qp_') or f.startswith('q_'):os.remove(D+f)
    for p,l in P.items():
        H={};B=b''
        for q in sorted(l):
            b=open(f'/home/claude/t/qpronti/q_{q}.webp','rb').read();H[q]=[len(B),len(b)];B+=b
        h=json.dumps(H,separators=(',',':')).encode();open(D+f'qp_{p}.bin','wb').write(struct.pack('<I',len(h))+h+B);print(p,len(l),len(B)//1024,'KB',' '.join(sorted(l)))
    F['tre-ogg.js']=F['tre-ogg.js'].replace(m.group(0),'OG3.Q='+json.dumps(Q,separators=(',',':'))+';')
for k,v in F.items():
    if v!=O[k]:
        open(J+k,'w').write(v)
        if 'luoghi' in k:os.system('node /home/claude/t/fette.cjs '+J+k+' >/dev/null')
        if os.system('node --check '+J+k):print('ERRORE',k)
