# Fisico di Bruno su un corpo da scansioni (MHR, Meta, Apache 2.0): misure da militare, giunture al posto di quelle del gioco
import torch,numpy as np,json,struct,trimesh,sys
from mhr import MHR
torch.set_num_threads(4);U=1.74
b=open('orig/bruno.bin','rb').read();H=json.loads(b[4:4+struct.unpack('<I',b[:4])[0]]);J=np.array(H['J']);viso=np.array(H['viso'])
m=MHR.from_files(device=torch.device('cpu'),lod=1);z=np.load('MHR/assets/rig.npz');jn=list(z['joint_names']);pn=list(z['parameter_names']);F=m.faces.numpy() if hasattr(m.faces,'numpy') else np.load('MHR/assets/lod1.npz')['faces']
ze=lambda n:torch.zeros(1,n);v0,s0=m(ze(45),ze(204),ze(72));v0=v0[0].detach().numpy();J0=s0[0,:,:3].numpy()
L=np.load('MHR/assets/lod1.npz');W=np.zeros((len(v0),127));[np.add.at(W,(np.arange(len(v0)),L['skin_indices'][:,i]),L['skin_weights'][:,i]) for i in range(L['skin_weights'].shape[1])]
g=lambda *k:W[:,[i for i,x in enumerate(jn) if any(x.startswith(q) for q in k)]].sum(1)
def misura(v,ids_mask,p,n):
    f=F[ids_mask[F].all(1)];s=trimesh.intersections.mesh_plane(trimesh.Trimesh(v,f,process=False),n,p);return np.linalg.norm(s[:,0]-s[:,1],axis=1).sum()
tor=g('c_spine','root','l_clav','r_clav')>.5;ja=lambda k:J0[jn.index(k)]
def segm(a,b,t,mask,w=1.2):
    A,B=ja(a),ja(b);u=(B-A)/np.linalg.norm(B-A);p=A+(B-A)*t;d=(v0-p)@u;i=np.flatnonzero((np.abs(d)<w)&mask);return i,p,u
br=g('l_uparm')>.6;av=g('l_lowarm','l_wrist_twist')>.6;co_=g('l_upleg')>.6;po=g('l_lowleg')>.6;ne=g('c_neck')>.5
AN={'petto':((np.abs(v0[:,1]-126)<1.2)&tor&(np.abs(v0[:,0])<20),np.array([0,126,0.]),[0,1,0],tor),'vita':((np.abs(v0[:,1]-107)<1.2)&tor,np.array([0,107,0.]),[0,1,0],tor)}
for k,(a,b_,t,ms) in dict(bicipite=('l_uparm','l_lowarm',.55,br),avambraccio=('l_lowarm','l_wrist',.25,av),polso=('l_lowarm','l_wrist',.93,av|(g('l_wrist')>.3)),coscia=('l_upleg','l_lowleg',.4,co_),polpaccio=('l_lowleg','l_foot',.3,po),collo=('c_neck','c_head',.5,g('c_neck','c_head','c_spine3')>.5)).items():
    i,p,u=segm(a,b_,t,ms);q=np.zeros(len(v0),bool);q[i]=1;AN[k]=(q,p,u,ms)
base={k:misura(v0,ms,p,n) for k,(q,p,n,ms) in AN.items()};print('misure base cm',{k:round(x,1) for k,x in base.items()})
# misure volute: militare allenato, riportate alla statura del modello
VO=dict(petto=113,vita=88,bicipite=39.5,avambraccio=31.5,polso=19,coscia=59,polpaccio=39,collo=43.5)
ix=torch.tensor([jn.index(k) for k in('c_spine0','l_uparm','l_lowarm','l_wrist','r_uparm','r_lowarm','r_wrist','l_upleg','l_lowleg','l_foot','r_upleg','r_lowleg','r_foot','c_head','c_neck','l_eye','r_eye')]);tg=torch.tensor(np.vstack([np.stack([J[i] for i in(0,4,5,6,7,8,9,10,11,12,13,14,15)])/U,[[.69,153.2,4.2],[.69,143.7,1.2],[4.0,162.0,11.2],[-3.1,161.9,11.2]]]),dtype=torch.float32);wj=torch.tensor([0,.25,.5,.7,.25,.5,.7,5,3,2,5,3,2.,6,4,2,2])
sh=torch.zeros(45,requires_grad=True);mp=torch.zeros(204,requires_grad=True);tr=torch.zeros(3,requires_grad=True)
lib=np.zeros(204);nomi_l={'root_rx':.2,'spine_bend0':1,'spine_bend1':1,'neck_bend':1,'head_bend':1,}
for i,k in enumerate(pn[:204]):
    if k in nomi_l or('clavicle' in k) or('uparm_r' in k) or('elbow' in k) or('upleg_r' in k) or('knee_bend' in k):lib[i]=1
    if k in('scale_shoulder_width','scale_uparms','scale_lowarms','scale_hip_width','scale_uplegs','scale_lowlegs','scale_spine_length'):lib[i]=1
