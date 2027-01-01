// ---------- Tre dimensioni: la partita ----------
// Gradini della grafica: i primi due restano disegnati in 2D per le macchine che non reggono il 3D
Object.assign(GRADI[0],{tre:0});Object.assign(GRADI[1],{r:.85,sc:.8,luce:1,n:.42,aria:1,eco:1,tre:0});
// il gradino micro: tutto in 3D ma con materiali semplici, poca gente e pochi punti sullo schermo
Object.assign(GRADI[2],{r:.66,tre:1,ris:.72,ombra3:0,micro:1});
Object.assign(GRADI[3],{r:.8,tre:1,ris:.72,ombra3:0});Object.assign(GRADI[4],{r:.9,tre:1,ris:.85,ombra3:1});
Object.assign(GRADI[5],{tre:2,ris:1,ombra3:1});Object.assign(GRADI[6],{tre:3,ris:.95,ombra3:2});Object.assign(GRADI[7],{tre:3,ris:1,ombra3:2});
for(const i of[2,3,4,5,6,7])GRADI[i].n*=.62;for(const q of GRADI)q.micro=q.micro||0;
// quanto i gradini bassi riducono la risoluzione reale (mai sotto r); dal quinto in su è sempre quella vera
[.33,.4,.42,.5,.7].forEach((v,i)=>GRADI[i].rid=v);GRADI[6].ris=1;
Grafica.nomi=['2D essenziale','2D leggera','3D minima','3D leggera','3D medio-bassa','3D media','3D medio-alta','3D alta'];
Grafica.massimo=()=>GRADI.length-1;
// ---------- Il manichino con la televisione ----------
class ModelloTV{
 constructor(c){this.c=c;const g=this.g=new T3.Group(),ya=this.ya=new T3.Group(),n=this.in=new T3.Group();g.add(ya);ya.add(n);this.fl={value:new T3.Color(0,0,0)};this.or={value:new T3.Color()};this.cur=[...Array(20)].map(()=>new T3.Matrix4());this.volto={ind:{},E:{}};const a=(q,m,x,y,z,rx=0,ry=0,rz=0,p=n)=>{const k=new T3.Mesh(q,m);k.position.set(x,y,z);k.rotation.set(rx,ry,rz);k.castShadow=k.receiveShadow=true;p.add(k);return k},le=TX.m('legno','#8a5230',null,{s:120,r:.45}),me=tk('#c8ced6',.2,1);
  a(G3.cil(46,56,16,34),tk('#26262e',.5,.3),0,8,0);a(G3.cil(8,10,96,18),me,0,60,0);for(let i=0;i<6;i++)a(G3.tor(12,3,22,8),tk('#c21f2e',.4),0,30+i*13,0,Math.PI/2);const t=this.t=new T3.Group();t.position.set(0,176,0);n.add(t);const b=new Scultura();b.box(0,[0,0,0],[78,60,42],14,3);b.box(0,[-12,2,42],[52,44,8],10,4,{sub:1});a(b.superficie(3),le,0,0,0,0,0,0,t);
  const k=this.k=mk(192,160),x=this.x=k.getContext('2d');this.tx=new T3.CanvasTexture(k);this.tx.colorSpace=T3.SRGBColorSpace;const s=G3.sfe(1,32,20),mt=new T3.MeshStandardMaterial({map:this.tx,emissive:'#fff',emissiveMap:this.tx,emissiveIntensity:1.1,roughness:.1});const p=new T3.PlaneGeometry(100,84,16,12),P=p.attributes.position.array;for(let i=0;i<P.length;i+=3)P[i+2]=9*(1-(P[i]/50)**2)*(1-(P[i+1]/42)**2);p.computeVertexNormals();a(p,mt,-12,2,36,0,0,0,t);for(const[y,r]of[[28,8],[4,8]])a(G3.cil(r,r,8,20),me,59,y,42,Math.PI/2,0,0,t);for(let i=0;i<5;i++)a(G3.box(22,2,3),tk('#2a1a12',.7),59,-18-i*6,42,0,0,0,t);for(const s of[-1,1]){a(G3.cil(1.4,1.8,86,8),me,s*26,96,0,0,0,-s*.55,t);a(G3.sfe(4,12,10),me,s*49,132,0,0,0,0,t)}a(G3.sfe(1,18,10),tk('#26262e',.4),0,60,0,0,0,0,t).scale.set(20,10,16);this.v=0;this.r=0}
 posa(p,o={}){const h=o.ex==='h'||o.ex==='H',t=o.t||0;this.v+=(h?-.05:0)-this.r*.12-this.v*.12;this.r=clamp(this.r+this.v,-.5,.5);this.t.rotation.z=-this.r;this.t.position.x=-Math.sin(this.r)*-30;this.in.rotation.y=-.35;const x=this.x,g=(t/6|0);if(g!==this.u||h!==this.h){this.u=g;this.h=h;x.fillStyle='#1a5ea8';x.fillRect(0,0,192,160);for(let i=0;i<7;i++){x.fillStyle=['#e8e8e8','#e8e03a','#3ad8e0','#3ae04a','#e03ad8','#e03a3a','#3a4ae0'][i];x.globalAlpha=h?.5:.9;x.fillRect(i*27.5,0,28,160)}x.globalAlpha=1;x.fillStyle='#17130f';for(const s of[-1,1]){if(h){x.save();x.translate(96+s*34,66);x.rotate(.78);x.fillRect(-18,-4,36,8);x.fillRect(-4,-18,8,36);x.restore()}else{x.beginPath();x.ellipse(96+s*34,64,9,t%190<8?2:15,0,0,7);x.fill()}}x.beginPath();if(h)x.ellipse(96,116,14,16,0,0,7);else{x.arc(96,96,30,.35,2.8);x.arc(96,90,30,2.6,.55,true)}x.fill();x.fillStyle='rgba(255,255,255,.10)';for(let i=0;i<20;i++)x.fillRect(0,i*8+(g%8),192,2);if(h)for(let i=0;i<300;i++){x.fillStyle=Math.random()<.5?'#fff':'#000';x.fillRect(Math.random()*192,Math.random()*160,3,2)}this.tx.needsUpdate=true}}
 butta(){}}
{const m0=modelloDi;modelloDi=function(c,n=0,fatto=null){if(c.out?.t!=='tv')return m0(c,n,fatto);return _mod.get('tv')||(_mod.set('tv',new ModelloTV(c)),_mod.get('tv').inUso=1,_mod.get('tv'))}}
// due lottatori uguali: dal secondo in poi i vestiti cambiano colore (pelle e capelli restano)
{const m1=modelloDi,TI=[[2.25,1.02],[-1.9,1.06],[3.1,.95]];modelloDi=function(c,n=0,fatto=null){const m=m1(c,n,fatto);if(m?.tin){const q=TI[(n-1)%3];if(n)m.tin.value.set(q[0],q[1],1,1);else m.tin.value.set(0,1,1,0)}return m}}
// ---------- Scenografie delle mosse: ognuna muove n copie di un oggetto, in funzione del tempo della mossa ----------
// coordinate dal piede del lottatore: x in avanti, y in alto, z verso chi guarda. u va da 0 a 1 lungo la mossa
const R3=(i,k)=>caso(i*7.13+k*3.7);
const SCENA3={
 orbita:{n:7,f:(o,i,n,u,t)=>{const a=t*.17+i*TAU/n,r=96+70*Math.min(1,u*4);o.x=Math.cos(a)*r;o.z=Math.sin(a)*r;o.y=150+Math.sin(a*2+t*.05)*34;o.ry=-a;o.rz=t*.1;o.s=1}},
 pioggia:{n:16,f:(o,i,n,u,t)=>{const k=clamp((u*1.7-R3(i,1)*.95)*2.6,0,1),q=clamp((u*1.7-R3(i,1)*.95)*2.6-1,0,1);o.x=30+R3(i,2)*420;o.z=(R3(i,3)-.5)*170;o.y=k<1?760*(1-k*k)+20:20+Math.abs(Math.sin(q*Math.PI*2))*60*(1-q);o.rz=t*.14*(R3(i,4)-.5)*2+i;o.rx=t*.09;o.s=k<=0?0:1.25*(1-q*q)}},
 gigante:{n:1,big:1,f:(o,i,n,u,t)=>{const k=clamp(u/.34,0,1),q=clamp((u-.34)/.5,0,1);o.x=175;o.z=-26;o.y=k<1?860*(1-k*k)+128:128+Math.abs(Math.sin(q*Math.PI*2.5))*70*(1-q);o.rz=k<1?(1-k)*2.4:Math.sin(q*18)*.16*(1-q);o.ry=.25;o.s=4.2;o.sq=k>=1?Math.exp(-q*14)*.42:0}},
 scia:{n:9,f:(o,i,n,u,t)=>{const k=((t*.05+i/n)%1);o.x=-40-k*330;o.y=40+R3(i,1)*210+Math.sin(t*.2+i)*12;o.z=(R3(i,2)-.5)*130;o.rz=-t*.25-i;o.s=1.15*(1-k)}},
 sotto:{n:1,big:1,f:(o,i,n,u,t)=>{o.x=0;o.z=0;o.y=-34+Math.sin(t*.3)*4;o.ry=t*.13;o.rz=Math.sin(t*.2)*.12;o.s=2.7}},
 davanti:{n:1,big:1,f:(o,i,n,u,t)=>{o.x=118;o.y=150;o.z=34;o.rx=0;o.rz=-t*.34;o.s=2.5+Math.sin(t*.5)*.12}},
 colonna:{n:12,f:(o,i,n,u,t)=>{const k=i/n,a=t*.26+k*9,h=Math.min(1,u*2.6);o.x=Math.cos(a)*(88-k*30);o.z=Math.sin(a)*(88-k*30);o.y=-40+k*400*h;o.ry=-a;o.rz=a*.5;o.s=1.1*h}},
 ventaglio:{n:9,f:(o,i,n,u,t)=>{const b=lerp(-.55,1.15,i/(n-1)),r=50+440*(1-(1-u)**2.4);o.x=Math.cos(b)*r;o.y=150+Math.sin(b)*r*.9;o.z=(i%2?1:-1)*24*u;o.rz=b+t*.18;o.s=1.35*(1-u*u*.7)}},
 muro:{n:8,f:(o,i,n,u,t)=>{const k=clamp((u*1.5-i/n*.62)*5,0,1),g=clamp((u*1.5-i/n*.62)*2-1.1,0,1);o.x=70+i*66;o.z=(i%2?-1:1)*18;o.y=-70+k*130+Math.sin(k*Math.PI)*46-g*140;o.rz=(R3(i,1)-.5)*.5;o.ry=R3(i,2)*2;o.s=1.75}},
 tornado:{n:18,f:(o,i,n,u,t)=>{const k=(i/n+t*.012)%1,a=t*.3+i*2.4,r=(44+k*150)*Math.min(1,u*4);o.x=Math.cos(a)*r;o.z=Math.sin(a)*r*.9;o.y=k*400;o.ry=-a;o.rz=t*.2+i;o.s=(.6+k*.7)*Math.min(1,(1-k)*5)}},
 alone:{n:1,big:1,f:(o,i,n,u,t)=>{o.x=-6;o.y=176;o.z=-120;o.rz=Math.sin(t*.05)*.22;o.ry=.2+Math.sin(t*.07)*.35;o.s=6.2*Math.min(1,u*5)*(1+Math.sin(t*.4)*.03)}},
 martello:{n:1,big:1,f:(o,i,n,u,t)=>{const k=clamp(u/.42,0,1),a=lerp(2.5,-.42,k*k*k)+(k>=1?Math.sin(u*40)*.05*(1-u):0);o.x=Math.cos(a)*205;o.y=120+Math.sin(a)*205;o.z=10;o.rz=a-Math.PI/2;o.s=3.5}},
 morsa:{n:2,big:1,f:(o,i,n,u,t)=>{const k=clamp(u/.36,0,1),s=i?1:-1,q=k*k;o.x=150+s*(lerp(620,62,q)+(k>=1?Math.abs(Math.sin((u-.36)*22))*24*(1-u):0));o.y=130;o.z=0;o.ry=s*.5;o.rz=s*(1-q)*1.6;o.s=3.1}},
 esplosione:{n:20,f:(o,i,n,u,t)=>{const a=R3(i,1)*TAU,b=(R3(i,2)-.2)*1.5,v=300+R3(i,3)*420;o.x=90+Math.cos(a)*Math.cos(b)*v*u;o.z=Math.sin(a)*Math.cos(b)*v*u*.7;o.y=Math.max(18,130+Math.sin(b)*v*u*1.5-760*u*u);o.rx=t*.16*(R3(i,4)-.5)*2;o.rz=t*.2*(R3(i,5)-.5)*2;o.s=1.35*(1-u*u)}},
 corteo:{n:9,f:(o,i,n,u,t)=>{o.x=-820+u*2150-i*96;o.z=(i%3-1)*62-30;o.y=46+Math.abs(Math.sin(t*.22+i))*62;o.rz=-t*.16;o.s=1.7}},
 torre:{n:8,f:(o,i,n,u,t)=>{const k=clamp((u*1.6-i*.075)*4.4,0,1),c=clamp((u-.72)/.28,0,1);o.x=158+Math.sin(i*2.1)*7+c*i*24;o.z=-18+c*(R3(i,1)-.5)*90;o.y=lerp(720,30+i*47,k*k)-c*c*i*52;o.rz=(R3(i,2)-.5)*.34+c*(i%2?1.8:-1.4);o.ry=i*.5;o.s=k<=0?0:1.5;o.y=Math.max(26,o.y)}},
 binario:{n:7,f:(o,i,n,u,t)=>{const k=(t*.055+i/n)%1;o.x=70+k*560;o.y=150+Math.sin(k*9+t*.1)*14;o.z=0;o.rx=t*.3;o.rz=-t*.12;o.s=(.8+k*.9)*Math.min(1,(1-k)*4)}},
 cupola:{n:20,f:(o,i,n,u,t)=>{const y=1-(i+.5)/n,r=Math.sqrt(1-y*y),a=i*2.4+t*.05,R=60+150*Math.min(1,u*3)+Math.sin(t*.15)*8;o.x=Math.cos(a)*r*R;o.z=Math.sin(a)*r*R;o.y=30+y*R*1.35;o.ry=-a+Math.PI/2;o.rz=t*.05;o.s=.9}},
 saltelli:{n:7,f:(o,i,n,u,t)=>{o.x=(i-(n-1)/2)*62+40*u;o.z=(i%2?1:-1)*46;o.y=30+Math.abs(Math.sin(t*.13+i*1.1))*170;o.rz=t*.12*(i%2?1:-1);o.s=1.2;o.sq=Math.max(0,.25-Math.abs(Math.sin(t*.13+i*1.1)))*.8}},
 fontana:{n:16,f:(o,i,n,u,t)=>{const k=(t*.016+i/n)%1,a=i*2.4;o.x=Math.cos(a)*k*190;o.z=Math.sin(a)*k*130;o.y=230+k*520-k*k*760;o.rz=t*.1+i;o.s=1.05*Math.min(1,k*8)*(1-k*.4)}}
};
SCENA3.sopra={n:1,big:1,f:(o,i,n,u,t)=>{o.x=0;o.y=360+Math.sin(t*.09)*12;o.z=0;o.ry=t*.03;o.rz=Math.sin(t*.09)*.1;o.s=2.6}};
SCENA3.trono={n:1,big:1,f:(o,i,n,u,t)=>{o.x=-18;o.y=92;o.z=-74;o.ry=.25;o.rz=0;o.s=4.6*Math.min(1,u*6)}};
SCENA3.podio={n:1,big:1,f:(o,i,n,u,t)=>{o.x=96;o.y=100;o.z=-20;o.ry=t*.02;o.rz=0;o.s=3.4*Math.min(1,u*6)}};
SCENA3.lancio={n:1,big:1,f:(o,i,n,u,t)=>{const k=(t%72)/72;o.x=70;o.y=230+Math.sin(k*Math.PI)*300;o.z=30;o.rz=k*TAU*2;o.s=1.7}};
SCENA3.palleggia={n:3,f:(o,i,n,u,t)=>{const k=((t+i*26)%78)/78,s=k<.5?-1:1,q=(k%.5)*2;o.x=lerp(-70,86,s<0?q:1-q);o.y=170+Math.sin(q*Math.PI)*(230+i*22);o.z=42;o.rz=t*.18;o.s=1.15}};
const DUR3={proj:42,lob:40,rush:46,upper:52,spin:50,dive:60,frenzy:70,barrage:96};
const _o3={x:0,y:0,z:0,rx:0,ry:0,rz:0,s:1,sq:0},_m3=()=>_m3.m||(_m3.m=new T3.Matrix4()),_q3=()=>_q3.q||(_q3.q=new T3.Quaternion()),_e3=()=>_e3.e||(_e3.e=new T3.Euler());
// Gli oggetti in scena: riusati di mossa in mossa
const Attrezzi={L:new Map(),vivi:new Set(),
 inizio(){for(const g of this.vivi)g.visible=false;this.uso={}},
 togli(k){for(const[q,g]of this.L)if(q.startsWith(k+'#')){g.parent?.remove(g);this.vivi.delete(g);this.L.delete(q);for(const I of g.I)I.dispose()}},
 prendi(k,n){const c=k+'#'+n,i=this.uso[c]=(this.uso[c]||0)+1,q=c+'#'+i;let g=this.L.get(q);if(!g){g=Cose3.tanti(k,n);this.L.set(q,g);Palco.LF.add(g);this.vivi.add(g)}if(g.parent!==Palco.LF)Palco.LF.add(g);g.visible=true;return g},
 // disegna la scena "nome oggetto" per un lottatore. fa = apparizione 0..1
 scena(sc,f,y,u,t,fa,giro=0){const[nm,k]=sc.split(' '),S=SCENA3[nm];if(!S||fa<=.01)return;const n=S.n,g=this.prendi(k,n),d=f.dir,cy=Math.cos(giro),sy=Math.sin(giro);for(let i=0;i<n;i++){const o=_o3;o.x=o.y=o.z=o.rx=o.ry=o.rz=o.sq=0;o.s=1;S.f(o,i,n,u,t);const s=Math.max(.0001,o.s*fa),x=o.x*cy+o.z*sy,z=-o.x*sy+o.z*cy;_e3().set(o.rx,(o.ry+giro)*d,o.rz*d);_q3().setFromEuler(_e3());const m=_m3().compose(v3(f.x+x*d,y+o.y-(o.sq?o.sq*30*s:0),z),_q3(),v3(s*(1+o.sq*.6),s*(1-o.sq),s*(1+o.sq*.6)));for(const I of g.I)I.setMatrixAt(i,m)}for(const I of g.I)I.instanceMatrix.needsUpdate=true},
 // oggetto impugnato
 mano(M,b,k,s,f,y){if(s<=.02)return;const g=this.prendi(k,1);const o=M._pr||(M._pr=new T3.Matrix4());M.g.updateMatrixWorld();o.copy(M.in.matrixWorld).multiply(M.cur[b]);const p=v3().setFromMatrixPosition(o),v=v3(0,1,0).transformDirection(o);const a=Math.atan2(v.y,v.x)-Math.PI/2;const m=_m3().compose(p.addScaledVector(v,24*s),_q3().setFromEuler(_e3().set(0,.35*f.dir,a)),v3(s,s,s));for(const I of g.I){I.setMatrixAt(0,m);I.instanceMatrix.needsUpdate=true}},
 // schegge: pezzi dell'oggetto personale che saltano via dal colpo
 S:[],schegge(k,x,y,n,pw=1){if(!QUAL.tre)return;n=Math.round(n*(QUAL.tre>1?1:.5));for(let i=0;i<n;i++){const a=Math.random()*TAU,v=(5+Math.random()*9)*pw;this.S.push({k,x,y,z:20,vx:Math.cos(a)*v,vy:Math.abs(Math.sin(a))*v+5*pw,vz:(Math.random()-.4)*7,l:46+Math.random()*24,m:70,s:.34+Math.random()*.34,r:[Math.random()*6,Math.random()*6,Math.random()*6],w:(Math.random()-.5)*.5})}if(this.S.length>60)this.S.splice(0,this.S.length-60)},
 volaSchegge(adv){const P={};this.S=this.S.filter(p=>(p.l-=adv)>0);for(const p of this.S){p.x+=p.vx*adv;p.y+=p.vy*adv;p.z+=p.vz*adv;p.vy-=.62*adv;if(p.y<10&&p.vy<0){p.y=10;p.vy*=-.45;p.vx*=.7;p.vz*=.7}p.r[0]+=p.w*adv;p.r[2]+=p.w*adv*1.3;(P[p.k]=P[p.k]||[]).push(p)}
  for(const k in P){const l=P[k],g=this.prendi(k,24);for(let i=0;i<24;i++){const p=l[i],s=p?p.s*Math.min(1,p.l/14):.0001,m=_m3().compose(p?v3(p.x,p.y,p.z):v3(0,-900,0),_q3().setFromEuler(_e3().set(...(p?p.r:[0,0,0]))),v3(s,s,s));for(const I of g.I)I.setMatrixAt(i,m)}for(const I of g.I)I.instanceMatrix.needsUpdate=true}},
 // proiettili con la scia di copie
 colpo(p,k,y,T){const n=QUAL.tre>1?6:3,g=this.prendi(k,n),d=Math.sign(p.vx)||1,s0=p.sup?1.5:1.22,sl=p.g?clamp((p.vy||0)/(Math.abs(p.vx)||8),-1.4,1.4):0;for(let i=0;i<n;i++){const s=s0*(i?.62*(1-i/n):1),t=T-i*3,e=['fiamma','pesce','lisca','spiedo','megafono','microfono','rosa','mazzo'].includes(k)?[0,.25*d,(k==='rosa'||k==='mazzo'||k==='microfono'?-1.57*d:0)+Math.sin(t*.3)*.18]:['ufo','torta','teiera'].includes(k)?[.2,t*.2,Math.sin(t*.2)*.2]:k==='vinile'||k==='pizza'||k==='ruota'?[-1.1,.3*d,-t*.3*d]:[t*.09,t*.05,-t*.2*d];const m=_m3().compose(v3(p.x-d*i*34,y+sl*i*30+(i?Math.sin(T*.3+i)*5:0),20),_q3().setFromEuler(_e3().set(...e)),v3((k==='fiamma'||k==='pesce'||k==='lisca'?d:1)*s,s,s));for(const I of g.I)I.setMatrixAt(i,m)}for(const I of g.I)I.instanceMatrix.needsUpdate=true}};
