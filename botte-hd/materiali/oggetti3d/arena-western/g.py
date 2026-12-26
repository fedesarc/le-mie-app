# terza prova: oggetti 3D al posto dei pezzi fatti a mano. Parte da luoghi10-prova2.js
import re
s=open('/home/claude/west/luoghi10-prova2.js').read()
def taglia(a,b,n):
    global s
    i=s.index(a);j=s.index(b,i);s=s[:i]+n+s[j:]
taglia("  // serbatoio dell'acqua su palafitte","  // rotolacampo: rimbalzano",open('/home/claude/west/pezzi.js').read())
taglia('  // --- edifici: assi vere','  // --- oggetti 3D:',open('/home/claude/west/case.js').read())
taglia('  // tavolati: ghiaione','  const lg=TX.m',open('/home/claude/west/monti.js').read())
s=s.replace('*300,700+Math.sin(t*.011)*26','*300,700+Math.sin(t*.011)*26').replace('700+Math.sin(t*.011)*26+i*40','860+Math.sin(t*.011)*26+i*40')
v="for(let i=0;i<30;i++)A.ciuffo(-420+A.r()*2640,0,-190-A.r()*220,18+A.r()*20,i%3?'#b09a58':'#8a8a4a')"
assert v in s
s=s.replace(v,"{const E=[];for(let i=0;i<46;i++){const k=i%5<3?i%2:2+i%2,z=i<30?-185-A.r()*190:-620-A.r()*620,h=(k<2?26+A.r()*24:24+A.r()*20)*(i<30?1:1.9),x=-620+A.r()*3040;if(i>=30&&x>-380&&x<2160&&z>-1050)continue;E.push([x,-2,z,h,k,(A.r()-.5)*.8])}A.erbe(E)}")
s=s.replace('A.gr(0,34,-210-i*66)','A.gr(0,34,-130-i*27)')
a=s.index("L=[];for(let k=0;k<40;k++){const r=17+");b=s.index("rt.push(",a)
s=s[:a]+"q=new T3.Mesh(OG3.ritaglio(4,64,1).translate(0,-32,0),OG3.foglio().m);q.castShadow=true;g.add(q);"+s[b:]
open('/home/claude/pw2/js/tre-luoghi10.js','w').write(s)
