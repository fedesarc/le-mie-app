# pacchi di oggetti 3D: python3 pacchi3d.py  -> raccoglie i nuovi .pz.bin in t/pz, fa img/ogg/pz_<arena>.bin e aggiorna OG3.PK
import os,json,re,shutil,sys
O='/home/claude/le-mie-app/botte-hd/web/img/ogg/';J='/home/claude/le-mie-app/botte-hd/web/js/tre-ogg.js';D='/home/claude/t/pz/'
AR=dict(cantiere='escavatoref mattonif tubi ferri generatore wcchimico',piazza='fontanaf banchettof banchettop banchettov tavolobar lampione2 bancov bancoform bancopesce',ufficio='scrivaniaf bigliettofila sedieuf schedario boccione cestino',stadio='telecameraf retepalloni',vulcano='massovulc1 massovulc2 massovulc3 massovulc4 basalto massolava guglialava vulcanok idolov',cucina='bancof fornellif frigof scaffalef verdure',metro='distributore',supermercato='fruttam',salotto='tavolinov',lido='ombrellonef sdraiof lettinof pattinof fenicottero torretta barcalegno chioscof canotto racchetta',lunapark='cabinato gondola tendone',cimitero='zuccaf criptaf lapidea lapideg croceceltica lapider gufo alberoc angelo',fondale='ventaglio cervello anemone spugna stella acropora pescea pesceb pescec pesced tarta alga',luna='landerf razzo antenna modulo solarif trivella',neve='baitaf abete legnaia panca falopietre',galeone='argano timone2 pallecannone botteship',ring='sgabello',castello='candelabro',giungla='tempiof scimmia1 scimmia2 scimmia3 scimmiar orango felcione anfora piantagiu',pappagalli='ara arap',piante='fioriera pianta1 pianta2 pianta3 banano')
N={n:a for a,l in AR.items() for n in l.split()}
for n in N:
    if os.path.exists(O+n+'.pz.bin'):shutil.move(O+n+'.pz.bin',D+n+'.pz.bin')
PK={}
for a,l in AR.items():
    B=b''
    for n in l.split():
        if os.path.exists(D+n+'.pz.bin'):b=open(D+n+'.pz.bin','rb').read();b+=b'\0'*(-len(b)%4);PK[n]=[a,len(B),len(b)];B+=b
    if B:open(O+f'pz_{a}.bin','wb').write(B);print(a,len(B)//1024,'KB')
s=open(J).read()
M=json.load(open('/home/claude/t/misure.json')) if os.path.exists('/home/claude/t/misure.json') else {}
m=re.search(r'(?<![a-zA-Z])d:\{(.*?)/\*D\*/',s,re.S)[1]
for n in PK:
    k=re.search(r'(?<!\w)'+n+r':\[([\d.,]+)\],',m)
    if k:M[n]=[float(v) for v in k[1].split(',')]
    elif n in M:s=s.replace('/*D*/',f'{n}:[{M[n][0]:.3f},{M[n][1]:.3f}],/*D*/',1)
json.dump(M,open('/home/claude/t/misure.json','w'))
s=re.sub(r'PK:\{[^}]*\}','PK:'+json.dumps(PK,separators=(',',':')).replace('"',"'") if PK else 'PK:{}',s,count=1);open(J,'w').write(s)
json.dump(sorted(PK),open('/home/claude/t/fatti3d.json','w'))
