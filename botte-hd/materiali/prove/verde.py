# ---------- PIANTEGIA ----------
PJ=json.load(open('/home/claude/t/piante.json'))
F['tre-ogg.js']+=r"""
// piante vere: ritagli da fotografie (img/ogg/piante.webp), piu' piani incrociati e un poco bombati, che si muovono al vento e fanno ombra
OG3.P=@@;
OG3.verdi=()=>{if(OG3.ve)return OG3.ve;const u={value:0},m=new T3.MeshStandardMaterial({color:'#b9c4b4',roughness:.8,metalness:0,alphaTest:.45,side:T3.DoubleSide,envMapIntensity:.6,visible:false});m.userData.fisso=1;m.onBeforeCompile=s=>{s.uniforms.uV=u;s.vertexShader='uniform float uV;attribute float aV;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nfloat q=aV*aV;transformed.x+=q*(sin(uV*.024+position.x*.013+position.z*.02)*.6+sin(uV*.067+position.y*.03+position.x*.05)*.25)*aV*9.;transformed.z+=q*sin(uV*.019+position.x*.02)*5.;')};m.customProgramCacheKey=()=>'verde';
 const i=new Image();TX.fi['ogg:piante']=new Promise(ok=>{i.onload=()=>{const t=new T3.CanvasTexture(i);t.colorSpace=T3.SRGBColorSpace;t.anisotropy=TRE.aniso;m.map=t;m.visible=true;m.needsUpdate=true;ok()};i.onerror=ok});i.src='img/ogg/piante.webp';return OG3.ve={m,u}};
Arena3.prototype.verde=function(n,x,y,z,h,ry=0,o={}){const L=OG3.P[n];if(!L)return;const{m,u}=OG3.verdi(),k=o.k??(Math.abs(x|0)+Math.abs(z|0))%L.length,np=o.piani||(QUAL.tre>1?3:2),G=[];for(let p=0;p<np;p++){const[a,b,c,d,r]=L[(k+p)%L.length],w=h*r,g=new T3.PlaneGeometry(w,h,6,5).translate(0,h/2,0),U=g.attributes.uv.array,P=g.attributes.position.array,V=new Float32Array(P.length/3),N=g.attributes.normal.array,fl=p%2?-1:1;for(let i=0;i<V.length;i++){const s=U[i*2],t=U[i*2+1];U[i*2]=lerp(a,c,fl>0?s:1-s);U[i*2+1]=lerp(b,d,t);P[i*3+2]+=(.25-(s-.5)**2)*w*.34;V[i]=o.appesa?1-t:o.fermo?0:t}g.setAttribute('aV',new T3.BufferAttribute(V,1));g.rotateY(p===0?0:(p===1?1.02:-1.02));for(let i=0;i<V.length;i++){const X=P[i*3]/w*1.3,Z=P[i*3+2]/w*1.3+.35,l=Math.hypot(X,.75,Z);N[i*3]=X/l;N[i*3+1]=.75/l;N[i*3+2]=Z/l}G.push(g)}
 (this.ve||(this.ve=[])).push(T3.mergeGeometries(G).rotateY(ry).translate(x,y,z));return this};
{const f0=Arena3.prototype.fondi;Arena3.prototype.fondi=function*(){if(this.ve){const{m,u}=OG3.verdi(),q=new T3.Mesh(T3.mergeGeometries(this.ve),m);this.ve=null;q.castShadow=q.receiveShadow=true;this.G.add(q);this.ogni(t=>{u.value=t});yield}yield*f0.call(this)}}
""".replace('@@',json.dumps(PJ,separators=(',',':')))
r('scorta.js',"a('palma',()=>{","a('piante',()=>{OG3.verdi();return TX.fi['ogg:piante']});a('palma',()=>{")
if fatta('LUNA'):
    n='tre-luoghi6.js'
    F[n]=F[n].replace("A.ogg('idroponica',","A.verde('idroponica',").replace("A.ogg('pianta3',","A.verde('pianta3',").replace("A.ogg('pianta1',","A.verde('pianta1',")
