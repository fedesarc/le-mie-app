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
# ---------- CIMITEROGIA2 ----------
n='tre-luoghi9.js'
r(n,"t:'#d4dcec'","t:'#ffffff',em:.05")
i=F[n].index("const zu=(x,z,s,k)=>{");j=F[n].index("zu(230,-300",i)
F[n]=F[n][:i]+"const zu=(x,z,s,k)=>{A.cosa('zuccaf',x,z,86*s,{em:.34,gira:k%2});const l=A.lume(x,30*s,z+34*s,'#ff9a2a',120*s,.4,0);A.ogni(t=>l.material.opacity=.30+.12*Math.sin(t*.27+x)+.07*Math.sin(t*.71+x))};"+F[n][j:]
for a,b in(("ab(70,-560,1.35,1)","A.quadro('alberomorto',60,-18,-600,780,0,{sfuma:1})"),("ab(1800,-580,1.45,1)","A.quadro('alberomorto',1815,-18,-620,820,0,{sfuma:1,gira:1})"),("ab(-260,-900,1.4)","A.quadro('alberomorto',-360,-18,-960,820,0,{sfuma:1,gira:1})"),("ab(2080,-900,1.3)","A.quadro('alberomorto',2260,-18,-960,800,0,{sfuma:1})")):r(n,a,b)
r(n,"A.gr(196,312,-520)","A.gr(214,366,-588)")
i=F[n].index("A.asta([90,250,-545],[262,308,-520]");j=F[n].index(";",F[n].index(",4)",i))+1;F[n]=F[n][:i]+F[n][j:]
# ---------- UFFICIOGIA ----------
n='tre-luoghi10.js'
F['tre-ogg.js']=F['tre-ogg.js'].replace("TX.p.corteccia=TX.p.legno;","TX.p.corteccia=TX.p.noceuf=TX.p.legno;TX.p.muroufficio=TX.p.soffittouf=TX.p.gresuf=TX.p.intonaco;")
import json as _j
_t=_j.load(open('/home/claude/t/trame.json'))
r('tre-arene.js',"corteccia:['#5b4d37',1.1]","corteccia:['#5b4d37',1.1],"+','.join(f"{k}:['#{c}',1]" for k,c in _t.items()))
# la veduta fuori dalla finestra: sta davvero lontano (si sposta con la prospettiva), con una velatura d'aria
F['tre-ogg.js']+="""
// veduta dietro un vetro: l'immagine sta a D unita' oltre la finestra e scorre con il punto di vista, come fuori da una finestra vera
Arena3.prototype.veduta=function(n,x,y,z,w,h,o={}){const r=OG3.Q[n]?.[0];if(!r)return null;const D=o.D||1300,H=o.h||1000,u={uT:{value:null},uC:{value:new T3.Vector3(x+(o.dx||0),y+(o.dy||0),D)},uS:{value:new T3.Vector2(H*r,H)},uL:{value:o.l??1}},m=new T3.ShaderMaterial({uniforms:u,vertexShader:'varying vec3 vP;varying vec2 vU;void main(){vec4 w=modelMatrix*vec4(position,1.);vP=w.xyz;vU=uv;gl_Position=projectionMatrix*viewMatrix*w;}',fragmentShader:'uniform sampler2D uT;uniform vec3 uC;uniform vec2 uS;uniform float uL;varying vec3 vP;varying vec2 vU;void main(){vec3 d=vP-cameraPosition;vec2 q=vP.xy+d.xy/max(1.,-d.z)*uC.z;vec2 t=clamp((q-uC.xy)/uS+.5,.002,.998);vec3 c=texture2D(uT,t).rgb*uL;c=mix(c,vec3(1.),.05+.05*vU.y);gl_FragColor=vec4(c,1.);\\n#include <colorspace_fragment>\\n}',toneMapped:false});OG3.quadro(n);const k='ogg:q_'+n;TX.fi[k]=Promise.resolve(TX.fi[k]).then(()=>{u.uT.value=OG3.qm[n].map});const q=new T3.Mesh(new T3.PlaneGeometry(w,h),m);q.position.set(x,y,z);this.G.add(q);return q};
// tenda veneziana: lamelle di alluminio curve, nastri, cassonetto, cordino e pacco delle lamelle raccolte in basso
Arena3.prototype.veneziana=function(x,y1,y0,z,w,mt,o={}){const P=o.passo||12.5,L=16,g=new T3.PlaneGeometry(w,L,1,7).rotateX(-Math.PI/2),p=g.attributes.position.array;for(let i=0;i<p.length;i+=3)p[i+1]=2.6*(1-(p[i+2]/(L/2))**2);g.computeVertexNormals();const n=Math.floor((y1-y0-26)/P),inc=o.inc??.34,cr=cromo();this.box(w+8,17,24,mt,x,y1-17,z,0,0,0,2);for(let i=0;i<n;i++)this.m(g,mt,x,y1-26-i*P,z,inc+(caso(i*3+x)-.5)*.05,0,(caso(i+x)-.5)*.0016);for(let i=0;i<12;i++)this.m(g,mt,x,y0+8+i*1.5,z,.04,0,(caso(i+9)-.5)*.004);this.box(w,7,17,mt,x,y0,z,0,0,0,2);const na=tk(o.na||'#d9d2c0',.9);for(const s of[-.40,0,.40])for(const e of[-7.5,7.5])this.asta([x+s*w,y0+4,z+e],[x+s*w,y1-14,z+e],.55,na,.55,4);this.asta([x-w*.46,y1-14,z+15],[x-w*.455,y0-46,z+17],1.5,vetroM('#eef4f6',.6),1.5,8);this.asta([x+w*.455,y1-14,z+15],[x+w*.46,y0-70,z+16],.6,na,.6,4);this.m(G3.giro([[0,0],[4,0,1],[3,12],[1,16],[0,16]],12),mt,x+w*.46,y0-84,z+16);return this};
"""
def u(old,new,k=1):r(n,old,new,k)
i=F[n].index("*ufficio(A){");j=F[n].index("*vulcano(A){",i);T_=F[n];S=T_[i:j]
def s(old,new,k=1):
    global S
    assert S.count(old)==k,(S.count(old),old[:90]);S=S.replace(old,new)
