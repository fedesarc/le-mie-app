import sys
from PIL import Image,ImageDraw
L=sys.argv[2:];c=min(5,len(L));W=Image.new('RGB',(c*700,-(-len(L)//c)*700))
for i,n in enumerate(L):
  a=Image.open('/mnt/user-data/uploads/output/botte/'+n+'.png').convert('RGB');a.thumbnail((700,700));W.paste(a,(i%c*700,i//c*700));ImageDraw.Draw(W).text((i%c*700+5,i//c*700+5),n,fill='red')
W.save(sys.argv[1])
