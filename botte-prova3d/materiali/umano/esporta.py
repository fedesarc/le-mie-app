import pickle,numpy as np,json
G=pickle.load(open('moc.pkl','rb'));D={g[0]:g for g in G};o={'g':[],'L':[],'R':[]}
def clip(f,a,b,verso,loop=0):
    P=D[f][1][a:b+(12 if loop else 0)].copy();an=np.arctan2(verso[2],verso[0]);c,s=np.cos(an),np.sin(an);x,z=P[...,0].copy(),P[...,2].copy();P[...,0]=x*c+z*s;P[...,2]=-x*s+z*c
    r=P[:,0].copy();r[:,1]=0;m=r.mean(0);P-=m[None,None]
    if loop:
        n=b-a
        for i in range(12):k=(i+1)/13;P[i]=P[n+i]*(1-k)+P[i]*k
        P=P[:n]
    return np.round(P*2000).astype(int).reshape(len(P),-1).tolist()
def dirz(P,a,b,j):v=(P[a:b,j].mean((0,1)) if isinstance(j,list) else P[a:b,j].mean(0))-P[a:b,1].mean(0);v[1]=0;return v
for f in('013/13_17','013/13_18','014/14_02'):
    _,P,fr,b,_=D[f];o['g'].append(clip(f,b[1],b[1]+b[2],dirz(P,b[1],b[1]+b[2],[6,9]),1))
al=[(e,q,t,g[0]) for g in G for e,q,t in g[4]]
for q,k in((0,'L'),(1,'R')):
    n=0;us=[]
    for e,_,t,f in sorted([x for x in al if x[1]==q])[::-1]:
        if us.count(f)>=2:continue
        P=D[f][1];o[k].append(clip(f,t-16,t+24,dirz(P,t,t+1,6+3*q)));us.append(f);n+=1
        if n==3:break
json.dump(o,open('/home/claude/prova3d/lott/mosse.json','w'),separators=(',',':'));print({k:[len(c) for c in v] for k,v in o.items()})
