# corpi.py id... : il corpo da scansioni (MHR) messo dentro ogni lottatore: giunture sue, pelle sotto i suoi vestiti -> corpi/<id>.npz
import torch,numpy as np,json,sys,os,time
from mhr import MHR
from scipy.spatial import cKDTree
import ripara as rp
torch.set_num_threads(2);os.makedirs('corpi',exist_ok=True)
m=MHR.from_files(device=torch.device('cpu'),lod=1);z=np.load('MHR/assets/rig.npz');jn=list(map(str,z['joint_names']));pn=list(map(str,z['parameter_names']));L=np.load('MHR/assets/lod1.npz');F=L['faces'].astype(int) if 'faces' in L else m.faces.numpy()
ze=lambda n:torch.zeros(1,n);v0,s0=m(ze(45),ze(204),ze(72));v0=v0[0].detach().numpy();nv=len(v0)
W=np.zeros((nv,127));[np.add.at(W,(np.arange(nv),L['skin_indices'][:,i]),L['skin_weights'][:,i]) for i in range(L['skin_weights'].shape[1])]
g=lambda *k:W[:,[i for i,x in enumerate(jn) if any(x.startswith(q) for q in k)]].sum(1)
DI=('thumb','index','middle','ring','pinky');mano=g(*[a+k for a in('l_','r_') for k in DI+('wrist',)]);testa=g('c_head','c_jaw','c_te','c_to','r_eye','l_eye');brl=g('l_uparm','l_lowarm');brr=g('r_uparm','r_lowarm');gam=g('l_upleg','l_lowleg','r_upleg','r_lowleg');pie=g('l_foot','l_ball','l_ta','l_su','l_tr','r_foot','r_ball','r_ta','r_su','r_tr')
ix=torch.tensor([jn.index(k) for k in('c_spine0','l_uparm','l_lowarm','l_wrist','r_uparm','r_lowarm','r_wrist','l_upleg','l_lowleg','l_foot','r_upleg','r_lowleg','r_foot','c_head')])
NL=['root_rx','spine_bend0','spine_bend1','neck_bend','head_bend'];lib=torch.tensor([1. if k in NL or any(q in k for q in('clavicle','uparm_r','elbow','upleg_r','knee_bend')) or k in('scale_shoulder_width','scale_uparms','scale_lowarms','scale_hip_width','scale_uplegs','scale_lowlegs','scale_spine_length') else 0. for k in pn[:204]])
peso=torch.tensor([3. if k=='scale_shoulder_width' else .02 if k.startswith('scale') else(6. if 'clavicle' in k else 3. if any(q in k for q in('spine','neck','head','root')) else .15) for k in pn[:204]])
wj=torch.tensor([.3,1.2,2.5,4,1.2,2.5,4,2.,3,3,2.,3,3.,.6])
def fa(id,giri=260):
    t0=time.time();H,P,N,U,w,I,X=rp.leggi(id,rp.O);J=np.array(H['J']);br=w[:,[4,5,6]+list(range(20,35))+[50]].sum(1),w[:,[7,8,9]+list(range(35,50))+[51]].sum(1);cl=np.where(br[0]>.5,1,np.where(br[1]>.5,2,0));ok=(w[:,3]<.5)
    # solo la faccia in fuori: superfici con normale concorde
    sg0=(jn and 1);lato=J[4][0]>J[7][0];A={1:brl if lato else brr,2:brr if lato else brl}
    if not lato:raise Exception('lato')
    tr_={c:np.flatnonzero(ok&(cl==c)) for c in(0,1,2)};KT={c:cKDTree(P[i]) for c,i in tr_.items()}
    vc=np.where(A[1]>.5,1,np.where(A[2]>.5,2,0));us=np.flatnonzero((mano<.05)&(testa<.05)&(pie<.3));us=us[np.random.RandomState(1).permutation(len(us))[:5000]];uc=vc[us]
    sh=torch.zeros(45,requires_grad=True);mp=torch.zeros(204,requires_grad=True);tr=torch.zeros(3,requires_grad=True);ls=torch.tensor(float(np.log(1.74)),requires_grad=True);tg=torch.tensor(np.stack([J[i] for i in(0,4,5,6,7,8,9,10,11,12,13,14,15,3)]),dtype=torch.float32)
    opt=torch.optim.Adam([{'params':[sh],'lr':.1},{'params':[mp],'lr':.03},{'params':[tr],'lr':.4},{'params':[ls],'lr':.004}]);ms=torch.cat([torch.ones(20),torch.zeros(25)])
    for g_ in range(giri):
        opt.zero_grad();v,s=m((sh*ms)[None],(mp*lib)[None],ze(72));e=torch.exp(ls);v=(v[0]+tr)*e;pj=(s[0][ix,:3]+tr)*e;ej=((pj-tg)**2).sum(1);l=(ej*wj).sum()*.06+(sh**2).sum()*.5+(torch.relu(sh.abs()-2.)**2).sum()*8+((mp*lib)**2*peso).sum()*6+(ls-np.log(1.74))**2*400
        if g_>=60:
            vn=v[us]
            if g_%8==4 or g_==60:
                x=vn.detach().numpy();nq=np.zeros((len(us),3));nn=np.zeros((len(us),3));va=v.detach().numpy();nb=rp.nz(np.stack([np.bincount(F.ravel(),np.repeat(np.cross(va[F[:,1]]-va[F[:,0]],va[F[:,2]]-va[F[:,0]])[:,k],3),nv) for k in range(3)],1))[us];good=np.zeros(len(us),bool)
                for c in(0,1,2):
                    k=uc==c;d,j=KT[c].query(x[k],k=12);jj=tr_[c][j];sc=d-6*(N[jj]*nb[k][:,None]).sum(2);b=sc.argmin(1);q=jj[np.arange(len(b)),b];nq[k]=P[q];nn[k]=N[q];good[k]=(N[q]*nb[k]).sum(1)>.3
                tq,tn,tk=torch.tensor(nq,dtype=torch.float32),torch.tensor(nn,dtype=torch.float32),torch.tensor(good,dtype=torch.float32)
            sd=((vn-tq)*tn).sum(1);l=l+((torch.relu(sd+.4).clamp(max=12)**2)*tk).mean()*30+((torch.relu(-sd-.8).clamp(max=10)**2)*tk).mean()*5
        l.backward();opt.step()
    sd=sd.detach().numpy()[good];v=v.detach().numpy();Jm=((s[0][:,:3]+tr)*e).detach().numpy();np.savez(f'corpi/{id}.npz',P=v,J=Jm,F=F,W=W.astype('f4'),jn=jn,UV=L['texcoords'],FU=L['texcoord_faces'],sh=sh.detach().numpy(),e=float(e))
    print(id,f'{time.time()-t0:.0f}s scala {float(e):.2f} giunture',ej.sqrt().detach().numpy().round(0).astype(int).tolist(),'fuori/dentro',np.quantile(sd,[.05,.5,.95]).round(1),'forma',np.abs(sh.detach().numpy()).max().round(1),flush=True)
if __name__=='__main__':
    for id in sys.argv[1:]:
        try:fa(id)
        except Exception as ex:print('KO',id,repr(ex)[:200],flush=True)
