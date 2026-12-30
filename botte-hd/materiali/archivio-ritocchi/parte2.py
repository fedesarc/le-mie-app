# ---------- LIDO ----------
n='tre-luoghi3.js'
tra(n,"  // ombrelloni di tela","  // chiosco: bancone","""  // ombrelloni, sdraio e lettini veri: ogni gruppo ha il suo posto, niente si tocca
  for(const[x,z,sw]of[[92,-352,0],[452,-405,1],[1348,-405,2],[1708,-352,3]]){A.ogg('ombrellone',x,-4,z,300,x*.7,{sw});A.m(G3.giro([[0,0],[26,0],[20,6],[8,11],[0,12]],20),sa,x,-1,z)}
  A.ogg('sdraio',22,-2,-330,112,.35);A.ogg('sdraio',160,-2,-338,112,-.15,{sw:1});A.ogg('lettino',420,-2,-392,92,1.25);A.ogg('lettino',1382,-2,-392,92,-1.25,{sw:1});A.ogg('sdraio',1640,-2,-338,112,.15,{sw:2});A.ogg('sdraio',1778,-2,-330,112,-.35);
  A.ogg('pattino',628,-10,-775,104,.95);A.ogg('barca',1262,-14,-800,92,-.45);A.ogg('fenicottero',1195,-2,-338,74,-.5);
  // gonfiabili che galleggiano al largo
  for(const[x,z,h,sw]of[[520,-1080,96,0],[1420,-1220,110,1]]){const G=A.ogg('fenicottero',x,-12,z,h,x*.01,{sw});A.ogni(t=>{G.position.y=-16+Math.sin(t*.028+x)*5;G.rotation.z=Math.sin(t*.022+x)*.07;G.rotation.x=Math.sin(t*.019+x)*.05;G.rotation.y=x*.01+Math.sin(t*.006+x)*.5})}
""")
r(n,"A.palma(-150,-480,560);A.palma(1960,-480,580);A.palma(330,-700,480);A.palma(1480,-700,500);","A.palma(-8,-560,600);A.palma(1812,-560,620);A.palma(402,-735,520);A.palma(1398,-735,540);A.palma(-420,-700,640);A.palma(2220,-700,640);")
r(n,"[1130,0,-345]" if False else "A.m(G3.giro([[0,0],[15,0,1],[20,34,1],[18,34,1],[0,4]],22),smalto('#e0182d'),1130,0,-345)","A.m(G3.giro([[0,0],[15,0,1],[20,34,1],[18,34,1],[0,4]],22),smalto('#e0182d'),1118,0,-330)")
r(n,"A.m(G3.tor(19,1.2,20,6,Math.PI),smalto('#ffffff'),1130,33,-345,.5)","A.m(G3.tor(19,1.2,20,6,Math.PI),smalto('#ffffff'),1118,33,-330,.5)")
n='tre-luci.js'
r(n,"for(const x of[470,1330]){A.ogg('torciatiki',x,-4,-318","for(const x of[268,1532]){A.ogg('torciatiki',x,-4,-318")
# ---------- CUCINA ----------
n='tre-luoghi5.js'
tra(n,"   const vap=[]" if "   const vap=[]" in F[n] else "  const vap=[];","  const va=[];","""  // piani di cottura, banchi e frigoriferi a misura d'uomo: piano di lavoro all'altezza dell'anca di chi cucina
  const vap=[];for(const[x0,n]of[[270,0],[1530,1]]){const z=-545;for(const s of[-1,1])A.ogg('fornelli',x0+s*150,-1,z,166,0,{sw:0});for(const[dx,y]of[[-215,170],[-110,176],[90,172],[205,176]])vap.push([x0+dx,y,z]);for(let i=0;i<6;i++){const X=x0-250+i*100;A.lume(X,132,z+30,'#4a90ff',58,.20,0)}A.punto(x0,190,z+170,'#8ab8ff',.25,420);
   // cappa d'acciaio con filtri, canale e luci
   A.m(G3.sag(forma([[-315,0],[315,0],[315,40],[130,170],[-130,170],[-315,40]]),200,4),as,x0,470,z-100);A.box(640,12,214,ac,x0,464,z,0,0,0,4);for(let i=0;i<6;i++){A.m(G3.box(92,4,120,1),gh,x0-250+i*100,463,z);A.m(cupola(11,.5,14),luceM('#fff0d0',3),x0-250+i*100,463,z+74,Math.PI)}A.box(230,460,90,as,x0,640,z-50,0,0,0,4);for(const Y of[700,800])A.box(238,8,98,ac,x0,Y,z-50,0,0,0,3);A.lume(x0,440,z+60,'#ffe9c4',260,.2,0);A.m(G3.cil(3.4,3.4,600,10),ac,x0,440,z+116,0,0,Math.PI/2);A.scena(x0,330,z+260,'#ffe6c0',.55,620)}
  A.ogg('frigo',-128,-1,-560,318,.10,{luce:{s:[.55,.9],y:[.1,.8],k:.5,c:'#dff0ff'}});A.ogg('frigo',1928,-1,-560,318,-.10,{luce:{s:[.55,.9],y:[.1,.8],k:.5,c:'#dff0ff'}});
""")
tra(n,"  // banchi in primo piano con la spesa di oggi","  A.box(456,58,12,tk('#17131c',.35,.4),900,470,-446","""  // banchi di lavoro in primo piano: i cuochi ci stanno dietro e affettano
  A.ogg('banco2',330,-1,-292,176,0);A.ogg('banco2',1470,-1,-292,176,0,{});A.ogg('rame',640,-1,-300,96,.2);A.ogg('scatoloni',1190,-1,-560,150,.2);A.ogg('scatoloni',-10,-1,-600,110,-.3);
""") if "  A.box(456,58,12" in F[n] else None
if "  A.ogg('banco2',330" not in F[n]:
    i=F[n].index("  // banchi in primo piano con la spesa di oggi");j=F[n].index("A.box(456,58,12,tk(",i);F[n]=F[n][:i]+"""  // banchi di lavoro in primo piano: i cuochi ci stanno dietro e affettano
  A.ogg('banco2',330,-1,-292,176,0);A.ogg('banco2',1470,-1,-292,176,0);A.ogg('scatoloni',1190,-1,-590,130,.2);
  """+F[n][j:]
