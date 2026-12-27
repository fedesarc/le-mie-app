# ---------- PACCHIGIA ----------
F['tre-ogg.js']=F['tre-ogg.js'].replace("const r=OG3.Q[n];if(!r)return null;","const r=OG3.Q[n]?.[0];if(!r)return null;").replace("m=OG3.quadro(n);if(o.em)","m=OG3.quadro(n,o.sw);if(o.em)").replace("w=h*OG3.Q[n],b=","w=h*OG3.Q[n][0],b=")
i=F['tre-ogg.js'].index("OG3.quadro=n=>");j=F['tre-ogg.js'].index("\nArena3.prototype.quadro=",i)
F['tre-ogg.js']=F['tre-ogg.js'][:i]+r"""// le vedute di un'arena stanno in un solo file: 4 byte di lunghezza, elenco {nome:[inizio,quanti]}, poi le immagini una dietro l'altra
OG3.pc={};OG3.pacco=p=>OG3.pc[p]||(OG3.pc[p]=fetch('img/ogg/qp_'+p+'.bin').then(r=>{if(!r.ok)throw 0;return r.arrayBuffer()}).then(b=>{const n=new DataView(b).getUint32(0,true),H=JSON.parse(new TextDecoder().decode(new Uint8Array(b,4,n)));return k=>createImageBitmap(new Blob([new Uint8Array(b,4+n+H[k][0],H[k][1])],{type:'image/webp'}),{premultiplyAlpha:'none',colorSpaceConversion:'none',imageOrientation:'flipY'})}).catch(e=>{delete OG3.pc[p];throw e}));
OG3.quadro=(n,sw=0)=>{const K=n+(sw?'|'+sw:''),k=OG3.qm[K];if(k)return k;const m=new T3.MeshStandardMaterial({roughness:.86,metalness:0,alphaTest:.4,alphaToCoverage:true,side:T3.DoubleSide,envMapIntensity:.75,visible:false});m.userData.fisso=1;if(sw){const c=['','brg','bgr','rbg'][sw];m.onBeforeCompile=s=>{s.fragmentShader=s.fragmentShader.replace('#include <map_fragment>','#include <map_fragment>\ndiffuseColor.rgb=diffuseColor.'+c+';')};m.customProgramCacheKey=()=>'qsw'+sw}
 TX.fi['ogg:q_'+K]=OG3.pacco(OG3.Q[n][1]).then(f=>f(n)).then(i=>{const t=new T3.CanvasTexture(i);t.flipY=false;t.colorSpace=T3.SRGBColorSpace;t.anisotropy=TRE.aniso;m.map=m.bumpMap=t;m.bumpScale=m.userData.b??3;m.visible=true;if(m.userData.em){m.emissiveMap=t;m.emissive.set('#ffffff');m.emissiveIntensity=m.userData.em}m.needsUpdate=true}).catch(e=>console.warn('veduta',n,e?.message));return OG3.qm[K]=m};
// un oggetto senza modello ma con la veduta diventa la sua veduta
OG3.AL={fornelli:'fornellif',banco2:'bancof',frigo:'frigof',formaggi:'banchettof',pescheria:'banchettop',ombrellone:'ombrellonef',sdraio:'sdraiof',lettino:'lettinof',pattino:'pattinof',solari:'solarif',baita2:'baitaf',legnaia:'legnaia',falopietre:'falopietre',panca:'panca',razzo:'razzo',antenna:'antenna',modulo:'modulo',tavolobar:'tavolobar',lampione2:'lampione2',scatoloni:'scatoloni',fenicottero:'fenicottero',sgabello:'sgabello',candelabro:'candelabro',timone2:'timone2',pallecannone:'pallecannone',botteship:'botteship',argano:'argano',landerf:'landerf'};
{const o0=Arena3.prototype.ogg;Arena3.prototype.ogg=function(n,x,y,z,h,ry=0,o={}){const k=OG3.AL[n];if(OG3.d[n]||!k||!OG3.Q[k])return o0.call(this,n,x,y,z,h,ry,o);const G=new T3.Group(),q=this.cosa(k,0,0,h,{sw:o.sw,t:o.t,gira:Math.cos(ry)<0,ombra:y>-9,em:o.luce?.12:0});q.removeFromParent();const b=q.userData.om;G.position.set(x,y,z);G.rotation.y=clamp(ry,-.3,.3);G.add(q);if(b){b.removeFromParent();b.position.y=5;G.add(b)}this.G.add(G);return G}}"""+F['tre-ogg.js'][j:]
F['tre-ogg.js']=F['tre-ogg.js'].replace("if(!o.y){const w=h*OG3.Q","if(!o.y&&o.ombra!==false){const w=h*OG3.Q").replace("b.renderOrder=1;this.G.add(b)}return q};","b.renderOrder=1;this.G.add(b);q.userData.om=b}return q};")
F['scorta.js']=re.sub(r"for\(const k in OG3\.Q\)a\('q:'\+k,\(\)=>\{OG3\.quadro\(k\);return TX\.fi\['ogg:q_'\+k\]\}\);","for(const k of new Set(Object.values(OG3.Q).map(q=>q[1])))a('qp:'+k,()=>OG3.pacco(k));",F['scorta.js']);assert "'qp:'" in F['scorta.js']
F['tre-luoghi8.js']=F['tre-luoghi8.js'].replace("H*OG3.Q.escavatoref","H*OG3.Q.escavatoref[0]")
# ---------- PIAZZAGIA ----------
n='tre-luoghi4.js'
i=F[n].index("  const casa=(x,w,h,c,z,o={})=>{");k=F[n].index("  // banchi del mercato:")
F[n]=F[n][:i]+"""  // palazzi veri: due quinte ai lati, la strada in mezzo e il campanile lontano dietro la fontana
  for(const[x,z,h,q,g]of[[620,-2050,760,'facciata4',0],[1210,-2100,700,'facciata3',1],[-60,-1900,820,'facciata1',1],[1800,-1950,800,'facciata2',1]])A.quadro(q,x,-20,z,h,0,{gira:g});A.quadro('campanilef',905,-20,-2900,1900,0,{sfuma:1});
  A.quadro('facciata1',210,-14,-1010,930,0,{curva:3});A.quadro('facciata2',1500,-14,-1020,960,0,{curva:3});A.quadro('facciata3',-880,-14,-1000,800,0);A.quadro('facciata4',2390,-14,-1000,990,0);
  A.ogni(t=>{const u=t%1500,s=u<330;if(A.dling!==s){A.dling=s;if(s&&t>10)A.suona(0,.6,905)}});
  // fontana: pietra vera, acqua che trabocca dalle tre vasche, spruzzi e cerchi
  {const X=900,Z=-600,FH=400,f=A.cosa('fontanaf',X,Z,FH);if(f)f.position.z=Z;const ve=(r,y,b,n)=>A.gocce(n,(i,q)=>{const a=q()*TAU;return[X+Math.cos(a)*r,FH*y,Z+22+Math.abs(Math.sin(a))*r*.45,Math.cos(a)*(.25+q()*.35),.15+q()*.35,.2+q()*.3]},FH*b,{s:4.6,o:.7});ve(34,.78,.60,120);ve(72,.585,.20,210);A.gocce(70,(i,r)=>{const a=r()*TAU;return[X,FH*.97,Z+20,Math.cos(a)*(.2+r()*.5),1.6+r()*1.4,Math.sin(a)*.4]},FH*.80,{s:4.4});A.gocce(90,(i,r)=>[X-110+r()*220,FH*.17,Z+30+r()*30,(r()-.5)*.6,.7+r()*1.2,(r()-.5)*.4],FH*.16,{s:3.6});for(let i=0;i<5;i++){const s=A.lume(X,FH*.2,Z+44,'#f4fbff',120,.12,0);s.material.blending=T3.NormalBlending;A.ogni(t=>{s.position.x=X-90+i*45+Math.sin(t*.02+i)*12;s.material.opacity=.10+.05*Math.sin(t*.05+i*2)})}}
"""+F[n][k:]
i=F[n].index("  // banchi del mercato:");k=F[n].index("  // lampioni di ghisa")
F[n]=F[n][:i]+"""  // mercato: banchi veri, tavolini del caffe', fioriere, botti dell'osteria
  A.cosa('banchettov',250,-450,300);A.cosa('banchettof',1560,-450,318);A.cosa('banchettop',-170,-420,300);A.cosa('banchettov',2010,-420,300,{gira:1});A.cosa('banchettof',-600,-470,310,{gira:1});A.cosa('banchettop',2430,-470,300,{gira:1});
  A.cosa('tavolobar',1295,-640,150,{});A.cosa('tavolobar',1455,-700,146,{gira:1});A.cosa('tavolobar',545,-660,150,{gira:1});for(const[x,z]of[[690,-660],[1110,-660],[40,-560],[1790,-560]])A.verde('fioriera',x,-2,z,128,x);
  A.cassa(438,0,-420,60,.3);A.cassa(1362,0,-424,60,-.4);A.sacco(1420,0,-404,.8);A.bandierine(-300,900,600,-560);A.bandierine(900,2100,600,-560);
"""+F[n][k:]
r(n,"for(const x of[600,1200]){A.ogg('lampione',x,-2,-400,350,0);for(const[e,y]of[[-60,272],[60,272],[0,318]])A.lume(x+e,y,-396,'#ffd89a',46,.55,5)}","for(const x of[600,1200]){A.cosa('lampione2',x,-470,520);for(const[e,y]of[[-66,436],[66,436],[0,480]])A.lume(x+e,y,-462,'#ffd89a',64,.5,5)}")
r('tre-luci.js',"A.neon('tazza',420,360,-560,.95,['#ff8a3a','#fff0d0'],{w:120,h:136,i:1.2,lz:50});A.neon('gelato',1390,366,-560,.95,['#ffb040','#ff5fa2','#5ae0ff'],{w:92,h:140,i:1.2,lc:'#ff6ab0',lz:50});","")
# ---------- NEVEGIA ----------
n='tre-luoghi6.js' if "OG3.d.baita2?'baita2':'baita'" in F['tre-luoghi6.js'] else [k for k in F if "OG3.d.baita2?'baita2':'baita'" in F[k]][0]
r(n,"A.ogg(OG3.d.baita2?'baita2':'baita',X,H(X,Z)-18,Z,1080,.12,{luce:{s:[.62,.92],y:[.08,.62],k:.55,c:'#ffb65a'}});","A.quadro('baitaf',X,H(X,Z)-30,Z,1000,0,{em:.10,curva:14});")
r(n,"X=900,Z=-1180,CX=770,CY=1000","X=900,Z=-1240,CX=1088,CY=930")
r(n,"A.ogg('legnaia',205,H(205,-540)-6,-540,205,.35);A.ogg('legnaia',1660,H(1660,-560)-6,-560,205,-.4)","A.ogg('legnaia',150,H(150,-560)-6,-560,230,.1);A.ogg('legnaia',1700,H(1700,-580)-6,-580,230,-.1);for(const x of[590,1210])A.ogg('falopietre',x,H(x,-436)-4,-436,74,0)")
r(n,"A.ogg('panca',402,H(402,-392)-2,-392,66,1.1);A.ogg('panca',1398,H(1398,-392)-2,-392,66,-1.1)","A.ogg('panca',745,H(745,-500)-2,-500,92,0);A.ogg('panca',1055,H(1055,-500)-2,-500,92,3)")
# ---------- CIMITEROGIA ----------
n='tre-luoghi9.js'
i=F[n].index("A.ogg('mausoleo',900,-4,-880,700,0);");j=F[n].index("for(const[x,z,h,r]of[[-420,-300,128",i)
F[n]=F[n][:i]+"""A.quadro('criptaf',900,-26,-1000,1000,0,{pend:46,t:'#d4dcec'});A.insegna('FAMIGLIA SBADIGLI',250,24,900,50,-938,{bg:'#3f4248',c:'#c9c4b4',em:0,bo:0,st:'700',fo:'Georgia,serif'});
   // la luce verde filtra dal cancello, dal rosone e scivola sui gradini
   A.lume(900,215,-930,'#5aff8a',330,.46,0);A.lume(900,620,-960,'#5affa0',170,.30,0);A.lume(900,40,-860,'#5aff8a',420,.20,0);A.punto(900,170,-760,'#4aff80',.85,780,t=>.75+.2*Math.sin(t*.04)+.05*Math.sin(t*.9));for(let i=0;i<7;i++){const s=A.lume(900,60,-900,'#9affb8',200,.1,0);A.ogni(t=>{const u=(t*.0018+i/7)%1;s.position.set(900+Math.sin(i*2.1+t*.004)*120*(.4+u),40+u*150,-930+u*170);s.scale.setScalar(150+u*240);s.material.opacity=.15*Math.sin(u*Math.PI)})}
   """+F[n][j:]
