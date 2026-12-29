# occhi, vestiti di prima (solo pantaloni, cinta e scarponi, coi buchi chiusi) e scrittura
Fo=Tp[(po_>=21496)&(po_<24692)];uo,ivo=np.unique(Fo,return_inverse=True);El=np.zeros((len(uo),3))
_g=[]
for a_,s_,b_ in((21451,22221,23021),(23021,23791,24591)):
    q=Pi[a_:s_];A=np.c_[2*q,np.ones(len(q))];c_=np.linalg.lstsq(A,(q**2).sum(1),rcond=None)[0][:3];m=(uo>=a_)&(uo<b_);El[m]=nz(Pi[uo[m]]-c_);gi_=nz((Pi[s_:b_]-c_).mean(0));_g.append(gi_);print('occhio',gi_.round(2),c_.round(1),np.linalg.norm(q-c_,axis=1).mean().round(2))
for a_,b_,x_ in((21451,23021,3.12),(23021,24591,-3.12)):m=(uo>=a_)&(uo<b_);El[m]=nz(Ni[uo[m]]-np.array([x_,3.6,7.98]))
H['uman']=1;head={'nm':nM,'pezzi':[]};body=[];ln_=0
def agg(a):
    global ln_;b=np.ascontiguousarray(a).tobytes();o=ln_;b+=b'\0'*((4-len(b)%4)%4);body.append(b);ln_+=len(b);a=np.asarray(a);return[o,a.dtype.str[1:],int(a.size)]
def quattro(w):
    i4=np.argsort(-w,1)[:,:4];x=np.take_along_axis(w,i4,1);x/=x.sum(1,keepdims=True)+1e-9;y=np.round(x*255).astype(int);y[:,0]+=255-y.sum(1);return i4.astype(np.uint8),y.astype(np.uint8)
def pezzo(nome,P_,N_,I_,w_,m_=None,mn=None,**k):
    i4,w8=quattro(np.asarray(w_,float));d={'n':nome,'P':agg(np.round(P_*100).astype('<i2')),'N':agg(np.round(np.clip(nz(N_),-1,1)*127).astype('i1')),'I':agg(np.asarray(I_).astype('<u4')),'S':agg(i4),'W':agg(w8)}
    if m_ is not None:d['M']=[agg(np.round(np.clip(m_[:,i]*1200,-32767,32767)).astype('<i2')) for i in range(nM)]
    if mn is not None:d['Q']=[agg(np.round(np.clip(mn[:,i],-1.99,1.99)*63).astype('i1')) for i in range(nM)]
    for a_,b_ in k.items():d[a_]=agg(b_)
    head['pezzi'].append(d)
A_,F_=PEL;pezzo('pelle',A_[:,:3],A_[:,3:6],F_,A_[:,8:64],U=A_[:,6:8].astype('<f4'))
A_,F_=At,FTs;q=piano(A_[:,:3]);A_,F_,_s=taglia(A_,F_,q);k=np.round(A_[:,64]).astype(int).clip(0,len(Pi)-1);pezzo('testa',A_[:,:3],A_[:,3:6],F_,A_[:,8:64],MOR[k],nMo[k],U=A_[:,6:8].astype('<f4'))
AA=np.vstack([p_z[0][:,:64] for p_z in pezzi_]);o_=0;FF=[]
for a_,f in pezzi_:FF.append(f+o_);o_+=len(a_)
FF=np.vstack(FF);pezzo('vesti',AA[:,:3],AA[:,3:6],FF,AA[:,8:64],U=AA[:,6:8].astype('<f4'))
pezzo('peli',X_['P'],X_['N'],X_['F'],X_['w'],X_['m'],C=np.clip(X_['C'],0,255).astype('u1'),T=np.round(X_['T']*255).astype('u1'));pezzo('chioma',CH['P'],CH['N'],CH['F'],CH['w'],C=np.clip(CH['C'],0,255).astype('u1'),T=np.zeros(len(CH['P']),'u1'));pezzo('occhi',Pi[uo],El,ivo.reshape(-1,3),np.eye(56)[np.full(len(uo),3)],E=El.astype('<f4'))
hb=json.dumps(head).encode();hb+=b' '*((4-len(hb)%4)%4);import gzip as gz_;open(LOT+'bruno_u.gz','wb').write(gz_.compress(struct.pack('<I',len(hb))+hb+b''.join(body),9));print('gz KB',os.path.getsize(LOT+'bruno_u.gz')>>10)
# pantaloni
jj=kT.query(sP,k=5)[1];ck=c2p[jj].mean(1);teal=(vk!=2)&(ck[:,2]>ck[:,0]*1.0)&(ck.mean(1)>55);bra=sw[:,[4,5,6,7,8,9]].sum(1)+sw[:,20:52].sum(1);ve=(vk!=0)&(vk!=4)&(sP[:,1]<178.4)&~teal&(bra<.3);fk=ve[sI].sum(1)>=2;fk&=(sP[sI][:,:,1].max(1)<179.4)
_,iv_=np.unique(np.round(sP,2),axis=0,return_inverse=True);iv_=iv_.ravel();f_=sI[fk];gq=iv_[f_];nn_=iv_.max()+1;nc,lb_=sp.csgraph.connected_components(sp.coo_matrix((np.ones(len(gq)*2),(np.r_[gq[:,0],gq[:,1]],np.r_[gq[:,1],gq[:,2]])),(nn_,nn_)),False);cn=np.bincount(lb_[gq[:,0]],minlength=nc);kp=cn[lb_[gq[:,0]]]>400;f_=f_[kp]
# buchi: ogni anello di bordo corto si chiude con un ventaglio
e=np.stack([f_,np.roll(f_,-1,1)],2).reshape(-1,2);g=iv_[e];es=np.sort(g,1);ke=es[:,0]*nn_+es[:,1];_,ix,ct=np.unique(ke,return_inverse=True,return_counts=True);bo=(ct[ix.ravel()]==1)&(g[:,0]!=g[:,1]);sg=e[bo][:,::-1];AS=np.c_[sP,np.arange(n)];nu_F=[];nu_V=[];ch_=0
for L_,chi in anelli(AS,sg):
    lung=np.linalg.norm(np.diff(sP[L_],axis=0),axis=1).sum()
    if chi and lung<75:
        ch_+=1;c_=n+len(nu_V);nu_V.append(L_);nu_F+=[[L_[i],L_[(i+1)%len(L_)],c_] for i in range(len(L_))]