lib=torch.tensor(lib,dtype=torch.float32);peso=torch.tensor([12. if k=='scale_shoulder_width' else .02 if k.startswith('scale') else(9. if 'clavicle' in k else 3. if 'spine' in k or 'neck' in k or 'head' in k or 'root' in k else .15) for k in pn[:204]])
opt=torch.optim.Adam([{'params':[sh],'lr':.08},{'params':[mp],'lr':.02},{'params':[tr],'lr':.2}])
rq={k:torch.tensor(np.flatnonzero(a[0])) for k,a in AN.items()};lat=lambda v,i,k:None
def raggio(v,k,s):
    q=rq[k];p=v[q]
    if k in('petto','vita'):c=p.mean(0);d=(p-c)[:,[0,2]].norm(dim=1)
    else:
        a,b_={'bicipite':('l_uparm','l_lowarm'),'avambraccio':('l_lowarm','l_wrist'),'polso':('l_lowarm','l_wrist'),'coscia':('l_upleg','l_lowleg'),'polpaccio':('l_lowleg','l_foot'),'collo':('c_neck','c_head')}[k];A=s[jn.index(a),:3];B=s[jn.index(b_),:3];u=(B-A)/(B-A).norm();e=p-p.mean(0);e=e-(e@u)[:,None]*u;d=e.norm(dim=1)
    return d.mean()
v,s=m(ze(45),ze(204),ze(72));r0={k:raggio(v[0],k,s[0]).item() for k in AN}
fv=lambda y,w:torch.tensor(np.flatnonzero((np.abs(v0[:,1]-y)<1.5)&tor&(np.abs(v0[:,0])<w)&(v0[:,2]>3)))
fp,fa,fb=fv(128,12),fv(113,7),fv(104,7);dl=torch.tensor(np.flatnonzero((np.abs(v0[:,1]-122)<2)&tor&(np.abs(v0[:,0])>13)));dw=torch.tensor(np.flatnonzero((np.abs(v0[:,1]-107)<2)&tor&(np.abs(v0[:,0])>11)))
for g_ in range(420):
    opt.zero_grad();v,s=m((sh*torch.cat([torch.ones(20),torch.zeros(20),torch.ones(5)*0]))[None],(mp*lib)[None],ze(72));v,s=v[0]+tr,s[0];pj=s[ix,:3]+tr;ej=((pj-tg)**2).sum(1);em=sum(((raggio(v,k,s)/r0[k]*base[k]/VO[k]-1)*w_)**2 for k,w_ in dict(petto=14,vita=9,bicipite=10,avambraccio=9,polso=5,coscia=3,polpaccio=3,collo=4).items())
    l=(ej*wj).sum()*.25+em*40+torch.relu(v[fa,2].mean()-v[fp,2].mean()+4.2)**2*3+torch.relu(v[fb,2].mean()-v[fp,2].mean()+4.6)**2*3+torch.relu(v[dw,0].abs().mean()-v[dl,0].abs().mean()+4.6)**2*3+(sh**2).sum()*.30+(torch.relu(sh.abs()-2.2)**2).sum()*6+((mp*lib)**2*peso).sum()*6;l.backward();opt.step()
    if g_%140==139:print(g_,round(l.item(),2),'giunture',ej.sqrt().detach().numpy().round(1))
v=v.detach().numpy();s=s.detach().numpy();print('misure',{k:round(float(raggio(torch.tensor(v),k,torch.tensor(s))/r0[k]*base[k]),1) for k in AN});print('forma',sh.detach().numpy()[:20].round(1));print({pn[i]:round(float(mp[i]),2) for i in range(204) if lib[i] and abs(mp[i])>.03})
np.savez('fisico.npz',P=v*U,J=(s[:,:3]+tr.detach().numpy())*U,Rq=s[:,3:7],F=F,W=W.astype('f4'),jn=jn,UV=L['texcoords'],FU=L['texcoord_faces'],par=mp.detach().numpy(),sh=sh.detach().numpy())
