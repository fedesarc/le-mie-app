import sys;from PIL import Image
d,id,o=sys.argv[1:4];N=['testa','dietro','sx','dx','tsx','tdx','tdietro'];I=[Image.open(f'{d}/{id}_{n}.png').convert('RGB') for n in N];I=[i.resize((i.width*700//i.height,700)) for i in I];m=Image.new('RGB',(sum(i.width for i in I),700));x=0
for i in I:m.paste(i,(x,0));x+=i.width
m.save(o)