s("A.pav(TX.m('piastrelle','#d8d2c4','#cfc8b8',{s:420,r:.24,env:1.1}))","A.pav(TX.m('gresuf','#cbc6bc',null,{s:460,r:.20,env:1.1,b:.25}));{const f=tk('#8f8a80',.8);for(let i=0;i<26;i++)A.m(G3.pia(2,1300),f,-1020+i*150,.35,30,-Math.PI/2);for(let j=0;j<6;j++)A.m(G3.pia(4000,2),f,900,.35,-170+j*150,-Math.PI/2)}")
s("mu=TX.m('intonaco','#c9c0a4',null,{s:400,b:1})","mu=TX.m('muroufficio','#d8d1bf',null,{s:420,b:1.6,r:.9})")
s("lg=TX.m('legno','#b88a5c',null,{s:180,r:.35,env:.9})","lg=TX.m('noceuf','#8a5c3c',null,{s:260,r:.34,env:1,b:.5})")
s("TX.m('legno','#c89a6a',null,{s:140,r:.35})","TX.m('noceuf','#9c6c48',null,{s:230,r:.34,b:.5})")
s("A.m(G3.pia(5200,1500),TX.m('piastrelle','#e8e6e0','#e2e0d8',{s:420}),900,772,-200,Math.PI/2)","A.m(G3.pia(5200,1500),TX.m('soffittouf','#e6e4de',null,{s:300,r:.95,b:2.2}),900,772,-200,Math.PI/2);{const f=smalto('#f2f1ec',.4);for(let i=0;i<30;i++)A.box(5,4,1500,f,-1185+i*150,768.5,-200,0,0,0,0);for(let j=0;j<9;j++)A.box(5200,4,5,f,900,768.5,-775+j*170+85,0,0,0,0)}")
i=S.index("for(const x of[-90,1890]){");j=S.index("  // sportelli: banco",i)
S=S[:i]+"""for(const[x,v,giu,dx]of[[60,'grattacieli3',392,-560],[1740,'grattacieli2',436,640]]){const W=430,H=370,Y=222,al=smalto('#3a3f44',.3),mo=smalto('#ece8dd',.4),z=-688;
   // fuori, lontana, la citta'; davanti il serramento a due ante con vetri veri, dentro la spalletta
   A.veduta(v,x,Y+H/2,z+3,W,H,{D:1500,h:1180,dx,dy:30,l:1.02});A.m(G3.pia(W,H),vetroM('#dfeef4',.07,{env:3}),x,Y+H/2,z+14);
   for(const s_ of[-1,1]){A.box(11,H,16,al,x+s_*(W/2-5),Y,z+10,0,0,0,2);A.box(7,H-20,12,al,x+s_*9,Y+10,z+12,0,0,0,1.6);A.box(26,H+52,46,mo,x+s_*(W/2+12),Y-26,z+20,0,0,0,3)}
   for(const y of[Y,Y+H-11])A.box(W,11,16,al,x,y,z+10,0,0,0,2);A.box(W+50,28,46,mo,x,Y+H,z+20,0,0,0,3);A.box(W+86,11,74,TX.m('marmo','#e4dfd4',null,{s:300,r:.2}),x,Y-13,z+34,0,0,0,3);
   A.box(5,22,9,cromo(),x+9,Y+H*.42,z+20,0,0,0,2);A.box(5,5,34,cromo(),x+9,Y+H*.42+9,z+30,0,Math.PI/2,0,2);
   A.veneziana(x,Y+H-2,giu,z+36,W-22,tk('#efe7d2',.42,.05,{env:1,due:1,em:.10,emc:'#ffe9c0'}));
   A.verde('pianta1',x-140,Y-4,z+50,92,1,{});A.verde('pianta3',x+128,Y-4,z+50,80,2,{});
   // il chiarore della finestra sul muro e sul pavimento
   A.lume(x,Y+H*.35,z+60,'#dcecff',620,.10,0)}
"""+S[j:]
s("TT(g,i===2?'TORNO SUBITO':i===4?'CHIUSO':`N. ${(312+i*7+n)%1000}`,W/2,32,i===2||i===4?19:30,'#ff4a2a','center','700','Testo')","TT(g,i===2?'TORNO SUBITO':i===4?'CHIUSO':`N. ${(312+i*7+n)%1000}`,W/2,32,i===2||i===4?19:30,'#ff5a30','center','700','Testo');g.fillStyle='rgba(12,4,4,.62)';for(let k=0;k<W;k+=2)g.fillRect(k,0,.7,H);for(let k=0;k<H;k+=2)g.fillRect(0,k,W,.7)")
s("A.box(170,58,20,ne,x,332,-532,0,0,0,5)","A.box(172,60,20,tk('#1b1c20',.45,.2,{env:.9}),x,331,-532,0,0,0,5)")
s("const scr=(x,z,m)=>A.ogg('scrivania',x,-1,z,162,m*.10);","const scr=(x,z,m)=>A.cosa('scrivaniaf',x,z,186,{gira:m<0});")
s("scr(170,-262,1);","scr(-20,-300,1);A.cosa('cestino',160,-292,58);A.cosa('cestino',1650,-292,58,{gira:1});");s("scr(1640,-262,-1);","scr(1820,-300,-1);")
i=S.index("A.sedia(80,-300,.6");j=S.index("for(let i=0;i<6;i++){",i)
j2=S.index("  // fotocopiatrice impazzita",j)
S=S[:i]+"A.cosa('schedario',-440,-600,330,{});A.cosa('schedario',2240,-600,330,{gira:1});A.cosa('boccione',178,-606,250);\n"+S[j2:]
s("A.pianta(-20,-500,1.7,0,2);A.pianta(1800,-500,1.7,0,1);","A.pianta(-190,-560,1.7,0,2);A.pianta(1990,-560,1.7,0,1);")
i=S.index("{const P=A.posto(790,0,-316)");j=S.index("for(const x of[1010,1090])A.sedia(",i)
S=S[:i]+"A.cosa('bigliettofila',790,-316,168);A.insegna('PRENDA UN NUMERO',84,16,790,176,-314,{bg:'#ffffff',c:'#c21f2e',em:.05,st:'700',fo:'Testo',bo:0});A.cosa('sedieuf',1050,-306,150)},\n "
s("const x=[250,470,1330,1550][i];","const x=[365,490,1310,1435][i];")
s("A.cosa('boccione',178,-606,250)","A.cosa('boccione',-250,-600,250)");s("A.pianta(-190,-560,1.7,0,2);A.pianta(1990,-560,1.7,0,1);","A.pianta(-170,-500,1.7,0,2);A.pianta(1970,-500,1.7,0,1);")
r('tre-luci.js',"A.tubo([330,560,-330],[600,560,-330]","A.tubo([330,700,-330],[600,700,-330]");r('tre-luci.js',"A.tubo([1200,560,-330],[1470,560,-330]","A.tubo([1200,700,-330],[1470,700,-330]")
F[n]=T_[:T_.index("*ufficio(A){")]+S+T_[T_.index("*vulcano(A){"):]
r('tre-luci.js',"A.scena(170,170,40,'#4affa0',1.3,600);A.scena(1640,170,40,'#4affa0',1.3,600);A.neon('freccia',900,350,-600,.7,['#ff4a3a','#ffffff'],{w:140,h:84,i:1.3,lz:50,ly:230,f:LX.lampeggia(80)});","A.scena(-60,330,40,'#e4f0ff',1.4,700);A.scena(1860,330,40,'#e4f0ff',1.4,700);")
# ---------- VULCANOGIA ----------
r('tre-luci.js',"A.scena(420,60,70,'#ff5a14',1.7,720,LX.fiamma(0));A.scena(900,50,90,'#ff8a2a',1.4,700,LX.fiamma(2));A.scena(1380,60,70,'#ff5a14',1.7,720,LX.fiamma(4));","A.scena(420,60,70,'#ff7a34',1.1,720,LX.fiamma(0));A.scena(900,50,90,'#ff9a4a',1.0,700,LX.fiamma(2));A.scena(1380,60,70,'#ff7a34',1.1,720,LX.fiamma(4));")
F['tre-ogg.js']+=open('/home/claude/t/vulc.js').read()
import json as _j
_t=_j.load(open('/home/claude/t/trame.json'))
for k in('basaltof',):
    r('tre-arene.js',"corteccia:['#5b4d37',1.1],","corteccia:['#5b4d37',1.1],"+f"{k}:['#{_t[k]}',1],")
