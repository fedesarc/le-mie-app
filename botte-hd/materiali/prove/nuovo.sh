#!/bin/bash
# nuovo.sh nome lato pieni leggeri : converte e segna le misure
o=$(bash /home/claude/t/conv.sh $1 $2 $3 $4 2>&1); echo "$o" | tail -3
python3 - "$1" "$o" <<'P'
import sys,re,json,os
n,o=sys.argv[1:3];m=re.search(r'misure \[\s*([\d.]+)\s+([\d.]+)\s+([\d.]+)',o)
p='/home/claude/t/nuovi.json';d=json.load(open(p)) if os.path.exists(p) else {}
x,y,z=map(float,m.groups());d[n]=[round(x/y,3),round(z/y,3)];json.dump(d,open(p,'w'));print(n,d[n])
P
