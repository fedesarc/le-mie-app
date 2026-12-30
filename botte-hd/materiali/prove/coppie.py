import cv2,sys,numpy as np
d=sys.argv[1];L=[]
for a in sys.argv[2:]:
    i=cv2.imread(f'{d}/{a}.jpg')
    if i is None:print('manca',a);continue
    i=i[:900];cv2.putText(i,a,(2150,880),0,1.2,(0,0,255),3);L.append(i)
for k in range(0,len(L),2):cv2.imwrite(f'{d}/_{k//2}.jpg',cv2.resize(np.vstack(L[k:k+2]),None,fx=.82,fy=.82,interpolation=cv2.INTER_AREA))