tra(n,"  A.folla(6,(i)=>[[60,470,560,1240,1340,1700][i],0,-392],{set:'cuochi'","\n *castello(A){","""  // sei cuochi e dieci postazioni: affettano ai banchi, girano le pentole, fanno saltare in padella, badano al forno; ogni tanto cambiano posto, spesso con un piatto in mano
  A.folla(6,i=>[270+i*60,0,-352],{set:'cuochi',esatti:1,alt:252,veste:['#fbfaf6','#f0ece2'],arco:-30,posti:[{x:282,z:-352,gi:0,cl:'affetta'},{x:1518,z:-352,gi:0,cl:'affetta'},{x:160,z:-428,gi:Math.PI-.25,cl:'mescola'},{x:1640,z:-428,gi:Math.PI+.25,cl:'salta'},{x:762,z:-408,gi:.55,cl:'mescola'},{x:1030,z:-404,gi:-.6,cl:'parla'},{x:398,z:-352,gi:0,cl:'affetta'},{x:1402,z:-352,gi:0,cl:'affetta'},{x:420,z:-428,gi:Math.PI+.2,cl:'salta'},{x:1390,z:-428,gi:Math.PI-.2,cl:'mescola'}]})}
});
""" if False else "@@CUCINA@@")
F[n]=F[n].replace("@@CUCINA@@","""  // sei cuochi e dieci postazioni: affettano ai banchi, girano le pentole, fanno saltare in padella, badano al forno; ogni tanto cambiano posto, spesso con un piatto in mano
  A.folla(6,i=>[270+i*60,0,-352],{set:'cuochi',esatti:1,alt:252,veste:['#fbfaf6','#f0ece2'],arco:-30,posti:[{x:282,z:-352,gi:0,cl:'affetta'},{x:1518,z:-352,gi:0,cl:'affetta'},{x:160,z:-428,gi:Math.PI-.25,cl:'mescola'},{x:1640,z:-428,gi:Math.PI+.25,cl:'salta'},{x:762,z:-408,gi:.55,cl:'mescola'},{x:1030,z:-404,gi:-.6,cl:'parla'},{x:398,z:-352,gi:0,cl:'affetta'},{x:1402,z:-352,gi:0,cl:'affetta'},{x:420,z:-428,gi:Math.PI+.2,cl:'salta'},{x:1390,z:-428,gi:Math.PI-.2,cl:'mescola'}]})},""")
