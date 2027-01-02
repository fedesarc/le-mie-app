#!/bin/bash
# gruppo5.sh gruppo persona:scala ... : corpi e colori di un gruppo
G=$1;shift;cd /home/claude/folla4;node /home/claude/le-mie-app/botte-hddemo/materiali/pubblico/pack5.mjs $G "$@" | tail -1
python3 - $G "$@" <<'P'
import sys;from PIL import Image
g=sys.argv[1];N=[a.split(':')[0] for a in sys.argv[2:]];n=len(N);c=min(4,n);m=Image.new('RGB',(c*1536,-(-n//c)*1536))
for i,a in enumerate(N):m.paste(Image.open(a+'.png'),(i%c*1536,i//c*1536))
m.save(f'/home/claude/le-mie-app/botte-hddemo/gente/{g}.webp',quality=86,method=5);print(m.size)
P
