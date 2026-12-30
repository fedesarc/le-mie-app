# ---------- GALEONE ----------
n='tre-luoghi7.js'
i=F[n].index(' *galeone(A){');g=F[n][i:]
def q(x,y,k=1):
    global g
    assert g.count(x)==k,('galeone',g.count(x),x[:80]);g=g.replace(x,y)
q("sole:['#ffd49a',3,[-640,620,520]],cielo:['#8fb8e0','#6a4a34',1],contro:['#ff9a6a',1.5]","sole:['#ffc078',3.6,[-760,560,-900]],fr:['#ffd9b4',2.1],cielo:['#9fb4dc','#7a4a30',1.05],contro:['#ffb070',2.0]")
q("A.lucido(.2,3);","A.lucido(.44,1.5);")
q("le=TX.m('assi','#a8744a',null,{s:260,r:.5,env:.9})","le=TX.m('assi','#6e452b',null,{s:260,r:.30,env:1.2})")
q("sc=TX.m('legno','#5a3420',null,{s:120,r:.5}),l2=TX.m('legno','#7a4a2c',null,{s:160,r:.5})","sc=TX.m('legno','#38200f',null,{s:120,r:.42,b:4}),l2=TX.m('legno','#533019',null,{s:160,r:.45,b:4})")
# murata piu' lontana
q("[[1480,-400],[1640,-374],[1800,-304],[1930,-204],[2020,-74],[2050,60]]","[[1480,-620],[1640,-584],[1800,-476],[1930,-320],[2020,-130],[2050,60]]")
q("s.lineTo(-1700,400);s.lineTo(1480,400);","s.lineTo(-1700,620);s.lineTo(1480,620);")
import re as _r
g=g.replace(',-400,',',-620,').replace(',-400)',',-620)').replace(',-424,',',-644,').replace(',-398,',',-618,').replace(',-402]',',-622]').replace(',-396]',',-616]').replace('[1560,140,-392]','[1560,140,-612]').replace("s.moveTo(1580,232)","s.moveTo(1580,452)").replace("1556,0,-310","1556,0,-470").replace("lerp(c[1],140,.5)-14,-350]","lerp(c[1],140,.5)-14,-460]")
# alberi, cassero e timone verso di noi
q("Zm=-318,","Zm=-238,");q("Z=-318,H=150","Z=-268,H=150")
i1=g.index("const ti=A.gr(142,y+72,Z+4)");e1="A.m(G3.cil(5,5,30,14),fe,132,y+72,Z+1,0,0,Math.PI/2);";j1=g.index(e1)+len(e1)
g=g[:i1]+"A.ogg('timone2',150,y,Z+22,172,-.62);"+g[j1:]
q("A.box(24,66,30,l2,120,y,Z,0,0,0,5);A.box(34,8,40,sc,120,y,Z,0,0,0,3);","")
q("[62,166,-322]","[70,166,-262]")
q("A.asta([640,1160,-318],[1420,300,-318],2.4,rs,2.4,6);","A.asta([640,1160,-238],[1420,300,-238],3.2,rs,3.2,8);for(const[a,b]of[[[640,1280,-238],[-300,170,-300]],[[1420,1280,-238],[640,760,-238]],[[1420,1180,-238],[2480,420,-124]]])A.asta(a,b,3.2,rs,3.2,8);for(const x of[640,1420])for(const[Y,Z_]of[[430,-196],[520,-190]]){A.ogg('argano',x+44,Y-900,Z_,1)}") if False else q("A.asta([640,1160,-318],[1420,300,-318],2.4,rs,2.4,6);","A.asta([640,1160,-238],[1420,300,-238],3.4,rs,3.4,8);A.asta([640,1290,-238],[-420,170,-290],3.4,rs,3.4,8);A.asta([1420,1290,-238],[640,770,-238],3.4,rs,3.4,8);")
# cannoni, palle, barili, forziere piu' grandi
i1=g.index("const can=x=>{");e1="can(1210);";j1=g.index(e1)+len(e1)
g=g[:i1]+"const can=(x,d=1)=>{A.ogg('cannone',x,-1,-498,176,Math.PI/2+.10);A.ogg('pallecannone',x+d*158,-1,-452,104,x);A.corda(x-d*96,0,-440,34)};can(452);can(840,-1);can(1232);"+g[j1:]
q("for(const x of[660,1060,1500])A.lanterna(x,140,-618,1.05,'#ffb84a',.32);","for(const x of[660,1060,1500])A.lanterna(x,140,-618,1.35,'#ffb84a',.32);")
for a,b in[("A.barile(1518,0,-318,1.4,'botte3')","A.barile(1588,0,-486,1.95,'botteship')"),("A.barile(1494,0,-240,1.25,'botte3')","A.barile(1710,0,-420,1.8,'botteship')"),("A.barile(906,0,-352,1.3,'botte3')","A.barile(300,0,-470,1.9,'botteship');A.barile(1640,176,-520,0.01)"),("A.cassa(1128,0,-352,64,.2)","A.cassa(1395,0,-500,128,.2);A.ogg('argano',640,-1,-430,150,.4)"),("A.corda(940,0,-272,28)","A.corda(925,0,-300,36)"),("A.corda(1330,0,-262,26)","A.corda(1520,0,-330,36)"),("A.sacco(1142,64,-350,.9,'#c9a86a',.4)","A.sacco(1392,96,-496,1.2,'#a8854c',.4)")]:q(a,b)
q(";A.barile(1640,176,-520,0.01)","")
q("const x=1020,z=-330;A.ogg('forziere',x,-1,z+18,126,","const x=1035,z=-372;A.ogg('forziere',x,-1,z+18,214,")
q("A.raggio(x,44,z,'#ffd86a',50,120,280,","A.raggio(x,80,z,'#ffd86a',80,170,360,");q("A.lume(x,96,z+20,'#ffc84a',200,.3,0);A.punto(x,150,z+90,'#ffc650',.42,520","A.lume(x,150,z+20,'#ffc84a',330,.3,0);A.punto(x,210,z+130,'#ffc650',.9,680")
q("(66-u*30),66+u*150,","(104-u*44),118+u*190,")
q("[[345,712,950,1352][i],0,-256-(i%2)*20]","[[345,742,905,1338][i],0,-350-(i%2)*24]")
# vele controsole, trama fitta
q("emissive:'#ffb070',emissiveMap:t,emissiveIntensity:.16","emissive:'#ffa860',emissiveMap:t,emissiveIntensity:.46",2)
# bandiera pirata grande, tela pesante, bordo sfilacciato
i1=g.index("{const cv=mk(384,256),g=cv.getContext('2d');");e1="+b*.02)]})}}";j1=g.index(e1)+len(e1)
g=g[:i1]+r"""{const W=1024,H=680,cv=mk(W,H),g=cv.getContext('2d'),bu=mk(W,H),b=bu.getContext('2d'),r=rng(11);const og='#e9e0cc';g.fillStyle='#16141a';g.fillRect(0,0,W,H);
    for(const s of[-1,1]){g.save();g.translate(W*.47,H*.73);g.rotate(s*.42);g.fillStyle=og;g.beginPath();g.roundRect(-250,-19,500,38,18);g.fill();for(const e of[-1,1])for(const f of[-1,1]){g.beginPath();g.arc(e*252,f*19,27,0,TAU);g.fill()}g.strokeStyle='rgba(60,44,30,.5)';g.lineWidth=3;for(let k=0;k<7;k++){g.beginPath();g.moveTo(-220+k*70,-9);g.lineTo(-190+k*70,7);g.stroke()}g.restore()}
    g.save();g.translate(W*.47,H*.37);const q=g.createRadialGradient(-40,-60,20,0,0,190);q.addColorStop(0,'#fff8e8');q.addColorStop(1,'#cbbd9e');g.fillStyle=q;g.beginPath();g.moveTo(-138,-10);g.bezierCurveTo(-150,-160,150,-160,138,-10);g.bezierCurveTo(138,50,108,58,92,78);g.lineTo(84,142);g.quadraticCurveTo(0,176,-84,142);g.lineTo(-92,78);g.bezierCurveTo(-108,58,-138,50,-138,-10);g.fill();g.fillStyle='#16141a';for(const s of[-1,1]){g.beginPath();g.ellipse(s*58,8,40,44,s*.25,0,TAU);g.fill()}g.beginPath();g.moveTo(0,46);g.quadraticCurveTo(-26,82,-18,88);g.lineTo(18,88);g.quadraticCurveTo(26,82,0,46);g.fill();for(let i=0;i<6;i++){g.fillRect(-66+i*25,112,5,46)}g.fillRect(-78,126,156,4);g.strokeStyle='rgba(50,36,26,.7)';g.lineWidth=4;g.beginPath();g.moveTo(30,-112);g.lineTo(16,-84);g.lineTo(34,-66);g.lineTo(22,-44);g.stroke();
    g.fillStyle='#a3182a';g.beginPath();g.moveTo(-142,-42);g.bezierCurveTo(-120,-150,120,-150,142,-42);g.quadraticCurveTo(0,-92,-142,-42);g.fill();g.fillStyle=og;for(const[a,c]of[[-70,-92],[-10,-108],[52,-98],[100,-72]]){g.beginPath();g.arc(a,c,8,0,TAU);g.fill()}g.restore();
    b.fillStyle='#808080';b.fillRect(0,0,W,H);{const d=g.getImageData(0,0,W,H),p=d.data,h=b.getImageData(0,0,W,H),m=h.data;for(let j=0;j<H;j++)for(let i=0;i<W;i++){const k=(j*W+i)*4,n=((i%3<1)?-.10:.04)+((j%3<1)?-.10:.04)+(r()-.5)*.14+.07*Math.sin(i*.013+Math.sin(j*.01)*2);for(let c=0;c<3;c++){p[k+c]=clamp(p[k+c]*(1+n)+n*14,0,255);m[k+c]=clamp(128+n*300,0,255)}}g.putImageData(d,0,0);b.putImageData(h,0,0)}
    g.globalCompositeOperation='destination-out';/* bordo consumato, buchi */g.beginPath();g.moveTo(W,0);let X=W-20;for(let y=0;y<=H;y+=9){X=W-14-r()*46-(r()<.10?70*r():0);g.lineTo(X,y)}g.lineTo(W,H);g.fill();for(const[a,c,s]of[[860,150,15],[790,520,22],[150,590,12],[900,400,11]]){g.beginPath();for(let k=0;k<9;k++){const t=k*TAU/9,l=s*(.6+r()*.7);g.lineTo(a+Math.cos(t)*l*1.5,c+Math.sin(t)*l)}g.fill()}g.globalCompositeOperation='source-over';
    const t=new T3.CanvasTexture(cv);t.colorSpace=T3.SRGBColorSpace;t.anisotropy=TRE.aniso;const m=new T3.MeshStandardMaterial({map:t,bumpMap:new T3.CanvasTexture(bu),bumpScale:3,roughness:.95,side:T3.DoubleSide,alphaTest:.5,emissive:'#ffb080',emissiveMap:t,emissiveIntensity:.14}),fx=962,fy=704,fz=-606,fw=330,fh=218;A.asta([fx-6,100,fz],[fx-6,fy+26,fz],7,l2,4);A.m(G3.sfe(12,18,14),or,fx-6,fy+34,fz);for(const u of[.02,.5,.98])A.m(G3.tor(8,1.6,14,6),co,fx-4,fy-u*fh,fz,Math.PI/2);
    A.stoffa(fw,fh,20,13,m,fx,fy,fz,{forma:(P,i,u,v)=>{P[i*3]=u*fw*.985;P[i*3+1]=-v*fh;P[i*3+2]=Math.sin(u*7)*12*u},fissi:(i,j)=>i===0,giri:4,g:.05,vento:(T,a,b)=>[.10+.03*Math.sin(T*.05),.012*Math.sin(T*.07+a*.04),.060*Math.sin(T*.12-a*.04+b*.02)+.02*Math.sin(T*.31-a*.09)]})}}"""+g[j1:]
