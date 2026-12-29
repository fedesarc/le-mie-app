import sys;from base import *
for id in sys.argv[1:]:
    H,P,N,U,S,W,I=leggi(id);IT,B=atlante(P,N,U,I);M=IT>=0;fi=IT[M];b=B[M]
    X=(P[I[fi]]*b[...,None]).sum(1);Nn=nz((N[I[fi]]*b[...,None]).sum(1));w=np.zeros((len(P),52),np.float32)
    for k in range(4):np.add.at(w,(np.arange(len(P)),S[:,k]),W[:,k])
    ow=(w[I[fi]]*b[...,None]).sum(1)
    n=np.asarray(Image.open(Z+id+'_n.webp').convert('RGB').resize((2048,2048),1))[M]/127.5-1
    c=np.asarray(Image.open(Z+id+'_c.webp').convert('RGB'))[M];m=np.asarray(Image.open(Z+id+'_m.webp').convert('RGB').resize((2048,2048),1))[M]
    # normale di dettaglio
    e1,e2=P[I[:,1]]-P[I[:,0]],P[I[:,2]]-P[I[:,0]];a_,b_=U[I[:,1]]-U[I[:,0]],U[I[:,2]]-U[I[:,0]];nf=np.cross(e1,e2);de=(nf**2).sum(1,keepdims=True)+1e-12;h1,h2=np.cross(e2,nf)/de,np.cross(nf,e1)/de;Ta=(h1*a_[:,:1]+h2*b_[:,:1])[fi];Bi=(h1*a_[:,1:]+h2*b_[:,1:])[fi]
    Ta-=Nn*(Ta*Nn).sum(1,keepdims=True);Bi-=Nn*(Bi*Nn).sum(1,keepdims=True);sc=1/np.sqrt(np.maximum((Ta**2).sum(1),(Bi**2).sum(1))+1e-20)[:,None]
    Nd=nz(Ta*sc*n[:,:1]+Bi*sc*n[:,1:2]+Nn*n[:,2:])
    np.savez(id+'.npz',M=M,X=X.astype('f4'),N=Nn.astype('f4'),Nd=Nd.astype('f4'),ow=ow.astype('f4'),c=c,m=m,J=np.array(H['J']),viso=np.array(H['viso']))
    print(id,M.mean(),X.min(0),X.max(0),np.round(H['J'],0)[:16].tolist())
    print('dita',H['dita'] and [d and d.get('ok') for d in H['dita']])
    g=lambda C:np.repeat(C[:,None],3,1).astype(np.uint8)
    t=X[:,1].max();box=(-32,32,t-80,t+3)
    A=[vista(X,c),vista(X,c,yaw=180),vista(X,g(m[:,1])),vista(X,g(m[:,0])),vista(X,c,box=box),vista(X,c,yaw=70,box=box)];Image.fromarray(np.hstack(A)).save(id+'_v.png')