if fatta('PIAZZA'):F['tre-luoghi4.js']=F['tre-luoghi4.js'].replace("A.ogg('fioriera',","A.verde('fioriera',")
F['tre-luoghi3.js']=F['tre-luoghi3.js'].replace("A.ogg('pianta1',","A.verde('pianta1',").replace("A.ogg('pianta2',","A.verde('pianta2',")
# vasi e abeti in tutte le altre arene: al posto di quelli costruiti a mano
F['tre-ogg.js']+=r"""
Arena3.prototype.pianta=function(x,z,s=1,y=0,k=0){return this.verde(['pianta1','pianta3','pianta2','pianta1'][k%4],x,y,z,150*s,x*.3)};
{const a0=Arena3.prototype.abete;if(a0)Arena3.prototype.abete=function(x,z,h=420,...r){return this.verde('abete',x,r[0]&&typeof r[0]==='number'?r[0]:-8,z,h*1.12,x*.7)}}
"""
F['tre-ogg.js']+=r"""
// fogliame disegnato -> fotografato: le stesse schede delle chiome, con il ritaglio vero e la tinta chiesta dall'arena
{const m0=FRONDE.m,CH={latifoglia:'ramo',erba:'erbaverde'},T={};FRONDE.m=function(k,a='#3f7a34',o={}){const m=m0.call(this,k,a,o),n=CH[k],L=n&&OG3.P[n];if(!L||m.userData.vera||!TRE.on)return m;m.userData.vera=1;const{m:pm}=OG3.verdi();TX.fi['ogg:piante'].then(()=>{if(!pm.map)return;let t=T[n];if(!t){const i=pm.map.image,[u0,v_,u1,v1]=L[0],v0=n==='ramo'?lerp(v_,v1,.22):v_,N=512,c=mk(N,N),g=c.getContext('2d',{willReadFrequently:true});g.drawImage(i,u0*i.width,(1-v1)*i.height,(u1-u0)*i.width,(v1-v0)*i.height,0,0,N,N);const d=g.getImageData(0,0,N,N).data;let R=0,G=0,B=0,q=0;for(let j=0;j<d.length;j+=64)if(d[j+3]>200){R+=d[j];G+=d[j+1];B+=d[j+2];q++}t=T[n]=new T3.CanvasTexture(c);t.colorSpace=T3.SRGBColorSpace;t.anisotropy=TRE.aniso;t.medio=new T3.Color().setRGB(R/q/255,G/q/255,B/q/255,T3.SRGBColorSpace)}
 const v=m.map,C=new T3.Color(a),D=t.medio,q=(c,d)=>Math.min(1.9,lerp(1,c/Math.max(d,.02),.75));m.map=t;m.color.setRGB(q(C.r,D.r),q(C.g,D.g),q(C.b,D.b));m.emissiveMap=t;m.emissiveIntensity=(o.em??.06)*.7;m.alphaTest=.45;v?.dispose();m.needsUpdate=true}).catch(()=>{});return m}}
Arena3.prototype.ciuffo=function(x,y,z,h=40){return this.verde('erbaverde',x,y-2,z,h*1.15,x*1.7,{piani:2})};
Arena3.prototype.cespuglio=function(x,y,z,r){return this.verde('cespo',x,y-4,z,r*1.75,x)};
"""
if os.path.exists(J+'../img/tr/corteccia.webp') and 'corteccia:' not in F['tre-arene.js']:
    r('tre-arene.js',"asfalto:['#5a5c5b',1.2]","corteccia:['#@@',1.1],asfalto:['#5a5c5b',1.2]".replace('@@',open('/home/claude/t/corteccia.txt').read().strip()))
    F['tre-ogg.js']+="\nTX.p.corteccia=TX.p.legno;\n"
    r('tre-arredi.js',"albero(x,z,h=420,c='#4a8038',s=1,o={}){const t=TX.m('legno','#6a5040',null,{s:70,b:6})","albero(x,z,h=420,c='#4a8038',s=1,o={}){const t=TX.m('corteccia','#6a5644',null,{s:170,b:7})")
    if fatta('GIUNGLA'):r('tre-luoghi7.js',"tr=TX.m('legno','#6a5238',null,{s:150,b:7})","tr=TX.m('corteccia','#6e5c46',null,{s:300,b:9})")
# ---------- GIUNGLA ----------
n='tre-luoghi7.js'
i=F[n].index(' *giungla(A){');j=F[n].index(' *galeone(A){');g=F[n][i:j]
def q(x,y,k=1):
    global g
    assert g.count(x)==k,('giungla',g.count(x),x[:80]);g=g.replace(x,y)
