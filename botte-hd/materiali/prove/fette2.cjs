// yield tra le istruzioni di alcuni metodi: node fette2.cjs file Classe metodo,metodo
const A=require('/opt/npm-tools/node_modules/acorn'),fs=require('fs');const[,,f,C,M]=process.argv,V=M.split(',');let s=fs.readFileSync(f,'utf8');const t=A.parse(s,{ecmaVersion:'latest'}),ins=[];
const corpo=L=>L.forEach((q,i)=>{if(i&&q.type!=='FunctionDeclaration')ins.push([q.start,'yield;']);dentro(q)}),dentro=q=>{if(!q)return;if(q.type==='BlockStatement')corpo(q.body);else if(/^For/.test(q.type))dentro(q.body);else if(q.type==='IfStatement'){dentro(q.consequent);dentro(q.alternate)}};
for(const q of t.body)if(q.type==='ClassDeclaration'&&q.id.name===C)for(const m of q.body.body)if(V.includes(m.key.name)){if(!m.value.generator)ins.push([m.key.start,'*']);corpo(m.value.body.body);console.log(m.key.name,'ok')}
ins.sort((a,b)=>b[0]-a[0]);for(const[i,x]of ins)s=s.slice(0,i)+x+s.slice(i);fs.writeFileSync(f,s);console.log(ins.length)
