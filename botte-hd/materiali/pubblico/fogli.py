import sys;sys.path.insert(0,'/home/claude/le-mie-app/botte-hd/materiali/pubblico')
from bvh import *
from PIL import Image,ImageDraw
B=[('Hips','Spine1'),('Spine1','Neck1'),('Neck1','Head'),('LeftArm','LeftForeArm'),('LeftForeArm','LeftHand'),('RightArm','RightForeArm'),('RightForeArm','RightHand'),('LeftArm','RightArm'),('LeftUpLeg','LeftLeg'),('LeftLeg','LeftFoot'),('RightUpLeg','RightLeg'),('RightLeg','RightFoot'),('LeftUpLeg','RightUpLeg'),('LeftFoot','LeftToeBase'),('RightFoot','RightToeBase')]
L=sys.argv[2:];NF=16;W,H=118,150;im=Image.new('RGB',(NF*W+90,len(L)*H),(24,26,30));d=ImageDraw.Draw(im)
for r,n in enumerate(L):
    try:m=leggi(n)
    except Exception as e:print(n,e);continue
    F=len(m['x']);d.text((4,r*H+4),n+'\n'+str(F)+'f\n%.1fs'%(F/30),fill=(255,220,120))
    for k in range(NF):
        f=int(k*(F-1)/(NF-1));h=m['X']['Hips'][f];
        # vista di tre quarti rispetto al bacino
        fw=m['R'][0][f]@np.array([0,0,1.]);a=np.arctan2(fw[0],fw[2])+.45;c,s=np.cos(a),np.sin(a)
        for p,q in B:
            P=[]
            for j in(p,q):v=m['X'][j][f]-h;P+=[90+k*W+W/2+(v[0]*c-v[2]*s)*.45,r*H+92-(v[1]+(h[1]-150)*1)*.45]
            d.line(P,fill=(255,120,120) if 'Left' in q else (120,190,255) if 'Right' in q else (240,240,240),width=2)
        d.text((92+k*W,r*H+H-12),str(f),fill=(120,120,120))
im.save(sys.argv[1],quality=88)