// ---------- Movimenti della vittoria ----------
const MOTI={fermo:()=>({}),giro:t=>({yaw:t*.055}),salti:t=>({y:Math.abs(Math.sin(t*.12))*74}),levita:t=>({y:44*Math.min(1,t/40)+Math.sin(t*.05)*16,yaw:Math.sin(t*.025)*.5}),dondola:t=>({z:Math.sin(t*.085)*.13,y:Math.abs(Math.cos(t*.085))*6}),
 trottola:t=>{const k=t%170;return{yaw:k<60?ease(k/60)*TAU*3:0,y:k<60?Math.sin(k/60*Math.PI)*36:0}},pogo:t=>({y:Math.abs(Math.sin(t*.24))*46,z:Math.sin(t*.12)*.08}),capriola:t=>{const k=t%150,q=clamp(k/44,0,1);return{y:Math.sin(q*Math.PI)*150,giro:ease(q)*TAU}},
 passo:t=>({x:Math.sin(t*.034)*78,yaw:Math.cos(t*.034)*.7,y:Math.abs(Math.sin(t*.17))*5}),headbang:t=>({z:-.05,nod:Math.max(0,Math.sin(t*.3))*.7,y:Math.max(0,Math.sin(t*.3))*-5}),pugni:t=>({x:Math.sin(t*.4)*9,yaw:Math.sin(t*.2)*.35,y:Math.abs(Math.sin(t*.4))*14}),
 inchino3:t=>{const k=Math.max(0,Math.sin(t*.045));return{z:-k*.34,nod:k*.4}},piegamenti:t=>({y:Math.max(-26,-26*Math.max(0,Math.sin(t*.07))),z:Math.sin(t*.035)*.05}),pestoni:t=>{const k=(t%46)/46;return{y:Math.max(0,Math.sin(k*Math.PI*1.6))*38,z:Math.sin(t*.068)*.12}},ulula:t=>({nod:-.5*Math.min(1,t/30)-Math.sin(t*.06)*.08,y:Math.sin(t*.06)*4,z:.06}),smonta:t=>{const k=t%190;return{yaw:k>120?(k-120)/70*TAU:0,z:Math.sin(t*.4)*.04,y:k>120?Math.sin((k-120)/70*Math.PI)*60:0}}};
