cd /home/claude/t; python3 -W ignore sw.py >/dev/null; T=${T:-280} GRADO=${G:-7} ./q.sh node tutte.js $1; python3 - $1 <<'P'
import sys;from PIL import Image
L=sys.argv[1].split(',');m=Image.new('RGB',(2000,563*((len(L)+1)//2)))
for i,k in enumerate(L):m.paste(Image.open(f'ar/{k}.jpg').resize((1000,563)),((i%2)*1000,(i//2)*563))
m.save('f1.jpg',quality=88)
P
