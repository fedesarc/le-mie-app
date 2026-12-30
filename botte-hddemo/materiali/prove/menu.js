const fs=require('fs');let s=fs.readFileSync('/home/claude/t/allena.js','utf8').replace("/botte-prova3d/'","/botte-hddemo/'").replace('bppprova3d_','bpphddemo_').replace("&&document.getElementById('p3m')","&&UI.scr==='menu'").replace('width:560,height:420','width:900,height:560');
const i=s.indexOf("await p.selectOption('[data-o=m]'");s=s.slice(0,i)+`
const shot=n=>p.screenshot({path:'/home/claude/t/'+n+'.png',timeout:150000}).catch(e=>L('no foto',n));
L('menu',await p.evaluate(()=>[document.querySelectorAll('.heads button').length,[...document.querySelectorAll('.heads button b')].map(b=>b.textContent),!!document.getElementById('p3m'),ROSTER.length]));
await p.evaluate(()=>document.querySelectorAll('.heads button')[0].click());await p.waitForTimeout(12000);await shot('m1');L('dopo click',await p.evaluate(()=>UI.scr));
await p.evaluate(()=>{UI.train(['bruno','nives'].map(i=>ROSTER.find(q=>q.id===i)),'western')});
await p.waitForFunction(()=>UI.inGame&&UI.v?.pre===2&&UI.m.phase==='fight',null,{timeout:300000}).catch(e=>L('NON PARTE'));await p.evaluate(()=>{UI.cfg.ctrl[0]=.9});await p.waitForTimeout(20000);await shot('m2');
L('partita',JSON.stringify(await p.evaluate(()=>[UI.inGame,TRE.attivo(),UI.v.mod?.map(m=>[m.c.id,!!m.moto,!!m.uman]),[...LN3.d.keys()],[...Prova3.err]])));console.log('FINE');process.exit()})()`;
fs.writeFileSync('/home/claude/t/menu_.js',s);require('/home/claude/t/menu_.js');
