p='tre-luoghi9.js';L=open(p).read().split('\n')
i=[k for k,l in enumerate(L) if l.startswith("  yield;for(let i=0;i<20;i++){yield;const x=-280+i*122")][0]
print(i+1,L[i+1][:60])
L[i]="""  yield;for(let i=0;i<20;i++){const x=-280+i*122+(i%2)*20,z=-350-(i%3)*150;if(Math.abs(x-900)<150)continue;yield;/* pietre vere di Comfy: tonda, gotica, croce celtica, spezzata; la scritta è incisa sulla faccia */
   const k=[0,1,3,2,0,3,1][i%7],[n,yt,zt,wt]=LAP[k],h=(k===2?172:128)+(i*7%4)*14,rz=(A.r()-.5)*.13,rx=(A.r()-.6)*.10,O=A.ogg(n,x,-7,z,h,(A.r()-.5)*.24,{rx,rz});O.updateMatrix();const P=A.posto(x,-3,z,O.rotation.y),W=40;let M=O.matrix.clone().scale(v3(1/h,1/h,1/h)).multiply(new T3.Matrix4().makeTranslation(0,yt*h,zt*h)),w=wt*h;
   if(k===2){/* la croce non ha posto per il nome: lastrina appoggiata al piede */P.m(G3.box(74,48,7,3),pi,0,3,zt*h+13,-.42);M=P.M.clone().multiply(new T3.Matrix4().compose(v3(0,3,zt*h+13),new T3.Quaternion().setFromEuler(new T3.Euler(-.42,0,0)),v3(1,1,1))).multiply(new T3.Matrix4().makeTranslation(0,24,4.4));w=64}"""
o=L[i+1]
a=o.index("const cv=mk(320,220)");o="   yield;const[a,b]=nm[i].split('/');"+o[a:]
o=o.replace("['☽','✝','','☠','✦'][k]","['☽','✝','','☠'][k]")
s=o.index("q.applyMatrix4(");e=o.index("yield;q.receiveShadow=true");o=o[:s]+"q.applyMatrix4(M);"+o[e:]
s=o.index("yield;for(let e=0;e<5;e++)Q.m(");e=o.index("yield;if(i%3===0)");o=o[:s]+o[e:]
s=o.index("yield;if(i%3===0){");e=o.index("else if(i%3===1)");o=o[:s]+"yield;if(i%3===1)"+o[e+len("else if(i%3===1)"):]
L[i+1]=o
s='\n'.join(L)
s=s.replace("'PROSSIMAMENTE'];","'PROSSIMAMENTE'],LAP=[['lapidea',.5,.09,.42],['lapideg',.45,.06,.40],['croceceltica',0,.17,0],['lapider',.52,.09,.40]];",1)
g=s.index("  // gufo sul ramo\n");e=s.index("\n",g+20)
s=s[:g]+"  // gufo sul ramo: gira piano la testa e tutto il corpo, ogni tanto bubola\n  yield;{const g=A.ogg('gufo',214,352,-588,92,.1);A.ogni(t=>{g.rotation.y=.1+Math.sin(t*.006)*.5;if((t|0)%900===0)A.suona(0,.8,300)})}"+s[e:]
open(p,'w').write(s)
