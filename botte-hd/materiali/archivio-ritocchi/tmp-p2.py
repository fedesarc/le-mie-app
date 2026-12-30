D='/home/claude/le-mie-app/botte-hd/web/js/'
def rep(n,a,b):
    s=open(D+n).read();assert a in s,(n,a[:70]);open(D+n,'w').write(s.replace(a,b,1))
rep('tre-luoghi3.js',"yield;A.ogg('barca',1262,-14,-800,92,-.45);","yield;A.ogg('torretta',1205,-10,-690,410,-.35);yield;A.ogg('barcalegno',690,-10,-560,92,.1);")
s=open(D+'tre-luoghi6.js').read();i=s.index("  // base: cupole a spicchi con telaio");s=s[:i]+"  yield;A.ogg('trivella',655,H(655,-540)-4,-540,350,.2);\n"+s[i:];open(D+'tre-luoghi6.js','w').write(s)
