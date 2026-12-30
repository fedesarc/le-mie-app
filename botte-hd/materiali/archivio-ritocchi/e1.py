from ed import F
o=F('tre-ogg.js')
o.r("m.userData.fisso=1;return{g,g2,m,","m.userData.fisso=1;const f=this.fin[n];if(f){m.roughness=f[0];m.metalness=f[1];m.envMapIntensity=f[2]||1}return{g,g2,m,")
o.r("const OG3={c:{},","const OG3={c:{},/* finitura: ruvidezza, metallo, riflessi */fin:{armatura:[.38,.72,1.5],cannone:[.5,.35,1.1],trono:[.5,.25,1.1],forziere:[.5,.3,1.1]},")
o.w()
c=F('tre-luoghi6.js') if 0 else None
import glob
for n in ('tre-luoghi5.js','tre-luoghi7.js'):
    f=F(n)
    if 'const arm=(x,z,ry,k)=>' in f.t:
        i=f.uno("const arm=(x,z,ry,k)=>");e=f.t.index("arm(330,-530,.2,0)",i);f.t=f.t[:i]+"const arm=(x,z,ry)=>A.ogg('armatura',x,-2,z,352,ry);"+f.t[e:]
        i=f.uno("const s1=sch(82,170,150)") if 0 else f.uno("const sch=(w,h,b)=>forma(");e=f.t.index("A.punto(900,300,-380,'#ffc27a'",i);f.t=f.t[:i]+"A.ogg('trono',900,49,-572,372,0);"+f.t[e:]
        f.r(",ve=tessuto('#9a1030',46),os=tk('#241015',.4)","")
    if "const can=x=>{" in f.t:
        i=f.uno("const can=x=>{");e=f.t.index("const X=x+100,Z=-296,r=12.5",i);f.t=f.t[:i]+"const can=x=>{A.ogg('cannone',x,-1,-300,104,Math.PI/2+.12);"+f.t[e:]
    f.w()
