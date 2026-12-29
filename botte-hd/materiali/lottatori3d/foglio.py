import sys;from PIL import Image,ImageDraw
ids=sys.argv[2:];c=8;m=Image.new('RGB',(c*320,-(-len(ids)//c)*384))
for i,n in enumerate(ids):
    try:m.paste(Image.open(sorted(__import__('glob').glob(f'/mnt/user-data/uploads/output/botte/lt{n}_0000?_.png'))[-1]).convert('RGB').resize((320,384),Image.LANCZOS),(i%c*320,i//c*384));ImageDraw.Draw(m).text((i%c*320+4,i//c*384+4),n,fill=(0,0,0))
    except Exception as e:print(n,e)
m.save(sys.argv[1],quality=92)