F['tre-ogg.js']=F['tre-ogg.js'].replace("TX.p.corteccia=TX.p.noceuf","TX.p.basaltof=TX.p.roccia;TX.p.corteccia=TX.p.noceuf")
n='tre-luoghi10.js';i=F[n].index("*vulcano(A){");j=F[n].index("*western(A){",i);S=F[n][i:j]
def s(old,new,k=1):
    global S
    assert S.count(old)==k,(S.count(old),old[:90]);S=S.replace(old,new)
s("sole:['#ffb07a',1.9,[-460,860,460]],cielo:['#a05a5a','#ff5a1a',.75],contro:['#ff5a1a',2.8],neb:['#3a1210',1000,4600],env:['#3a1410','#ffb07a','#ff5a1a','#ff4a10']","sole:['#ffd6b4',1.9,[-460,860,460]],cielo:['#8c8088','#c8501c',.72],contro:['#ff6a24',1.5],neb:['#2c1614',1200,5600],env:['#4a3a3c','#ffc8a0','#ff6a2a','#c84818']")
s("ro=TX.m('roccia','#5a4442',null,{s:320,r:.95,b:6})","ro=TX.m('basaltof','#34302f',null,{s:330,r:.93,b:5})")
s("A.lava(G3.pia(6000,2600).clone().rotateX(-Math.PI/2),900,-46,-900,{});","A.magma(900,-52,-1100,6400,2500);")
i=S.index("float e=vo(vW*vec2(.0068");j=S.index("gl_FragColor",i)
S=S[:i]+"float n1=texture2D(uN,vW*.0043+.3).g,n2=texture2D(uN,vW*.013).r,e=vo(vW*vec2(.0056,.0072)+w*.75+(vec2(n1,n2)-.5)*.16);float m=smoothstep(.46,.70,texture2D(uN,vW*.0009+vec2(uT*.00004,.2)).r+(n1-.5)*.25),lar=.012+.042*n1*n1*2.;float k=smoothstep(lar,.0,e)*m;float g=(exp(-e*20.)*.20+exp(-e*7.)*.045)*m;float p=.78+.22*sin(uT*.03+vW.x*.012+n1*9.);float fl=texture2D(uN,vW*.006+w*.4+vec2(uT*.0007,uT*.0003)).b;vec3 c=mix(vec3(1.15,.12,.006),vec3(2.7,1.05,.20),k*smoothstep(.25,.8,fl))*k*p*1.1+vec3(1.,.16,.02)*g*p;"+S[j:]
s("b=360-Math.abs(z)-","b=(z>0?360:236)-Math.abs(z)-")
s("A.pav(ro,{w:3000,d:700,z:20,y:-3})","A.pav(ro,{w:3000,d:520,z:110,y:-3})")
i=S.index("  // scogli di forme diverse");j=S.index("  A.lume(900,960,-2050",i)
S=S[:i]+"""  // il vulcano: fotografia vera, con le colate che scorrono; attorno massi, colonne di basalto e guglie
  A.monte('vulcanof',900,-600,-2150,1730);
  for(const[k,x,z,h,g]of[['massovulc2',-330,-900,330,0],['massovulc2',2130,-900,340,1],['massovulc3',560,-1180,430,0],['massovulc3',1330,-1240,400,1],['massovulc3',-120,-1080,560,1],['massovulc3',1940,-1080,540,0],['massovulc1',760,-820,120,0],['massovulc1',1120,-900,150,1],['massovulc4',560,-600,110,0],['massovulc4',1250,-620,116,1],['massovulc4',930,-1240,150,0],['massovulc2',640,-1500,250,1],['massovulc2',1230,-1560,240,0],['massovulc4',-560,-560,230,1],['massovulc4',2360,-560,230,0]])A.scoglio(k,x,-60,z,h,g);
"""+S[j:]
s("A.lume(900,960,-2050,'#ff6a1a',820,.5,0);","A.lume(900,1060,-1830,'#ff6a1a',760,.40,0);")
i=S.index("{const sm=[];");j=S.index("let lu=0;const fu=[]",i)
S=S[:i]+"{"+S[j:]
s("for(const L of fu)L.visible=lu>.25;m.uniforms.uL.value=lu})","for(const L of fu)L.visible=lu>.25;fum.uF.value=lu})")
s("{let lu=0;const fu=[]","{const fum=A.sbuffi({n:90,x:910,y:1010,z:-2000,r0:120,r1:560,h:1500,l:900,sp:760,w:420,c:'#4a4042',lu:'#8a2c0a',lf:4.2,a:.85,b:70});A.sbuffi({n:34,x:900,y:1010,z:-1960,r0:60,r1:230,h:520,l:420,sp:260,w:150,c:'#5a4640',lu:'#d05412',lf:3.2,a:.55,b:60});let lu=0;const fu=[]")
i=S.index("A.gocce(110,(i,r)=>{const a=r()*TAU");j=S.index("  // --- i due volti di pietra",i)
S=S[:i]+"A.lapilli(64,{x:900,y:1010,z:-1990,v:[9,17],s:[5,17],sp:3.6,g:.105,giu:-60,T:230});A.lapilli(150,{x:900,y:1010,z:-1980,v:[7,19],s:[1.6,4],sp:4.6,g:.10,giu:200,T:210});A.lapilli(9,{cade:1,s:[4,10],g:.16,giu:4,T:430});\n"+S[j:]
i=S.index("  const vol=(x,z,s,ry)");j=S.index("  // bolle che scoppiano",i)
S=S[:i]+"  A.voltolava('voltopietra',235,-450,530,.16,0);A.voltolava('voltopietra',1565,-450,530,-.16,.5);\n"+S[j:]
i=S.index("  // bolle che scoppiano");j=S.index("  A.polvere(150",i)
S=S[:i]+"""  // schizzi dove la lava ribolle, soffioni di gas dalle crepe
  for(const[x,z]of[[560,-420],[1210,-440],[840,-600],[1010,-380],[380,-700],[1460,-720]])A.gocce(12,(i,r)=>[x+(r()-.5)*70,-50,z+(r()-.5)*40,(r()-.5)*1.4,2+r()*2.8,(r()-.5)],-54,{g:.10,s:7,c:'#ffa040',add:1});
  for(const[x,z,k]of[[430,-330,1],[700,-520,.8],[1085,-350,.9],[1380,-330,1],[930,-760,1.3],[-150,-420,1.1],[1960,-420,1.1]])A.sbuffi({n:16,x,y:-40,z,r0:16*k,r1:92*k,h:300*k,l:330,sp:70*k,w:60,c:'#b8a890',lu:'#ff7a30',lf:4,a:.26,b:14*k});
"""+S[j:]
s("A.polvere(60,'#8a6a68',{s:9,a:.35,vy:-.7,norm:1})","A.polvere(90,'#6a5a58',{s:6,a:.5,vy:-.6,norm:1})")
F[n]=F[n][:F[n].index("*vulcano(A){")]+S+F[n][F[n].index("*western(A){"):]
# ---------- STADIOGIA ----------
F['tre-ogg.js']+=open('/home/claude/t/stad.js').read()
import json as _j
_t=_j.load(open('/home/claude/t/trame.json'))
r('tre-arene.js',"corteccia:['#5b4d37',1.1],","corteccia:['#5b4d37',1.1],"+''.join(f"{k}:['#{_t[k]}',1]," for k in('pratostadio','cementof')))
F['tre-ogg.js']=F['tre-ogg.js'].replace("TX.p.basaltof=TX.p.roccia;","TX.p.basaltof=TX.p.roccia;TX.p.pratostadio=TX.p.erba;TX.p.cementof=TX.p.intonaco;")
n='tre-luoghi11.js';i=F[n].index("*stadio(A){");j=F[n].index("*super(A){",i);S=F[n][i:j]
def s(old,new,k=1):
    global S
    assert S.count(old)==k,(S.count(old),old[:90]);S=S.replace(old,new)
