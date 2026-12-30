import re
p='js/tre-luoghi9.js';s=open(p).read()
s=re.sub(r"LAP=\[\[.*?\]\];","LAP=[['lapidea',.017,.078,.017,.42,.5,0],['lapideg',-.016,.082,.061,.33,.45,0],['croceceltica',0,0,.21,0,0,0],['lapider',.725,-.014,.078,.40,.52,.42]];",s,count=1)
s=s.replace("[n,yt,zt,wt]=LAP[k]","[n,fa,fb,fc,wt,yt,dr]=LAP[k]").replace("(A.r()-.5)*.24,{rx,rz});O.updateMatrix()","(A.r()-.5)*.24+dr,{rx,rz});O.updateMatrix()").replace("O.rotation.y),W=40;","O.rotation.y-dr),W=40;")
s=s.replace("multiply(new T3.Matrix4().makeTranslation(0,yt*h,zt*h)),w=wt*h;","multiply(new T3.Matrix4().compose(v3(0,yt*h,(fb*yt+fc+.004)*h),new T3.Quaternion().setFromEuler(new T3.Euler(Math.atan(fb),-Math.atan(fa),0,'YXZ')),v3(1,1,1))),w=wt*h;")
s=s.replace("zt*h+13","fc*h+9").replace("STM*s,x)","0,x)")
s=re.sub(r"A\.ogg\('stella',x,H\(x,z\)\+2,z,[^)]*\)","{const g=A.gr(x,H(x,z)+7,z),o=A.ogg('stella',0,0,40*s,80*s,0,{rx:-Math.PI/2});g.add(o);g.rotation.y=x}",s)
s=s.replace("for(const[x,z,s]of[[1040,-330,1],[560,-350,1.1],[1260,-350,.8]]){const","for(const[x,z,s]of[[1040,-330,1],[560,-350,1.1],[1260,-350,.8]]){const")
open(p,'w').write(s)
