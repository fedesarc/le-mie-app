// mette un "yield" tra le istruzioni di ogni arena, così si costruisce a fettine: node fette.cjs file…
const A=require('/opt/npm-tools/node_modules/acorn'),fs=require('fs');
for(const f of process.argv.slice(2)){let s=fs.readFileSync(f,'utf8');const t=A.parse(s,{ecmaVersion:'latest'}),ins=[];let n=0;
const corpo=(L,g)=>{L.forEach((q,i)=>{if(i&&!(q.type==='FunctionDeclaration'))ins.push([q.start,'yield;']);dentro(q)})},dentro=q=>{if(q.type==='BlockStatement')corpo(q.body);else if(/^For/.test(q.type)&&q.body.type==='BlockStatement'){corpo(q.body.body);if(q.body.body.length)ins.push([q.body.body[0].start,'yield;'])}};
const ogg=o=>{for(const p of o.properties)if(p.value?.type==='FunctionExpression'&&p.method){n++;if(!p.value.generator)ins.push([p.key.start,"*"]);corpo(p.value.body.body)}else console.log(f,'saltato',p.key?.name,p.value?.type)};
for(const q of t.body){if(q.type==='ExpressionStatement'&&q.expression.type==='CallExpression'&&q.expression.arguments[0]?.name==='ARENE3')ogg(q.expression.arguments[1]);if(q.type==='VariableDeclaration')for(const d of q.declarations)if(d.id.name==='ARENE3')ogg(d.init)}
ins.sort((a,b)=>b[0]-a[0]);for(const[i,x]of ins)s=s.slice(0,i)+x+s.slice(i);fs.writeFileSync(f,s);console.log(f,n,ins.length)}
