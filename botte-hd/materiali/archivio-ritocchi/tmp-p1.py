import re
D='/home/claude/le-mie-app/botte-hd/web/js/'
def rep(n,a,b):
    s=open(D+n).read();assert a in s,(n,a[:70]);open(D+n,'w').write(s.replace(a,b,1))
def cut(n,a,b,r):
    s=open(D+n).read();i=s.index(a);e=s.index(b,i);open(D+n,'w').write(s[:i]+r+s[e:])
# piazza
cut('tre-luoghi4.js',"yield;A.cosa('banchettov',250,-450,300)","\n","yield;for(const[n,x,z,h,r]of[['bancov',250,-450,330,0],['bancoform',1560,-450,330,.1],['bancopesce',-170,-420,330,.2],['bancov',2010,-420,330,-.35],['bancoform',-600,-470,330,.3],['bancopesce',2430,-470,330,-.3]]){yield;A.ogg(n,x,-2,z,h,r)}")
# cimitero
s=open(D+'tre-luoghi9.js').read()
for a,b in(("A.quadro('alberomorto',60,-18,-600,780,0,{sfuma:1})","A.ogg('alberoc',60,-18,-600,780,0)"),("A.quadro('alberomorto',1815,-18,-620,820,0,{sfuma:1,gira:1})","A.ogg('alberoc',1815,-18,-620,820,2.6)"),("A.quadro('alberomorto',-360,-18,-960,820,0,{sfuma:1,gira:1})","A.ogg('alberoc',-360,-18,-960,820,1.4)"),("A.quadro('alberomorto',2260,-18,-960,800,0,{sfuma:1})","A.ogg('alberoc',2260,-18,-960,800,.5)"),("A.ogg('gufo',177,396,-588,92,.1)","A.ogg('gufo',294,476,-600,92,-.1)")):
    assert a in s,a;s=s.replace(a,b,1)
s=s.replace("  // gufo sul ramo","  yield;for(const[x,r]of[[610,.35],[1205,-.35]]){yield;A.ogg('angelo',x,-6,-560,300,r)}\n  // gufo sul ramo",1)
i=s.index("  yield;const al=[];yield;for(let i=0;i<34;i++)");e=s.index("\n",i)
s=s[:i]+"  yield;for(let i=0;i<20;i++){yield;const x=-300+i*126+A.r()*50,z=-540-A.r()*320,h=230+A.r()*300;if(x>520&&x<1200&&i%2)continue;A.ogg('alga',x,H(x,z)-8,z,h,A.r()*6,{onda:.13,poi:q=>q.material.color.setRGB(1.5,1.2,1)})}"+s[e:]
open(D+'tre-luoghi9.js','w').write(s)
# giungla
cut('tre-luoghi7.js',"yield;for(let i=0;i<70;i++){yield;const x=-420+A.r()*2640","\n","yield;for(let i=0;i<22;i++){yield;const x=-400+i*122+A.r()*50,z=-250-A.r()*330;if(Math.abs(x-900)<240)continue;yield;A.ogg('piantagiu',x,-3,z,58+A.r()*62,A.r()*6)}")
# vulcano
rep('tre-luoghi10.js',"['massovulc2',-330,-900,330,0],['massovulc2',2130,-900,340,1],","")
rep('tre-luoghi10.js',"['massovulc1',760,-820,120,0],['massovulc1',1120,-900,150,1],","")
rep('tre-luoghi10.js',"for(const[x,z,h,r]of[[545,-600,150,.2]","for(const[n,x,z,h,r]of[['guglialava',-330,-900,440,.3],['guglialava',2130,-900,440,-.3],['massolava',735,-820,150,.2],['massolava',1130,-900,170,-.4],['massolava',430,-430,80,.3],['dinosauro',930,-700,330,0]]){yield;A.ogg(n,x,-54,z,h,r,n==='dinosauro'?{}:{brace:1})}yield;for(const[x,z,h,r]of[[545,-600,150,.2]")
p='/home/claude/t/pacchi3d.py';t=open(p).read()
t=t.replace("tavolobar lampione2'","tavolobar lampione2 bancov bancoform bancopesce'").replace("massovulc4 basalto'","massovulc4 basalto massolava guglialava dinosauro'").replace("pesced tarta'","pesced tarta alga'").replace("lapider gufo'","lapider gufo alberoc angelo'").replace("orango felcione anfora'","orango felcione anfora piantagiu'").replace("pattinof fenicottero'","pattinof fenicottero torretta barcalegno'").replace("modulo solarif'","modulo solarif trivella'")
open(p,'w').write(t)
