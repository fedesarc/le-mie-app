# apri-pacchi.py [cartella] : rimette in t/pz un file per oggetto partendo dai pacchi del gioco (web/img/ogg/pz_<arena>.bin).
# Da lanciare PRIMA di pacchi3d.py in una cartella di lavoro nuova: pacchi3d.py rifa' i pacchi solo con cio' che trova in t/pz.
import re,os,sys,json
W=os.path.join(os.path.dirname(os.path.abspath(__file__)),'../../web/');D=sys.argv[1] if len(sys.argv)>1 else '/home/claude/t/pz/';os.makedirs(D,exist_ok=True)
t=open(W+'js/tre-ogg.js',encoding='utf8').read();i=t.index('PK:');j=t.index('{',i);k=j;n=0
while True:
    n+=t[k]=='{';n-=t[k]=='}';k+=1
    if n==0:break
c=0
for m in re.finditer(r"['\"]?(\w+)['\"]?:\[['\"]?(\w+)['\"]?,(\d+),(\d+)",t[j:k]):
    o,a,s,l=m[1],m[2],int(m[3]),int(m[4])
    with open(W+f'img/ogg/pz_{a}.bin','rb') as f:f.seek(s);open(os.path.join(D,o+'.pz.bin'),'wb').write(f.read(l));c+=1
print('oggetti',c)