q("A.foschia('#ffd8c0',{h:230,a:.34,n:6,z0:-700,z1:-120,v:1.2})","A.foschia('#ffd8c0',{h:200,a:.20,n:4,z0:-1300,z1:-660,v:1.2})")
F[n]=F[n][:i]+g
n='tre-luci.js'
r(n,"for(const[x,ry]of[[90,.5],[1610,-.5]]){A.ogg('faronautico',x,-1,-300,120,ry","for(const[x,ry]of[[300,.5],[1500,-.5]]){A.ogg('faronautico',x,x<900?182:-1,x<900?-470:-300,x<900?92:120,ry")
r(n,"const g=A.gr(x,620,-210),f=tk('#2c2724',.42,.85);g.p(G3.cil(1.6,1.6,260,6),f,0,-130+130,0).p(G3.con(20,16,6),f,0,-132,0).p(G3.cil(15,17,34,6),vetroM('#ffd890',.35),0,-158,0).p(G3.sfe(8,14,10),luceM('#ffb040',5),0,-158,0).p(G3.cil(19,19,4,6),f,0,-177,0);","const g=A.gr(x,620,-190);g.p(G3.tubo([[0,130,0],[1.5,40,0],[-1,-40,0],[0,-96,0]],2.6,20,7),TX.m('moquette','#8a6a40',null,{s:18,b:6}),0,0,0);const m=A.ogg('lanterna',0,0,0,108,x,{luce:{y:[.22,.62],s:[.18,.55],k:3,c:'#ffc070',f:LX.fiamma(x)}});m.removeFromParent();m.position.set(0,-200,0);g.add(m);g.p(G3.sfe(9,14,10),luceM('#ffb040',4),0,-156,0);")
r('tre-scena.js',"this.kp=L.sole[2];","this.kp=L.sole[2];this.fr.intensity=L.fr?.[1]??.95;this.fr.color.set(L.fr?.[0]||'#fff4ea');")
F['tre-ogg.js']+="""
// lanterna vera al posto di quella costruita a mano, con la sua luce
Arena3.prototype.lanterna=function(x,y,z,s=1,c='#ffb84a',i=.3){this.ogg('lanterna',x,y,z,74*s,x,{luce:{y:[.22,.62],s:[.18,.55],k:2.6,c:'#ffc070'}});this.lume(x,y+34*s,z+14,c,120*s,.5,0);if(i)this.punto(x,y+40*s,z+60,c,i,420,t=>.9+.1*Math.sin(t*.31+x))};
"""
# ---------- DISCO ----------
n='tre-luoghi5.js'
r(n,"{poi:q=>co.push(q)})}","{poi:q=>{co.push(q);/* i quattro coni escono e rientrano a tempo: la membrana si gonfia davvero, prende luce e trema */const M=q.material.clone();M.userData={fisso:1};M.onBeforeCompile=s=>{s.uniforms.uP=uP;s.vertexShader='uniform float uP;varying float vCo;\\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\\n{vec2 e=vec2(abs(position.x)-.203,position.y-(position.y>.38?.560:.200));float r=length(e),k=(1.-smoothstep(.035,.128,r))*step(.10,position.z);vCo=k;transformed.z+=uP*.115*k;vec2 d=position.xy-vec2(sign(position.x)*.203,position.y>.38?.560:.200);transformed.xy+=d*uP*.24*(1.-smoothstep(.06,.15,r))*step(.10,position.z);}');s.fragmentShader='uniform float uP;varying float vCo;\\n'+s.fragmentShader.replace('#include <map_fragment>','#include <map_fragment>\\ndiffuseColor.rgb*=1.+uP*vCo*1.5;').replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\\ntotalEmissiveRadiance+=diffuseColor.rgb*max(0.,uP)*vCo*.35;')};M.customProgramCacheKey=()=>'coni';q.material=M}})}")
r(n,"const co=[];for(const x of[-130,250,1550,1930])","const co=[],uP={value:0};for(const x of[-130,250,1550,1930])")
r(n,"for(const q of co)q.scale.set(1+b*.012,1+b*.006,1+b*.05)","const T=t*.115/Math.PI,bt=T-Math.floor(T);/* colpo secco sul battito, poi rimbalza; fra un colpo e l'altro il basso */uP.value=Math.exp(-bt*7)*1.05-Math.exp(-Math.abs(bt-.34)*16)*.42+.20*Math.sin(f*8)*(bt>.45?1:0);for(const q of co)q.scale.set(1+b*.010,1+b*.005,1)")
n='tre-luci.js'
r(n,"A.ogg('jukebox',620,-1,-330,226,-Math.PI/2+.25,{luce:{s:[.42,.7],k:1.5,c:'#ffd0a0',f:LX.onda(.05,0,.25)}});A.scena(620,150,30,'#ffb070',1.0,520);","")
