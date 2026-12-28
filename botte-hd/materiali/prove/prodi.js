// prova dei mestieri senza disegno: nessun errore, equilibrio tra tutti
require('./shot.js')(async p=>{p.setDefaultTimeout(0);console.log(await p.evaluate(()=>{window.__stop=1;const out=[];out.push('err mov '+movErrori().join());
 const cn=[...ROSTER],W={},N={};const t0=performance.now();
 for(let i=0;i<cn.length;i++)for(let j=0;j<cn.length;j++){if(i===j)continue;const m=new Match({chars:[cn[i],cn[j]],teamOf:[0,1],time:60,rounds:1,seed:i*97+j*13+5});let n=0;while(!m.over&&n++<9000)m.step([aiInput(m,m.fs[0],.7),aiInput(m,m.fs[1],.7)]);const a=cn[i].id,b=cn[j].id;N[a]=(N[a]||0)+1;N[b]=(N[b]||0)+1;if(m.winner>=0){const w=m.winner?b:a;W[w]=(W[w]||0)+1}for(const f of m.fs)if(!isFinite(f.x+f.y+f.hp+f.mp))out.push('NaN '+a+b)}
 out.push((performance.now()-t0|0)+'ms');out.push(cn.map(c=>[c.id,Math.round((W[c.id]||0)/N[c.id]*100)]).sort((a,b)=>b[1]-a[1]).map(q=>q.join(' ')).join(', '));return out.join('\n')}))},{wait:3000});
