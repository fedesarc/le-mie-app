D='/home/claude/le-mie-app/botte-hd/web/js/'
def rep(n,a,b,c=1):
    s=open(D+n).read();assert a in s,(n,a);open(D+n,'w').write(s.replace(a,b,c))
rep('tre-arene.js',"fo:{","fo:{prato:['#4e5027',2.2,.35],sentiero:['#413b38',2.2,.8],")
rep('tre-arene.js'," sp(g,n,k,a,r=2,c){"," sp(g,n,k,a,r=2,c){",1)
rep('tre-arene.js',"this.p[k](c.getContext(","this.p[{prato:'erba',sentiero:'terra'}[k]||k](c.getContext(")
rep('tre-luoghi9.js',"const er=TX.m('erba','#3a5a34',null,{s:260,b:4});yield;A.pav(er);yield;A.m(G3.pia(5200,270),TX.m('terra','#6a5c4c',null,{s:300,b:4}),900,1.4,10,-Math.PI/2);","""const er=TX.m('prato','#4a5230',null,{s:300,b:3,r:.95});yield;A.pav(er);yield;{/* il sentiero si perde nell'erba con un bordo frastagliato */const st=TX.m('sentiero','#5e4f42',null,{s:301,b:3,r:.9});st.transparent=true;st.onBeforeCompile=s=>{s.vertexShader='varying vec2 vSe;\\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\\nvSe=position.xz;');s.fragmentShader='varying vec2 vSe;\\n'+s.fragmentShader.replace('#include <map_fragment>','#include <map_fragment>\\n{float e=abs(vSe.y-10.+9.*sin(vSe.x*.013)+6.*sin(vSe.x*.031+1.));float n=dot(texture2D(map,vMapUv*3.1).rgb,vec3(.33));diffuseColor.a*=1.-smoothstep(88.,132.,e+(n-.2)*160.+7.*sin(vSe.x*.11)*sin(vSe.x*.047));}')};st.customProgramCacheKey=()=>'sentiero';A.m(G3.pia(5200,300),st,900,1.4,10,-Math.PI/2)}""")
# colori del fondale: l'acqua mangia il rosso, i coralli lo recuperano
s=open(D+'tre-luoghi9.js').read()
s=s.replace("const cor=(x,z,n,h,o)=>A.ogg(n,x,H(x,z)-10,z,h,x*.7,o);","const vi=q=>q.material.color.setRGB(2.1,1.15,1.0),cor=(x,z,n,h,o)=>A.ogg(n,x,H(x,z)-10,z,h,Math.sin(x)*.6,{...o,poi:vi});")
s=s.replace("z,h,ry,{onda:.055,","z,h,ry,{poi:vi,onda:.055,").replace("0,{rx:-Math.PI/2})","0,{rx:-Math.PI/2,poi:vi})").replace("[560,-350,1.1]","[640,-318,1.1]")
open(D+'tre-luoghi9.js','w').write(s)
