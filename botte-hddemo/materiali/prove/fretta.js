// node fretta.js : l'incontro parte prima che i lottatori siano scaricati: devono comunque essere quelli nuovi
const fs=require('fs');let s=fs.readFileSync('/home/claude/t/allena.js','utf8').replace("/botte-prova3d/'","/botte-hddemo/'").replace('bppprova3d_','bpphddemo_').replace("&&document.getElementById('p3m')","&&UI.scr==='menu'").replace('width:560,height:420','width:900,height:560');
const i=s.indexOf("await p.selectOption('[data-o=m]'");s=s.slice(0,i)+`
for(const[a,b]of[['zoe','otto'],['tex','tex'],['gelida','brace']]){await p.evaluate(([a,b])=>{const c=[a,b].map(i=>ROSTER.find(q=>q.id===i));modelloDi(c[0],0);window.L0=modelloDi(c[0],0).vecchio;UI.train(c,'ring')},[a,b]);
await p.waitForFunction(()=>UI.inGame&&UI.v?.pre===2&&UI.m.phase==='fight',null,{timeout:200000}).catch(e=>L('NON PARTE'));L(a,b,JSON.stringify(await p.evaluate(()=>[UI.scr,UI.inGame,!!window.L0,UI.v?.mod?.map(m=>[m.c.id,!!m.nuovo,!!m.uman,!!m.vecchio])])));await p.evaluate(()=>{UI.show('menu')});await p.waitForTimeout(3000)}
console.log('FINE');process.exit()})()`;s='let L0=0;'+s;
fs.writeFileSync('/home/claude/t/fretta_.js',s);require('/home/claude/t/fretta_.js');
