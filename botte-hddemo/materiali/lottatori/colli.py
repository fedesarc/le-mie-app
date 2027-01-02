# colli.py id... : il collo del corpo nuovo finisce sotto quello della testa: niente bordi chiari o frastagliati sulla gola. Dopo vesti.py
import numpy as np,sys,gzip,struct,json,os
sys.path.insert(0,'/home/claude/base')
import ripara as rp
def viso(id):
    b=gzip.open(rp.L+id+'_u.gz').read();hl=struct.unpack('<I',b[:4])[0];H=json.loads(b[4:4+hl]);p=next((p for p in H['pezzi'] if p['n']=='viso'),None)
    return None if p is None else np.frombuffer(b,'<'+p['P'][1],p['P'][2],4+hl+p['P'][0]).reshape(-1,3).astype(float)/H['sp']
for id in sys.argv[1:]:
    if not os.path.exists(rp.L+id+'_u.gz'):continue
    H,P,N,U,w,I,X=rp.leggi(id,rp.L);P=P.copy().astype(float);
    # fili tesi fra una gamba e l'altra, schegge fra pezzi che si muovono per conto loro
    gl,gr=w[:,10:13].sum(1),w[:,13:16].sum(1);yt=P[I][:,:,1].mean(1);fi=(gl[I].max(1)>.85)&(gr[I].max(1)>.85)&(yt<70)
    if id=='cerotti':fi|=(yt<np.array(H['J'])[10][1]+10)&(np.max([np.abs(w[I[:,a]]-w[I[:,b]]).sum(1) for a,b in((0,1),(1,2),(2,0))],0)>.75)
    if fi.any():print(id,'fili',int(fi.sum()));I=I[~fi]
    J=np.array(H['J']);c=J[2];V=viso(id);te=P[U[:,1]>.5];T=te if V is None else np.vstack([V,te])
    # asse del collo: dal giunto del collo a quello della testa
    ax=J[3]-J[2];ax/=np.linalg.norm(ax);o=lambda Q:(Q-c)-((Q-c)@ax)[:,None]*ax
    nu=(U[:,1]<.5);r_=np.linalg.norm(o(P),axis=1);co=nu&(r_<26)&(P[:,1]>c[1]-16)&(w[:,[4,5,7,8]].sum(1)<.3)
    if co.sum()<30:print(id,'niente');continue
    q=T[(T[:,1]>c[1]-14)&(T[:,1]<c[1]+26)];rq=o(q);rl=np.linalg.norm(rq,axis=1);n=32;ang=lambda v:((np.arctan2(v[:,0],v[:,2])+np.pi)/(2*np.pi)*n).astype(int)%n
    rb=o(P[co]);rm=np.median(np.linalg.norm(rb,axis=1)[P[co][:,1]>c[1]-4]) if (P[co][:,1]>c[1]-4).any() else 14
    vi=(rl<rm*1.5)&(rl>rm*.45);a=ang(rq);ym=np.full(n,1e9)
    for k in range(n):
        y=q[vi&(a==k)][:,1]
        if len(y)>3:ym[k]=np.quantile(y,.04)
    ok=ym<1e8
    if ok.sum()<6:print(id,'poca testa',ok.sum());continue
    ix=np.flatnonzero(ok);ym=np.interp(np.arange(n),np.r_[ix-n,ix,ix+n],np.r_[ym[ix]]*1 if 0 else np.tile(ym[ix],3));ym=np.maximum.reduce([ym,np.roll(ym,1)-3,np.roll(ym,-1)-3])
    lim=np.full(len(P),1e9);lim[co]=ym[ang(rb)];so=P[:,1]-lim
    via=(so[I]>(-3.5 if id=='lola' else 2.2)).all(1)&co[I].all(1)
    # vicino al bordo il corpo rientra di poco: la testa gli sta sopra, senza scalino
    k=np.clip((so+3)/4,0,1)*co;v=o(P);l=np.linalg.norm(v,axis=1,keepdims=True)+1e-6;P-=v/l*(k*1.5)[:,None]
    # l'orlo non si apre a petalo: non piu' largo del collo appena sotto
    an=np.zeros(len(P),int);an[co]=ang(rb);rr=np.linalg.norm(o(P),axis=1);ri=np.full(n,np.nan)
    for j in range(n):
        z=co&(np.minimum((an-j)%n,(j-an)%n)<=1)&(so>-15)&(so<-5)
        if z.sum()>4:ri[j]=np.median(rr[z])
    if np.isfinite(ri).any():
        ri=np.where(np.isfinite(ri),ri,np.nanmedian(ri));z=co&(so>-5);lr=ri[an]*(1-.10*np.clip((so+5)/8,0,1));f=np.where(z&(rr>lr),lr/np.maximum(rr,1e-6),1.);v=o(P);P-=v*(1-f)[:,None]
    I=I[~via];print(id,'tolte',int(via.sum()),'collo',round(float(c[1]),1),'bordo',np.round([ym.min(),ym.max()],1),flush=True)
    us=np.unique(I);m=np.full(len(P),-1);m[us]=np.arange(len(us));rp.scrivi(id,H,P[us],N[us],U[us],w[us],m[I],None if X is None else X[us])
