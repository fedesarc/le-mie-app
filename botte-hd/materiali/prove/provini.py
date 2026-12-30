import cv2,glob,os,sys,numpy as np
D=glob.glob('/mnt/user-data/uploads/**/botte',recursive=True)[0]
out,nomi=sys.argv[1],sys.argv[2:];L=[]
for n in nomi:
    r=[]
    for k in(1,2):
        i=cv2.imread(f'{D}/{n}_0000{k}_.png');i=np.zeros((300,300,3),'u1') if i is None else cv2.resize(i,(300,300),interpolation=cv2.INTER_AREA);r.append(i)
    q=np.hstack(r);cv2.putText(q,n,(6,292),0,.7,(0,0,255),2);L.append(q)
while len(L)%3:L.append(np.zeros_like(L[0]))
cv2.imwrite(out,np.vstack([np.hstack(L[j:j+3]) for j in range(0,len(L),3)]))