s("env:['#3a5a90','#ffffff','#d8ecff','#2f6a30']","env:['#5a6a88','#ffffff','#e4ecf4','#5a6a54']")
s("e1=TX.m('erba','#2f8a2a',null,{s:220,b:4}),e2=TX.m('erba','#48a83a',null,{s:220,b:4})","e1=TX.m('pratostadio','#43662a',null,{s:84,b:2,r:.92,env:.35}),e2=TX.m('pratostadio','#56792c',null,{s:84,b:2,r:.88,env:.45})")
s("bi=tk('#f8f8f4',.85)","bi=TX.m('pratostadio','#ffffff',null,{s:84,b:1.5,r:.95,env:.4})")
s("i%2?'#3f9a34':'#58b446'","i%2?'#47682a':'#5d8234'")
s("ce=TX.m('intonaco','#8a94a4',null,{s:300})","ce=TX.m('cementof','#a4a6a6',null,{s:360,b:1.4,r:.9})")
s("[900+e,1010,-1500],9,ac)","[900+e,1010,-1500],9,tk('#3a3e46',.5,.4))");s("tr=tk('#dfe6ee',.4,.4)","tr=tk('#aeb4ba',.5,.35)")
s("A.box(15,1000,15,tr,x,0,-1650,0,0,0,3)","A.m(G3.cil(9,11,1000,16),tr,x,500,-1650);for(let k=0;k<6;k++)A.asta([x-34,k*160,-1650],[x+34,k*160+160,-1650],2.6,tr)")
# striscioni e bandiere
i=S.index("  // cartelloni luminosi")
S=S[:i]+"""  // bandiere sventolate in mezzo al pubblico, striscioni sulla balaustra e tenuti alti dalle file
  {const R='#c4142a',B='#1b4fae',W='#f3efe4',N='#15151a',D={r1:(g,w,h)=>{for(let k=0;k<5;k++){g.fillStyle=k%2?W:R;g.fillRect(0,k*h/5,w,h/5+1)}},r2:(g,w,h)=>{g.fillStyle=R;g.fillRect(0,0,w,h);g.fillStyle=W;g.beginPath();g.moveTo(0,0);g.lineTo(w*.42,h/2);g.lineTo(0,h);g.fill();g.strokeStyle=W;g.lineWidth=h*.05;for(let k=0;k<3;k++){g.beginPath();g.moveTo(w*(.52+k*.13),h*.08);g.lineTo(w*(.72+k*.13),h/2);g.lineTo(w*(.52+k*.13),h*.92);g.stroke()}},r3:(g,w,h)=>{g.fillStyle=R;g.fillRect(0,0,w/2,h);g.fillStyle=N;g.fillRect(w/2,0,w/2,h);g.strokeStyle=W;g.lineWidth=h*.05;g.strokeRect(h*.06,h*.06,w-h*.12,h*.88)},b1:(g,w,h)=>{g.fillStyle=B;g.fillRect(0,0,w,h);g.fillStyle=W;g.fillRect(w*.30,0,h*.20,h);g.fillRect(0,h*.40,w,h*.20)},b2:(g,w,h)=>{for(let k=0;k<4;k++){g.fillStyle=(k%2)?W:B;g.fillRect(k*w/4,0,w/4+1,h)}},b3:(g,w,h)=>{g.fillStyle=W;g.fillRect(0,0,w,h);g.fillStyle=B;g.beginPath();g.moveTo(0,h);g.lineTo(w,0);g.lineTo(w,h);g.fill();g.beginPath();for(let k=0;k<10;k++){const a=k*TAU/10-Math.PI/2,q=k%2?h*.09:h*.21;g.lineTo(w*.28+Math.cos(a)*q,h*.36+Math.sin(a)*q)}g.fill()}};
  const Y=q=>54*(q+1)+41+92,Z=q=>-775-q*86+16;for(const[d,x,q,w,h,v]of[['r1',-300,3,190,124,1],['r2',-150,5,220,146,-1],['r3',440,2,170,112,1],['r1',470,6,240,160,-1],['r2',640,3,180,120,1],['r3',-420,6,230,150,1],['b1',1190,3,190,124,-1],['b2',1330,5,220,146,1],['b3',1390,2,170,112,-1],['b1',1760,6,240,160,-1],['b2',2030,3,190,126,1],['b3',2180,5,220,146,-1]])A.bandiera(d+w,x,Y(q),Z(q),w,h,D[d],{v});
  A.striscione('a','ZERO A ZERO E SIAMO CONTENTI',430,54,-60,104,-731,[W,R,0]);A.striscione('b','ARBITRO, PORTACI IL CAFFÈ',430,54,1860,104,-731,[B,W,0]);A.striscione('c','CASA NOSTRA',262,54,765,104,-731,[R,W,N]);A.striscione('d','OSPITI OVUNQUE',262,54,1040,104,-731,[W,B,0]);
  const Q1=A.striscione('e','NON SI PASSA IL PANINO',430,62,150,54*5+41+196,-775-4*86+30,[N,W,R],{a:7}),Q2=A.striscione('f','CORRETE VOI CHE NOI MANGIAMO',470,62,1690,54*5+41+196,-775-4*86+30,[W,B,0],{a:7});A.ogni(t=>{Q1.position.y=54*5+41+196+Math.sin(t*.05)*5;Q2.position.y=54*5+41+196+Math.sin(t*.043+2)*5;Q1.rotation.z=Math.sin(t*.031)*.012;Q2.rotation.z=Math.sin(t*.027+1)*.012})}
"""+S[i:]
s("TT(g,T[k],W/2,43,32,'#ffffff','center','italic 900')}","TT(g,T[k],W/2,43,32,'#ffffff','center','italic 900');g.fillStyle='rgba(0,0,0,.34)';for(let e=0;e<W;e+=3)g.fillRect(e,0,1,H);for(let e=0;e<H;e+=3)g.fillRect(0,e,W,1)}")
s("g.fillStyle='rgba(0,0,0,.35)';for(let y=0;y<H;y+=4)g.fillRect(0,y,W,1.4)","g.fillStyle='rgba(0,0,0,.40)';for(let y=0;y<H;y+=3)g.fillRect(0,y,W,1);for(let y=0;y<W;y+=3)g.fillRect(y,0,1,H)")
# torri faro fotografate
i=S.index("for(const[x,k]of[[-440,1],[2240,-1]]){");j=S.index("A.lume(x,1240,z+70",i)
S=S[:i]+"for(const[x,k]of[[-330,1],[2130,-1]]){const z=-1720;A.quadro('torrefaro',x,-120,z,1560,k*.10,{sfuma:1,em:.35,gira:k<0,senzaombra:1});"+S[j:]
s("A.lume(x,1240,z+70,'#eaf4ff',520,.62,0);A.raggio(x+k*20,1230,z+90","A.lume(x,1300,z+70,'#f4f8ff',430,.50,0);A.raggio(x+k*20,1290,z+90")
# panchine: sedili da campo scuri con il bordo della squadra
s("A.m(cuscino(44,9,38,.5),smalto(c,.4),X,44,-592);A.m(cuscino(44,50,10,.5),smalto(c,.4),X,76,-614,-.12)","A.m(cuscino(46,12,40,.6),tk('#1a1b20',.55),X,43,-592);A.m(cuscino(46,74,13,.6),tk('#1a1b20',.55),X,86,-616,-.14);A.m(cuscino(30,16,14,.6),tk('#1a1b20',.55),X,130,-623,-.14);A.m(cuscino(34,5,14,.6),smalto(c,.4),X,112,-613,-.14)")
# via il pallone che rotola da solo: restano fermi quelli nella rete
i=S.index("{const c=mk(512,256),g=c.getContext('2d')");j=S.index("A.telecamera(180,-560,.5);",i)
S=S[:i]+"A.cosa('retepalloni',1690,-566,66);A.cosa('retepalloni',-60,-566,62,{gira:1});\n  "+S[j:]
s("A.telecamera(180,-560,.5);A.telecamera(1640,-420,-.5);","A.cosa('telecameraf',140,-470,226,{gira:1});A.cosa('telecameraf',1660,-470,226);")
F[n]=F[n][:F[n].index("*stadio(A){")]+S+F[n][F[n].index("*super(A){"):]