// ---------- Contatto: i due corpi si sentono. Ogni lottatore ha un volume fatto di testa, busto e gambe ----------
const Contatto={
 solidi(M,z){const c=M.cur;if(!M.moto||!c?.[0]||!M.pronto3)return[];M.g.updateMatrix();M.ya.updateMatrix();const W=M4().multiplyMatrices(M.g.matrix,M.ya.matrix).multiply(M.in.matrix),p=i=>POS(c[i]).applyMatrix4(W),k=z*1.1,R=M.moto.r,la=Math.min(24,R.la*.62+R.pr*.38),t=p(3),su=v3(0,1,0).transformDirection(M4().multiplyMatrices(W,c[3]));
  return[{z:'testa',a:t.clone().addScaledVector(su,6*k),b:t.clone().addScaledVector(su,15*k),r:10.5*k},{z:'busto',a:p(0),b:p(2).addScaledVector(su,-9*k),r:la*k},{z:'gambe',a:p(10),b:p(11),r:9*k},{z:'gambe',a:p(13),b:p(14),r:9*k},{z:'gambe',a:p(11),b:p(12),r:6*k},{z:'gambe',a:p(14),b:p(15),r:6*k}]},
 altri(m,M,f){const L=[];for(const o of m.fs)if(o.team!==f.team&&Math.abs(o.x-f.x)<330&&o.st!=='down'&&o.st!=='ko')L.push(...this.solidi(M[o.i],o.c.size||1));return L},
 ZO:{slp:'testa',shp:'testa',slk:'busto',shk:'testa',clp:'busto',chp:'testa',clk:'gambe',chk:'gambe',jlp:'testa',jhp:'testa',jlk:'busto',jhk:'testa'},
 // un colpo arrivato: dove, quanto forte, da che parte
 colpo(v,x,y,dmg,team,parato){const m=v.m;let o=null,n=1e9;for(const f of m.fs)if(f.team!==team&&(parato?/block/.test(f.st):/hit|launch|ko|down/.test(f.st))){const d=Math.abs(f.x-x)+f.t*6;if(d<n){n=d;o=f}}if(!o)return;const M=v.mod?.[o.i];if(!M?.moto)return;const a=m.fs.filter(f=>f.team===team&&f.st==='atk').sort((p,q)=>Math.abs(p.x-o.x)-Math.abs(q.x-o.x))[0],h=(-y+o.y)/(o.c.size||1),zo=this.ZO[a?.mv]||(h>200?'testa':h>105?'busto':'gambe'),f=parato?dmg*.35:dmg;
  M.moto.urta(parato?'busto':zo,f,(M.moto.seme+o.combo)%2>1?1:-1);M.ya.updateMatrix();M.g.updateMatrix();
  /* dove si schiaccia la carne: sul davanti della zona colpita */const c=M.cur;if(!c?.[0])return;const F=COL(c[1],2).normalize(),p=zo==='testa'?POS(c[3]).add(v3(9,7,0)):zo==='busto'?POS(c[1]).lerp(POS(c[2]),.35).add(v3(13,0,0)):POS(c[10]).lerp(POS(c[11]),.55).add(v3(8,0,0));const L=M.colpi3a||(M.colpi3a=[]);L.push({p,t:0,f:clamp(f/85,.15,1.5)*(zo==='testa'?1.5:zo==='busto'?4.2:2.6)*(parato?.3:1)});if(L.length>2)L.shift()},
 onde(M,dt){const L=M.colpi3a;if(!L||!M.colpi3)return;for(let i=0;i<2;i++){const q=L[i],w=M.colpi3.value[i];if(!q){w.w=0;continue}q.t+=dt;const k=Math.exp(-q.t*.13)*Math.cos(q.t*.55);w.set(q.p.x,q.p.y,q.p.z,q.t>34?0:q.f*k);M.colpi3d.value[i].set(-1,0,0)}while(L.length&&L[0].t>34)L.shift()}};
