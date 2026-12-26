import sys
from PIL import Image,ImageDraw
d,o,L=sys.argv[1],sys.argv[2],sys.argv[3:]
c=3;im=Image.new('RGB',(c*640,-(-len(L)//c)*360))
for i,n in enumerate(L):
    a=Image.open(f'{d}/{n}.jpg').resize((640,360),Image.LANCZOS);ImageDraw.Draw(a).text((6,345),n,fill='white');im.paste(a,(i%c*640,i//c*360))
im.save(o,quality=88)
