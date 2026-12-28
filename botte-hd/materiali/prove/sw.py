# solo l'elenco dei file offline e la firma in sw.js (rep.py senza la copia di index.html)
import re
t=open('/home/claude/le-mie-app/botte-hd/materiali/oggetti3d/prove/rep.py',encoding='utf8').read().split('\n')
W='/home/claude/le-mie-app/botte-hd/web/';exec('import hashlib,os\n'+'\n'.join(t[3:]))
