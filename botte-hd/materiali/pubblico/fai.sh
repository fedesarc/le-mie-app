#!/bin/bash
# fai.sh nomi... : proietta, prepara, foglio di controllo /tmp/ctrl.jpg
cd /home/claude/folla4; printf '%s\n' "$@" | xargs -P2 -I{} bash -c 'bash /home/claude/glbv/pro.sh {}:{} >/dev/null; python3 -W ignore /home/claude/le-mie-app/botte-hd/materiali/pubblico/persone4.py {} 2>&1 | tail -1 | cut -c1-200'
python3 - "$@" <<'P'
import sys;from PIL import Image
N=sys.argv[1:];c=min(4,len(N));m=Image.new('RGB',(c*640,-(-len(N)//c)*455))
for i,n in enumerate(N):
    try:m.paste(Image.open(n+'_v.jpg').resize((640,455)),(i%c*640,i//c*455))
    except Exception as e:print(n,e)
m.save('/tmp/ctrl.jpg',quality=85)
P
