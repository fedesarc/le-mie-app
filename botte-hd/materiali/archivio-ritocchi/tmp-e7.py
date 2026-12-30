D='/home/claude/le-mie-app/botte-hd/web/js/'
def rep(n,a,b):
    s=open(D+n).read();assert a in s,(n,a);open(D+n,'w').write(s.replace(a,b,1))
rep('tre-luci.js',"118*s,x,{brace:1}","118*s,Math.sin(x)*.35,{brace:1}")
rep('tre-luoghi11.js',"for(let k=0;k<4;k++)P.m(SPESA.scatola((k*5+n)%16,12,5,8),m,-46,46+k*0,-60+k*22,0,Math.PI/2)};","};")
rep('tre-luoghi11.js',"(t*.45+i*52)%208;q.position.z=-356-u;q.scale.setScalar(u>200?(208-u)/8+.01:Math.min(1,u/8+.01))","(t*.25+i*24)%96;q.position.z=-366-u;q.scale.setScalar(clamp(Math.min(u,96-u)/8,.01,1)*.8)")