// ---------- Cinepresa e disegno ----------
let LUCE3=1;
{const l0=luceT;luceT=function(g,x,y,r,c,a,ry){return l0(g,x,y,r,c,a*LUCE3,ry)}}
{const q0=raggiera,a0=anello;raggiera=function(g,x,y,r0,r1,n,c,a,rot,sp){return q0(g,x,y,r0,r1,n,c,a*(LUCE3<1?.5:1),rot,sp)};anello=function(g,x,y,rx,ry,w,c,a){return a0(g,x,y,rx,ry,w,c,a*(LUCE3<1?.6:1))}}
{const V=View.prototype,p2=V.paint,ev=V.events,re=V.reset;
V.reset=function(){re.call(this);this.yw=0;for(const f of this.m.fs)f._u=unicoDi(f.c)};
// quali modelli servono: uno per lottatore, doppi se due sono uguali
V.modelli=function(){if(this.mod&&this.mod.every(m=>m))return this.mod;const v={};this.mod=this.m.fs.map(f=>{const k=chiaveM(f.c),n=v[k]=(v[k]??-1)+1;return modelloDi(f.c,n)});for(const m of this.mod)m.inUso=1;return this.mod};
// un lottatore già sceso in campo è pronto anche per le anteprime delle altre schermate
{const d3=V.draw;V.draw=function(...a){const r=d3.apply(this,a);if(this.pre===2&&this.mod&&!this.vm){this.vf=(this.vf||0)+1;if(this.vf>3){this.vm=1;for(const m of this.mod)m.visto=1}}return r}}
V.lascia=function(){for(const m of this.mod||[]){m.inUso=0;m.g.parent?.remove(m.g)}this.mod=null;Attrezzi.S=[]};
const paint3=function(g,adv){LUCE3=.42;try{return paint3b.call(this,g,adv)}finally{LUCE3=1}};
const paint3b=function(g,adv){const m=this.m,cid=g.canvas.id,main=cid!=='fxprev',cv=g.canvas,B=main?null:g.getTransform(),K=main?cv.width/VW:B.a,px=(cv.width/2-(B?B.e:0))/K,py=(cv.height/2-(B?B.f:0))/K,Zv=VH/(cv.height/K);fine(g);this.time+=adv;const T=this.time;this._adv=adv;
 this.events();FOGA*=.985**adv;this.luP=[];this.ab=(this.ab||0)*.86**adv;this.zp=(this.zp||0)*.87**adv;ORA.lampo=(ORA.lampo||0)*.88**adv;
 const alive=m.fs.filter(f=>f.hp>0||m.phase==='ko'),L=alive.length?alive:m.fs,xs=L.map(f=>f.x),a=Math.min(...xs),b=Math.max(...xs),mid=(a+b)/2;this.cam=lerp(this.cam,clamp(mid-VW/2-(this.off||0),0,STAGE_W-VW),1-.88**adv);const lift=clamp(Math.min(...m.fs.map(f=>f.y))*-.12,0,24);
 let Z=1+clamp((560-(b-a))/560,0,1)*.24,fx0=mid-this.cam,fy=560,yw=0,pv=mid,lento=.12;if(m.fs.length>2)Z=1+(Z-1)*.4;const S=this.sup&&m.fs[this.sup.i],vin=m.fs.find(f=>f.st==='win'),fin=m.fs.find(f=>f.st==='atk'&&f.mv==='sup'&&f.c.sup.k==='frenzy'&&f.t>58&&f.t<84&&f.conn);
 if(S){const k=1-this.sup.l/46;Z=1.62;fx0=S.x-this.cam;fy=GROUND+S.y-120;yw=S.dir*lerp(.62,-.18,ease(clamp(k*1.15,0,1)));pv=S.x;lento=.4}
 else if(fin){Z=1.34;fx0=fin.x+fin.dir*70-this.cam;yw=-fin.dir*.42;pv=fin.x+fin.dir*70;lento=.2}
 else if(m.phase==='ko'&&m.pt<70){const k=m.fs[this.koF]||m.fs[0];Z=1.34;fx0=k.x-this.cam;fy=GROUND+k.y*.6-90;yw=Math.sign(k.dir||1)*(.12+m.pt*.006);pv=k.x;lento=.14}
 else if(vin&&m.fs.length<3){Z=1.36;fx0=vin.x-this.cam;fy=GROUND-110;yw=Math.sin(vin.t*.022)*.34;pv=vin.x;lento=.08}
 if(!main){yw=0;Z=1;fx0=VW/2;fy=560}
 const vz=1-.86**adv;this.Z=lerp(this.Z||1,Z,vz*(S?1.4:.55));this.fx0=lerp(this.fx0??VW/2,fx0,vz);this.fy0=lerp(this.fy0??560,fy,vz);this.yw=lerp(this.yw||0,yw,Math.min(1,lento*adv));this.pv=lerp(this.pv??pv,pv,vz);const ZZ=this.Z+this.zp;
 let ox=0,oy=0;if(this.sh>.4){ox=(Math.random()-.5)*this.sh;oy=(Math.random()-.5)*this.sh;this.sh*=.87**adv}const hx=clamp(this.fx0,0,VW),hy=clamp(this.fy0,0,VH);const VV=(x,y)=>[hx+(x-this.cam-hx+ox)*ZZ,hy+(y-hy+oy+lift)*ZZ];
 // --- scena 3D ---
 Palco.metti(this.stage);const M=this.modelli(),LF=Palco.LF;for(const o of[...LF.children])if(!Attrezzi.vivi.has(o)&&!M.some(q=>q.g===o))LF.remove(o);Attrezzi.inizio();
 for(const f of Palco.ora.an)f(T,adv);this.lu=(this.lu||[]).filter(l=>(l.l-=adv)>0);for(const p of m.pj){const f=m.fs[p.o],c=f?dxf(f.c).c:'#ffb84a';this.luP.push({x:p.x,y:p.y+GROUND,c:hex2rgb(c).map(v=>v/255),a:1.2,z:70})}
 const ord=[...m.fs].sort((p,q)=>(p.st==='atk'||p.st==='win'?1:0)-(q.st==='atk'||q.st==='win'?1:0)||(p.hp>0)-(q.hp>0));let dietro=0;
 for(const f of ord){const i=f.i,A=this.muscles(f,i,f.x,adv),u=f._u||(f._u=unicoDi(f.c)),q=M[i],fx=dxf(f.c),z=f.c.size||1,mv=f.mv,atk=f.st==='atk',spc=atk&&/^s[pu]/.test(mv),s=mv==='sup'?f.c.sup:f.c.sp[+mv[2]||0];A.rp=reale(this.pose[i]);A.fl=(A.fl||0)*.72**adv;
  if(q.g.parent!==LF)LF.add(q.g);const spin=spc&&mv!=='sup'&&s.k==='spin'&&f.t>5&&f.t<(s.len?s.len-10:40);let fc=A.face,W=null;if(spin)fc=f.dir;A.flip=Math.abs(fc)<.3?.3*Math.sign(fc||1):fc;const sg=Math.sign(fc||1);let yaw=-Math.acos(clamp(Math.abs(fc),0,1));if(spin)yaw=-(f.t-5)*.62;let X=f.x+(!q.moto&&f.hs>0&&(f.st==='hit'||f.st==='launch')?((T|0)%2?4:-4):0),Y=-f.y,rz=0,nod=0,P=this.pose[i];
  if(f.st==='win'&&!q.moto){W=(MOTI[u.w[2]]||MOTI.fermo)(f.t);X+=(W.x||0)*f.dir;Y+=W.y||0;yaw-=W.yaw||0;rz=W.z||0;nod=W.nod||0;if(W.giro){P=P.slice();P[14]=W.giro;P.up=0;P.fa=this.pose[i].fa}}
  A.wx=X-f.x;A.wy=Y+f.y;{/* quando sono addosso l'uno all'altro si scansano di spalla: uno un poco più avanti, l'altro più indietro, e i corpi non si attraversano */let d=1e9;for(const o of m.fs)if(o!==f&&o.hp>0&&o.st!=='down'&&o.st!=='ko')d=Math.min(d,Math.hypot(o.x-f.x,(o.y-f.y)*.7));const lar=((q.D?.S||44)+(q.D?.be||0)*.6)/44,b=(f.team?-1:1)*(q.moto?7+13*lar*sfuma3(190-d,0,95):(atk?16:10)+30*lar*sfuma3(215-d,0,95))*(m.fs.length>2?1.35:1)+(m.fs.length>2?(i%2?-26:12):0);A.zz=A.zz===undefined?b:A.zz+(b-A.zz)*(1-.80**adv)}q.g.position.set(X,q.nuovo&&Y>0?Y*.62:Y,A.zz);{const sq=A.sq*(q.nuovo?.2:1);q.g.scale.set(sg*z*(1-sq*.7),z*(1+sq),z*(1-sq*.7))};q.ya.rotation.set(0,yaw,rz);
  q.altri=q.moto?Contatto.altri(m,M,f):null;q.posa(P,{t:T+i*37,mani:handsOf(f),ex:exprOf(f,m),sway:A.sw,nod,mira:(()=>{let b=null,n=1e9;for(const q of m.fs)if(q.team!==f.team){const d=Math.abs(q.x-f.x);if(d<n){n=d;b=q}}if(!b)return null;const giu=b.st==='down'||b.st==='ko'||b.hp<=0?190:b.st==='crouch'?70:0,av=(b.x-f.x)*(sg||1)>0;return[av?.8:-.3,(b.y-f.y+giu)/Math.max(160,n)*1.1]})(),fronte:f.st==='win'?.62:f.intro>0&&f.intro<96?.4:0,indole:q.volto.ind,st:f.st,mv:f.mv,ft:f.t,conn:f.conn});
  q.pronto3=1;Contatto.onde(q,f.hs>0?adv*.35:adv);const fl=Math.min(1,A.fl)*(q.moto?.10:.5)+(f.inv>0&&!atk&&!q.moto&&(T|0)%6<3?.22:0),po=A.au||0;q.fl.value.setRGB(fl,fl*.95,fl*.85);q.or.value.copy(Palco.orlo);if(po>.03)q.or.value.lerp(A.oc=(A.oc||new T3.Color()).set(fx.c).multiplyScalar(1.8),clamp(po,0,1)*.85);
  // scenografie
  const y3=-f.y;if(spc){const t=f.t+(1-(f.hs>0?0:0))*0;if(mv==='sup'){if(s.k==='frenzy'){if(t<70)Attrezzi.scena(u.u[0],f,y3,t/70,T,Math.min(1,t/6)*clamp((70-t)/6,0,1));if(t>46){const k=(t-46)/44;Attrezzi.scena(u.u[1],{x:f.x+(f.conn?0:20)*f.dir,dir:f.dir},0,clamp(k*(24/44)*(.34/(24/44))/.34*.62,0,1),T,clamp((88-t)/8,0,1))}}else{Attrezzi.scena(u.u[0],f,y3,t/96,T,Math.min(1,t/8)*clamp((94-t)/10,0,1));if(t>52)Attrezzi.scena(u.u[1],f,0,(t-52)/44,T,clamp((95-t)/8,0,1))}Attrezzi.mano(q,6,u.m,1.25*Math.min(1,t/5)*clamp((78-t)/6,0,1),f,y3)}
   else{const D=s.len||DUR3[s.k]||46;Attrezzi.scena(u.o[+mv[2]]||u.o[0],f,['gigante','torre','muro','pioggia','morsa','corteo'].includes((u.o[+mv[2]]||'').split(' ')[0])?0:y3,clamp(t/D,0,1),T,Math.min(1,t/5)*clamp((D-t)/8,0,1),spin?0:0);if(s.k==='rush'||s.k==='upper')Attrezzi.mano(q,6,u.m,1.2*Math.min(1,t/5)*clamp((34-t)/6,0,1),f,y3)}}
  else if(atk&&MV[mv]?.s&&!MV[mv].lt&&mv[2]==='p'){const N=MV[mv],e=mv[0]==='s'&&hitDi(f.c,mv)?hitDi(f.c,mv)[1]:P,k=Math.min(clamp(f.t/3,0,1),clamp((N.s+N.a+N.r*.7-f.t)/5,0,1));Attrezzi.mano(q,mv==='chp'||e[6]>=e[8]?6:9,u.m,1.15*k,f,y3)}
  if(S===f){const k=1-this.sup.l/46;Attrezzi.scena('alone '+u.u[1].split(' ')[1],f,y3,1,T,ease(clamp(k*3,0,1))*clamp(this.sup.l/6,0,1))}
  if(f.st==='win'){const[k,sc]=u.w,fa=Math.min(1,f.t/14);if(sc==='mano')Attrezzi.mano(q,this.pose[i][7]<this.pose[i][9]?6:9,k,1.5*fa,f,Y);else Attrezzi.scena(sc+' '+k,f,['trono','podio','torre','saltelli','pioggia'].includes(sc)?0:Y,sc==='torre'?Math.min(.7,f.t/110):sc==='pioggia'?(f.t%150)/150:Math.min(1,f.t/70),T,fa)}
  if(m.phase==='intro'&&f.intro>20&&f.intro<104)Attrezzi.mano(q,6,u.m,1.2*clamp((f.intro-20)/10,0,1)*clamp((104-f.intro)/10,0,1),f,y3)}
 for(const p of m.pj){const f=m.fs[p.o],u=f?._u;Attrezzi.colpo(p,u?.a?.[p.art]||(OGG3[p.art]?p.art:p.art),-p.y,T+(p.o||0)*7)}
 Attrezzi.volaSchegge(adv);const luci=[...this.luP,...this.lu.map(l=>({x:l.x,y:l.y,c:l.c,a:l.a*l.l/l.m,z:l.z}))];Palco.luci(luci,mid);
 const wx=this.cam+hx-ox+(px-hx)/ZZ,wy=GROUND-(hy-oy-lift+(py-hy)/ZZ);Palco.mira(0,ZZ*Zv,wx,wy,this.yw,this.pv,0,cv.width/cv.height);
 const rs=QUAL.ris||1,w=Math.round(cv.width*rs),h=Math.round(cv.height*rs);Palco.k.castShadow=!!QUAL.ombra3;Palco.ora.G.traverse(o=>{if(o.isMesh&&o.userData.cs===undefined)o.userData.cs=o.castShadow});if(this.om3!==QUAL.ombra3+this.stage){this.om3=QUAL.ombra3+this.stage;Palco.ora.G.traverse(o=>{if(o.isMesh)o.castShadow=QUAL.ombra3>1&&o.userData.cs})}
 Palco.dipingi(g,w,h,false);
 // --- effetti dipinti, allineati alla scena ---
 g.save();if(main)g.setTransform(K,0,0,K,0,0);g.translate(hx,hy);g.scale(ZZ,ZZ);g.translate(-hx,-hy);g.translate(ox,oy+lift);
 const buio=this.bu=lerp(this.bu||0,S||m.freeze>0?.74:m.fs.some(f=>f.st==='atk'&&f.mv==='sup'&&f.t<74)?.42:0,.2*Math.min(2,adv));if(buio>.02){g.fillStyle=`rgba(5,2,12,${buio})`;g.fillRect(-900,-900,VW+1800,VH+1800);if(this.sup)this.superBg(g);dietro=1}
 g.translate(-this.cam,0);this.crepe(g,adv);if(this.cr.length)dietro=1;
 this.G=(this.G||[]).filter(q=>(q.l-=adv)>0);for(const q of this.G)if(DIETRO.has(q.k)){this.grande(g,q,T);dietro=1}this.vola(adv);for(const p of this.px)if(p.bk){this.fxDraw(g,p);dietro=1}g.globalAlpha=1;g.globalCompositeOperation='source-over';
 for(const f of ord){const i=f.i,A=this.an[i],fx=dxf(f.c),spc=f.st==='atk'&&/^s[pu]/.test(f.mv),on=spc&&f.t<62||f.st==='win',full=!on&&f.mp>=100&&f.hp>0&&m.phase==='fight',w=A.au=lerp(A.au||0,on?(f.mv==='sup'?1.1:f.st==='win'?.5:.85):full?.34:0,.16*Math.min(2,adv));
  if(w>.03){dietro=1;g.save();g.translate(f.x+(A.wx||0),GROUND+f.y-(A.wy||0));this.aura(g,fx,T,w*.62,f.c.size||1,i*3);g.restore();if(on?Math.random()<.4*(fx.q||2)*QUAL.n:full&&Math.random()<.05*(fx.q||2))this.fxP(fx,f.x+(Math.random()-.5)*130,GROUND+f.y-10-Math.random()*260,-f.dir*(spc?2:.6)+(Math.random()-.5)*2,-1-Math.random()*2.4,32)}
  if(spc){this.mossa(g,f,A,T,adv);dietro=1}this.trail(f,A,A.flip,adv)}
 if(dietro)Palco.dipingi(g,w,h,true);
 for(const f of ord)if(m.fs.length>2||this.names[f.i])if(f.hp>0){g.font='700 19px Testo';g.textAlign='center';const y=GROUND+f.y-352*f.c.size,n=this.names[f.i]||f.c.name,w=g.measureText(n).width/2+11;g.fillStyle='rgba(8,6,10,.72)';g.fillRect(f.x-w,y-19,w*2,26);g.fillStyle=f.team?'#4aa8ff':'#ff4a55';g.fillRect(f.x-w,y+5,w*2,2.5);g.fillStyle='#fff';g.fillText(n,f.x,y)}
 for(const f of m.fs)this.trailDraw(g,f,this.an[f.i]);for(const q of this.G)if(!DIETRO.has(q.k))this.grande(g,q,T);
 for(const p of m.pj){const f=m.fs[p.o],fx=f?dxf(f.c):FX0,y=p.y+GROUND,d=Math.sign(p.vx)||1,R=p.sup?80:64;g.save();g.globalCompositeOperation='lighter';for(let i=1;i<10;i++){const k=1-i/10;luceT(g,p.x-d*i*20,y,R*(.3+k*.45),i%2?fx.c:fx.c2||fx.c,.3*k)}luceT(g,p.x,y,R*1.4,fx.c,.42);luceT(g,p.x,GROUND+4,R*1.7,fx.c,.42,20);anello(g,p.x,y,R*.74,R*.24,2.4,fx.c2||fx.c,.6);g.restore();if(Math.random()<.7*QUAL.n)this.fxP(fx,p.x-d*24,y+(Math.random()-.5)*36,-d*(1+Math.random()*3),(Math.random()-.5)*2.4,24)}
 for(const p of this.px)if(!p.bk)this.fxDraw(g,p);g.globalAlpha=1;g.globalCompositeOperation='source-over';
 this.txt=this.txt.filter(t=>t.l>0);for(const t of this.txt){t.l-=adv;const k=t.l/t.m,u=1-k;g.save();g.translate(t.x,t.y-(t.b?u*26:u*34));g.globalAlpha=Math.min(1,k*3.5);if(t.b){const s=1+Math.max(0,.6-u*6);g.scale(s,s);TITOLO(g,t.s.toUpperCase(),0,0,38,'#ffffff',shade(t.c,.35))}else{g.rotate(t.a);const s=1+Math.max(0,1.1-u*9);g.scale(s,s);TITOLO(g,t.s,0,0,58,'#ffffff',t.c)}g.restore()}
 g.restore();if(ORA.lampo>.01){g.save();if(main)g.setTransform(1,0,0,1,0,0);g.fillStyle=`rgba(215,228,255,${Math.min(.5,ORA.lampo)})`;g.fillRect(0,0,cv.width,cv.height);g.restore()}
 this.on=(this.on||[]).filter(o=>(o.l-=adv)>0);
 if(main&&QUAL.post){const W=this.on.map(o=>{const u=1-o.l/o.m,[x,y]=VV(o.x,o.y);return[x/VW,1-y/VH,o.R*(1-(1-u)**2),o.f*(o.l/o.m)]});Rifinitura.passa(g,{onde:W,ab:this.ab+(S?.0006:0),t:T,bl:.2,vg:.42+buio*.7,ds:m.phase==='ko'&&m.pt<70?.45:0,tc:[1.02,1,.98],ta:1})}
 g.save();if(main)g.setTransform(K,0,0,K,0,0);if(this.wantShot>0&&(this.wantShot-=adv)<=0&&this.onShot)this.onShot(g.canvas);if(this.sup)this.cutin(g,adv);this.hud(g,adv);if(this.fl>0){g.fillStyle=`rgba(255,252,244,${Math.min(.7,this.fl/13)})`;g.fillRect(0,0,VW,VH);this.fl-=adv}g.restore()};
V.paint=function(g,adv){if(!TRE.attivo()||this.no3)return p2.call(this,g,adv);try{return paint3.call(this,g,adv)}catch(e){console.error('3D',e.message,e.stack?.split('\n')[1]);if(typeof Prova3!=='undefined')Prova3.errore(e);g.setTransform(1,0,0,1,0,0)}};
// Suoni e pezzi personali agganciati agli stessi avvenimenti della partita
V.events=function(){const da=this.seen,m=this.m;ev.call(this);for(const[s,k,x,y,v,w]of m.evs){if(s<=da)continue;if(k==='hit'||k==='block')Contatto.colpo(this,x,y,k==='hit'?v:60,k==='hit'?(w>>2&1):(m.fs.find(f=>/block/.test(f.st)&&Math.abs(f.x-x)<170)?.team?0:1),k==='block');const pan=(x-this.cam-VW/2)/VW*1.2,F=i=>{const f=m.fs[i];return f&&(f._u||(f._u=unicoDi(f.c)))};
  if(k==='hit'){const h=Math.min(w&3,v<46?1:2),a=w>>3&7,U=F(a),t=m.fs.find(f=>f.team!==(w>>2&1)&&f.hs>0&&Math.abs(f.x-x)<140);if(!this.mute){Snd.materia(U,h);if(t&&Math.random()<(h>1?.7:h?.4:.14)&&t.hp>0)Snd.voce(F(t.i),2,h?.9:.6,pan)}if(h&&U)Attrezzi.schegge(U.m,x,-y,h>1?9:4,h>1?1.15:.8)}
  else if(this.mute)continue;else if(k==='special'){const U=F(v);Snd.voce(U,1,1,pan,w|0);Snd.motivo(U,.06,0,.13)}else if(k==='super'){const U=F(v);Snd.voce(U,3,1.15,pan);Snd.motivo(U,.09,0,.2,2)}
  else if(k==='ko'){const p=m.fs.find(f=>f.hp<=0);if(p)Snd.voce(F(p.i),5,1.1,pan)}else if(k==='boom'||k==='shoot'){const U=F(m.fs.filter(o=>o.st==='atk').sort((a,b)=>Math.abs(a.x-x)-Math.abs(b.x-x))[0]?.i??0);if(k==='shoot')Snd.materia(U,0)}}
 // sforzo dei colpi e grido di vittoria: seguono lo stato del lottatore
 if(!this.mute)for(const f of m.fs){const A=this.an[f.i],k=f.st+f.mv;if(A.sk!==k||f.t<(A.st_||0)){A.sk=k;const U=f._u||(f._u=unicoDi(f.c));if(f.st==='atk'&&MV[f.mv]?.s){if(Math.random()<(MV[f.mv].lt?.14:.42))Snd.voce(U,MV[f.mv].lt||Math.random()<.5?0:1,.75,(f.x-this.cam-VW/2)/VW)}else if(f.st==='win'){Snd.voce(U,4,1.05);setTimeout(()=>Snd.motivo(U,.13,0,.2),420)}}A.st_=f.t}}
}