r('tre-luci.js',"for(const x of[330,1470]){for(const e of[-70,0,70]){const X=x+e;A.asta([X,900,-262],[X,330,-262]","for(const x of[330,1470]){for(const e of[-70,0,70]){const X=x+e;A.asta([X,900,-262],[X,360,-262]")
# ---------- PIAZZA ----------
n='tre-luoghi4.js'
i=F[n].index("  const casa=(x,w,h,c,z,o={})=>{");j=F[n].index("  casa(-70,360,640");k=F[n].index("  // campanile con cella");m=F[n].index("  // fontana: vasche tornite")
F[n]=F[n][:i]+"""  // palazzi veri, alti come palazzi: tre in primo piano, altri due in fondo alla strada, il campanile lontano sopra i tetti
  A.ogg('palazzo3',-190,-6,-1010,1010,.10);A.ogg('palazzo2',330,-6,-1040,1120,.05);A.ogg('palazzo1',1490,-6,-1040,1060,-.06);A.ogg('palazzo2',2050,-6,-1010,1120,-.12,{sw:0});A.ogg('palazzo1',760,-10,-1720,1080,.2);A.ogg('palazzo3',1190,-10,-1980,1080,-.1);
  A.ogg('campanile',1080,-10,-2500,2050,.35);A.ogni(t=>{const u=t%1500,s=u<330;if(A.dling!==s){A.dling=s;if(s&&t>10)A.suona(0,.6,1090)}});
"""+F[n][m:]
tra(n,"  // banchi del mercato:","  // lampioni di ghisa","""  // mercato: banchi veri, tavolini del caffè, fioriere, botti dell'osteria
  A.ogg('bancarella',215,-2,-425,275,.14);A.ogg('formaggi',1590,-2,-425,300,-.16);A.ogg('pescheria',-170,-2,-380,300,.22);A.ogg('bancarella',1985,-2,-380,275,-.30);
  A.ogg('tavolobar',470,-1,-600,112,.3);A.ogg('tavolobar',1345,-1,-610,112,-.5);A.ogg('fioriera',660,-1,-640,118,.4);A.ogg('fioriera',1140,-1,-640,118,1.6);A.ogg('fioriera',20,-1,-560,118,2);A.ogg('fioriera',1790,-1,-560,118,.9);
  A.cassa(392,0,-392,62,.3,'cassamarket');A.cassa(1424,0,-396,62,-.4,'cassamarket');A.barile(1768,0,-430,1.05,'botte3');A.sacco(1392,0,-424,.8);A.bandierine(-300,900,600,-560);A.bandierine(900,2100,600,-560);
""")
r(n,"for(const x of[600,1200]){A.ogg('lampione',x,-2,-400,350,0);for(const[e,y]of[[-60,272],[60,272],[0,318]])A.lume(x+e,y,-396,'#ffd89a',46,.55,5)}","for(const x of[560,1240]){A.ogg('lampione2',x,-2,-455,470,0,{luce:{s:[.45,.8],y:[.74,1],k:1.2,c:'#ffd89a'}});for(const[e,y]of[[-64,392],[64,392],[0,430]])A.lume(x+e,y,-450,'#ffd89a',60,.55,5)}")
r(n,"A.ogg('fontana',X,-2,Z,300,0);","A.ogg('fontana2',X,-2,Z,FH,0);")
r(n,"X=900,Z=-560;","X=900,Z=-600,FH=330;")
n='tre-luci.js'
r(n,"A.neon('tazza',420,360,-560,.95,['#ff8a3a','#fff0d0'],{w:120,h:136,i:1.2,lz:50});A.neon('gelato',1390,366,-560,.95,['#ffb040','#ff5fa2','#5ae0ff'],{w:92,h:140,i:1.2,lc:'#ff6ab0',lz:50});","")
# ---------- LUNA: base ----------
n='tre-luoghi6.js'
F[n]=F[n].replace("Object.assign(ARENE3,{","""// polvere, graffi e ammaccature calcolati sulla superficie: sopra si posa la polvere, sotto restano gli aloni. foglio = lamina stropicciata
const vissuto=(m,o={})=>{m=m.clone();m.userData={fisso:1,pro:1};const c=new T3.Color(o.c||'#8f8c8e'),n=v=>v.toFixed(3);m.onBeforeCompile=s=>{s.vertexShader='varying vec3 vOg,vNo;\\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\\nvOg=position+vec3(modelMatrix[0][0])*3.;vNo=mat3(modelMatrix)*normal;');s.fragmentShader=`varying vec3 vOg,vNo;float hq(vec3 p){p=fract(p*.3183099+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}float nq(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(hq(i),hq(i+vec3(1,0,0)),f.x),mix(hq(i+vec3(0,1,0)),hq(i+vec3(1,1,0)),f.x),f.y),mix(mix(hq(i+vec3(0,0,1)),hq(i+vec3(1,0,1)),f.x),mix(hq(i+vec3(0,1,1)),hq(i+vec3(1,1,1)),f.x),f.y),f.z);}float fq(vec3 p){return nq(p)*.5+nq(p*2.1)*.28+nq(p*4.3)*.15+nq(p*9.)*.07;}\\n`+s.fragmentShader.replace('#include <roughnessmap_fragment>',`#include <roughnessmap_fragment>
float su_=normalize(vNo).y,pq=smoothstep(${n(.62-(o.p??.3))},.80,fq(vOg*${n(o.s||.09)})*.75+su_*.32),gq=smoothstep(.70,.76,nq(vOg*vec3(.9,.06,.5)+4.))*.5;diffuseColor.rgb=mix(diffuseColor.rgb*(1.-.25*gq),vec3(${n(c.r)},${n(c.g)},${n(c.b)}),pq*${n(o.k??.55)});roughnessFactor=mix(roughnessFactor+.18*gq,.97,pq*.85);`).replace('#include <metalnessmap_fragment>','#include <metalnessmap_fragment>\\nmetalnessFactor*=1.-pq*.8;').replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
{float h=${o.foglio?'abs(nq(vOg*.42)-.5)*2.4+abs(nq(vOg*.95+7.)-.5)*1.3':'fq(vOg*.5)*.35+pq*.4'};vec3 a=dFdx(-vViewPosition),b=dFdy(-vViewPosition),R1=cross(b,normal),R2=cross(normal,a);float d=dot(a,R1);normal=normalize(abs(d)*normal-sign(d)*(dFdx(h)*R1+dFdy(h)*R2)*${n(o.b??(o.foglio?1.9:.8))});}`)};m.customProgramCacheKey=()=>'vis'+JSON.stringify(o);return m};
Object.assign(ARENE3,{""",1)
i=F[n].index("const cu=(x,z,r)=>{");j=F[n].index("  // --- navicella: pannelli");k=F[n].index("  // pannelli solari a celle");m=F[n].index("  // --- rover da esplorazione")
F[n]=F[n][:i]+"""const biV=vissuto(tk('#e6e9ee',.42,.12),{p:.22}),grV=vissuto(gr,{p:.2}),neV=vissuto(ne,{p:.12,k:.4});
  // serre: cupola geodetica di tubi e nodi, lastre di vetro, basamento con portelli; dentro scaffali di lattuga e pomodori, felci e banani veri, lampade da coltivazione
  const cu=(x,z,r)=>{const y0=r*.22;A.m(G3.giro([[0,-40],[r*1.14,-40,1],[r*1.14,r*.06],[r*1.08,r*.16],[r*1.03,y0,1],[0,y0,1]],72),biV,x,0,z);A.m(G3.tor(r*1.03,7,96,10),grV,x,y0,z,Math.PI/2);A.m(G3.tor(r*1.135,5,96,8),neV,x,r*.05,z,Math.PI/2);for(let i=0;i<28;i++){const a=i*TAU/28;A.m(G3.box(r*.13,r*.10,5,2),i%4?neV:grV,x+Math.sin(a)*r*1.12,r*.02,z+Math.cos(a)*r*1.12,0,a);A.m(G3.cil(3,3,4,8),grV,x+Math.sin(a+.1)*r*1.06,r*.19,z+Math.cos(a+.1)*r*1.06,.9,a)}
   const g=new T3.IcosahedronGeometry(r,QUAL.tre>1?3:2),p=g.attributes.position.array,E=new Map(),K=(i)=>[0,1,2].map(k=>Math.round(p[i*3+k]*2)/2),N=new Map();for(let i=0;i<p.length/3;i+=3)for(const[a,b]of[[0,1],[1,2],[2,0]]){const A1=K(i+a),B1=K(i+b);if(A1[1]<-2||B1[1]<-2)continue;const s=[A1.join(),B1.join()].sort().join('|');E.set(s,[A1,B1]);N.set(A1.join(),A1);N.set(B1.join(),B1)}for(const[a,b]of E.values())A.asta([x+a[0],y0+a[1],z+a[2]],[x+b[0],y0+b[1],z+b[2]],r*.0115,biV);for(const a of N.values())A.m(G3.sfe(r*.022,10,8),grV,x+a[0],y0+a[1],z+a[2]);
   const s=A.d(new T3.SphereGeometry(r*.992,64,28,0,TAU,0,Math.PI/2),vetroM('#bfe6ff',.13,{env:3.6}),x,y0,z);s.castShadow=false;s.renderOrder=2;
   A.m(G3.cil(r*.97,r*.97,5,48),vissuto(tk('#4a3626',.95),{c:'#2a1c12',p:.3,k:.7,s:.05,b:3}),x,y0+2,z);
   A.ogg('idroponica',x-r*.40,y0+4,z-r*.18,r*.74,.35);A.ogg('idroponica',x+r*.42,y0+4,z-r*.22,r*.70,-.4);A.ogg('pianta3',x+r*.02,y0+4,z-r*.42,r*.80,.2);A.ogg('pianta1',x-r*.08,y0+4,z+r*.32,r*.46,x);A.ogg('pianta1',x+r*.60,y0+4,z+r*.28,r*.40,x+2);A.ogg('pianta3',x-r*.62,y0+4,z+r*.22,r*.40,1.4);
   for(const e of[-.36,.36]){A.box(r*.52,4,16,tk('#ffd8ff',.4,0,{em:2.4}),x+e*r,y0+r*.80,z-r*.1,0,0,0,2);A.asta([x+e*r,y0+r*.80,z-r*.1],[x+e*r,y0+r*.92,z-r*.1],1.4,grV)}A.lume(x,y0+r*.5,z+r*.2,'#ffd0f0',r*1.7,.20,0);A.punto(x,y0+r*.45,z+r*.75,'#ffd8ee',.75,r*2.4);
   // camera stagna rivolta a noi
   {const X=x+(x<900?1:-1)*r*.55,Z=z+r*.98,ry=(x<900?1:-1)*.5;const P=A.posto(X,0,Z,ry);P.m(G3.cil(62,62,120,36),biV,0,58,0,Math.PI/2);for(const e of[-52,0,52])P.m(G3.tor(63,5,44,8),grV,0,58,e);P.m(G3.cil(50,50,8,36),neV,0,58,62,Math.PI/2);P.m(G3.tor(50,4,44,8),ar,0,58,66);P.m(cupola(18,.4,24),vetroM('#ffe0b0',.8,{em:.6}),0,72,65,Math.PI/2);P.m(G3.tor(19,3,28,8),grV,0,72,67);P.m(G3.tor(13,2.6,24,8),ar,0,38,72);for(let k=0;k<3;k++)P.m(G3.cil(1.6,1.6,24,8),ar,0,38,72,0,0,k*Math.PI/3)}};cu(140,-900,330);cu(1690,-940,360);
  // galleria pressurizzata: tubo largo come una strada, costole, oblò accesi con la gente che ci passa, tubazioni, piloni
  {const R=128,y=112,z=-1090,x0=420,x1=1370,L=x1-x0;A.m(new T3.CylinderGeometry(R,R,L,56,1).rotateZ(Math.PI/2),biV,(x0+x1)/2,y,z);const n=11;for(let i=0;i<=n;i++){const x=x0+i*L/n;A.m(G3.tor(R+3,8,60,10),grV,x,y,z,0,Math.PI/2);if(i<n){const X=x+L/n/2;A.m(G3.tor(31,6,36,10),neV,X,y+14,z+R*.985,-.1);A.m(cupola(29,.25,30),luceM('#ffd9a0',.95),X,y+14,z+R*.96,Math.PI/2-.1);A.m(cupola(30,.42,30),vetroM('#dff2ff',.22,{env:3}),X,y+14,z+R*.97,Math.PI/2-.1);A.m(G3.tor(R+1.5,2.4,60,6),neV,X,y,z,0,Math.PI/2);if(i%2===0)A.box(56,12,8,i%4?ar:neV,X,y+74,z+R*.80,.9,0,0,2)}}for(const[dy,q,r]of[[-52,118,8],[-70,107,6],[60,114,5]])A.m(G3.cil(r,r,L,12),dy>0?ar:grV,(x0+x1)/2,y+dy,z+q,0,0,Math.PI/2);for(let i=0;i<5;i++){const x=x0+90+i*(L-180)/4;A.box(46,60,220,neV,x,-46,z,0,0,0,5);for(const e of[-1,1])A.asta([x,10,z+e*96],[x,-30,z+e*150],8,grV)}for(let i=0;i<4;i++)A.lume(x0+130+i*230,y+14,z+R+30,'#ffd9a0',170,.24,0);A.punto(900,120,z+260,'#ffd9a0',.5,620)}
  // il razzo sta lontano, sulla sua rampa, e supera le montagne
  {const x=905,z=-1640;A.m(G3.giro([[0,0],[330,0,1],[330,26],[300,34],[0,34]],8),neV,x,-20,z,0,.39);A.ogg('razzo',x,10,z,1250,.35);for(let i=0;i<8;i++){const a=i*TAU/8;A.lume(x+Math.sin(a)*300,34,z+Math.cos(a)*300,i%2?'#ff5a3a':'#fff0d0',60,.8,4)}for(const s of[-1,1]){A.raggio(x+s*420,30,z+120,'#cfe4ff',10,120,1150,-s*.42,.10);A.lume(x+s*420,40,z+120,'#e8f4ff',120,.8,0)}for(let i=0;i<4;i++){const f=A.lume(x-30+i*22,30,z+80,'#c8d0e0',150,.1,0);f.material.blending=T3.NormalBlending;A.ogni(t=>{const u=(t*.0022+i/4)%1;f.position.set(x-60+i*40+Math.sin(i*2)*u*160,24+u*70,z+90);f.scale.setScalar(110+u*230);f.material.opacity=.20*Math.sin(u*Math.PI)})}}
"""+"""  // campo solare: pannelli orientati al sole, cavi grossi a terra fino alla centralina della serra
  {const C=[[-250,-560,330,.5],[-60,-505,300,.35],[1905,-560,330,-.5],[2110,-500,300,-.4]];for(const[x,z,h,ry]of C){const y=H(x,z);A.ogg('solari',x,y-4,z,h,ry);const s=x<900?1:-1,tx=x<900?140-330*.75:1690+360*.75,tz=x<900?-640:-660;const pt=[];for(let i=0;i<=12;i++){const u=i/12,X=lerp(x,tx,u),Z=lerp(z+20,tz,u)+Math.sin(u*Math.PI*2)*26;pt.push([X,H(X,Z)+4+(i===12?26:0),Z])}for(const d of[0,9])A.m(G3.tubo(pt.map(p=>[p[0],p[1],p[2]+d]),3.6,48,8),d?ar:neV,0,0,0)}for(const[x,z]of[[140-330*.75,-634],[1690+360*.75,-654]]){const y=H(x,z);A.box(74,88,46,biV,x,y-4,z,0,0,0,5);A.box(58,48,4,neV,x,y+26,z+24,0,0,0,3);for(let k=0;k<3;k++)A.m(G3.sfe(3,8,6),luceM(['#5aff8a','#ffd23a','#5ac8ff'][k],3),x-16+k*16,y+66,z+27)}}
  A.ogg('antenna',1290,H(1290,-640)-6,-640,430,-.5);A.ogg('modulo',520,H(520,-700)-8,-690,170,.35);
"""+F[n][m:]
r(n,"cr(420," ,"cr(420,") if "cr(420," in F[n] else None
r(n,"bn=tk('#eef0f2',.42,.1),al=tk('#a9b0ba',.32,.85),sc=tk('#23262c',.5,.5),nr=tk('#15171b',.35,.6)","bn=vissuto(tk('#eceef0',.40,.1),{p:.20,s:.12}),al=vissuto(tk('#a9b0ba',.30,.9),{p:.14}),sc=vissuto(tk('#23262c',.5,.5),{p:.16,k:.45}),nr=vissuto(tk('#15171b',.35,.6),{p:.14}),or=vissuto(tk('#e6a62e',.22,1,{env:1.7}),{foglio:1,p:.06,k:.35})")
r(n,"mR=tk('#8d949e',.36,.85,{due:1})","mR=vissuto(tk('#8d949e',.36,.85,{due:1}),{p:.34,k:.8,s:.16})")
r('tre-luci.js',"cr(420,-300,1.2,'#3ae8ff');cr(1330,-290,1.05,'#b06aff');","cr(250,-470,1.5,'#3ae8ff');cr(1560,-500,1.4,'#b06aff');")
r('tre-luci.js',"A.scena(420,130,40,'#3ae0ff',1.5,720","A.scena(300,130,40,'#3ae0ff',1.5,720");r('tre-luci.js',"A.scena(1330,130,40,'#a060ff',1.6,720","A.scena(1500,130,40,'#a060ff',1.6,720")
r(n,"{const x=1560,z=-400,y=H(x,z);","{const x=1530,z=-560,y=H(x,z);");r(n,"{const x=330,z=-420,y=H(x,z);","{const x=360,z=-560,y=H(x,z);")
# ---------- barili diversi per arena, bidoni ----------
F['tre-luoghi7.js']=open(J+'tre-luoghi7.js').read()
F['tre-luoghi7.js']=F['tre-luoghi7.js'].replace("A.barile(1518,0,-318,1.4)","A.barile(1518,0,-318,1.4,'botte3')").replace("A.barile(1494,0,-240,1.25,'#94643a')","A.barile(1494,0,-240,1.25,'botte3')").replace("A.barile(906,0,-352,1.3)","A.barile(906,0,-352,1.3,'botte3')")
F['tre-luoghi4.js']=F['tre-luoghi4.js'].replace("62,.3,'cassamarket')","62,.3)").replace("62,-.4,'cassamarket')","62,-.4)")
F['tre-luoghi6.js']=F['tre-luoghi6.js'].replace("r,QUAL.tre>1?3:2),p=","r,2),p=").replace("r*.0115,biV","r*.0125,biV")
# ---------- NEVE ----------
n='tre-luoghi6.js'
tra(n,"  const lg=TX.m('legno','#8a5a34',null,{s:120,b:4}),","   const fm=[];for(let i=0;i<10;i++){","""  const lg=TX.m('legno','#8a5a34',null,{s:120,b:4}),l2=TX.m('legno','#6a4024',null,{s:100,b:3}),X=900,Z=-1180,CX=770,CY=1000;A.ogg(OG3.d.baita2?'baita2':'baita',X,H(X,Z)-18,Z,1080,.12,{luce:{s:[.62,.92],y:[.08,.62],k:.55,c:'#ffb65a'}});A.punto(X,220,Z+520,'#ffb060',.5,760);A.lume(X,240,Z+430,'#ffb060',760,.16,0);A.insegna('RIFUGIO SLAVINA',340,48,1300,212,-600,{bg:'#5a3018',c:'#fff2d8',em:.25});for(const e of[-140,140])A.box(13,262,13,l2,1300+e,-24,-608,0,0,0,3);A.box(330,12,16,l2,1300,240,-608,0,0,0,4);A.m(cuscino(344,16,30),nl,1300,256,-606);
""")
F[n]=F[n].replace("A.lume(X-120,660,Z-190,'#e8eef4',90,.2,0)","A.lume(CX,CY,Z-60,'#e8eef4',90,.2,0)").replace("s.position.set(X-120+u*u*210+Math.sin(t*.02+i)*12,660+u*280,Z-190)","s.position.set(CX+u*u*260+Math.sin(t*.02+i)*12,CY+u*300,Z-60)")
i=F[n].index("for(let i=0;i<21;i++){const r=i%7,k=i/7|0;A.m(G3.cil(11,11,58,14),lg,430");e="A.m(cuscino(166,14,64),nl,500,H(500,-505)+66,-505);";j=F[n].index(e)+len(e);F[n]=F[n][:i]+"A.ogg('legnaia',205,H(205,-540)-6,-540,205,.35);A.ogg('legnaia',1660,H(1660,-560)-6,-560,205,-.4);A.ogg('panca',402,H(402,-392)-2,-392,66,1.1);A.ogg('panca',1398,H(1398,-392)-2,-392,66,-1.1);"+F[n][j:]
r(n,"A.folla(10,(i)=>[[440,470,700,760,1050,1190,1400,1450,190,1660][i],0,-460-(i%2)*30],{set:'neve',veste:['#e0182d','#1d6fb8','#ffd400','#2f9e44','#ff7a1f'],suolo:H})","""{/* due fuochi: chi sta intorno tende le mani, chiacchiera, si sfrega i palmi */const FU=[[590,-425],[1210,-425]],R=112,PO=[],GI=[];for(const[x,z]of FU)for(const a of[.12,.92,2.15,3.02]){const X_=x+Math.cos(a)*R,Z_=z-Math.sin(a)*R*.80;PO.push([X_,H(X_,Z_),Z_]);GI.push(Math.atan2(x-X_,z-Z_))}A.folla(PO.length,i=>PO[i],{set:'neve',veste:['#e0182d','#1d6fb8','#ffd400','#2f9e44','#ff7a1f'],suolo:H,esatti:1,soli:1,giri:GI,gesti:['scalda','scalda','scalda','parla','ride']})}A.folla(5,(i)=>[[820,1010,300,1580,900][i],0,-640-(i%2)*60],{set:'neve',veste:['#ff7a1f','#22c1c3','#d8b83a'],suolo:H})""")
r('tre-luci.js',"A.braciere(560,-330,.95,{i:1.7,lz:40});A.braciere(1290,-330,.95,{i:1.7,lz:40});","for(const x of[590,1210]){A.ogg('falopietre',x,-10,-425,52,x,{luce:{y:[.15,1],s:[.08,.5],k:1.4,c:'#ff7a2a',f:LX.fiamma(x)}});for(const[dx,w,h]of[[0,92,128],[-20,58,84],[21,54,76]])A.fuoco(x+dx,6,-420,w,h,{p:1.6,luce:dx?0:.62,al:230,ld:760,dz:60});A.scena(x,130,40,'#ff8a3a',1.7,720,LX.fiamma(x));A.gocce(18,(i,r)=>[x+(r()-.5)*40,60,-420,(r()-.5)*.5,1.2+r()*1.3,(r()-.5)*.4],0,{g:.004,s:3.4,c:'#ffb050',add:1})}")
F['tre-gente.js']=open(J+'tre-gente.js').read()
r('tre-gente.js',"    if(FERMA_TESTA.has(nm))te=0;","    if(q.o.giri&&!(q.occ>0))ob=q.o.giri[q.i]+q.gt*.15;if(FERMA_TESTA.has(nm))te=0;")
F['tre-gente.js']=F['tre-gente.js'].replace("conserte:480,","conserte:480,scalda:420,")
F['tre-gente.js']=F['tre-gente.js'].replace("q.gi=q.cam?q.d*Math.PI/2:","q.gi=q.o.giri?q.o.giri[q.i]:q.cam?q.d*Math.PI/2:")