r(n,"if(Math.abs(x-900)<240)continue;A.cil(2.8,2.8,176","if(Math.abs(x-900)<340)continue;A.cil(2.8,2.8,176");r(n,"A.box(1080,6,8,fe,900+s*780,y,-640","A.box(980,6,8,fe,900+s*830,y,-640")
r(n,"z=-350-(i%3)*150,rz=","z=-350-(i%3)*150;if(Math.abs(x-900)<150)continue;const rz=")
# ---------- CIMITERO ----------
n='tre-luoghi9.js'
r(n,"t:'#d4dcec'","t:'#ffffff',em:.05")
i=F[n].index("const zu=(x,z,s,k)=>{");j=F[n].index("zu(230,-300",i)
F[n]=F[n][:i]+"const zu=(x,z,s,k)=>{A.cosa('zuccaf',x,z,86*s,{em:.34,gira:k%2});const l=A.lume(x,30*s,z+34*s,'#ff9a2a',120*s,.4,0);A.ogni(t=>l.material.opacity=.30+.12*Math.sin(t*.27+x)+.07*Math.sin(t*.71+x))};"+F[n][j:]
for a,b in(("ab(70,-560,1.35,1)","A.quadro('alberomorto',60,-18,-600,780,0,{sfuma:1})"),("ab(1800,-580,1.45,1)","A.quadro('alberomorto',1815,-18,-620,820,0,{sfuma:1,gira:1})"),("ab(-260,-900,1.4)","A.quadro('alberomorto',-360,-18,-960,820,0,{sfuma:1,gira:1})"),("ab(2080,-900,1.3)","A.quadro('alberomorto',2260,-18,-960,800,0,{sfuma:1})")):r(n,a,b)
r(n,"A.gr(196,312,-520)","A.gr(214,366,-588)")
i=F[n].index("A.asta([90,250,-545],[262,308,-520]");j=F[n].index(";",F[n].index(",4)",i))+1;F[n]=F[n][:i]+F[n][j:]
