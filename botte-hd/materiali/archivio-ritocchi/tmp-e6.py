import re
D='/home/claude/le-mie-app/botte-hd/web/js/'
s=open(D+'tre-ogg.js').read()
i=s.index("/* ondeggia nella corrente: onda");
s=s[:i]+"/* si muove di suo: pesci che scodano, tartaruga che rema. v = GLSL sul vertice, f = fase, k = nome */if(o.moto){const mo=o.moto,uF={value:mo.f||0};M=m.clone();M.userData={fisso:1};M.onBeforeCompile=s=>{s.uniforms.uOn=ORO.v;s.uniforms.uFa=uF;s.vertexShader='uniform float uOn,uFa;\\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\\n{'+mo.v+'}')};M.customProgramCacheKey=()=>'moto'+mo.k}"+s[i:]
open(D+'tre-ogg.js','w').write(s)
s=open(D+'tre-luoghi9.js').read()
i=s.index("  yield;const liv=[(g)=>");e=s.index("  yield;const N=QUAL.aria?18:9,pe=[]")
print(s[i:e].count('\n'), s[i:e][-900:])
s=s[:i]+"""  yield;const SCO='float u=clamp(.42-position.x*%L,0.,1.);transformed.z+=sin(uOn*.34+uFa+position.x*%L*4.2)*.26*u*u;',PE=[['pescea',1.79,40],['pesceb',2.4,34],['pescec',1.47,50],['pesced',2.34,31]],pes=(k,s)=>{const g=A.gr(),B=new T3.Group(),[n,w,h]=PE[k],H1=h*s;g.add(B);const o=A.ogg(n,0,-H1/2,0,H1,0,{moto:{k:n,f:A.r()*6,v:SCO.replaceAll('%L',(1/w).toFixed(3))},poi:q=>{q.castShadow=false;q.material.color.setRGB(1.75,1.12,1.05)}});B.add(o);return{g,B}};
"""+s[e:]
s=re.sub(r"p\.C\.rotation\.y=Math\.sin\(k-1\)\*\.55;p\.W\.forEach\(\(\[w,e\]\)=>w\.rotation\.y=e\*\([^;]*?\)\)\}\)\)","}))",s)
s=s.replace(";p.C.rotation.y=Math.sin(t*.4+i)*.6}))","}))")
i=s.index("  yield;{const g=A.gr(),gu=smalto('#6a7a34'");e=s.index("\n",i)
s=s[:i]+"""  yield;{const g=A.gr(),q=new T3.Group();q.quaternion.setFromRotationMatrix(new T3.Matrix4().makeBasis(v3(0,0,1),v3(1,0,0),v3(0,1,0)));g.add(q);q.add(A.ogg('tarta',0,-75,0,150,0,{moto:{k:'tarta',v:'float a=max(abs(position.x)-.20,0.),r=sin(uOn*.06-a*1.6);transformed.z+=r*a*1.1*(position.y>.4?1.:.45);transformed.y+=cos(uOn*.06)*a*.25;'},poi:o=>{o.castShadow=false;o.material.color.setRGB(1.7,1.15,1.05)}}));yield;A.ogni(t=>{const a=t*.0036,f=u=>[900+Math.cos(u)*760,560+Math.sin(u*3)*50,-760+Math.sin(u)*220],p=f(a),n=f(a+.02);g.position.set(...p);g.rotation.order='YZX';g.rotation.y=Math.atan2(-(n[2]-p[2]),n[0]-p[0]);g.rotation.z=Math.atan2(n[1]-p[1],Math.hypot(n[0]-p[0],n[2]-p[2]));/* si inclina verso chi guarda: si vede il guscio */g.rotation.x=(n[0]>p[0]?1:-1)*.75})}"""+s[e:]
i=s.index("yield;A.erbe(Array.from({length:46}");e=s.index("yield;const pi=TX.m('roccia','#8f96a0'",i);s=s[:i]+s[e:]
open(D+'tre-luoghi9.js','w').write(s)
p='/home/claude/t/pacchi3d.py';t=open(p).read();t=t.replace("stella acropora'","stella acropora pescea pesceb pescec pesced tarta'");open(p,'w').write(t)
