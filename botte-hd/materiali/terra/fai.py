from PIL import Image
Image.MAX_IMAGE_PIXELS=None
b='package/example/';S=(2048,1024)
Image.open(b+'img/earth-blue-marble.jpg').convert('RGB').resize(S,3).save('terra.webp',quality=80,method=6)
c=Image.open(b+'clouds/clouds.png');print(c.size,c.mode);q=c.convert('RGBA');k=Image.new('RGBA',q.size,(0,0,0,255));a=Image.alpha_composite(k,q).convert('L')
print(a.getextrema(),c.convert('L').getextrema())
n=Image.open(b+'img/earth-night.jpg').convert('L');w=Image.open(b+'img/earth-water.png').convert('L')
s=(1536,768);Image.merge('RGB',(a.resize(s,3),n.resize(s,3),w.resize(s,3))).save('terra2.webp',quality=72,method=6)
