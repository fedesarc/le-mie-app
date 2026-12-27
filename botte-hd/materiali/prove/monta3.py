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
esegui('/home/claude/t/sez.py')
if os.path.exists('/home/claude/t/giungla.py'):esegui('/home/claude/t/giungla.py')
if os.path.exists('/home/claude/t/piante.json'):esegui('/home/claude/t/verde.py')
m=re.search(r'OG3\.Q=(\{[^}]*\});',F['tre-ogg.js'])
if m:
    tutto=''.join(v for k,v in F.items());q={k:v for k,v in json.load(open('/home/claude/t/quadri.json')).items() if "'"+k+"'" in tutto};F['tre-ogg.js']=F['tre-ogg.js'].replace(m.group(0),'OG3.Q='+json.dumps(q,separators=(',',':'))+';');print('quadri',len(q))
for k,v in F.items():
    if v!=O[k]:
        open(J+k,'w').write(v)
        if 'luoghi' in k:os.system('node /home/claude/t/fette.cjs '+J+k+' >/dev/null')
        if os.system('node --check '+J+k):print('ERRORE',k)