print('buchi chiusi',ch_)
eP=np.vstack([sP]+[sP[l].mean(0)-sN[l].mean(0)*.2 for l in nu_V]);eN=np.vstack([sN]+[nz(sN[l].mean(0)) for l in nu_V]);eU=np.vstack([sU]+[sU[l[0]][None] for l in nu_V]);eS=np.vstack([sS]+[sS[l[0]][None] for l in nu_V]);eW=np.vstack([sW]+[sW[l[0]][None] for l in nu_V]);eX=np.vstack([sX]+[sX[l[0]][None] for l in nu_V]);f_=np.vstack([f_]+([np.array(nu_F)] if nu_F else []))
uv_,Iw=np.unique(f_,return_inverse=True);H['nv']=len(uv_);H['ni']=int(Iw.size);hb=json.dumps(H).encode();hb+=b' '*((4-len(hb)%4)%4);pad=lambda x:x+b'\0'*((4-len(x)%4)%4)
open(LOT+'bruno.bin','wb').write(struct.pack('<I',len(hb))+hb+pad(np.round((eP[uv_]+eN[uv_]*.2)*80).astype('<i2').tobytes())+np.round(np.c_[eN[uv_],0*eN[uv_][:,:1]]*127).astype('i1').tobytes()+eU[uv_].astype('<u2').tobytes()+eS[uv_].tobytes()+eW[uv_].tobytes()+pad(Iw.astype('<u2' if len(uv_)<65536 else '<u4').tobytes())+eX[uv_].tobytes())
print('triangoli: pantaloni',len(f_),{d['n']:d['I'][2]//3 for d in head['pezzi']},'KB',ln_>>10,[os.path.getsize(LOT+f'bruno_{e}.webp')>>10 for e in('uc','um','uk','tc','tm','tk','vc','vm','vk')])
# controllo a occhio
def pz(P_,F_,c):return P_,F_,np.tile(np.array(c,float),(len(P_),1))
L_=[pz(PEL[0][:,:3],PEL[1],[205,160,140]),pz(At[:,:3],FTs[(piano(At[:,:3])[FTs]>0).any(1)],[205,165,145]),pz(CAN[0][:,:3],CAN[1],[80,130,125]),pz(GUA[0][:,:3],GUA[1],[80,45,38]),pz(eP[uv_],Iw.reshape(-1,3),[120,85,55]),(X_['P'],X_['F'],X_['C']*1.6),pz(Pi[uo],ivo.reshape(-1,3),[225,220,215])]
for p_z in pezzi_[2:] :
    if p_z is not GUA:L_.append(pz(p_z[0][:,:3],p_z[1],[90,30,25]))
L_.append((CH['P'],CH['F'],CH['C']*1.5));L_.append(pz(pezzi_[1][0][:,:3],pezzi_[1][1],[215,205,190]));o_=0;Fz=[];
for a_,f,c in L_:Fz.append(f+o_);o_+=len(a_)
Pz=np.vstack([a_ for a_,_,_ in L_]);Cz=np.vstack([c for *_,c in L_]);Fz=np.vstack(Fz)
v=[vedi(Pz,Fz,cx,205,185,a,m=800,col=Cz) for a in(0,.8,3.14)];cv2.imwrite('v.jpg',np.hstack(v)[:,:,::-1])
h9=np.array(H['dita'][1]['p'])[9];v=[vedi(Pz,Fz,cx,Lm[1][1]+4,44,a,m=700,col=Cz) for a in(0,.7)];g9=(Pz-0);sv=J[3][2];im=vedi(Pz,Fz,h9[0],h9[1],52,0,m=700,col=Cz);cv2.imwrite('w.jpg',np.hstack(v+[im])[:,:,::-1])
