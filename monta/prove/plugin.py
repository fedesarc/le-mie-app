import json,numpy as np,subprocess,time,glob,os
import sys,tempfile; B=(sys.argv[1] if len(sys.argv)>1 else '/tmp/vh'); H=[p for n in ('monta-plugin','monta-plugin.exe') for p in glob.glob(B+'/**/'+n,recursive=True) if os.path.isfile(p)][0]; P=os.path.dirname(glob.glob(B+'/**/adelay.vst3',recursive=True)[0])+'/'; TI=os.path.join(tempfile.gettempdir(),'i.f32'); TO=os.path.join(tempfile.gettempdir(),'o.f32')
def el(p): q=subprocess.run([H,'elenca',P+p+'.vst3'],capture_output=True,text=True); return json.loads(q.stdout.strip().split('\n')[-1])
fs=48000; r=np.random.default_rng(1)
def f(plug,uid,x,*a):
    x.astype('<f4').tofile(TI); s=time.time(); q=subprocess.run([H,'applica',f'{P}{plug}.vst3',uid,TI,TO,str(x.shape[1]),'48000',*a],capture_output=True,text=True)
    if q.returncode: return f'{q.returncode} {q.stderr.strip()[-120:]}'
    return np.fromfile(TO,'<f4').reshape(-1,x.shape[1]), time.time()-s
j=el('adelay'); print([(x['nome'],x['tipo'],x.get('ingressi'),x.get('finestra')) for x in j],[(p['id'],p['nome'],p['base'],p['scala'][:3]) for p in j[0]['par']])
imp=np.zeros((fs*2,2)); imp[100]=1
for p in j[0]['par']:
    o=f('adelay',j[0]['uid'],imp,'--par',f"{p['id']}=0.5"); print(p['nome'],o if isinstance(o,str) else int(np.argmax(np.abs(o[0][:,0]))))
m={x['nome']:x for x in el('mda-vst3')}; n=r.standard_normal((fs*3,2))*.1
for k in m:
    if m[k].get('ingressi',0)<1: continue
    o=f('mda-vst3',m[k]['uid'],n); print(k.replace('mda ',''), o if isinstance(o,str) else (round(float(np.sqrt((o[0]**2).mean())),3),'ok' if np.isfinite(o[0]).all() else 'ROTTO'),end=' | ')
k=[k for k in m if 'Limiter' in k or 'Dynamics' in k][0]; print(); print(k,json.dumps(m[k]['par'][0])[:220])
for c in (1,6,12): o=f('mda-vst3',m[k]['uid'],r.standard_normal((fs,c))*.1); print(c,'canali:',o if isinstance(o,str) else o[0].shape)