def tg(x,y,t):
    global g
    a=g.index(x);b=g.index(y,a);g=g[:a]+t+g[b:]
q("A.ogg('tempio',900,-14,-1080,960,0);A.fuoco(870,430,-880,30,56,{p:1.4,al:110});A.fuoco(930,430,-880,30,56,{p:1.4,al:110,luce:0});","A.ogg(OM('tempio2','tempio'),900,-26,-1360,OG3.d.tempio2?1180:1120,OG3.d.tempio2?TE:0);for(const s of[-1,1])A.lume(900+s*60,760,-1100,'#ffb050',170,.4,0);")
q("*giungla(A){","*giungla(A){const OM=(a,b)=>OG3.d[a]?a:b,TE=.62;")
tg("const te=(x,z,s,ry)=>{","te(322,-520,1.72,.24);","const te=(x,z,s,ry)=>{A.ogg(OM('testone2','testone'),x,-14,z,(OG3.d.testone2?300:262)*s,OG3.d.testone2?ry:ry-TT_);const P=A.posto(x,0,z,ry,s),p=P.p(0,140,150);A.punto(p.x,p.y,p.z,'#5affb0',.35,420,t=>.75+.25*Math.sin(t*.03+x));for(let i=0;i<9;i++)A.roccia(x-140*s+i*36*s,4,z+(104+A.r()*26)*s,15+A.r()*22,12+A.r()*14,14+A.r()*16,ro,{s:i+x,d:3})};")
q("te(322,-520,1.72,.24);te(1478,-520,1.72,-.24);","te(262,-560,1.95,TT_+.30);te(1538,-560,1.95,TT_-.30);");q("TE=.62;","TE=.62,TT_=-.55;");q("tr=TX.m('legno','#6a5238',null,{s:150,b:7})","tr=TX.m('corteccia','#6e5c46',null,{s:300,b:9})")
tg("const gf=(x,z,s,k)=>{","  // anfore antiche","""for(const[x,z,h,k,ry]of[[20,-430,330,'banano',.3],[-150,-380,250,'filodendro',1],[560,-700,280,'felcione',0],[1240,-700,280,'banano',.6],[1790,-430,340,'banano',2],[1960,-380,250,'filodendro',.4],[640,-820,240,'filodendro',1],[1160,-820,250,'felcione',1.6],[96,-330,150,'felcione',.8],[500,-380,120,'filodendro',.2],[1300,-380,120,'filodendro',1.2],[1704,-330,150,'felcione',2],[-300,-620,420,'banano',1.1],[2100,-620,420,'banano',.2],[30,-980,460,'felcione',.4],[1770,-980,460,'felcione',1.4],[-250,-300,170,'felcione',2.2],[2050,-300,170,'felcione',.9]])A.verde(k,x,-8,z,h,ry);for(const[x,z,h,y]of[[180,-640,420,820],[470,-560,300,840],[760,-620,250,850],[1050,-620,270,850],[1340,-560,310,840],[1640,-640,430,820],[-90,-520,460,830],[1900,-520,460,830]])A.verde('viti',x,y-h,z,h,x,{appesa:1,piani:2});
  for(let i=0;i<16;i++){const x=-420+i*176+A.r()*70;if(Math.abs(x-900)<330)continue;A.verde(i%3?'filodendro':'felcione',x,-6,-250-A.r()*40,58+A.r()*40,A.r()*6)}
""")
a=g.index(",ed=(x,y,z,n,l,s)=>");b=g.index("  // --- le due grandi teste");g=g[:a]+",ed=(x,y,z,n,l,s)=>{A.verde('viti',x,y-l,z+6,l*1.05,.1,{piani:1,appesa:1});A.verde('viti',x-44,y-l*.72,z-6,l*.8,-.5,{piani:1,appesa:1})};\n"+g[b:]
# scimmie vere
a=g.index("  // --- scimmie articolate");b=g.index("  // cascata fra le rocce");g=g[:a]+"""  // --- scimmie: una pesa alla liana e dondola attorno alla mano, le altre sedute; respirano, si voltano, saltano quando la rissa si scalda ---
  const nr=tk('#120c0a',.25),fa=tk('#e6b98e',.7),lt2=TX.m('legno','#6a6a34',null,{s:30,b:5}),scimmia=(n,x,y,z,h,ry,modo)=>{const G=A.gr(x,y,z),m=A.ogg(n,0,0,0,h,ry);m.removeFromParent();G.add(m);if(modo===0)m.position.y=-h*.97;const p=x*.013;A.ogni(t=>{const F=clamp(FOGA||0,0,1);if(modo===0){G.rotation.z=Math.sin(t*.030+p)*.26;G.rotation.x=Math.sin(t*.021+p)*.08;m.rotation.y=ry+Math.sin(t*.012+p)*.5}else{const re=Math.sin(t*.055+p),k=Math.max(0,Math.sin(t*.19+p));m.scale.set(h*(1+.010*re),h*(1+.014*re-k*F*.05),h*(1+.018*re));m.rotation.y=ry+(Math.round(Math.sin(t*.009+p)*1.5)*.22);m.rotation.z=Math.sin(t*.023+p)*.03;G.position.y=y+k*F*22}})};
  for(const[x,z,p]of[[610,-430,1],[1330,-470,-1]]){A.m(G3.tubo([[0,0,0],[4,-60,0],[-3,-120,0],[0,-190,0]],5,14,8),lt2,x,860,z);scimmia('scimmia2',x,676,z,150,p*.4,0)}
  scimmia('scimmia1',262,566,-560,128,.35,1);scimmia('scimmia3',1538,566,-560,124,-.35,1);scimmia('scimmia3',690,-2,-470,104,.6,1);
"""+g[b:]
# cascata
a=g.index("  {const X=1290,Z=-960;");b=g.index("  // farfalle con ali disegnate");g=g[:a]+r"""  {const Z=-1560,HC=1330,RC=OG3.d.rocciacascata;for(const[x,z,h,ry]of[[150,-1640,1330,.3],[640,-1720,1420,2.4],[1160,-1720,1440,1.2],[1680,-1640,1340,4],[2150,-1600,1260,.8],[-330,-1600,1290,3.2],[-780,-1560,1180,1.8],[2620,-1560,1220,.2]])if(RC)A.ogg('rocciacascata',x,-40,z,h,ry);
   for(const[X,w,k]of[[395,250,0],[1430,230,1]]){A.cascata(X,-10,Z,w,HC,{f:1+k*3});A.cascata(X-w*.42,-10,Z+34,w*.36,HC*.62,{f:2+k*3});A.cascata(X+w*.47,-10,Z+30,w*.30,HC*.46,{f:3+k*3});if(RC)for(const[x,y,z,s]of[[-w*.30,120,60,170],[w*.34,310,50,150],[w*.02,560,24,120],[-w*.45,20,120,200],[w*.40,0,130,190]])A.ogg('rocciacascata',X+x,y-s*.5,Z+z,s*1.3,x);
    const q=A.acqua(640,340,X,9,Z+220,{c:'#3a8f8a',f:'#0c3f44',onda:4,nx:26,nz:14,sc:3,sch:.55});q.geometry=new T3.CircleGeometry(1,56).scale(290,160,1);for(let i=0;i<19;i++){const a=i/19*TAU;A.roccia(X+Math.cos(a)*294,5,Z+220+Math.sin(a)*162,30+A.r()*26,22+A.r()*18,28,ro,{s:i+31+k*9,d:3})}
    A.gocce(120,(i,r)=>[X-w*.5+r()*w,20,Z+90,(r()-.5)*3,2+r()*4.2,r()*2.2],8,{s:6+k});for(let i=0;i<9;i++){const s=A.lume(X,40,Z+140,'#eef8f6',220,.18,0);s.material.blending=T3.NormalBlending;A.ogni(t=>{const u=(t*.0030+i/9)%1;s.position.set(X-w*.45+i*w*.1+Math.sin(t*.01+i)*30,30+u*330,Z+110+u*70);s.scale.setScalar(170+u*420);s.material.opacity=.27*Math.sin(u*Math.PI)*(1-u*.5)})}}}
"""+g[b:]
F[n]=F[n][:i]+g+F[n][j:]
n='tre-ambiente.js'
r(n," velo(g,x,y,z,o={}){",r""" // cascata: l'acqua accelera cadendo, si sfilaccia in cordoni, si rompe in schiuma; tre strati a profondita' diverse
 cascata(x,y,z,w,h,o={}){const mk_=(k,dz,lar,al)=>{const g=new T3.PlaneGeometry(1,1,28,46),p=g.attributes.position.array,U=g.attributes.uv.array;for(let i=0;i<p.length;i+=3){const u=p[i],v=.5-p[i+1],n=Math.sin(u*9+k*2)*.5+Math.sin(u*23+k)*.25;p[i]=(u*lar*(1+v*.34)+Math.sin(v*5+k*3)*.03*v)*w;p[i+1]=h*(1-v);p[i+2]=(1-(1-Math.min(1,v*3.2))**2)*w*.24+dz+n*w*.05+Math.sin(v*11+u*5+k)*w*.025}g.computeVertexNormals();const m=new T3.ShaderMaterial({uniforms:{uT:ORO.v,uN:{value:NOI()},uK:{value:new T3.Vector4(k*.37,w/250,h/900,al)},uL:{value:new T3.Color(o.luce||'#fff6e0')},uC:{value:new T3.Color(o.c||'#7fb2ac')}},vertexShader:'varying vec2 vU;varying vec3 vN;void main(){vU=uv;vN=normalize(mat3(modelMatrix)*normal);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:`uniform sampler2D uN;uniform float uT;uniform vec4 uK;uniform vec3 uL,uC;varying vec2 vU;varying vec3 vN;float N(vec2 p){return texture2D(uN,p).r;}
void main(){float v=1.-vU.y,t=uT*.0125,s=sqrt(v+.015)*1.55*uK.z;vec2 q=vec2(vU.x*uK.y+uK.x,0.);float wob=(N(vec2(vU.x*.8+uK.x,s*.5-t*.42))-.5)*.05*(.3+v);q.x+=wob;
 float a=N(vec2(q.x*1.5,s*.55-t*.42)),b=texture2D(uN,vec2(q.x*3.6+.3,s*.95-t*.80)).g,c=texture2D(uN,vec2(q.x*7.4,s*1.7-t*1.25)).b,d=N(vec2(q.x*13.,s*3.6-t*2.1));
 float cor=smoothstep(.34,.70,a*.62+b*.42),fil=smoothstep(.40,.78,b*.45+c*.55),sch=smoothstep(.50,.86,c*.5+d*.55+v*.20);
 float bo=smoothstep(0.,.10+.12*N(vec2(s*1.3-t*.7,uK.x)),vU.x)*smoothstep(0.,.10+.12*N(vec2(s*1.2-t*.7,uK.x+.5)),1.-vU.x);
 float rot=smoothstep(.72,1.,v),al=(.16+cor*.52+fil*.34+sch*.45+rot*.5)*bo*smoothstep(0.,.05,v+(N(vec2(vU.x*1.7+uK.x,.2))-.5)*.09)*uK.w;al*=mix(1.,smoothstep(.26,.52,a*.5+b*.35+c*.25),.55*smoothstep(.10,.5,v));
 float lu=.55+.45*clamp(dot(normalize(vN),normalize(vec3(-.55,.35,.75))),0.,1.),rl=(b-c)*.5;vec3 col=mix(uC*.42,vec3(.90,.97,1.),clamp(cor*.30+fil*.34+sch*.62+rot*.55+rl*.9-.08,0.,1.));col*=lu*uL*(.86+.35*fil);
 gl_FragColor=vec4(col,clamp(al,0.,.97));\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}`,transparent:true,depthWrite:false,side:T3.DoubleSide});const q=new T3.Mesh(g,m);q.position.set(x,y,z);q.renderOrder=3;q.userData.k=k;this.G.add(q);return q};const f=o.f||1;mk_(f,0,1,1);mk_(f+3.7,w*.10,.80,.75);mk_(f+7.1,w*.19,.52,.55);return this},
 velo(g,x,y,z,o={}){""")
