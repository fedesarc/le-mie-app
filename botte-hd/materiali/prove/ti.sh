rm -f ti_*.jpg; T=${T:-560} ./q.sh node tieni.js x $1 | grep "KO\|ERR"; python3 -c "
from PIL import Image;import glob
f=sorted(glob.glob('ti_*.jpg'));m=Image.new('RGB',(1920,270*len(f)))
for i,q in enumerate(f):m.paste(Image.open(q),(0,270*i))
m.save('k1.jpg',quality=88)"
