import re,hashlib,os
W='/home/claude/le-mie-app/botte-hd/web/';g=open('/home/claude/g/index.html',encoding='utf8').read();r=open(W+'index.html',encoding='utf8').read();m='<meta name="viewport"'
open(W+'index.html','w',encoding='utf8').write(r[:r.index(m)]+g[g.index(m):])
s=open(W+'sw.js',encoding='utf8').read()
add=['js/mosse.js','js/tre-chiome.js','js/tre-panni.js','js/tre-gente.js','js/tre-ogg.js',*['js/'+f for f in('tre-ambiente.js','tre-arredi.js','tre-luce.js','tre-luoghi3.js','tre-luoghi4.js','tre-luoghi5.js','tre-luoghi6.js','tre-luoghi7.js','tre-luoghi8.js','tre-luoghi9.js','tre-luoghi10.js','tre-luoghi11.js','ambienti-dati.js','ambienza.js','abiti.js')],'img/terra.webp','img/terra2.webp','img/gente/citta.webp','img/gente/citta.bin','js/lingua.js','js/arrivi.js','js/arrivi2.js','js/arrivi3.js','js/voci.js','js/portamento.js','js/visi.js','js/urti.js']+['js/tagli.js','js/suoni.js','suoni.mp3']+['img/'+d+'/'+f for d in('tr','cieli','ogg') for f in sorted(os.listdir(W+'img/'+d))]+['lingue/'+f for f in sorted(os.listdir(W+'lingue'))]
s=re.sub(r',\n  "(img/gente.webp|img/folla.webp|img/folla.bin|js/tre-luoghi2.js)"','',s)
s=re.sub(r',?\n  "(voci|versi)/[^"]+"','',s)
for a in add:
    if f'"{a}"' not in s:s=s.replace('"js/scultore.js"','"js/scultore.js",\n  "'+a+'"',1) if False else re.sub(r'\n\];\nconst CDN',',\n  "'+a+'"\n];\nconst CDN',s,1)
h=hashlib.sha1()
for d,_,F in sorted(os.walk(W)):
    if '/ia' in d:continue
    for f in sorted(F):
        if f!='sw.js':h.update(open(os.path.join(d,f),'rb').read())
v=h.hexdigest()[:10];s=re.sub(r'botte-hd-[0-9a-f]{10}','botte-hd-'+v,s);s=re.sub(r'versione [0-9a-f]{10}','versione '+v,s);open(W+'sw.js','w',encoding='utf8').write(s);print(v)
