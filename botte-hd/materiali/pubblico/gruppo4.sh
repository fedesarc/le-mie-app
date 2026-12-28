#!/bin/bash
# gruppo4.sh gruppo persona:scala ... : corpi e colori di un gruppo
G=$1;shift;cd /home/claude/folla4;node /home/claude/le-mie-app/botte-hd/materiali/pubblico/pack4.mjs $G "$@" | tail -1
python3 - $G "$@" <<'P'
import sys;from PIL import Image
g=sys.argv[1];N=[a.split(':')[0] for a in sys.argv[2:]];n=len(N);c=min(4,n);m=Image.new('RGB',(c*1024,-(-n//c)*1024))
for i,a in enumerate(N):m.paste(Image.open(a+'.png'),(i%c*1024,i//c*1024))
m.save(f'/home/claude/le-mie-app/botte-hd/web/img/gente/{g}.webp',quality=84,method=5);print(m.size)
P
