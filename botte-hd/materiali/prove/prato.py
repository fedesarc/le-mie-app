import cv2,numpy as np
src=open('/home/claude/le-mie-app/botte-hd/materiali/trame.py').read();ns={'cv2':cv2,'np':np}
exec(src[src.index('def bordo'):src.index('N={}')],ns)
for k,f in(('prato','prato_00002_'),('sentiero','sentiero_00001_')):
    a=cv2.imread(f'/mnt/user-data/uploads/output/botte/{f}.png').astype(np.float32)
    if k=='prato': # foglie troppo rosa e bianche: brune e meno accese
        r=a[...,2]-a[...,1];w=np.clip((r-8)/60,0,1)+np.clip((a.min(2)-125)/70,0,1);w=np.clip(w,0,1)[...,None];l=a.mean(2,keepdims=True);a=a*(1-w)+w*l*np.array([.34,.62,.95],np.float32)
    a=ns['cuci'](a,.12);a=ns['piano'](a,110*a.shape[0]/1024);a=np.clip(cv2.resize(a,(1024,1024),interpolation=cv2.INTER_AREA),0,255).astype(np.uint8)
    l=((a[...,::-1]/255.)**2.2).mean((0,1))**(1/2.2);print(k,'#%02x%02x%02x'%tuple(int(round(v*255)) for v in l))
    cv2.imwrite(f'/home/claude/le-mie-app/botte-hd/web/img/tr/{k}.webp',a,[cv2.IMWRITE_WEBP_QUALITY,80]);cv2.imwrite(f'/tmp/{k}.jpg',np.tile(cv2.resize(a,(480,480)),(2,2,1)))