F['tre-luoghi6.js']=F['tre-luoghi6.js'].replace("{const P=A.posto(560,H(560,-420),-420,.2);for(let k=0;k<5;k++)P.box(120","{const P=A.posto(905,H(905,-455),-455,.2);for(let k=0;k<5;k++)P.box(120")
# ---------- SALOTTO, AULA, TAPPETO: chi c'e' e cosa fa ----------
n='tre-luoghi3.js'
r(n,"A.pianta(-60,-420,1.5,0,0);A.pianta(1860,-420,1.5,0,3);A.pianta(660,-585,1.25,0,1);A.pianta(1140,-585,1.25,0,2);","A.ogg('pianta1',-60,-1,-440,250,.4);A.ogg('pianta1',1860,-1,-440,250,2);A.ogg('pianta2',655,-1,-575,205,1);A.ogg('pianta2',1145,-1,-575,205,2.4);")
r(n,"A.folla(6,i=>[[120,360,1440,1690,560,1260][i],0,-560],{set:'gala',passeggio:0});","/* ospiti in piedi dietro i divani, il conduttore coi suoi due al tavolino, due in poltrona */A.folla(4,i=>[[150,300,1500,1650][i],0,-545],{set:'gala',passeggio:0,gesti:['calice','parla','ride','applaude','conserte']});A.folla(2,i=>[[800,1005][i],0,-470],{set:'gala',esatti:1,passeggio:0});A.folla(2,i=>[[530,1270][i],0,-478],{set:'ufficio',esatti:1,seduti:1,soli:1,alt:236,giri:[.62,-.62],gesti:['seduto','sedapp','sedparla'],veste:['#7a2a3a','#2a4a7a']});")
r(n,"veste:['#26406e','#33333d','#5b6270','#6a2f3a'],lancia:1}","veste:['#26406e','#33333d','#5b6270','#6a2f3a'],lancia:1,soli:1,gesti:['parla2','indica','applaude','conserte','incita','telefona','parla2','scrive']}")
r(n,"'#7a1a2a','#e8e0d0'],foto:1}","'#7a1a2a','#e8e0d0'],foto:1,passeggio:5}")
# ---------- OMBRE ----------
F['tre-luce.js']=open(J+'tre-luce.js').read()
r('tre-luce.js',"a.G.visible=false;P.LF.visible=false;S.background=null;","a.G.visible=false;S.background=null;")
r('tre-luce.js',"a.G.visible=G;P.LF.visible=lf;for(const m of via)","a.G.visible=G;for(const m of via)");r('tre-luce.js',"G=a.G.visible,lf=P.LF.visible,","G=a.G.visible,")
F['tre-luce.js']+=r"""
// L'ombra del sole attenua anche la luce diffusa: prima ambiente e riflessi la schiarivano tanto da non vederla più
{const C=T3.ShaderChunk,k='directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( directionalShadowMap[ i ]';if(C?.lights_fragment_begin?.includes(k)&&!C.lights_fragment_begin.includes('omB')){C.lights_fragment_begin='float omB=1.;\n'+C.lights_fragment_begin.replace(/directLight\.color \*= (\( directLight\.visible && receiveShadow \) \? getShadow\( directionalShadowMap[^;]*);/,'{float oS=$1;directLight.color*=oS;omB*=oS;}');C.lights_fragment_end+='\n#if defined( RE_IndirectDiffuse )\nreflectedLight.indirectDiffuse*=mix(.42,1.,omB);reflectedLight.indirectSpecular*=mix(.55,1.,omB);\n#endif\n'}}
"""