n='tre-luci.js'
# ---------- LUNAPARK ----------
n='tre-luoghi8.js'
def sost(a,b,k=1):r('tre-luoghi8.js',a,b,k)
i=F[n].index(' *lunapark(A){');j=F[n].index('\n *',i+5) if '\n *' in F[n][i+5:] else len(F[n]);g=F[n][i:j]
def q(x,y,k=1):
    global g
    assert g.count(x)==k,('lunapark',g.count(x),x[:80]);g=g.replace(x,y)
# ruota: molto piu' grande e lontana, traliccio d'acciaio vero con fazzoletti e bulloni, cabine chiuse con i vetri
q("{const X=400,Y=560,Z=-1250,R=440,ru=A.gr(X,Y,Z);","{const X=430,Y=790,Z=-1650,R=440,KR=1.62,NC=18,ru=A.gr(X,Y,Z),bi=TX.m('metallo','#e9e6f2',null,{s:90,r:.42,m:.35,b:3,env:1});ru.scale.setScalar(KR);")
q("for(let i=0;i<12;i++){const a=i*TAU/12;astaIn(ru,[Math.cos(a)*30,Math.sin(a)*30,z*.7],[Math.cos(a)*R*.99,Math.sin(a)*R*.99,z],5,bi,3.4)}}","for(let i=0;i<12;i++){const a=i*TAU/12;astaIn(ru,[Math.cos(a)*30,Math.sin(a)*30,z*.7],[Math.cos(a)*R*.99,Math.sin(a)*R*.99,z],5,bi,3.4);const b=a+TAU/24;astaIn(ru,[Math.cos(b)*R*.45,Math.sin(b)*R*.45,z],[Math.cos(b)*R*.9,Math.sin(b)*R*.9,z],2.6,bi,2.2,6);for(const s of[-1,1])astaIn(ru,[Math.cos(a)*R*.45,Math.sin(a)*R*.45,z],[Math.cos(a+s*TAU/24)*R*.9,Math.sin(a+s*TAU/24)*R*.9,z],1.5,bi,1.5,5)}for(let i=0;i<48;i++){const a=i*TAU/48;ru.p(G3.box(15,15,2.4,1),bi,Math.cos(a)*R,Math.sin(a)*R,z+Math.sign(z)*6,0,0,a)}}")
a=g.index("  const cb=[];");b=g.index("for(const s of[-1,1])for(const z of[-70,70])",a)
g=g[:a]+"""  const cb=[];for(let i=0;i<NC;i++){const G=A.gr(0,0,Z);const m=A.ogg('gondola',0,0,0,142,.35+(i%3)*.2,{t:['#ffffff','#ffe0a0','#a8d8ff'][i%3],luce:{s:.9,k:.5}});m.removeFromParent();m.position.y=-138;G.add(m);G.p(G3.cil(2.4,2.4,26,8),cr,0,2,0).p(G3.sfe(5,10,8),luceM(lk[i%4],3.2),0,-146,0);cb.push(G)}A.ogni(t=>{const w=t*.0017;ru.rotation.z=w;cb.forEach((c,i)=>{const a=w+i*TAU/NC;c.position.set(X+Math.cos(a)*R*KR,Y+Math.sin(a)*R*KR,Z);c.rotation.z=Math.sin(t*.02+i)*.04})});"""+g[b:]
q("A.asta([X+s*250,0,Z+z],[X+s*8,Y,Z+z*.86],15,bi,9,14);for(let k=1;k<6;k++)A.asta([X+s*250*(1-k/6),Y*k/6,Z+z],[X+s*250*(1-k/6)+s*10,Y*k/6-46,Z-z],3,bi)","{const zz=z*1.8;A.asta([X+s*370,0,Z+zz],[X+s*10,Y,Z+zz*.80],22,bi,13,16);for(let k=1;k<9;k++){A.asta([X+s*370*(1-k/9),Y*k/9,Z+zz],[X+s*370*(1-(k+1)/9),Y*(k+1)/9,Z-zz],3.6,bi);A.m(G3.tor(24-k,3,20,6),bi,X+s*370*(1-k/9),Y*k/9,Z+zz*(1-k*.022),Math.PI/2)}}")
q("A.box(620,24,240,","A.box(940,30,380,");q("A.lume(X,Y,Z+80,'#ff9ad0',640,.16,0)","A.lume(X,Y,Z+120,'#ff9ad0',1040,.15,0)")
a=g.index("A.folla(7,i=>[0,0,0],{set:'citta',segui:i=>{const p=cb[");b=g.index("}",g.index("esatti:1})",a))+2;g=g[:a]+g[b:]
# giostra: una volta e mezza, legno dipinto e dorature, soffitto di tela pesante
i0=g.index("  {const X=1250,Z=-740,H0=40");i1=g.index("  // tendone del circo");c=g[i0:i1]
c=c.replace("gi=A.gr(X,0,Z);A.m(","KG=1.5,gi=A.gr(X,0,Z),ba=A.gr(X,0,Z);gi.scale.setScalar(KG);ba.scale.setScalar(KG);ba.p(",1).replace("X=1250,Z=-740","X=1330,Z=-1010",1).replace("smalto('#a8325a',.3),X,0,Z);for(let i=0;i<36;i++)A.m(G3.sfe(4.4,10,8),luceM(lk[i%4],2.6),X+Math.cos(i*TAU/36)*331,15,Z+Math.sin(i*TAU/36)*331);","smalto('#a8325a',.3),0,0,0);for(let i=0;i<36;i++)ba.p(G3.sfe(4.4,10,8),luceM(lk[i%4],2.6),Math.cos(i*TAU/36)*331,15,Math.sin(i*TAU/36)*331);",1)
assert 'ba.p(G3.sfe(4.4' in c
c=c.replace("tk(i%2?'#fff4e4':'#e0304a',.6,0,{due:1,em:.10})","TX.m('velluto',i%2?'#fff0dc':'#c8243e',null,{s:120,r:.8,due:1,b:4})",1).replace("tk(i%2?'#e8b84a':'#b81c3c',.45,i%2?.6:0,{due:1})","i%2?ottone():TX.m('velluto','#a01834',null,{s:90,r:.7,due:1,b:4})",1)
a=c.index("const b=new T3.PlaneGeometry(1,1,10,3)");b=c.index("const l=new T3.Mesh(G3.sfe(6,10,8)",a);c=c[:a]+c[b:]
c=c.replace("gi.add(te);","""gi.add(te);{const m=new T3.MeshStandardMaterial({roughness:.42,metalness:.15,alphaTest:.5,side:T3.DoubleSide,envMapIntensity:1,visible:false});m.userData.fisso=1;const i=new Image();TX.fi['ogg:cimasa']=new Promise(ok=>{i.onload=()=>{const t=new T3.CanvasTexture(i);t.colorSpace=T3.SRGBColorSpace;t.anisotropy=TRE.aniso;m.map=t;m.emissiveMap=t;m.emissive.set('#ffffff');m.emissiveIntensity=.42;m.visible=true;m.needsUpdate=true;ok()};i.onerror=ok});i.src='img/ogg/cimasa.webp';const L=[];for(let i=0;i<14;i++){const g=new T3.PlaneGeometry(1,1,8,4),p=g.attributes.position.array;for(let k=0;k<p.length;k+=3){const a=(i+p[k]+.5)*TAU/14,v=.5-p[k+1],r=349+Math.sin(v*Math.PI)*7;p[k]=Math.sin(a)*r;p[k+1]=478-v*112;p[k+2]=Math.cos(a)*r}g.computeVertexNormals();L.push(g)}gi.p(T3.mergeGeometries(L),m,0,0,0)}""",1)
c=c.replace("X+3,606,Z)","X+3,606*KG,Z)",1).replace("A.lume(X,330,Z+200,'#ffd98a',460,.22,0);A.punto(X,250,-440,'#ffd08a',.6,820)","A.lume(X,480,Z+300,'#ffd98a',700,.20,0);A.punto(X,330,-520,'#ffd08a',.75,1100)",1)
c=c.replace("smalto('#fff0d8',.28),0,H0,0)","TX.m('marmo','#c9ae86',null,{s:160,r:.3}),0,H0,0)",1)
g=g[:i0]+c+g[i1:]
# tendone vero, piu' lontano e piu' grande
a=g.index("  for(let i=0;i<26;i++){const g=new T3.PlaneGeometry(1,1,4,10)");b=g.index("  // --- chioschi",a)
g=g[:a]+"  A.ogg('tendone',2020,-20,-1950,1180,-.25,{luce:{s:.5}});A.lume(2020,520,-1500,'#ffc878',900,.16,0);A.lume(1900,150,-1450,'#ffd9a0',420,.3,0);\n"+g[b:]
F[n]=F[n][:i]+g+F[n][j:]
