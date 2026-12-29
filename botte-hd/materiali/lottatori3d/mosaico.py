# mosaico.py fai id... : le 7 viste in una sola immagine (outputs/v/lott_<id>.png) ; mosaico.py apri id... : divide quella rifinita da Comfy in rif/
import sys,glob,json;from PIL import Image
Q='/home/claude/lott/';T=['testa','tsx','tdx','tdietro'];C=['dietro','sx','dx']
W={}
for i in sys.argv[2:]:
    if sys.argv[1]=='fai':
        m=Image.new('RGB',(4224,2432),(168,168,168));[m.paste(Image.open(f'{Q}viste/{i}_{v}.png'),(k*1024,0)) for k,v in enumerate(T)];w=[]
        for k,v in enumerate(C):a=Image.open(f'{Q}viste/{i}_{v}.png');m.paste(a,(k*1408,1024));w.append(a.width)
        m.save(f'/mnt/user-data/outputs/v/lott_{i}.png');W[i]=w
    else:
        m=Image.open(sorted(glob.glob(f'/mnt/user-data/uploads/output/botte/lr{i}_tutte_*.png'))[-1]).convert('RGB');[m.crop((k*1024,0,k*1024+1024,1024)).save(f'{Q}rif/{i}_{v}.png') for k,v in enumerate(T)]
        for k,v in enumerate(C):w=Image.open(f'{Q}viste/{i}_{v}.png').width;m.crop((k*1408,1024,k*1408+w,2432)).save(f'{Q}rif/{i}_{v}.png')
if W:print(json.dumps(W))
