p='tre-ogg.js';s=open(p).read()
a="const q=new T3.Mesh(g,M);q.castShadow=q.receiveShadow=true;/* l'ombra usa la forma leggera"
assert s.count(a)==1
s=s.replace(a,"/* ondeggia nella corrente: onda = quanto, in altezze; più si sale più si muove */if(o.onda){const pr=M.onBeforeCompile,ck=M.customProgramCacheKey?.()||'',f=(x*.013%6.28).toFixed(3);if(M===m){M=m.clone();M.userData={fisso:1}}M.onBeforeCompile=(s,r)=>{if(M.userData.pre)M.userData.pre(s,r);s.uniforms.uOn=ORO.v;s.vertexShader='uniform float uOn;\\n'+s.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>\\n{float h=position.y*position.y*${(+o.onda).toFixed(4)},w=uOn*.03+${f};transformed.x+=h*sin(w+position.x*2.4);transformed.z+=h*1.2*cos(w*.8+position.z*2.+position.x*1.6);}`)};M.userData.pre=o.sw?pr:null;M.customProgramCacheKey=()=>'onda'+o.onda+f+(o.sw||'')}"+a)
open(p,'w').write(s)
p='tre-luoghi9.js';L=open(p).read().split('\n')
def k(t):
    r=[i for i,l in enumerate(L) if l.startswith(t)];assert len(r)==1,(t,r);return r[0]
L[k("  yield;const cor=(x,z,c,s)")]="  yield;const cor=(x,z,n,h,o)=>A.ogg(n,x,H(x,z)-10,z,h,x*.7,o);yield;for(const[x,z,n,h,sw]of[[110,-430,'acropora',150,0],[1690,-430,'acropora',158,2],[1880,-460,'corallo',150,0],[-110,-500,'acropora',170,1],[610,-680,'corallo',150,0],[330,-600,'acropora',140,2]])cor(x,z,n,h,sw?{sw}:{});"
L[k("  yield;const ven=(x,z,c,s,ry)")]="  yield;for(const[x,z,h,ry,sw]of[[230,-520,240,.3,0],[1500,-540,246,-.3,2],[520,-720,220,0,1],[1990,-560,260,-.2,0]])A.ogg('ventaglio',x,H(x,z)-8,z,h,ry,{onda:.055,...(sw?{sw}:{})});"
L[k("  yield;for(const[x,z,s,c]of[[250,-370,58")]="  yield;for(const[x,z,h,sw]of[[250,-370,92,0],[1540,-370,104,1],[960,-650,120,2],[470,-460,70,0]])cor(x,z,'cervello',h,sw?{sw}:{});yield;for(const[x,z,h,sw]of[[1290,-600,190,0],[760,-600,176,2],[20,-560,180,1]])cor(x,z,'spugna',h,sw?{sw}:{});"
L[k("  yield;const an=(x,z,c,s)")]="  yield;cor(690,-420,'anemone',104,{onda:.10});yield;cor(1390,-440,'anemone',104,{onda:.10,sw:3});"
i=k("  yield;A.ogg('forziere',820,");l=L[i];L[i]=l[:l.index("yield;const st=")]+"yield;for(const[x,z,s]of[[1040,-330,1],[560,-350,1.1],[1260,-350,.8]])A.ogg('stella',x,H(x,z)+2,z,STM*s,x);"
open(p,'w').write('\n'.join(L))
