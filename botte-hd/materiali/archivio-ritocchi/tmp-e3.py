import re
D='/home/claude/le-mie-app/botte-hd/web/js/'
def f(n,L):
    s=open(D+n).read()
    for a,b in L:
        assert s.count(a)>=1,(n,a[:60]);s=s.replace(a,b)
    open(D+n,'w').write(s)
s=open(D+'tre-luoghi5.js').read()
i=s.index("yield;for(const x of[490,1660]){yield;const P=A.posto(x,0,-212)");e=s.index("yield;A.lume(x,150,-150,",i)
s=s[:i]+"yield;for(const[x,r]of[[490,.42],[1660,.30]]){yield;A.ogg('distributore',x,-2,-222,226,r,{luce:{s:[.45,.8],y:[.35,.95],k:.35,c:'#eaf4ff'}});"+s[e:]
s=s.replace("A.ogg('leone',900-412,75,-472,176,.35,{sost:'forziere'})","A.ogg('leone',900-412,66,-472,214,.45)").replace("A.ogg('leone',900+412,75,-472,176,-.35,{sost:'forziere'})","A.ogg('leone',900+412,66,-472,214,-.2)")
s=s.replace("yield;A.ogg('banco2',1470,-1,-292,176,0);","yield;A.ogg('banco2',1470,-1,-292,176,0);yield;A.ogg('verdure',545,-1,-268,84,-.2);yield;A.ogg('verdure',1262,-1,-275,80,.7);",1)
open(D+'tre-luoghi5.js','w').write(s)
s=open(D+'tre-luci.js').read()
i=s.index("braciere(x,z,s=1,o={}){");e=s.index("this.fuoco(x,94*s",i)
s=s[:i]+"braciere(x,z,s=1,o={}){this.ogg('braciere',x,-2,z,118*s,x,{brace:1});"+s[e:]
open(D+'tre-luci.js','w').write(s)
